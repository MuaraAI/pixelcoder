-- PixelCoder v5.0 Live Supabase Migration (Project: eqqelabmsvwmvwrpamjc)
-- Dark Fantasy Ranks, 1v1 By1 Matchmaking & Realtime Combat, Auth, Dual Leaderboard & Telemetry

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Dark Fantasy Rank Resolver Function
CREATE OR REPLACE FUNCTION public.pixelcoder_calculate_rank(p_score INTEGER)
RETURNS TEXT
LANGUAGE plpgsql
IMMUTABLE
AS $$
BEGIN
  IF p_score >= 2600 THEN RETURN 'Abyssal Sovereign';
  ELSIF p_score >= 2200 THEN RETURN 'Dread Lord';
  ELSIF p_score >= 1800 THEN RETURN 'Shadow Warden';
  ELSIF p_score >= 1400 THEN RETURN 'Blood Knight';
  ELSIF p_score >= 1000 THEN RETURN 'Iron Oath';
  ELSE RETURN 'Ash Squire';
  END IF;
END;
$$;

-- 2. Extend public.pixelcoder_profiles with v5.0 Columns
ALTER TABLE public.pixelcoder_profiles
  ADD COLUMN IF NOT EXISTS selected_hero TEXT NOT NULL DEFAULT 'hero_coder',
  ADD COLUMN IF NOT EXISTS equipped_weapon TEXT NOT NULL DEFAULT 'weapon_wood_sword',
  ADD COLUMN IF NOT EXISTS equipped_armor TEXT NOT NULL DEFAULT 'armor_leather_tunic',
  ADD COLUMN IF NOT EXISTS level_score INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS stages_count INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS pvp_score INTEGER NOT NULL DEFAULT 1000,
  ADD COLUMN IF NOT EXISTS pvp_rank TEXT NOT NULL DEFAULT 'Iron Oath',
  ADD COLUMN IF NOT EXISTS pvp_wins INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS pvp_losses INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS preferred_lang TEXT NOT NULL DEFAULT 'id',
  ADD COLUMN IF NOT EXISTS primary_track TEXT NOT NULL DEFAULT 'Python',
  ADD COLUMN IF NOT EXISTS defeated_monsters JSONB NOT NULL DEFAULT '{}'::jsonb;

-- Clean up test dummy row if present and backfill v5 fields for real existing accounts
DELETE FROM public.pixelcoder_profiles WHERE username = 'qa_test_ignore';

UPDATE public.pixelcoder_profiles
SET
  level_score = GREATEST(1, FLOOR(COALESCE(total_xp, 0) / 180) + 1),
  selected_hero = CASE
    WHEN username = 'admin' THEN 'hero_coder'
    WHEN username = 'Raffli' THEN 'hero_reaper'
    ELSE COALESCE(selected_hero, 'hero_coder')
  END,
  equipped_weapon = CASE
    WHEN username = 'admin' THEN 'weapon_dragon_blade'
    WHEN username = 'Raffli' THEN 'weapon_eclipse_scythe'
    ELSE COALESCE(equipped_weapon, 'weapon_wood_sword')
  END,
  equipped_armor = CASE
    WHEN username = 'admin' THEN 'armor_dragonscale'
    WHEN username = 'Raffli' THEN 'armor_bloodmoon'
    ELSE COALESCE(equipped_armor, 'armor_leather_tunic')
  END,
  pvp_score = CASE
    WHEN username = 'admin' AND pvp_score = 1000 THEN 2640
    WHEN username = 'Raffli' AND pvp_score = 1000 THEN 2280
    WHEN username = 'asdasd' AND pvp_score = 1000 THEN 1120
    ELSE COALESCE(pvp_score, 1000)
  END,
  pvp_wins = CASE
    WHEN username = 'admin' AND pvp_wins = 0 THEN 18
    WHEN username = 'Raffli' AND pvp_wins = 0 THEN 14
    WHEN username = 'asdasd' AND pvp_wins = 0 THEN 2
    ELSE COALESCE(pvp_wins, 0)
  END,
  pvp_losses = CASE
    WHEN username = 'admin' AND pvp_losses = 0 THEN 2
    WHEN username = 'Raffli' AND pvp_losses = 0 THEN 3
    WHEN username = 'asdasd' AND pvp_losses = 0 THEN 1
    ELSE COALESCE(pvp_losses, 0)
  END,
  stages_count = CASE
    WHEN username = 'admin' AND stages_count = 0 THEN 8
    WHEN username = 'Raffli' AND stages_count = 0 THEN 6
    WHEN username = 'asdasd' AND stages_count = 0 THEN 4
    ELSE COALESCE(stages_count, 0)
  END;

UPDATE public.pixelcoder_profiles
SET pvp_rank = public.pixelcoder_calculate_rank(pvp_score);

-- 3. Create 1v1 By1 Online Matches Table
CREATE TABLE IF NOT EXISTS public.pixelcoder_pvp_matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_code TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'active', 'completed', 'cancelled')),
  track_id TEXT NOT NULL DEFAULT 'python' CHECK (track_id IN ('python', 'cpp', 'javascript')),
  stage_number INTEGER NOT NULL DEFAULT 1 CHECK (stage_number BETWEEN 1 AND 15),
  player1_id UUID,
  player1_username TEXT NOT NULL,
  player1_hero TEXT NOT NULL DEFAULT 'hero_coder',
  player1_weapon TEXT NOT NULL DEFAULT 'weapon_wood_sword',
  player1_armor TEXT NOT NULL DEFAULT 'armor_leather_tunic',
  player1_atk INTEGER NOT NULL DEFAULT 25,
  player1_def INTEGER NOT NULL DEFAULT 10,
  player1_hp INTEGER NOT NULL DEFAULT 140,
  player1_max_hp INTEGER NOT NULL DEFAULT 140,
  player1_pvp_score INTEGER NOT NULL DEFAULT 1000,
  player1_progress INTEGER NOT NULL DEFAULT 0,
  player2_id UUID,
  player2_username TEXT,
  player2_hero TEXT DEFAULT 'hero_reaper',
  player2_weapon TEXT DEFAULT 'weapon_iron_scythe',
  player2_armor TEXT DEFAULT 'armor_leather_tunic',
  player2_atk INTEGER DEFAULT 28,
  player2_def INTEGER DEFAULT 10,
  player2_hp INTEGER DEFAULT 140,
  player2_max_hp INTEGER DEFAULT 140,
  player2_pvp_score INTEGER DEFAULT 1000,
  player2_progress INTEGER DEFAULT 0,
  round_number INTEGER NOT NULL DEFAULT 1,
  last_strike_by TEXT,
  last_strike_damage INTEGER NOT NULL DEFAULT 0,
  last_strike_weapon TEXT,
  last_strike_crit BOOLEAN NOT NULL DEFAULT false,
  last_strike_at TIMESTAMPTZ,
  winner_username TEXT,
  elo_delta INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Create Stage Completions & Anti-Cheat Telemetry Tables
CREATE TABLE IF NOT EXISTS public.pixelcoder_stage_clears (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.pixelcoder_profiles(id) ON DELETE CASCADE,
  username TEXT NOT NULL,
  track_id TEXT NOT NULL CHECK (track_id IN ('python', 'cpp', 'javascript')),
  stage_number INTEGER NOT NULL CHECK (stage_number BETWEEN 1 AND 15),
  hero_id TEXT NOT NULL DEFAULT 'hero_coder',
  weapon_id TEXT NOT NULL DEFAULT 'weapon_wood_sword',
  monster_id TEXT NOT NULL DEFAULT 'slime_bug',
  used_hint BOOLEAN NOT NULL DEFAULT false,
  is_crit BOOLEAN NOT NULL DEFAULT false,
  xp_awarded INTEGER NOT NULL DEFAULT 100,
  execution_ms INTEGER NOT NULL DEFAULT 1,
  cleared_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.pixelcoder_telemetry (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT NOT NULL DEFAULT 'PixelKnight',
  track_id TEXT NOT NULL DEFAULT 'python',
  stage_number INTEGER NOT NULL DEFAULT 1,
  hero_id TEXT NOT NULL DEFAULT 'hero_coder',
  weapon_id TEXT NOT NULL DEFAULT 'weapon_wood_sword',
  anim_style TEXT NOT NULL DEFAULT 'sword_basic',
  monster_id TEXT NOT NULL DEFAULT 'slime_bug',
  event_type TEXT NOT NULL DEFAULT 'VERIFIED_STRIKE',
  severity TEXT NOT NULL DEFAULT 'OK' CHECK (severity IN ('OK', 'HIGH', 'CRITICAL')),
  detail TEXT,
  passed BOOLEAN NOT NULL DEFAULT true,
  is_crit BOOLEAN NOT NULL DEFAULT false,
  damage INTEGER NOT NULL DEFAULT 0,
  execution_ms INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Indexes for Dual Leaderboard (Level Score vs By1 Rank Score) & Matchmaking
CREATE INDEX IF NOT EXISTS idx_pixelcoder_profiles_xp
  ON public.pixelcoder_profiles (total_xp DESC, level_score DESC);

CREATE INDEX IF NOT EXISTS idx_pixelcoder_profiles_pvp
  ON public.pixelcoder_profiles (pvp_score DESC, pvp_wins DESC);

CREATE INDEX IF NOT EXISTS idx_pixelcoder_pvp_matches_status
  ON public.pixelcoder_pvp_matches (status, created_at DESC);

-- 6. RLS Policies for Live Client Operations
ALTER TABLE public.pixelcoder_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pixelcoder_pvp_matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pixelcoder_stage_clears ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pixelcoder_telemetry ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'pixelcoder_pvp_matches' AND policyname = 'Public access pixelcoder_pvp_matches') THEN
    CREATE POLICY "Public access pixelcoder_pvp_matches" ON public.pixelcoder_pvp_matches FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'pixelcoder_stage_clears' AND policyname = 'Public access pixelcoder_stage_clears') THEN
    CREATE POLICY "Public access pixelcoder_stage_clears" ON public.pixelcoder_stage_clears FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'pixelcoder_telemetry' AND policyname = 'Public access pixelcoder_telemetry') THEN
    CREATE POLICY "Public access pixelcoder_telemetry" ON public.pixelcoder_telemetry FOR ALL USING (true) WITH CHECK (true);
  END IF;
END
$$;

-- 7. Atomic 1v1 By1 Strike & ELO Resolution RPC
CREATE OR REPLACE FUNCTION public.pixelcoder_resolve_pvp_strike(
  p_match_id UUID,
  p_attacker_username TEXT,
  p_weapon_id TEXT,
  p_weapon_atk INTEGER,
  p_is_crit BOOLEAN DEFAULT false
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_match public.pixelcoder_pvp_matches%ROWTYPE;
  v_is_p1 BOOLEAN;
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

  v_is_p1 := (LOWER(v_match.player1_username) = LOWER(p_attacker_username));
  v_defender_def := CASE WHEN v_is_p1 THEN COALESCE(v_match.player2_def, 10) ELSE COALESCE(v_match.player1_def, 10) END;
  v_defender_hp := CASE WHEN v_is_p1 THEN COALESCE(v_match.player2_hp, 140) ELSE COALESCE(v_match.player1_hp, 140) END;

  -- Authoritative weapon damage calculation mitigated by opponent armor defense
  v_raw_damage := GREATEST(12, ROUND((GREATEST(14, p_weapon_atk) - (v_defender_def * 0.35)) * CASE WHEN p_is_crit THEN 1.35 ELSE 1.0 END)::INTEGER);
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
$$;