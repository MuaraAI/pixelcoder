-- Pixelcoder security hardening (applied 2026-12-02)
-- Scope: pixelcoder_* only. Project is shared with other apps.

-- 1) Legacy plaintext passwords -> bcrypt
UPDATE public.pixelcoder_profiles
SET password_hash = crypt(password_hash, gen_salt('bf')), updated_at = now()
WHERE password_hash IS NOT NULL AND password_hash <> '' AND password_hash NOT LIKE '$2%';

-- 2) Kill the "empty hash accepts any password" bypass: lock those rows with a random hash
UPDATE public.pixelcoder_profiles
SET password_hash = crypt(encode(gen_random_bytes(18), 'hex'), gen_salt('bf')), updated_at = now()
WHERE password_hash IS NULL OR password_hash = '';

-- 3) Login RPC: never accept empty/NULL hash, plaintext compare only as last resort
CREATE OR REPLACE FUNCTION public.pixelcoder_login_account(p_identifier text, p_password text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $fn$
DECLARE
  v_clean TEXT := lower(trim(p_identifier));
  v_profile public.pixelcoder_profiles%ROWTYPE;
  v_valid BOOLEAN := false;
BEGIN
  SELECT * INTO v_profile
  FROM public.pixelcoder_profiles
  WHERE lower(username) = v_clean OR lower(email) = v_clean
  LIMIT 1;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Akun tidak ditemukan';
  END IF;

  IF v_profile.password_hash IS NULL OR v_profile.password_hash = '' THEN
    v_valid := false;
  ELSIF v_profile.password_hash LIKE '$2%' THEN
    v_valid := (v_profile.password_hash = crypt(p_password, v_profile.password_hash));
  ELSE
    v_valid := (v_profile.password_hash = p_password);
  END IF;

  IF NOT v_valid THEN
    RAISE EXCEPTION 'Password tidak valid';
  END IF;

  RETURN jsonb_build_object(
    'id', v_profile.id,
    'username', v_profile.username,
    'email', v_profile.email,
    'role', v_profile.role,
    'total_xp', v_profile.total_xp,
    'level_score', v_profile.level_score,
    'stages_count', v_profile.stages_count,
    'pvp_score', v_profile.pvp_score,
    'pvp_rank', v_profile.pvp_rank,
    'pvp_wins', v_profile.pvp_wins,
    'pvp_losses', v_profile.pvp_losses,
    'selected_hero', v_profile.selected_hero,
    'equipped_weapon', v_profile.equipped_weapon,
    'equipped_armor', v_profile.equipped_armor,
    'cleared_stages', v_profile.cleared_stages,
    'preferred_lang', v_profile.preferred_lang
  );
END;
$fn$;

-- 4) Column-level grants: password_hash never leaves the database
DO $do$
DECLARE
  v_select_cols TEXT;
  v_update_cols TEXT;
BEGIN
  SELECT string_agg(quote_ident(column_name), ', ' ORDER BY ordinal_position)
    INTO v_select_cols
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'pixelcoder_profiles'
    AND column_name <> 'password_hash';

  SELECT string_agg(quote_ident(column_name), ', ' ORDER BY ordinal_position)
    INTO v_update_cols
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'pixelcoder_profiles'
    AND column_name NOT IN ('password_hash', 'id', 'username', 'email', 'role', 'created_at');

  EXECUTE 'REVOKE ALL ON public.pixelcoder_profiles FROM anon, authenticated';
  EXECUTE format('GRANT SELECT (%s) ON public.pixelcoder_profiles TO anon, authenticated', v_select_cols);
  EXECUTE format('GRANT UPDATE (%s) ON public.pixelcoder_profiles TO anon, authenticated', v_update_cols);
END;
$do$;

-- 5) Policies
DROP POLICY IF EXISTS "Allow public insert pixelcoder" ON public.pixelcoder_profiles;

DROP POLICY IF EXISTS "Public access pixelcoder_pvp_matches" ON public.pixelcoder_pvp_matches;
CREATE POLICY "pixelcoder_pvp_matches read" ON public.pixelcoder_pvp_matches FOR SELECT USING (true);
CREATE POLICY "pixelcoder_pvp_matches insert" ON public.pixelcoder_pvp_matches FOR INSERT WITH CHECK (true);
CREATE POLICY "pixelcoder_pvp_matches update" ON public.pixelcoder_pvp_matches FOR UPDATE USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public access pixelcoder_stage_clears" ON public.pixelcoder_stage_clears;
CREATE POLICY "pixelcoder_stage_clears read" ON public.pixelcoder_stage_clears FOR SELECT USING (true);
CREATE POLICY "pixelcoder_stage_clears insert" ON public.pixelcoder_stage_clears FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public access pixelcoder_telemetry" ON public.pixelcoder_telemetry;
CREATE POLICY "pixelcoder_telemetry read" ON public.pixelcoder_telemetry FOR SELECT USING (true);
CREATE POLICY "pixelcoder_telemetry insert" ON public.pixelcoder_telemetry FOR INSERT WITH CHECK (true);

-- 6) PvP strike: derive attack from the profile, require a real participant
CREATE OR REPLACE FUNCTION public.pixelcoder_resolve_pvp_strike(p_match_id uuid, p_attacker_username text, p_weapon_id text, p_weapon_atk integer, p_is_crit boolean DEFAULT false)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $fn$
DECLARE
  v_match public.pixelcoder_pvp_matches%ROWTYPE;
  v_is_p1 BOOLEAN;
  v_attacker_atk INTEGER;
  v_defender_def INTEGER;
  v_defender_hp INTEGER;
  v_raw_damage INTEGER;
  v_next_hp INTEGER;
  v_next_stage INTEGER;
  v_winner TEXT := NULL;
  v_loser TEXT := NULL;
  v_elo_delta INTEGER := 0;
BEGIN
  SELECT * INTO v_match
  FROM public.pixelcoder_pvp_matches
  WHERE id = p_match_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Match not found';
  END IF;

  IF v_match.status = 'completed' THEN
    RETURN to_jsonb(v_match);
  END IF;

  IF LOWER(COALESCE(v_match.player1_username, '')) <> LOWER(p_attacker_username)
     AND LOWER(COALESCE(v_match.player2_username, '')) <> LOWER(p_attacker_username) THEN
    RAISE EXCEPTION 'Attacker bukan peserta match ini';
  END IF;

  v_is_p1 := (LOWER(v_match.player1_username) = LOWER(p_attacker_username));
  v_defender_def := CASE WHEN v_is_p1 THEN COALESCE(v_match.player2_def, 10) ELSE COALESCE(v_match.player1_def, 10) END;
  v_defender_hp := CASE WHEN v_is_p1 THEN COALESCE(v_match.player2_hp, 140) ELSE COALESCE(v_match.player1_hp, 140) END;

  SELECT weapon_atk INTO v_attacker_atk
  FROM public.pixelcoder_profiles
  WHERE LOWER(username) = LOWER(p_attacker_username)
  LIMIT 1;

  v_raw_damage := GREATEST(12, ROUND((GREATEST(14, COALESCE(v_attacker_atk, 14)) - (v_defender_def * 0.35)) * CASE WHEN p_is_crit THEN 1.35 ELSE 1.0 END)::INTEGER);
  v_next_hp := GREATEST(0, v_defender_hp - v_raw_damage);
  v_next_stage := CASE WHEN v_match.stage_number >= 15 THEN 1 ELSE v_match.stage_number + 1 END;

  IF v_next_hp <= 0 THEN
    v_winner := CASE WHEN v_is_p1 THEN v_match.player1_username ELSE v_match.player2_username END;
    v_loser := CASE WHEN v_is_p1 THEN v_match.player2_username ELSE v_match.player1_username END;
    v_elo_delta := 32;

    UPDATE public.pixelcoder_profiles
    SET
      pvp_score = pvp_score + v_elo_delta,
      pvp_wins = pvp_wins + 1,
      pvp_rank = public.pixelcoder_calculate_rank(pvp_score + v_elo_delta),
      total_xp = total_xp + 120,
      level_score = GREATEST(1, FLOOR((total_xp + 120) / 180) + 1),
      updated_at = now()
    WHERE LOWER(username) = LOWER(v_winner);

    IF v_loser IS NOT NULL THEN
      UPDATE public.pixelcoder_profiles
      SET
        pvp_score = GREATEST(100, pvp_score - 20),
        pvp_losses = pvp_losses + 1,
        pvp_rank = public.pixelcoder_calculate_rank(GREATEST(100, pvp_score - 20)),
        updated_at = now()
      WHERE LOWER(username) = LOWER(v_loser);
    END IF;
  END IF;

  UPDATE public.pixelcoder_pvp_matches
  SET
    player1_hp = CASE WHEN v_is_p1 THEN player1_hp ELSE v_next_hp END,
    player2_hp = CASE WHEN v_is_p1 THEN v_next_hp ELSE player2_hp END,
    player1_progress = 0,
    player2_progress = 0,
    round_number = CASE WHEN v_next_hp <= 0 THEN round_number ELSE round_number + 1 END,
    stage_number = CASE WHEN v_next_hp <= 0 THEN stage_number ELSE v_next_stage END,
    last_strike_by = p_attacker_username,
    last_strike_damage = v_raw_damage,
    last_strike_weapon = p_weapon_id,
    last_strike_crit = COALESCE(p_is_crit, false),
    last_strike_at = now(),
    status = CASE WHEN v_next_hp <= 0 THEN 'completed' ELSE 'active' END,
    winner_username = v_winner,
    elo_delta = v_elo_delta,
    updated_at = now()
  WHERE id = p_match_id
  RETURNING * INTO v_match;

  RETURN to_jsonb(v_match);
END;
$fn$;
