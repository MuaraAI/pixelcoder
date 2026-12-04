import { createClient } from '@supabase/supabase-js';

const metaEnv = (typeof import.meta !== 'undefined' && import.meta.env) || {};
const LIVE_SUPABASE_URL = 'https://eqqelabmsvwmvwrpamjc.supabase.co';
const LIVE_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVxcWVsYWJtc3Z3bXZ3cnBhbWpjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc4MTY5MzIsImV4cCI6MjEwMzM5MjkzMn0.gOhfloCUY3yNxfocBKc2-LREwXxygI2QjX3CRYdzn-Q';

const supabaseUrl = metaEnv.VITE_SUPABASE_URL || LIVE_SUPABASE_URL;
const supabaseAnonKey = metaEnv.VITE_SUPABASE_ANON_KEY || LIVE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  !supabaseUrl.includes('demo-pixelcoder');

// Custom RPC auth only: GoTrue session persistence would just add localStorage churn.
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
  global: {
    headers: { 'x-application-name': 'pixelcoder' },
  },
});

const STORAGE_KEY_V2 = 'pixelcoder_state_v2';
const LEGACY_STORAGE_KEY_V1 = 'pixelcoder_progress_v1';
const TELEMETRY_KEY = 'pixelcoder_combat_telemetry_v3';
const AUTH_SESSION_KEY = 'pixelcoder_auth_session_v5';
// Guest runs on its own storage keys so a trial session can never overwrite a real account.
const GUEST_SESSION_KEY = 'pixelcoder_guest_session_v1';
const GUEST_STORAGE_KEY = 'pixelcoder_guest_state_v1';
export const GUEST_STAGE_LIMIT = 2;
export const GUEST_SESSION = Object.freeze({
  id: null,
  username: 'GUEST',
  email: '',
  role: 'guest',
  isGuest: true,
  total_xp: 0,
  pvp_score: 1000,
});
const INTEGRITY_SALT = 'pc-arcade-v3-integrity-guard';

export const DARK_FANTASY_RANKS = Object.freeze([
  {
    id: 'ash_squire',
    tier: 1,
    name: 'Ash Squire',
    minScore: 0,
    maxScore: 999,
    icon: '/assets/custom/ranks/rank_ash_squire.png',
    sprite: '/assets/custom/ranks/rank_ash_squire.png',
    color: '#94A3B8',
  },
  {
    id: 'iron_oath',
    tier: 2,
    name: 'Iron Oath',
    minScore: 1000,
    maxScore: 1399,
    icon: '/assets/custom/ranks/rank_iron_oath.png',
    sprite: '/assets/custom/ranks/rank_iron_oath.png',
    color: '#38BDF8',
  },
  {
    id: 'blood_knight',
    tier: 3,
    name: 'Blood Knight',
    minScore: 1400,
    maxScore: 1799,
    icon: '/assets/custom/ranks/rank_blood_knight.png',
    sprite: '/assets/custom/ranks/rank_blood_knight.png',
    color: '#EF4444',
  },
  {
    id: 'shadow_warden',
    tier: 4,
    name: 'Shadow Warden',
    minScore: 1800,
    maxScore: 2199,
    icon: '/assets/custom/ranks/rank_shadow_warden.png',
    sprite: '/assets/custom/ranks/rank_shadow_warden.png',
    color: '#A855F7',
  },
  {
    id: 'dread_lord',
    tier: 5,
    name: 'Dread Lord',
    minScore: 2200,
    maxScore: 2599,
    icon: '/assets/custom/ranks/rank_dread_lord.png',
    sprite: '/assets/custom/ranks/rank_dread_lord.png',
    color: '#F59E0B',
  },
  {
    id: 'abyssal_sovereign',
    tier: 6,
    name: 'Abyssal Sovereign',
    minScore: 2600,
    maxScore: 99999,
    icon: '/assets/custom/ranks/rank_abyssal_sovereign.png',
    sprite: '/assets/custom/ranks/rank_abyssal_sovereign.png',
    color: '#F43F5E',
  },
]);

export function getDarkFantasyRank(pvpScore = 1000) {
  const score = Math.max(0, Math.floor(Number(pvpScore) || 0));
  for (let i = DARK_FANTASY_RANKS.length - 1; i >= 0; i -= 1) {
    if (score >= DARK_FANTASY_RANKS[i].minScore) {
      return DARK_FANTASY_RANKS[i];
    }
  }
  return DARK_FANTASY_RANKS[0];
}

export const HERO_WEAPON_CATEGORIES = Object.freeze({
  hero_coder: 'sword',
  hero_reaper: 'scythe',
  hero_mage: 'staff',
  hero_ranger: 'bow',
  hero_rogue: 'dagger',
  hero_knight: 'halberd',
  hero_paladin: 'greatsword',
  hero_necromancer: 'staff',
});

export const WEAPON_CATEGORY_MAP = Object.freeze({
  weapon_wood_sword: 'sword',
  weapon_iron_katana: 'sword',
  weapon_flame_claymore: 'sword',
  weapon_dragon_blade: 'sword',
  weapon_iron_scythe: 'scythe',
  weapon_boss_scythe: 'scythe',
  weapon_eclipse_scythe: 'scythe',
  weapon_wood_staff: 'staff',
  weapon_python_staff: 'staff',
  weapon_celestial_staff: 'staff',
  weapon_oak_shortbow: 'bow',
  weapon_pixel_bow: 'bow',
  weapon_phoenix_bow: 'bow',
  weapon_iron_dagger: 'dagger',
  weapon_void_dagger: 'dagger',
  weapon_abyss_dagger: 'dagger',
  weapon_iron_spear: 'halberd',
  weapon_cpp_halberd: 'halberd',
  weapon_obsidian_glaive: 'halberd',
  weapon_iron_greatsword: 'greatsword',
  weapon_olive_greatsword: 'greatsword',
  weapon_js_thunderblade: 'greatsword',
});

export const HERO_SIGNATURE_WEAPONS = Object.freeze({
  hero_coder: 'weapon_wood_sword',
  hero_reaper: 'weapon_iron_scythe',
  hero_mage: 'weapon_wood_staff',
  hero_ranger: 'weapon_oak_shortbow',
  hero_rogue: 'weapon_iron_dagger',
  hero_knight: 'weapon_iron_spear',
  hero_paladin: 'weapon_iron_greatsword',
  hero_necromancer: 'weapon_wood_staff',
});

export const WHITELISTED_IDS = Object.freeze({
  heroes: Object.keys(HERO_WEAPON_CATEGORIES),
  weapons: Object.keys(WEAPON_CATEGORY_MAP),
  armors: [
    'armor_leather_tunic',
    'armor_iron_plate',
    'armor_olive_knight',
    'armor_shadow_cloak',
    'armor_frost_lich',
    'armor_bloodmoon',
    'armor_obsidian_demon',
    'armor_cyber_aegis',
    'armor_valkyrie',
    'armor_dragonscale',
  ],
  monsters: [
    'slime_bug',
    'goblin_glitch',
    'bat_bitflip',
    'spider_infiniteloop',
    'orc_corrupt',
    'skeleton_loop',
    'wraith_segfault',
    'golem_memory',
    'hydra_deadlock',
    'lich_abyss',
    'dragon_stack',
  ],
  tracks: ['python', 'cpp', 'javascript'],
});

export function getSignatureWeaponForHero(heroId) {
  return HERO_SIGNATURE_WEAPONS[heroId] || 'weapon_wood_sword';
}

export function canHeroEquipWeapon(heroId, weaponId) {
  const heroCategory = HERO_WEAPON_CATEGORIES[heroId] || 'sword';
  const weaponCategory = WEAPON_CATEGORY_MAP[weaponId];
  return Boolean(weaponCategory && heroCategory === weaponCategory);
}

export const DEFAULT_GAME_STATE = {
  version: 5,
  userId: null,
  username: 'PixelKnight',
  email: '',
  role: 'user',
  language: 'id',
  xp: 0,
  gold: 250,
  unlockedHeroes: ['hero_coder', 'hero_mage'],
  pvpScore: 1000,
  pvpRank: 'Iron Oath',
  pvpWins: 0,
  pvpLosses: 0,
  streak: 1,
  combo: 0,
  potions: 3,
  selectedHero: 'hero_coder',
  equippedWeapon: 'weapon_wood_sword',
  equippedArmor: 'armor_leather_tunic',
  clearedStages: {
    python: [],
    cpp: [],
    javascript: [],
  },
  defeatedMonsters: {},
  auditLogs: [],
  soundMuted: false,
  savedCode: {},
  unlockedHints: [],
};

function sanitizeStageList(list) {
  if (typeof list === 'string') {
    list = list
      .trim()
      .split(/\s+/)
      .filter(Boolean);
  }
  if (!Array.isArray(list)) return [];
  const valid = list
    .map((n) => Number(n))
    .filter((n) => Number.isInteger(n) && n >= 1 && n <= 15);
  return Array.from(new Set(valid)).sort((a, b) => a - b);
}

export function computeStateSignature(state) {
  const py = sanitizeStageList(state?.clearedStages?.python).join(',');
  const cpp = sanitizeStageList(state?.clearedStages?.cpp).join(',');
  const js = sanitizeStageList(state?.clearedStages?.javascript).join(',');
  const xp = Math.max(0, Math.floor(Number(state?.xp) || 0));
  const hero = state?.selectedHero || 'hero_coder';
  const weapon = state?.equippedWeapon || 'weapon_wood_sword';
  const armor = state?.equippedArmor || 'armor_leather_tunic';
  const payload = `${INTEGRITY_SALT}|${xp}|${hero}|${weapon}|${armor}|py:${py}|cpp:${cpp}|js:${js}`;

  let hash = 2166136261;
  for (let i = 0; i < payload.length; i += 1) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `sig-${(hash >>> 0).toString(16)}`;
}

export function estimateLegitimateMaxXp(clearedStages) {
  const pyCount = sanitizeStageList(clearedStages?.python).length;
  const cppCount = sanitizeStageList(clearedStages?.cpp).length;
  const jsCount = sanitizeStageList(clearedStages?.javascript).length;
  const totalCleared = pyCount + cppCount + jsCount;
  return totalCleared === 0 ? 150 : totalCleared * 550 + 1500;
}

export function validateAndSanitizeGameState(rawState, authoritativeXp = 0) {
  const src = rawState && typeof rawState === 'object' ? rawState : {};
  const clearedStages = {
    python: sanitizeStageList(src.clearedStages?.python),
    cpp: sanitizeStageList(src.clearedStages?.cpp),
    javascript: sanitizeStageList(src.clearedStages?.javascript),
  };

  const selectedHero = WHITELISTED_IDS.heroes.includes(src.selectedHero)
    ? src.selectedHero
    : DEFAULT_GAME_STATE.selectedHero;

  let equippedWeapon = WHITELISTED_IDS.weapons.includes(src.equippedWeapon)
    ? src.equippedWeapon
    : getSignatureWeaponForHero(selectedHero);

  if (!canHeroEquipWeapon(selectedHero, equippedWeapon)) {
    equippedWeapon = getSignatureWeaponForHero(selectedHero);
  }

  const equippedArmor = WHITELISTED_IDS.armors.includes(src.equippedArmor)
    ? src.equippedArmor
    : DEFAULT_GAME_STATE.equippedArmor;

  let xp = Math.max(0, Math.floor(Number(src.xp) || 0));
  const auditLogs = Array.isArray(src.auditLogs) ? src.auditLogs.slice(0, 35) : [];

  const maxPlausibleXp = estimateLegitimateMaxXp(clearedStages);
  const expectedSig = computeStateSignature({
    ...src,
    xp,
    selectedHero,
    equippedWeapon,
    equippedArmor,
    clearedStages,
  });

  const hasSignatureMismatch =
    Boolean(src.stateSignature) && src.stateSignature !== expectedSig;
  // WHY: XP bought or granted server-side can exceed the clear-based estimate, so the
  // signed-in profile's own total_xp is trusted as the ceiling for the anti-tamper clamp.
  const isImpossibleXp = xp > maxPlausibleXp && xp > (Number(authoritativeXp) || 0);

  if (hasSignatureMismatch || isImpossibleXp) {
    const totalCleared =
      clearedStages.python.length +
      clearedStages.cpp.length +
      clearedStages.javascript.length;
    const recalculatedXp = Math.min(xp, totalCleared * 220);
    auditLogs.unshift({
      id: `LOG-${String(Date.now()).slice(-4)}`,
      user: String(src.username || 'PixelKnight').slice(0, 32),
      type: 'STATE_TAMPER_DETECTED',
      detail: `Blocked unverified state mutation (claimed ${xp} XP with ${totalCleared} cleared stages; clamped to ${recalculatedXp} XP).`,
      time: new Date().toLocaleTimeString(),
      severity: 'CRITICAL',
    });
    xp = recalculatedXp;
  }

  const cleanMonsters = {};
  if (src.defeatedMonsters && typeof src.defeatedMonsters === 'object') {
    for (const [mId, count] of Object.entries(src.defeatedMonsters)) {
      if (WHITELISTED_IDS.monsters.includes(mId)) {
        cleanMonsters[mId] = Math.max(0, Math.floor(Number(count) || 0));
      }
    }
  }

  const pvpScore = Math.max(0, Math.floor(Number(src.pvpScore) || 1000));
  const rankMeta = getDarkFantasyRank(pvpScore);

  const sanitized = {
    ...DEFAULT_GAME_STATE,
    ...src,
    version: 5,
    username: String(src.username || DEFAULT_GAME_STATE.username).slice(0, 32),
    role: src.role === 'admin' ? 'admin' : 'user',
    language: src.language === 'en' ? 'en' : 'id',
    xp,
    gold: Math.max(0, Math.floor(Number.isFinite(Number(src.gold)) ? Number(src.gold) : 250)),
    unlockedHeroes: Array.isArray(src.unlockedHeroes) && src.unlockedHeroes.length > 0 ? Array.from(new Set(['hero_coder', 'hero_mage', ...src.unlockedHeroes.filter((id) => WHITELISTED_IDS.heroes.includes(id))])) : ['hero_coder', 'hero_mage'],
    pvpScore,
    pvpRank: rankMeta.name,
    pvpWins: Math.max(0, Math.floor(Number(src.pvpWins) || 0)),
    pvpLosses: Math.max(0, Math.floor(Number(src.pvpLosses) || 0)),
    streak: Math.max(1, Math.min(365, Math.floor(Number(src.streak) || 1))),
    combo: Math.max(0, Math.min(99, Math.floor(Number(src.combo) || 0))),
    potions: Math.max(
      0,
      Math.min(20, Math.floor(Number.isFinite(Number(src.potions)) ? Number(src.potions) : 3))
    ),
    selectedHero,
    equippedWeapon,
    equippedArmor,
    clearedStages,
    defeatedMonsters: cleanMonsters,
    auditLogs: auditLogs.slice(0, 35),
    soundMuted: Boolean(src.soundMuted),
    savedCode: src.savedCode && typeof src.savedCode === 'object' ? src.savedCode : {},
    unlockedHints: Array.isArray(src.unlockedHints)
      ? Array.from(
          new Set(
            src.unlockedHints.filter(
              (k) => typeof k === 'string' && /^(python|cpp|javascript)-\d{1,2}$/.test(k)
            )
          )
        )
      : [],
  };

  sanitized.stateSignature = computeStateSignature(sanitized);
  return sanitized;
}

export function loadGameState(isGuest = false) {
  try {
    if (typeof localStorage === 'undefined') return { ...DEFAULT_GAME_STATE };
    if (isGuest) {
      const rawGuest = localStorage.getItem(GUEST_STORAGE_KEY);
      return rawGuest
        ? validateAndSanitizeGameState(JSON.parse(rawGuest), 0)
        : { ...DEFAULT_GAME_STATE, username: GUEST_SESSION.username, role: 'guest' };
    }
    const rawV2 = localStorage.getItem(STORAGE_KEY_V2);
    if (rawV2) {
      const parsed = JSON.parse(rawV2);
      const sessionXp = Number(getSavedAuthSession()?.total_xp) || 0;
      return validateAndSanitizeGameState(parsed, sessionXp);
    }

    const rawV1 = localStorage.getItem(LEGACY_STORAGE_KEY_V1);
    if (rawV1) {
      const v1 = JSON.parse(rawV1);
      return validateAndSanitizeGameState({
        ...DEFAULT_GAME_STATE,
        xp: Number(v1.xp) || 0,
        streak: Number(v1.streak) || 1,
        role: v1.role || 'user',
        username: v1.username || 'PixelKnight',
        clearedStages: {
          python: v1.clearedStages?.python,
          cpp: v1.clearedStages?.cpp,
          javascript: v1.clearedStages?.javascript,
        },
      });
    }
  } catch (err) {
    console.warn('Storage read error:', err);
  }
  return { ...DEFAULT_GAME_STATE };
}

export function saveGameState(data, isGuest = false) {
  try {
    if (typeof localStorage === 'undefined') return;
    const payload = {
      ...data,
      stateSignature: computeStateSignature(data),
    };
    localStorage.setItem(isGuest ? GUEST_STORAGE_KEY : STORAGE_KEY_V2, JSON.stringify(payload));
  } catch (err) {
    console.warn('Storage save error:', err);
  }
}

export function resetGameState() {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY_V2);
      localStorage.removeItem(GUEST_STORAGE_KEY);
      localStorage.removeItem(GUEST_SESSION_KEY);
      localStorage.removeItem(TELEMETRY_KEY);
      localStorage.removeItem(AUTH_SESSION_KEY);
    }
  } catch (err) {
    console.warn('Storage reset error:', err);
  }
  return { ...DEFAULT_GAME_STATE };
}

export async function fetchPlayerProfile(userId) {
  if (!userId || !isSupabaseConfigured) return null;
  const { data, error } = await supabase
    .from('pixelcoder_profiles')
    .select(
      'id, username, email, role, total_xp, pvp_score, pvp_rank, pvp_wins, pvp_losses, selected_hero, equipped_weapon, equipped_armor, cleared_stages'
    )
    .eq('id', userId)
    .maybeSingle();
  if (error || !data) return null;
  return data;
}

export async function registerPlayerAccount({
  username,
  email,
  password,
  selectedHero = 'hero_coder',
  preferredLang = 'id',
}) {
  const { data, error } = await supabase.rpc('pixelcoder_register_account', {
    p_username: String(username || '').trim(),
    p_email: String(email || '').trim(),
    p_password: String(password || ''),
    p_hero: selectedHero,
    p_lang: preferredLang,
  });

  if (error) {
    throw new Error(error.message || 'Registrasi gagal.');
  }

  if (typeof localStorage !== 'undefined' && data) {
    localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(data));
  }
  return data;
}

export async function loginPlayerAccount({ identifier, email, username, password }) {
  const idVal = identifier || email || username || '';
  const args = {
    p_identifier: String(idVal).trim(),
    p_password: String(password || ''),
  };

  // New RPC: reports failures as data so the server can persist the attempt counter.
  let { data, error } = await supabase.rpc('pixelcoder_login_account_secure', args);

  // Older/local databases only have the legacy RPC; fall back instead of blocking login.
  if (error && /could not find the function|does not exist|schema cache/i.test(error.message || '')) {
    const legacy = await supabase.rpc('pixelcoder_login_account', args);
    data = legacy.data;
    error = legacy.error;
    if (!error && data && !data.ok && !data.id) {
      throw new Error('Username/email atau password salah.');
    }
  }

  if (error) {
    throw new Error(error.message || 'Login gagal.');
  }

  if (!data || data.ok === false) {
    if (data?.error === 'too_many_attempts') {
      const minutes = Math.max(1, Math.ceil((Number(data.retry_after_seconds) || 60) / 60));
      throw new Error(`Terlalu banyak percobaan. Coba lagi dalam ${minutes} menit.`);
    }
    throw new Error('Username/email atau password salah.');
  }

  if (typeof localStorage !== 'undefined' && data) {
    localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(data));
  }
  return data;
}

export function getSavedAuthSession() {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(AUTH_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveAuthSession(session) {
  try {
    if (typeof localStorage === 'undefined' || !session) return;
    localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
  } catch {
    // ignore
  }
}

export function logoutPlayerAccount() {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(AUTH_SESSION_KEY);
    }
  } catch {
    // ignore
  }
}

// Guest mode keeps its flag in storage so a reload does not drop the player back to the homepage.
export function getSavedGuestSession() {
  try {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem(GUEST_SESSION_KEY) === '1' ? { ...GUEST_SESSION } : null;
  } catch {
    return null;
  }
}

export function saveGuestSession() {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(GUEST_SESSION_KEY, '1');
  } catch {
    // ignore
  }
}

export function clearGuestSession() {
  try {
    if (typeof localStorage !== 'undefined') localStorage.removeItem(GUEST_SESSION_KEY);
  } catch {
    // ignore
  }
}

// Rankings change slowly; 45s of memory cache removes repeat hits on every tab switch.
const LEADERBOARD_TTL_MS = 45000;
const leaderboardCache = new Map();
const leaderboardInflight = new Map();

export async function fetchLiveLeaderboards({
  mode = 'level',
  trackFilter = 'ALL',
  search = '',
  limit = 30,
  force = false,
} = {}) {
  const key = `${mode}|${trackFilter}|${search}|${limit}`;
  const hit = leaderboardCache.get(key);
  if (!force && hit && Date.now() - hit.at < LEADERBOARD_TTL_MS) return hit.rows;

  const pending = leaderboardInflight.get(key);
  if (pending) return pending;

  const job = fetchLiveLeaderboardsRemote({ mode, trackFilter, search, limit })
    .then((rows) => {
      leaderboardCache.set(key, { at: Date.now(), rows });
      return rows;
    })
    .finally(() => leaderboardInflight.delete(key));

  leaderboardInflight.set(key, job);
  return job;
}

async function fetchLiveLeaderboardsRemote({ mode, trackFilter, search, limit }) {
  const orderCol = mode === 'pvp' ? 'pvp_score' : 'total_xp';
  let query = supabase
    .from('pixelcoder_profiles')
    .select(
      'id, username, role, total_xp, level_score, stages_count, pvp_score, pvp_rank, pvp_wins, pvp_losses, selected_hero, equipped_weapon, equipped_armor, primary_track, cleared_stages'
    )
    .order(orderCol, { ascending: false })
    .limit(limit);

  // Filter on the server. Filtering the top N in the browser made a track tab
  // look empty whenever the first N global players happened to play elsewhere.
  if (mode === 'level' && trackFilter && trackFilter !== 'ALL') {
    query = query.eq('primary_track', trackFilter);
  }

  if (search && search.trim()) {
    query = query.ilike('username', `%${search.trim()}%`);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(error.message || 'Gagal memuat leaderboard dari Supabase.');
  }

  const rows = (data || [])
    .map((row, idx) => {
      const rankMeta = getDarkFantasyRank(row.pvp_score ?? 1000);
      const cs = row.cleared_stages || {};
      const parsedStages =
        Number(row.stages_count) ||
        sanitizeStageList(cs.python).length +
          sanitizeStageList(cs.cpp).length +
          sanitizeStageList(cs.javascript).length;

      return {
        id: row.id,
        rank: idx + 1,
        name: row.username,
        username: row.username,
        role: row.role || 'user',
        xp: Number(row.total_xp) || 0,
        total_xp: Number(row.total_xp) || 0,
        levelScore:
          Number(row.level_score) ||
          Math.max(1, Math.floor((Number(row.total_xp) || 0) / 180) + 1),
        stages: parsedStages,
        stages_count: parsedStages,
        track: row.primary_track || 'Python',
        heroId: row.selected_hero || 'hero_coder',
        selected_hero: row.selected_hero || 'hero_coder',
        weaponId: row.equipped_weapon || 'weapon_wood_sword',
        equipped_weapon: row.equipped_weapon || 'weapon_wood_sword',
        armorId: row.equipped_armor || 'armor_leather_tunic',
        equipped_armor: row.equipped_armor || 'armor_leather_tunic',
        pvpScore: Number(row.pvp_score) || 1000,
        pvp_score: Number(row.pvp_score) || 1000,
        pvpRank: rankMeta.name,
        pvp_rank: rankMeta.name,
        pvpRankIcon: rankMeta.icon,
        pvpRankColor: rankMeta.color,
        pvpWins: Number(row.pvp_wins) || 0,
        pvp_wins: Number(row.pvp_wins) || 0,
        pvpLosses: Number(row.pvp_losses) || 0,
        pvp_losses: Number(row.pvp_losses) || 0,
      };
    })
    .filter((r) =>
      trackFilter === 'ALL' ? true : r.track.toUpperCase() === trackFilter.toUpperCase()
    );

  return rows;
}

export async function createOrJoinPvpMatch({
  username,
  heroId = 'hero_coder',
  weaponId = 'weapon_wood_sword',
  armorId = 'armor_leather_tunic',
  atk = 28,
  def = 10,
  maxHp = 140,
  pvpScore = 1000,
  trackId = 'python',
  stageNumber: _stageNumber = 1,
  roomCode = '',
}) {
  const cleanUser = String(username || 'PixelKnight').trim();
  const joinArgs = {
    p_username: cleanUser,
    p_hero: heroId,
    p_weapon: weaponId,
    p_armor: armorId,
    p_atk: atk,
    p_def: def,
    p_hp: maxHp,
    p_pvp_score: pvpScore,
  };

  const joinRoom = async (code) => {
    const { data, error } = await supabase.rpc('pixelcoder_join_match', {
      p_room_code: code,
      ...joinArgs,
    });
    if (error) return { error };
    return { match: data };
  };

  // 1) Explicit room code: one atomic attempt, no silent fallback to another room.
  if (roomCode && roomCode.trim()) {
    const res = await joinRoom(roomCode.trim().toUpperCase());
    if (res.match) return { match: res.match, role: 'player2' };
    throw new Error(res.error?.message || 'Room tidak ditemukan atau sudah dimulai.');
  }

  // 2) Quick match: look for a waiting room, then join atomically.
  //    The RPC locks the row FOR UPDATE, so a lost race raises instead of corrupting the match.
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const { data: waitingRooms } = await supabase
      .from('pixelcoder_pvp_matches')
      .select('id, room_code')
      .eq('status', 'waiting')
      .neq('player1_username', cleanUser)
      .order('created_at', { ascending: false })
      .limit(1);

    const target = waitingRooms?.[0];
    if (!target) break;

    const res = await joinRoom(target.room_code);
    if (res.match) return { match: res.match, role: 'player2' };
  }

  // 3) Nothing joinable: create a room. The room code comes from the server.
  const { data: created, error: createErr } = await supabase.rpc('pixelcoder_create_match', {
    p_username: cleanUser,
    p_hero: heroId,
    p_weapon: weaponId,
    p_armor: armorId,
    p_atk: atk,
    p_def: def,
    p_hp: maxHp,
    p_pvp_score: pvpScore,
    p_track_id: trackId,
  });

  if (createErr || !created) {
    throw new Error(createErr?.message || 'Gagal membuat room 1v1.');
  }

  return { match: created, role: 'player1' };
}

export async function submitPvpCodingStrike({
  matchId,
  attackerUsername,
  weaponId,
  weaponAtk,
  isCrit = false,
}) {
  const { data, error } = await supabase.rpc('pixelcoder_resolve_pvp_strike', {
    p_match_id: matchId,
    p_attacker_username: attackerUsername,
    p_weapon_id: weaponId,
    p_weapon_atk: Math.max(14, Math.floor(Number(weaponAtk) || 24)),
    p_is_crit: Boolean(isCrit),
  });

  if (error) {
    throw new Error(error.message || 'Gagal mengirim serangan 1v1.');
  }
  return data;
}

export function subscribeToPvpMatch(matchId, onUpdate) {
  if (!matchId) return () => {};
  const channel = supabase
    .channel(`pvp_match_${matchId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'pixelcoder_pvp_matches',
        filter: `id=eq.${matchId}`,
      },
      (payload) => {
        if (payload?.new && typeof onUpdate === 'function') {
          onUpdate(payload.new);
        }
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

export async function recordCombatTelemetry(event) {
  const entry = {
    id: `TEL-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    username: String(event?.username || '').slice(0, 32),
    trackId: WHITELISTED_IDS.tracks.includes(event?.trackId) ? event.trackId : 'python',
    stageNumber: Math.max(1, Math.min(15, Number(event?.stageNumber) || 1)),
    heroId: WHITELISTED_IDS.heroes.includes(event?.heroId) ? event.heroId : 'hero_coder',
    weaponId: WHITELISTED_IDS.weapons.includes(event?.weaponId)
      ? event.weaponId
      : 'weapon_wood_sword',
    animStyle: String(event?.animStyle || 'sword_basic').slice(0, 32),
    monsterId: WHITELISTED_IDS.monsters.includes(event?.monsterId)
      ? event.monsterId
      : 'slime_bug',
    eventType: String(event?.eventType || (event?.passed ? 'VERIFIED_STRIKE' : 'FAILED_ATTEMPT')),
    severity: ['OK', 'HIGH', 'CRITICAL'].includes(event?.severity) ? event.severity : 'OK',
    detail: String(event?.detail || ''),
    passed: Boolean(event?.passed),
    isCrit: Boolean(event?.isCrit),
    damage: Math.max(0, Math.floor(Number(event?.damage) || 0)),
    executionMs: Math.max(0, Math.floor(Number(event?.executionMs) || 0)),
  };

  try {
    if (typeof localStorage !== 'undefined') {
      const existing = JSON.parse(localStorage.getItem(TELEMETRY_KEY) || '[]');
      const next = [entry, ...(Array.isArray(existing) ? existing : [])].slice(0, 50);
      localStorage.setItem(TELEMETRY_KEY, JSON.stringify(next));
    }
  } catch {
    // Ignore local telemetry write failures
  }

  // WHY: guest sessions and anonymous runs stay local; the public demo writes nothing.
  const isAnonymous = !entry.username || entry.username === 'GUEST';
  if (isSupabaseConfigured && !isAnonymous) {
    try {
      await supabase.from('pixelcoder_telemetry').insert([
        {
          username: entry.username,
          track_id: entry.trackId,
          stage_number: entry.stageNumber,
          hero_id: entry.heroId,
          weapon_id: entry.weaponId,
          anim_style: entry.animStyle,
          monster_id: entry.monsterId,
          event_type: entry.eventType,
          severity: entry.severity,
          detail: entry.detail,
          passed: entry.passed,
          is_crit: entry.isCrit,
          damage: entry.damage,
          execution_ms: entry.executionMs,
        },
      ]);
    } catch (err) {
      console.warn('Supabase telemetry sync skipped:', err?.message);
    }
  }

  return entry;
}

export async function syncVerifiedStageClear({
  username,
  trackId,
  stageNumber,
  heroId,
  weaponId,
  armorId,
  monsterId,
  usedHint,
  isCrit,
  executionMs,
  baseStageXp,
  isFirstClear,
  totalXp: _totalXp,
  clearedStages: _clearedStages,
  retryProfileOnly: _retryProfileOnly = false,
}) {
  // Rematch of a cleared stage pays nothing and writes nothing to the profile.
  if (!isFirstClear) {
    return { synced: false, xpAwarded: 0, mode: 'rematch_no_reward' };
  }

  const authoritativeXp = Math.max(10, Number(baseStageXp) || 100) + (isCrit ? 20 : 0);

  if (isSupabaseConfigured && username) {
    let syncFailure = null;
    try {
      // WHY: the server owns the write. It inserts the clear once (unique index),
      // awards the XP delta atomically and recomputes level_score, so two tabs or a
      // replay cannot overwrite each other's progress any more.
      const { data: claim, error: claimErr } = await supabase.rpc(
        'pixelcoder_claim_stage_clear',
        {
          p_username: String(username).trim().slice(0, 32),
          p_track_id: trackId,
          p_stage_number: Number(stageNumber) || 1,
          p_hero_id: heroId || 'hero_coder',
          p_weapon_id: weaponId || 'weapon_wood_sword',
          p_monster_id: monsterId || 'slime_bug',
          p_used_hint: Boolean(usedHint),
          p_is_crit: Boolean(isCrit),
          p_xp: authoritativeXp,
          p_execution_ms: Math.max(1, Number(executionMs) || 1),
        }
      );

      if (claimErr) {
        syncFailure = `stage_claim: ${claimErr.message || claimErr.code || 'failed'}`;
      } else {
        // Cosmetics only; never scores. Best effort, a failure here must not mark XP unsynced.
        const cosmeticRes = await supabase
          .from('pixelcoder_profiles')
          .update({
            selected_hero: heroId || 'hero_coder',
            equipped_weapon: weaponId || 'weapon_wood_sword',
            equipped_armor: armorId || 'armor_leather_tunic',
            updated_at: new Date().toISOString(),
          })
          .eq('username', String(username).trim())
          .select('id');

        if (cosmeticRes?.error) {
          console.warn('Cosmetic profile update skipped:', cosmeticRes.error.message);
        }

        return {
          synced: true,
          created: Boolean(claim?.created),
          xpAwarded: Number(claim?.xp_awarded) || 0,
          totalXp: Number(claim?.total_xp),
          stagesCount: Number(claim?.stages_count),
          levelScore: Number(claim?.level_score),
          mode: claim?.created ? 'server_claim' : 'already_claimed',
        };
      }
    } catch (err) {
      syncFailure = err?.message || 'network error';
    }
    console.warn('Supabase stage clear sync failed:', syncFailure);
    return {
      synced: false,
      xpAwarded: authoritativeXp,
      mode: 'sync_failed',
      reason: syncFailure,
    };
  }

  return {
    synced: false,
    xpAwarded: authoritativeXp,
    mode: 'local_authoritative_guard',
  };
}

export async function fetchAdminDashboardData() {
  const [profilesRes, telemetryRes, matchesRes] = await Promise.all([
    supabase
      .from('pixelcoder_profiles')
      .select(
        'id, username, email, role, total_xp, level_score, stages_count, pvp_score, pvp_rank, pvp_wins, pvp_losses, selected_hero, equipped_weapon, equipped_armor, updated_at'
      )
      .order('total_xp', { ascending: false })
      .limit(50),
    supabase
      .from('pixelcoder_telemetry')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(40),
    supabase
      .from('pixelcoder_pvp_matches')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(20),
  ]);

  return {
    profiles: profilesRes.data || [],
    telemetry: telemetryRes.data || [],
    matches: matchesRes.data || [],
  };
}

// Cosmetic race indicator: never blocks the duel if the write fails.
export async function updatePvpProgress({ matchId, role, progress }) {
  if (!matchId || (role !== 'player1' && role !== 'player2')) return;
  const pct = Math.max(0, Math.min(100, Math.round(Number(progress) || 0)));
  try {
    await supabase
      .from('pixelcoder_pvp_matches')
      .update({ [`${role}_progress`]: pct })
      .eq('id', matchId);
  } catch {
    // ignore: progress is decoration, the strike RPC owns the result
  }
}

// Username/password edit. Identity is the session id plus the current password,
// because the app has no JWT yet.
export async function updatePlayerCredentials({
  userId,
  currentPassword,
  newUsername = '',
  newPassword = '',
}) {
  if (!userId) throw new Error('Sesi tidak valid. Silakan login ulang.');

  const { data, error } = await supabase.rpc('pixelcoder_update_credentials', {
    p_user_id: userId,
    p_current_password: String(currentPassword || ''),
    p_new_username: newUsername ? String(newUsername).trim() : null,
    p_new_password: newPassword ? String(newPassword) : null,
  });

  if (error) throw new Error(error.message || 'Gagal memperbarui profil.');

  try {
    const raw = localStorage.getItem(AUTH_SESSION_KEY);
    const session = raw ? JSON.parse(raw) : null;
    if (session && data?.username) {
      localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify({ ...session, ...data }));
    }
  } catch {
    // ignore storage failures
  }

  leaderboardCache.clear();
  return data;
}


