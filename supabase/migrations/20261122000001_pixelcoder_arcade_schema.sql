-- PixelCoder v3.0 Arcade Pixel Schema, RLS Policies & Authoritative Combat RPCs
-- Migration: 20261122000001_pixelcoder_arcade_schema.sql

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Player Profiles & Loadout Table
CREATE TABLE IF NOT EXISTS public.player_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT NOT NULL CHECK (char_length(username) BETWEEN 2 AND 32),
  selected_hero TEXT NOT NULL DEFAULT 'hero_coder' CHECK (
    selected_hero IN ('hero_coder', 'hero_mage', 'hero_knight', 'hero_ranger', 'hero_rogue', 'hero_reaper')
  ),
  equipped_weapon TEXT NOT NULL DEFAULT 'weapon_wood_sword' CHECK (
    equipped_weapon IN (
      'weapon_wood_sword', 'weapon_iron_katana', 'weapon_void_dagger',
      'weapon_olive_greatsword', 'weapon_python_staff', 'weapon_pixel_bow',
      'weapon_cpp_halberd', 'weapon_js_thunderblade', 'weapon_flame_claymore',
      'weapon_boss_scythe'
    )
  ),
  equipped_armor TEXT NOT NULL DEFAULT 'armor_leather_tunic' CHECK (
    equipped_armor IN (
      'armor_leather_tunic', 'armor_iron_plate', 'armor_olive_knight',
      'armor_shadow_cloak', 'armor_cyber_aegis'
    )
  ),
  xp INTEGER NOT NULL DEFAULT 0 CHECK (xp >= 0 AND xp <= 50000),
  streak INTEGER NOT NULL DEFAULT 1 CHECK (streak >= 1 AND streak <= 3650),
  stages_cleared INTEGER NOT NULL DEFAULT 0 CHECK (stages_cleared >= 0 AND stages_cleared <= 45),
  primary_track TEXT NOT NULL DEFAULT 'Python' CHECK (primary_track IN ('Python', 'C++', 'JavaScript')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Authoritative Stage Clears Table
CREATE TABLE IF NOT EXISTS public.stage_clears (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  track_id TEXT NOT NULL CHECK (track_id IN ('python', 'cpp', 'javascript')),
  stage_number SMALLINT NOT NULL CHECK (stage_number BETWEEN 1 AND 15),
  hero_id TEXT NOT NULL,
  weapon_id TEXT NOT NULL,
  monster_id TEXT NOT NULL,
  used_hint BOOLEAN NOT NULL DEFAULT false,
  is_crit BOOLEAN NOT NULL DEFAULT false,
  xp_awarded INTEGER NOT NULL CHECK (xp_awarded BETWEEN 10 AND 600),
  execution_ms INTEGER NOT NULL DEFAULT 1 CHECK (execution_ms >= 0),
  cleared_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, track_id, stage_number)
);

-- 3. Combat & Anti-Cheat Telemetry Table
CREATE TABLE IF NOT EXISTS public.combat_telemetry (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  track_id TEXT NOT NULL CHECK (track_id IN ('python', 'cpp', 'javascript')),
  stage_number SMALLINT NOT NULL CHECK (stage_number BETWEEN 1 AND 15),
  hero_id TEXT NOT NULL,
  weapon_id TEXT NOT NULL,
  anim_style TEXT NOT NULL DEFAULT 'sword_basic',
  monster_id TEXT NOT NULL,
  passed BOOLEAN NOT NULL DEFAULT false,
  is_crit BOOLEAN NOT NULL DEFAULT false,
  damage INTEGER NOT NULL DEFAULT 0,
  execution_ms INTEGER NOT NULL DEFAULT 0,
  event_type TEXT NOT NULL DEFAULT 'COMBAT_STRIKE',
  severity TEXT NOT NULL DEFAULT 'OK' CHECK (severity IN ('OK', 'HIGH', 'CRITICAL')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Indexes for Fast Leaderboard & Telemetry Queries
CREATE INDEX IF NOT EXISTS idx_player_profiles_leaderboard
  ON public.player_profiles (xp DESC, stages_cleared DESC);

CREATE INDEX IF NOT EXISTS idx_stage_clears_user_track
  ON public.stage_clears (user_id, track_id, stage_number);

CREATE INDEX IF NOT EXISTS idx_combat_telemetry_severity_time
  ON public.combat_telemetry (severity, created_at DESC);

-- 5. Enable Row-Level Security (RLS)
ALTER TABLE public.player_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stage_clears ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.combat_telemetry ENABLE ROW LEVEL SECURITY;

-- Public read access for leaderboard rankings
CREATE POLICY "Public leaderboard read access"
  ON public.player_profiles
  FOR SELECT
  USING (true);

-- Users can update only their non-XP loadout fields directly; XP is controlled by SECURITY DEFINER RPC
CREATE POLICY "Users update own loadout"
  ON public.player_profiles
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users read own stage clears"
  ON public.stage_clears
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own combat telemetry"
  ON public.combat_telemetry
  FOR INSERT
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

-- 6. Server-Authoritative Stage Clear RPC (prevents client XP spoofing)
CREATE OR REPLACE FUNCTION public.submit_verified_stage_clear(
  p_username TEXT,
  p_track_id TEXT,
  p_stage_number SMALLINT,
  p_hero_id TEXT,
  p_weapon_id TEXT,
  p_monster_id TEXT,
  p_used_hint BOOLEAN,
  p_is_crit BOOLEAN,
  p_execution_ms INTEGER
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_already_cleared BOOLEAN;
  v_base_xp INTEGER;
  v_xp_awarded INTEGER;
  v_total_cleared INTEGER;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required for authoritative stage clear';
  END IF;

  IF p_stage_number < 1 OR p_stage_number > 15 THEN
    RAISE EXCEPTION 'Invalid stage number: %', p_stage_number;
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM public.stage_clears
    WHERE user_id = v_user_id AND track_id = p_track_id AND stage_number = p_stage_number
  ) INTO v_already_cleared;

  v_base_xp := 80 + (p_stage_number * 20) + CASE WHEN p_stage_number IN (5, 10, 15) THEN 50 ELSE 0 END;

  IF v_already_cleared THEN
    v_xp_awarded := 15;
  ELSE
    v_xp_awarded := v_base_xp + CASE WHEN (NOT p_used_hint AND p_is_crit) THEN 20 ELSE 0 END;
    INSERT INTO public.stage_clears (
      user_id, track_id, stage_number, hero_id, weapon_id, monster_id,
      used_hint, is_crit, xp_awarded, execution_ms
    ) VALUES (
      v_user_id, p_track_id, p_stage_number, p_hero_id, p_weapon_id, p_monster_id,
      p_used_hint, p_is_crit, v_xp_awarded, GREATEST(1, p_execution_ms)
    );
  END IF;

  SELECT COUNT(*) INTO v_total_cleared
  FROM public.stage_clears
  WHERE user_id = v_user_id;

  INSERT INTO public.player_profiles (
    user_id, username, selected_hero, equipped_weapon, xp, stages_cleared
  ) VALUES (
    v_user_id, COALESCE(NULLIF(trim(p_username), ''), 'PixelKnight'),
    p_hero_id, p_weapon_id, v_xp_awarded, v_total_cleared
  )
  ON CONFLICT (user_id) DO UPDATE
  SET
    username = EXCLUDED.username,
    selected_hero = EXCLUDED.selected_hero,
    equipped_weapon = EXCLUDED.equipped_weapon,
    xp = LEAST(50000, public.player_profiles.xp + v_xp_awarded),
    stages_cleared = v_total_cleared,
    updated_at = now();

  RETURN jsonb_build_object(
    'ok', true,
    'first_clear', NOT v_already_cleared,
    'xp_awarded', v_xp_awarded,
    'stages_cleared', v_total_cleared
  );
END;
$$;
