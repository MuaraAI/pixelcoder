-- Rollback for 20261204000001_pixelcoder_backend_hardening.sql
-- Restores the exact live function bodies captured 2026-12-04 (read-only dump).

BEGIN;

DROP TRIGGER IF EXISTS pixelcoder_trim_telemetry ON public.pixelcoder_telemetry;
DROP FUNCTION IF EXISTS public.pixelcoder_trim_telemetry();
DROP FUNCTION IF EXISTS public.pixelcoder_claim_stage_clear(text, text, integer, text, text, text, boolean, boolean, integer, integer);
DROP FUNCTION IF EXISTS public.pixelcoder_join_match(text, text, text, text, text, integer, integer, integer, integer);
DROP FUNCTION IF EXISTS public.pixelcoder_create_match(text, text, text, text, integer, integer, integer, integer, text);
DROP TABLE IF EXISTS public.pixelcoder_login_attempts;
DROP INDEX IF EXISTS public.pixelcoder_stage_clears_once;

-- restore: pixelcoder_login_account
CREATE OR REPLACE FUNCTION public.pixelcoder_login_account(p_identifier text, p_password text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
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
$function$;

-- restore: pixelcoder_register_account
CREATE OR REPLACE FUNCTION public.pixelcoder_register_account(p_username text, p_email text, p_password text, p_hero text DEFAULT 'hero_coder'::text, p_lang text DEFAULT 'id'::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
DECLARE
  v_clean_user TEXT := trim(p_username);
  v_clean_email TEXT := lower(trim(p_email));
  v_default_weapon TEXT;
  v_profile public.pixelcoder_profiles%ROWTYPE;
BEGIN
  IF char_length(v_clean_user) < 2 OR char_length(v_clean_user) > 32 THEN
    RAISE EXCEPTION 'Username harus 2-32 karakter';
  END IF;
  IF char_length(p_password) < 4 THEN
    RAISE EXCEPTION 'Password minimal 4 karakter';
  END IF;

  IF EXISTS (SELECT 1 FROM public.pixelcoder_profiles WHERE lower(username) = lower(v_clean_user)) THEN
    RAISE EXCEPTION 'Username sudah terdaftar';
  END IF;

  IF v_clean_email <> '' AND EXISTS (SELECT 1 FROM public.pixelcoder_profiles WHERE lower(email) = v_clean_email) THEN
    RAISE EXCEPTION 'Email sudah terdaftar';
  END IF;

  v_default_weapon := CASE p_hero
    WHEN 'hero_reaper' THEN 'weapon_iron_scythe'
    WHEN 'hero_mage' THEN 'weapon_wood_staff'
    WHEN 'hero_necromancer' THEN 'weapon_wood_staff'
    WHEN 'hero_ranger' THEN 'weapon_pixel_bow'
    WHEN 'hero_rogue' THEN 'weapon_void_dagger'
    WHEN 'hero_knight' THEN 'weapon_cpp_halberd'
    WHEN 'hero_paladin' THEN 'weapon_olive_greatsword'
    ELSE 'weapon_wood_sword'
  END;

  INSERT INTO public.pixelcoder_profiles (
    username, email, password_hash, total_xp, current_streak, hp, max_hp,
    armor, weapon_name, weapon_atk, gold, potions, cleared_stages, role,
    character_name, selected_hero, equipped_weapon, equipped_armor,
    level_score, stages_count, pvp_score, pvp_rank, pvp_wins, pvp_losses,
    preferred_lang
  ) VALUES (
    v_clean_user,
    CASE WHEN v_clean_email = '' THEN v_clean_user || '@pixelcoder.local' ELSE v_clean_email END,
    crypt(p_password, gen_salt('bf')),
    0, 1, 100, 100, 5, v_default_weapon, 14, 0, 3,
    '{"python":[],"cpp":[],"javascript":[]}'::jsonb,
    'user',
    p_hero, p_hero, v_default_weapon, 'armor_leather_tunic',
    1, 0, 1000, 'Iron Oath', 0, 0, COALESCE(p_lang, 'id')
  )
  RETURNING * INTO v_profile;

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
$function$;

-- restore: pixelcoder_resolve_pvp_strike
CREATE OR REPLACE FUNCTION public.pixelcoder_resolve_pvp_strike(p_match_id uuid, p_attacker_username text, p_weapon_id text, p_weapon_atk integer, p_is_crit boolean DEFAULT false)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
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
$function$;

COMMIT;
