-- PixelCoder backend hardening — prepared 2026-12-04 by Abdi (backend)
-- Target project: eqqelabmsvwmvwrpamjc (SHARED with other apps — pixelcoder_* only)
--
-- CARA PAKAI:
--   PART A  : additive, tidak merusak client lama. Boleh dijalankan lebih dulu.
--   PART B  : breaking. HANYA setelah client versi RPC sudah ter-deploy.
--   PART C  : opsional, kebijakan data.
-- Naikkan bagian satu per satu, bukan seluruh file sekaligus.
-- Rollback: supabase/rollback/20261204000001_pixelcoder_backend_hardening_down.sql

-- ============================================================================
-- PART A — ADDITIVE (aman, client lama tetap jalan)
-- ============================================================================

-- A1. Satu stage hanya boleh tercatat sekali per user.
--     Dicek dulu: live 2026-12-04 tidak ada duplikat (0 baris).
DO $do$
DECLARE v_dupes INTEGER;
BEGIN
  SELECT count(*) INTO v_dupes
  FROM (
    SELECT 1
    FROM public.pixelcoder_stage_clears
    GROUP BY lower(username), track_id, stage_number
    HAVING count(*) > 1
  ) d;
  IF v_dupes > 0 THEN
    RAISE EXCEPTION 'Ada % kombinasi stage duplikat. Bersihkan dulu sebelum unique index.', v_dupes;
  END IF;
END;
$do$;

CREATE UNIQUE INDEX IF NOT EXISTS pixelcoder_stage_clears_once
  ON public.pixelcoder_stage_clears (lower(username), track_id, stage_number);

-- A2. Tabel throttle login. Tanpa policy + tanpa grant => tidak bisa dibaca client.
CREATE TABLE IF NOT EXISTS public.pixelcoder_login_attempts (
  identifier    TEXT PRIMARY KEY,
  fail_count    INTEGER NOT NULL DEFAULT 0,
  first_fail_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  locked_until  TIMESTAMPTZ
);
ALTER TABLE public.pixelcoder_login_attempts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.pixelcoder_login_attempts FROM anon, authenticated;

-- A3. Login aman: pesan seragam + throttle 5 gagal / 15 menit.
--     CATATAN: kegagalan kredensial TIDAK di-RAISE, karena RAISE akan me-rollback
--     penghitung percobaan. Fungsi mengembalikan {ok:false,...} supaya hitungan tersimpan,
--     lalu client memperlakukannya sebagai error.
--     WHY nama baru: bundle produksi lama menyimpan objek balikan apa pun sebagai sesi,
--     jadi RPC lama tidak boleh berubah bentuk sampai deploy baru selesai.
CREATE OR REPLACE FUNCTION public.pixelcoder_login_account_secure(p_identifier text, p_password text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'extensions'
AS $fn$
DECLARE
  v_key TEXT := lower(trim(COALESCE(p_identifier, '')));
  v_profile public.pixelcoder_profiles%ROWTYPE;
  v_valid BOOLEAN := false;
  v_locked TIMESTAMPTZ;
  v_fails INTEGER;
  v_lock TIMESTAMPTZ;
BEGIN
  IF v_key = '' OR COALESCE(p_password, '') = '' THEN
    RETURN jsonb_build_object('ok', false, 'error', 'invalid_credentials');
  END IF;

  SELECT locked_until INTO v_locked
  FROM public.pixelcoder_login_attempts
  WHERE identifier = v_key;

  IF v_locked IS NOT NULL AND v_locked > now() THEN
    RETURN jsonb_build_object(
      'ok', false,
      'error', 'too_many_attempts',
      'retry_after_seconds', GREATEST(60, CEIL(EXTRACT(EPOCH FROM (v_locked - now())))::INTEGER)
    );
  END IF;

  SELECT * INTO v_profile
  FROM public.pixelcoder_profiles
  WHERE lower(username) = v_key OR lower(email) = v_key
  LIMIT 1;

  IF FOUND AND v_profile.password_hash LIKE '$2%' THEN
    v_valid := (v_profile.password_hash = crypt(p_password, v_profile.password_hash));
  END IF;

  IF NOT v_valid THEN
    INSERT INTO public.pixelcoder_login_attempts (identifier, fail_count, first_fail_at, locked_until)
    VALUES (v_key, 1, now(), NULL)
    ON CONFLICT (identifier) DO UPDATE
      SET fail_count = CASE
            WHEN public.pixelcoder_login_attempts.first_fail_at < now() - interval '15 minutes' THEN 1
            ELSE public.pixelcoder_login_attempts.fail_count + 1
          END,
          first_fail_at = CASE
            WHEN public.pixelcoder_login_attempts.first_fail_at < now() - interval '15 minutes' THEN now()
            ELSE public.pixelcoder_login_attempts.first_fail_at
          END,
          locked_until = CASE
            WHEN (CASE
                    WHEN public.pixelcoder_login_attempts.first_fail_at < now() - interval '15 minutes' THEN 1
                    ELSE public.pixelcoder_login_attempts.fail_count + 1
                  END) >= 5
            THEN now() + interval '15 minutes'
            ELSE NULL
          END
    RETURNING fail_count, locked_until INTO v_fails, v_lock;

    IF v_lock IS NOT NULL AND v_lock > now() THEN
      RETURN jsonb_build_object('ok', false, 'error', 'too_many_attempts',
        'retry_after_seconds', CEIL(EXTRACT(EPOCH FROM (v_lock - now())))::INTEGER);
    END IF;

    RETURN jsonb_build_object('ok', false, 'error', 'invalid_credentials',
      'attempts_left', GREATEST(0, 5 - COALESCE(v_fails, 1)));
  END IF;

  DELETE FROM public.pixelcoder_login_attempts WHERE identifier = v_key;

  RETURN jsonb_build_object(
    'ok', true,
    'id', v_profile.id, 'username', v_profile.username, 'email', v_profile.email,
    'role', v_profile.role, 'total_xp', v_profile.total_xp,
    'level_score', v_profile.level_score, 'stages_count', v_profile.stages_count,
    'pvp_score', v_profile.pvp_score, 'pvp_rank', v_profile.pvp_rank,
    'pvp_wins', v_profile.pvp_wins, 'pvp_losses', v_profile.pvp_losses,
    'selected_hero', v_profile.selected_hero,
    'equipped_weapon', v_profile.equipped_weapon,
    'equipped_armor', v_profile.equipped_armor,
    'cleared_stages', v_profile.cleared_stages,
    'preferred_lang', v_profile.preferred_lang
  );
END;
$fn$;

-- A4. Register: password minimal 8 (UI sudah 8, DB masih 4), pesan duplikat seragam.
CREATE OR REPLACE FUNCTION public.pixelcoder_register_account(
  p_username text, p_email text, p_password text,
  p_hero text DEFAULT 'hero_coder'::text, p_lang text DEFAULT 'id'::text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'extensions'
AS $fn$
DECLARE
  v_clean_user TEXT := trim(p_username);
  v_clean_email TEXT := lower(trim(p_email));
  v_default_weapon TEXT;
  v_profile public.pixelcoder_profiles%ROWTYPE;
BEGIN
  IF char_length(v_clean_user) < 3 OR char_length(v_clean_user) > 20 THEN
    RAISE EXCEPTION 'Username harus 3-20 karakter';
  END IF;
  IF v_clean_user !~ '^[A-Za-z0-9_.-]+$' THEN
    RAISE EXCEPTION 'Username hanya huruf, angka, titik, garis bawah, strip';
  END IF;
  IF char_length(COALESCE(p_password, '')) < 8 THEN
    RAISE EXCEPTION 'Password minimal 8 karakter';
  END IF;

  IF EXISTS (SELECT 1 FROM public.pixelcoder_profiles WHERE lower(username) = lower(v_clean_user))
     OR (v_clean_email <> '' AND EXISTS (
           SELECT 1 FROM public.pixelcoder_profiles WHERE lower(email) = v_clean_email)) THEN
    RAISE EXCEPTION 'Username atau email sudah terdaftar';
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
    level_score, stages_count, pvp_score, pvp_rank, pvp_wins, pvp_losses, preferred_lang
  ) VALUES (
    v_clean_user,
    CASE WHEN v_clean_email = '' THEN v_clean_user || '@pixelcoder.local' ELSE v_clean_email END,
    crypt(p_password, gen_salt('bf')),
    0, 1, 100, 100, 5, v_default_weapon, 14, 0, 3,
    '{"python":[],"cpp":[],"javascript":[]}'::jsonb,
    'user', p_hero, p_hero, v_default_weapon, 'armor_leather_tunic',
    1, 0, 1000, 'Iron Oath', 0, 0, COALESCE(p_lang, 'id')
  )
  RETURNING * INTO v_profile;

  RETURN jsonb_build_object(
    'id', v_profile.id, 'username', v_profile.username, 'email', v_profile.email,
    'role', v_profile.role, 'total_xp', v_profile.total_xp,
    'level_score', v_profile.level_score, 'stages_count', v_profile.stages_count,
    'pvp_score', v_profile.pvp_score, 'pvp_rank', v_profile.pvp_rank,
    'pvp_wins', v_profile.pvp_wins, 'pvp_losses', v_profile.pvp_losses,
    'selected_hero', v_profile.selected_hero,
    'equipped_weapon', v_profile.equipped_weapon,
    'equipped_armor', v_profile.equipped_armor,
    'cleared_stages', v_profile.cleared_stages,
    'preferred_lang', v_profile.preferred_lang
  );
END;
$fn$;

-- A5. Klaim stage clear: idempotent + XP delta atomik (bukan total_xp absolut).
--     XP di-clamp 0..200, dan dipotong 50% bila memakai hint. Satu stage = satu hadiah.
CREATE OR REPLACE FUNCTION public.pixelcoder_claim_stage_clear(
  p_username text, p_track_id text, p_stage_number integer,
  p_hero_id text, p_weapon_id text, p_monster_id text,
  p_used_hint boolean DEFAULT false, p_is_crit boolean DEFAULT false,
  p_xp integer DEFAULT 0, p_execution_ms integer DEFAULT 0)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'extensions'
AS $fn$
DECLARE
  v_profile public.pixelcoder_profiles%ROWTYPE;
  v_xp INTEGER;
  v_inserted BOOLEAN := false;
  v_total INTEGER;
  v_stages INTEGER;
BEGIN
  SELECT * INTO v_profile
  FROM public.pixelcoder_profiles
  WHERE lower(username) = lower(trim(p_username))
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Profil tidak ditemukan';
  END IF;
  IF p_track_id NOT IN ('python', 'cpp', 'javascript') OR p_stage_number < 1 THEN
    RAISE EXCEPTION 'Track/stage tidak valid';
  END IF;

  v_xp := LEAST(200, GREATEST(0, COALESCE(p_xp, 0)));
  IF COALESCE(p_used_hint, false) THEN
    v_xp := v_xp / 2;
  END IF;

  INSERT INTO public.pixelcoder_stage_clears (
    profile_id, username, track_id, stage_number, hero_id, weapon_id,
    monster_id, used_hint, is_crit, xp_awarded, execution_ms
  ) VALUES (
    v_profile.id, v_profile.username, p_track_id, p_stage_number, p_hero_id, p_weapon_id,
    p_monster_id, COALESCE(p_used_hint, false), COALESCE(p_is_crit, false),
    v_xp, GREATEST(0, COALESCE(p_execution_ms, 0))
  )
  ON CONFLICT (lower(username), track_id, stage_number) DO NOTHING;

  v_inserted := FOUND;

  IF v_inserted THEN
    UPDATE public.pixelcoder_profiles
       SET total_xp = total_xp + v_xp,
           stages_count = stages_count + 1,
           cleared_stages = jsonb_set(
             COALESCE(cleared_stages, '{}'::jsonb),
             ARRAY[p_track_id],
             COALESCE(cleared_stages -> p_track_id, '[]'::jsonb)
               || to_jsonb(ARRAY[p_stage_number]),
             true),
           level_score = GREATEST(1, FLOOR((total_xp + v_xp) / 180) + 1),
           updated_at = now()
     WHERE id = v_profile.id
     RETURNING total_xp, stages_count INTO v_total, v_stages;
  ELSE
    v_total := v_profile.total_xp;
    v_stages := v_profile.stages_count;
  END IF;

  RETURN jsonb_build_object(
    'created', v_inserted, 'xp_awarded', CASE WHEN v_inserted THEN v_xp ELSE 0 END,
    'total_xp', v_total, 'stages_count', v_stages,
    'level_score', GREATEST(1, FLOOR(v_total / 180) + 1)
  );
END;
$fn$;

-- A6. PvP strike: crit dihitung server, giliran dipaksa bergantian.
--     p_is_crit tetap diterima demi kompatibilitas client, tapi diabaikan.
CREATE OR REPLACE FUNCTION public.pixelcoder_resolve_pvp_strike(
  p_match_id uuid, p_attacker_username text, p_weapon_id text,
  p_weapon_atk integer, p_is_crit boolean DEFAULT false)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'extensions'
AS $fn$
DECLARE
  v_match public.pixelcoder_pvp_matches%ROWTYPE;
  v_is_p1 BOOLEAN;
  v_attacker_atk INTEGER;
  v_defender_def INTEGER;
  v_defender_hp INTEGER;
  v_crit BOOLEAN;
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

  IF v_match.status <> 'active' THEN
    RAISE EXCEPTION 'Match belum aktif';
  END IF;

  IF LOWER(COALESCE(v_match.player1_username, '')) <> LOWER(p_attacker_username)
     AND LOWER(COALESCE(v_match.player2_username, '')) <> LOWER(p_attacker_username) THEN
    RAISE EXCEPTION 'Attacker bukan peserta match ini';
  END IF;

  -- Giliran: penyerang tidak boleh sama dengan penyerang terakhir.
  IF v_match.last_strike_by IS NOT NULL
     AND LOWER(v_match.last_strike_by) = LOWER(p_attacker_username) THEN
    RAISE EXCEPTION 'Bukan giliran Anda';
  END IF;

  v_is_p1 := (LOWER(v_match.player1_username) = LOWER(p_attacker_username));
  v_defender_def := CASE WHEN v_is_p1 THEN COALESCE(v_match.player2_def, 10) ELSE COALESCE(v_match.player1_def, 10) END;
  v_defender_hp := CASE WHEN v_is_p1 THEN COALESCE(v_match.player2_hp, 140) ELSE COALESCE(v_match.player1_hp, 140) END;

  SELECT weapon_atk INTO v_attacker_atk
  FROM public.pixelcoder_profiles
  WHERE LOWER(username) = LOWER(p_attacker_username)
  LIMIT 1;

  -- Crit otoritatif server: 15% per serangan. Parameter client tidak dipakai.
  v_crit := (random() < 0.15);

  v_raw_damage := GREATEST(12, ROUND(
    (GREATEST(14, COALESCE(v_attacker_atk, 14)) - (v_defender_def * 0.35))
    * CASE WHEN v_crit THEN 1.35 ELSE 1.0 END)::INTEGER);
  v_next_hp := GREATEST(0, v_defender_hp - v_raw_damage);
  v_next_stage := CASE WHEN v_match.stage_number >= 15 THEN 1 ELSE v_match.stage_number + 1 END;

  IF v_next_hp <= 0 THEN
    v_winner := CASE WHEN v_is_p1 THEN v_match.player1_username ELSE v_match.player2_username END;
    v_loser := CASE WHEN v_is_p1 THEN v_match.player2_username ELSE v_match.player1_username END;
    v_elo_delta := 32;

    UPDATE public.pixelcoder_profiles
    SET pvp_score = pvp_score + v_elo_delta,
        pvp_wins = pvp_wins + 1,
        pvp_rank = public.pixelcoder_calculate_rank(pvp_score + v_elo_delta),
        total_xp = total_xp + 120,
        level_score = GREATEST(1, FLOOR((total_xp + 120) / 180) + 1),
        updated_at = now()
    WHERE LOWER(username) = LOWER(v_winner);

    IF v_loser IS NOT NULL THEN
      UPDATE public.pixelcoder_profiles
      SET pvp_score = GREATEST(100, pvp_score - 20),
          pvp_losses = pvp_losses + 1,
          pvp_rank = public.pixelcoder_calculate_rank(GREATEST(100, pvp_score - 20)),
          updated_at = now()
      WHERE LOWER(username) = LOWER(v_loser);
    END IF;
  END IF;

  UPDATE public.pixelcoder_pvp_matches
  SET player1_hp = CASE WHEN v_is_p1 THEN player1_hp ELSE v_next_hp END,
      player2_hp = CASE WHEN v_is_p1 THEN v_next_hp ELSE player2_hp END,
      player1_progress = 0,
      player2_progress = 0,
      round_number = CASE WHEN v_next_hp <= 0 THEN round_number ELSE round_number + 1 END,
      stage_number = CASE WHEN v_next_hp <= 0 THEN stage_number ELSE v_next_stage END,
      last_strike_by = p_attacker_username,
      last_strike_damage = v_raw_damage,
      last_strike_weapon = p_weapon_id,
      last_strike_crit = v_crit,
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

-- A7. Matchmaking atomik: kode room dibuat server, join dikunci FOR UPDATE.
CREATE OR REPLACE FUNCTION public.pixelcoder_create_match(
  p_username text, p_hero text, p_weapon text, p_armor text,
  p_atk integer, p_def integer, p_hp integer, p_pvp_score integer, p_track_id text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'extensions'
AS $fn$
DECLARE
  v_code TEXT;
  v_match public.pixelcoder_pvp_matches%ROWTYPE;
  v_try INTEGER := 0;
BEGIN
  LOOP
    v_try := v_try + 1;
    v_code := '1V1-' || upper(substr(encode(gen_random_bytes(4), 'hex'), 1, 6));
    EXIT WHEN NOT EXISTS (
      SELECT 1 FROM public.pixelcoder_pvp_matches
      WHERE room_code = v_code AND status = 'waiting');
    IF v_try >= 10 THEN
      RAISE EXCEPTION 'Gagal membuat kode room, coba lagi';
    END IF;
  END LOOP;

  INSERT INTO public.pixelcoder_pvp_matches (
    room_code, status, track_id, stage_number,
    player1_username, player1_hero, player1_weapon, player1_armor,
    player1_atk, player1_def, player1_hp, player1_max_hp, player1_pvp_score,
    player1_progress, player2_progress, round_number
  ) VALUES (
    v_code, 'waiting', COALESCE(p_track_id, 'python'), 1,
    p_username, p_hero, p_weapon, p_armor,
    GREATEST(1, COALESCE(p_atk, 14)), GREATEST(1, COALESCE(p_def, 10)),
    GREATEST(1, COALESCE(p_hp, 140)), GREATEST(1, COALESCE(p_hp, 140)),
    COALESCE(p_pvp_score, 1000), 0, 0, 1
  )
  RETURNING * INTO v_match;

  RETURN to_jsonb(v_match);
END;
$fn$;

CREATE OR REPLACE FUNCTION public.pixelcoder_join_match(
  p_room_code text, p_username text, p_hero text, p_weapon text, p_armor text,
  p_atk integer, p_def integer, p_hp integer, p_pvp_score integer)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'extensions'
AS $fn$
DECLARE
  v_match public.pixelcoder_pvp_matches%ROWTYPE;
BEGIN
  SELECT * INTO v_match
  FROM public.pixelcoder_pvp_matches
  WHERE room_code = upper(trim(p_room_code))
  ORDER BY created_at DESC
  LIMIT 1
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Room tidak ditemukan';
  END IF;
  IF v_match.status <> 'waiting' OR v_match.player2_username IS NOT NULL THEN
    RAISE EXCEPTION 'Room sudah penuh atau sudah dimulai';
  END IF;
  IF lower(v_match.player1_username) = lower(p_username) THEN
    RAISE EXCEPTION 'Tidak bisa melawan diri sendiri';
  END IF;

  UPDATE public.pixelcoder_pvp_matches
  SET player2_username = p_username,
      player2_hero = p_hero,
      player2_weapon = p_weapon,
      player2_armor = p_armor,
      player2_atk = GREATEST(1, COALESCE(p_atk, 14)),
      player2_def = GREATEST(1, COALESCE(p_def, 10)),
      player2_hp = GREATEST(1, COALESCE(p_hp, 140)),
      player2_max_hp = GREATEST(1, COALESCE(p_hp, 140)),
      player2_pvp_score = COALESCE(p_pvp_score, 1000),
      status = 'active',
      updated_at = now()
  WHERE id = v_match.id
  RETURNING * INTO v_match;

  RETURN to_jsonb(v_match);
END;
$fn$;

-- A8. Telemetri: batasi panjang teks supaya tabel tidak bisa digembungkan.
CREATE OR REPLACE FUNCTION public.pixelcoder_trim_telemetry()
RETURNS trigger
LANGUAGE plpgsql
AS $fn$
BEGIN
  NEW.username   := left(COALESCE(NEW.username, ''), 40);
  NEW.track_id   := left(COALESCE(NEW.track_id, ''), 20);
  NEW.hero_id    := left(COALESCE(NEW.hero_id, ''), 40);
  NEW.weapon_id  := left(COALESCE(NEW.weapon_id, ''), 40);
  NEW.monster_id := left(COALESCE(NEW.monster_id, ''), 40);
  NEW.anim_style := left(COALESCE(NEW.anim_style, ''), 40);
  NEW.event_type := left(COALESCE(NEW.event_type, ''), 40);
  NEW.severity   := left(COALESCE(NEW.severity, ''), 20);
  NEW.detail     := left(COALESCE(NEW.detail, ''), 500);
  NEW.execution_ms := LEAST(GREATEST(COALESCE(NEW.execution_ms, 0), 0), 600000);
  RETURN NEW;
END;
$fn$;

DROP TRIGGER IF EXISTS pixelcoder_trim_telemetry ON public.pixelcoder_telemetry;
CREATE TRIGGER pixelcoder_trim_telemetry
  BEFORE INSERT ON public.pixelcoder_telemetry
  FOR EACH ROW EXECUTE FUNCTION public.pixelcoder_trim_telemetry();

-- ============================================================================
-- PART B — BREAKING: hanya setelah client memakai RPC di atas dan sudah deploy
-- ============================================================================

-- B1. Berhenti membocorkan email + role ke anon.
--     PRASYARAT: fetchAdminDashboardData sudah tidak membaca email/role langsung.
-- REVOKE SELECT (email, role) ON public.pixelcoder_profiles FROM anon, authenticated;

-- B2. Berhenti mengizinkan anon mengubah skor/ekonomi.
--     PRASYARAT: sync progres sudah lewat pixelcoder_claim_stage_clear.
-- REVOKE UPDATE (
--   total_xp, level_score, stages_count, pvp_score, pvp_rank, pvp_wins,
--   pvp_losses, gold, potions, cleared_stages, defeated_monsters, current_streak,
--   weapon_atk, hp, max_hp, armor, weapon_name
-- ) ON public.pixelcoder_profiles FROM anon, authenticated;

-- B3. Profil hanya dibaca publik; semua tulis lewat RPC SECURITY DEFINER.
-- DROP POLICY IF EXISTS "Allow public update pixelcoder" ON public.pixelcoder_profiles;
-- DROP POLICY IF EXISTS "Allow public read pixelcoder" ON public.pixelcoder_profiles;
-- CREATE POLICY "pixelcoder_profiles read" ON public.pixelcoder_profiles
--   FOR SELECT USING (true);

-- B4. PvP: client tidak lagi menulis match langsung.
-- PRASYARAT: createOrJoinPvpMatch memakai pixelcoder_create_match / pixelcoder_join_match.
-- DROP POLICY IF EXISTS "pixelcoder_pvp_matches update" ON public.pixelcoder_pvp_matches;
-- DROP POLICY IF EXISTS "pixelcoder_pvp_matches insert" ON public.pixelcoder_pvp_matches;
-- REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.pixelcoder_pvp_matches FROM anon, authenticated;
-- GRANT SELECT ON public.pixelcoder_pvp_matches TO anon, authenticated;

-- B5. Stage clear hanya boleh lewat RPC klaim.
-- PRASYARAT: syncVerifiedStageClear memakai pixelcoder_claim_stage_clear.
-- DROP POLICY IF EXISTS "pixelcoder_stage_clears insert" ON public.pixelcoder_stage_clears;
-- REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.pixelcoder_stage_clears FROM anon, authenticated;
-- GRANT SELECT ON public.pixelcoder_stage_clears TO anon, authenticated;

-- B6. View leaderboard publik tanpa email/role.
-- CREATE OR REPLACE VIEW public.pixelcoder_leaderboard_public AS
--   SELECT id, username, total_xp, level_score, stages_count,
--          pvp_score, pvp_rank, pvp_wins, pvp_losses,
--          selected_hero, equipped_weapon, equipped_armor,
--          primary_track, cleared_stages, updated_at
--   FROM public.pixelcoder_profiles;
-- REVOKE ALL ON public.pixelcoder_leaderboard_public FROM anon, authenticated;
-- GRANT SELECT ON public.pixelcoder_leaderboard_public TO anon, authenticated;

-- ============================================================================
-- PART C — OPSIONAL (kebijakan retensi / pembersihan)
-- ============================================================================

-- C0. Setelah bundle baru live: hapus RPC login lama yang tanpa throttle.
--     DROP FUNCTION IF EXISTS public.pixelcoder_login_account(text, text);

-- C1. Telemetri lebih tua dari 30 hari (butuh pg_cron atau dipanggil manual).-- CREATE OR REPLACE FUNCTION public.pixelcoder_prune_telemetry()
-- RETURNS integer LANGUAGE sql SECURITY DEFINER SET search_path TO 'public' AS $$
--   WITH gone AS (
--     DELETE FROM public.pixelcoder_telemetry
--     WHERE created_at < now() - interval '30 days'
--     RETURNING 1
--   ) SELECT count(*)::integer FROM gone;
-- $$;
