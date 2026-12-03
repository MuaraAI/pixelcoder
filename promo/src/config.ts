// Single source of truth: language, palette, catalog data, copy, timing, audio.
// Change LANG to 'en' to switch the whole video to English.

export type Lang = 'id' | 'en';

export const LANG: Lang = 'id';

export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;

/** Short cut (user request): 60s. Set to 120 for the long cut; scene seconds scale up. */
export const TARGET_SECONDS = 60;
export const TRANSITION_FRAMES = 12;

/** Placeholder — replace with the real landing URL. */
export const LANDING_URL = 'pixelcode.muaraai.com';

/** Badge copy for the real-site screenshots. */
export const SITE_BADGE: Record<Lang, string> = { id: 'SITUS ASLI', en: 'REAL SITE' };

/* ------------------------------------------------------------------ palette */
export const C = {
  bg: '#0B0F19',
  panel: '#141B2D',
  slot: '#1E293B',
  code: '#090D16',
  border: '#334155',
  borderHi: '#94A3B8',
  ink: '#F8FAFC',
  muted: '#94A3B8',
  lime: '#A3E635',
  gold: '#FACC15',
  crimson: '#F43F5E',
  cyan: '#22D3EE',
  violet: '#A855F7',
  shadow: '#05080F',
} as const;

/* ------------------------------------------------------------ catalog (code) */
// Mirrors src/data/gameCatalog.js of the game. Code wins over docs.
export const RARITY = {
  common: { label: 'BIASA', border: '#64748B', text: '#CBD5E1', bg: '#1E293B' },
  rare: { label: 'LANGKA', border: '#38BDF8', text: '#38BDF8', bg: '#0C2D48' },
  epic: { label: 'EPIK', border: '#A855F7', text: '#C084FC', bg: '#2E1065' },
  legendary: { label: 'LUAR BIASA', border: '#FACC15', text: '#FACC15', bg: '#3B2308' },
  mythic: { label: 'MITIK', border: '#F43F5E', text: '#FB7185', bg: '#3B0A1E' },
} as const;

export type RarityKey = keyof typeof RARITY;

export const RANKS = [
  { id: 'ash_squire', name: 'Ash Squire', min: 0, color: '#94A3B8' },
  { id: 'iron_oath', name: 'Iron Oath', min: 1000, color: '#38BDF8' },
  { id: 'blood_knight', name: 'Blood Knight', min: 1400, color: '#EF4444' },
  { id: 'shadow_warden', name: 'Shadow Warden', min: 1800, color: '#A855F7' },
  { id: 'dread_lord', name: 'Dread Lord', min: 2200, color: '#F59E0B' },
  { id: 'abyssal_sovereign', name: 'Abyssal Sovereign', min: 2600, color: '#F43F5E' },
] as const;

export type Hero = {
  id: string;
  name: string;
  role: string;
  accent: string;
  weapon: string;
  weaponName: string;
  rarity: RarityKey;
};

export const HEROES: Hero[] = [
  { id: 'hero_coder', name: 'Syntax Swordsman', role: 'Pedang', accent: '#22D3EE', weapon: 'weapon_wood_sword', weaponName: 'Starter Wood Blade', rarity: 'common' },
  { id: 'hero_mage', name: 'Python Sage', role: 'Tongkat', accent: '#3B82F6', weapon: 'weapon_python_staff', weaponName: 'Pythonic Arcane Staff', rarity: 'rare' },
  { id: 'hero_ranger', name: 'Regex Ranger', role: 'Busur', accent: '#FACC15', weapon: 'weapon_pixel_bow', weaponName: 'Regex Longbow', rarity: 'epic' },
  { id: 'hero_knight', name: 'Systems Knight', role: 'Tombak', accent: '#A3E635', weapon: 'weapon_cpp_halberd', weaponName: 'Pointer Iron Halberd', rarity: 'epic' },
  { id: 'hero_paladin', name: 'Dawn Paladin', role: 'Pedang Besar', accent: '#FACC15', weapon: 'weapon_olive_greatsword', weaponName: 'Brutalist Greatsword', rarity: 'epic' },
  { id: 'hero_rogue', name: 'Void Rogue', role: 'Belati', accent: '#A855F7', weapon: 'weapon_void_dagger', weaponName: 'Twin Void Daggers', rarity: 'epic' },
  { id: 'hero_necromancer', name: 'Abyss Necromancer', role: 'Tongkat', accent: '#22D3EE', weapon: 'weapon_celestial_staff', weaponName: 'Celestial Meteor Scepter', rarity: 'legendary' },
  { id: 'hero_reaper', name: 'Kernel Reaper', role: 'Sabit', accent: '#F43F5E', weapon: 'weapon_eclipse_scythe', weaponName: 'Eclipse Soul Harvester', rarity: 'legendary' },
];

export const MONSTERS = [
  { id: 'slime_bug', name: 'Syntax Slime', hp: 60 },
  { id: 'goblin_glitch', name: 'Null Goblin', hp: 95 },
  { id: 'bat_bitflip', name: 'Bit-Flip Bat', hp: 120 },
  { id: 'spider_infiniteloop', name: 'Infinite-Loop Spider', hp: 150 },
  { id: 'orc_corrupt', name: 'Corrupted Orc', hp: 195 },
  { id: 'skeleton_loop', name: 'Loop Skeleton', hp: 230 },
  { id: 'wraith_segfault', name: 'Segfault Wraith', hp: 265 },
  { id: 'golem_memory', name: 'Memory-Leak Golem', hp: 310 },
  { id: 'hydra_deadlock', name: 'Deadlock Hydra', hp: 390 },
  { id: 'lich_abyss', name: 'Abyssal Lich', hp: 440 },
  { id: 'dragon_stack', name: 'Stack-Overflow Dragon', hp: 700 },
] as const;

export const TRACKS = [
  { id: 'python', label: 'PYTHON', color: '#22D3EE' },
  { id: 'cpp', label: 'C++', color: '#A3E635' },
  { id: 'javascript', label: 'JAVASCRIPT', color: '#FACC15' },
] as const;

/* -------------------------------------------------------------------- copy */
// Every number here is taken from the game source, not from a brief:
// 45 stages (3 tracks x 15), 8 heroes, 22 weapons, 10 armors, 11 monsters,
// 6 PvP ranks, gold = 20 + 6*stage, hint = 20 + 10*stage, level = floor(xp/180)+1.
const idCopy = {
  hook: {
    kicker: 'CODING RPG · LANGSUNG DI BROWSER',
    title: 'PIXELCODER',
    tagline: 'Tulis kode, tebas bug, naik pangkat.',
    stats: [
      { v: '45', l: 'STAGE' },
      { v: '3', l: 'BAHASA' },
      { v: '8', l: 'HERO' },
      { v: '22', l: 'SENJATA' },
      { v: '11', l: 'MONSTER' },
      { v: '6', l: 'PANGKAT' },
    ],
    note: 'Gratis di browser · akun wajib, tanpa mode tamu',
  },
  howto: {
    kicker: 'CARA MAIN',
    title: 'TIGA LANGKAH',
    steps: [
      { n: '01', t: 'Buat akun', d: 'Username + password. Tanpa mode tamu.' },
      { n: '02', t: 'Pilih jalur', d: 'Python, C++, atau JavaScript — 15 stage per jalur.' },
      { n: '03', t: 'Tulis kode = serang', d: 'Stage lolos, monster tumbang, XP dan gold masuk.' },
    ],
    foot: 'Satu akun, tiga jalur, 45 stage.',
  },
  tracks: {
    kicker: 'KURIKULUM',
    title: '3 JALUR · 45 STAGE',
    desc: 'Tiap stage punya konsep, starter code, dan checklist pengecekan sendiri. XP 100 di stage 1 sampai 500 di boss.',
    samples: [
      { track: 'python', lines: ['Variables & Print', 'Numbers & Casting', 'Operators & Booleans', 'Boss: Stack-Overflow Dragon'] },
      { track: 'cpp', lines: ['Syntax & Cout', 'Types & Arithmetic', 'Operators & Expressions', 'Boss: Stack-Overflow Dragon'] },
      { track: 'javascript', lines: ['Console, Let & Const', 'Template Literals', 'Arrow Functions', 'Boss: Stack-Overflow Dragon'] },
    ],
    foot: 'Semua jalur ditutup boss yang sama: Stack-Overflow Dragon, 952 HP.',
  },
  editor: {
    kicker: 'EDITOR',
    path: '/play',
    bullets: [
      'Editor Python langsung di layar battle',
      'Checklist per stage, bukan cuma output',
      'Kode lolos = serangan meluncur',
    ],
    title: 'KODE LANGSUNG DI GAME',
    desc: 'Editor menempel di layar battle. Tiap stage punya checklist sendiri, bukan cuma satu output.',
    checks: ['hero_name = "Aria"', 'hero_level = 1', 'print(hero_name)', 'print(hero_level)'],
    checkTitle: 'CHECKLIST · STAGE 1',
    goldTitle: 'EKONOMI HINT',
    goldRows: [
      { k: 'HADIAH STAGE 5', v: '50 G', c: 'lime' },
      { k: 'HARGA HINT STAGE 5', v: '70 G', c: 'gold' },
      { k: 'RUMUS', v: 'reward 20+6n · hint 20+10n', c: 'muted' },
    ],
    note: 'Hint selalu lebih mahal dari hadiah stage, jadi nggak bisa di-farm.',
  },
  overworld: {
    kicker: 'OVERWORLD',
    path: '/play',
    bullets: ['Jalan pakai WASD atau panah', 'NPC kasih konteks sebelum stage', '45 stage di tiga jalur'],
    title: 'JELAJAH & NPC',
    desc: 'Jalan pakai WASD, tekan [E] untuk bicara. NPC kasih konteks sebelum stage berikutnya.',
    prompt: '[E] Bicara',
    npc: 'Sage Eldrin · Guru Kode',
    dialog: 'Kode adalah pedangmu. Tulis benar, pedang itu menebas.',
    npc2: 'Blacksmith Torin · Pandai Besi',
    zone: 'EMERALD WILDWOOD',
    controls: ['W A S D · jalan', 'E · bicara', 'ESC · menu'],
  },
  battle: {
    kicker: 'BATTLE',
    title: 'GILIRAN & KOMBO',
    desc: 'Kode benar = serangan. Kombo menambah 5% damage per giliran, maksimal 40%. Crit 1.5× damage.',
    rows: [
      { name: 'Syntax Slime', stage: 'STAGE 1', hp: 60 },
      { name: 'Memory-Leak Golem', stage: 'STAGE 8', hp: 436 },
      { name: 'Stack-Overflow Dragon', stage: 'STAGE 15', hp: 952 },
    ],
    fail: 'Kode salah: HP hero berkurang. KO membuatmu balik dengan 30% HP.',
    xp: 'XP 100–500, hanya untuk clear pertama. Tanding ulang = 0 XP, 0 gold.',
    youTag: 'KAMU',
    hpTag: 'HP MONSTER',
  },
  heroes: {
    kicker: 'HERO & SENJATA',
    path: '/play',
    bullets: ['8 hero, 22 senjata, 10 zirah', 'Unlock pakai XP atau gold', 'Bestiary 11 monster'],
    title: '8 HERO · 22 SENJATA',
    desc: 'Tiap hero punya kelas senjata sendiri plus bonus stat. Unlock pakai XP atau gold, level tiap 180 XP.',
    rarityNote: 'Common → Rare → Epic → Legendary',
    weaponTag: 'SENJATA',
  },
  pvp: {
    kicker: 'DUEL BY1',
    path: '/arena',
    bullets: ['Duel 1v1 langsung di browser', 'Kode lolos duluan yang menyerang', 'Menang +32 ELO, kalah −20'],
    title: 'SIAPA CEPAT, DIA NYERANG',
    desc: 'Duel 1v1: kode yang lolos duluan langsung menyerang. Menang +32 ELO, kalah −20.',
    ready: 'READY',
    fight: 'FIGHT!',
    you: 'KAMU',
    rival: 'LAWAN',
    win: '+32 ELO',
    lose: '−20 ELO',
    ranksTag: '6 PANGKAT ARENA',
  },
  live: {
    no: 'GAMEPLAY ASLI',
    title: 'DI BROWSER',
    crit: 'SERANGAN MASUK',
    badge: 'REKAMAN LANGSUNG',
    urlTag: 'PIXELCODE.MUARAAI.COM',
  },
  dashboard: {
    kicker: 'PROGRES',
    path: '/dashboard',
    bullets: ['XP, gold, rank, progres jalur', 'Username & password bisa diganti', 'Riwayat duel tersimpan'],
    title: 'DASHBOARD & PERINGKAT',
    desc: 'XP, gold, rank, progres per jalur, dan riwayat duel di satu halaman. Username dan password bisa diubah dari profil.',
    statLabels: ['XP', 'GOLD', 'RANK', 'STAGE'],
    board: 'PERINGKAT ARENA',
    boardRows: [
      { name: 'AbyssalOne', score: 2680 },
      { name: 'NullPointer', score: 2410 },
      { name: 'You', score: 2280 },
      { name: 'regex_goblin', score: 1940 },
    ],
    trackTitle: 'PROGRES PER JALUR',
    accountTitle: 'AKUN',
    accountRows: ['Username bisa diganti', 'Password bisa diganti', 'Sesi wajib login'],
  },
  leaderboard: {
    kicker: 'PERINGKAT',
    path: '/leaderboard',
    bullets: ['Peringkat arena dan campaign', 'Filter per jalur belajar', 'Cari username langsung'],
    title: 'PAPAN PERINGKAT',
    desc: 'Top 50 pemain, arena dan campaign, dihitung dari data live.',
  },
  cta: {
    title: 'PIXELCODER',
    tagline: 'Gratis di browser. Akun wajib, tanpa mode tamu.',
    button: 'MULAI SEKARANG',
    small: 'TANPA INSTALL · 3 BAHASA',
    urlLabel: 'MAIN GRATIS',
  },
};

const enCopy: typeof idCopy = {
  hook: {
    kicker: 'CODING RPG · RIGHT IN YOUR BROWSER',
    title: 'PIXELCODER',
    tagline: 'Write code, slay bugs, climb the ranks.',
    stats: [
      { v: '45', l: 'STAGES' },
      { v: '3', l: 'LANGUAGES' },
      { v: '8', l: 'HEROES' },
      { v: '22', l: 'WEAPONS' },
      { v: '11', l: 'MONSTERS' },
      { v: '6', l: 'RANKS' },
    ],
    note: 'Free in your browser · account required, no guest mode',
  },
  howto: {
    kicker: 'HOW TO PLAY',
    title: 'THREE STEPS',
    steps: [
      { n: '01', t: 'Create an account', d: 'Username + password. No guest mode.' },
      { n: '02', t: 'Pick a track', d: 'Python, C++, or JavaScript — 15 stages each.' },
      { n: '03', t: 'Code to strike', d: 'Pass the stage, drop the monster, bank XP and gold.' },
    ],
    foot: 'One account, three tracks, 45 stages.',
  },
  tracks: {
    kicker: 'CURRICULUM',
    title: '3 TRACKS · 45 STAGES',
    desc: 'Every stage ships its own concept, starter code and check list. 100 XP at stage 1 up to 500 at the boss.',
    samples: [
      { track: 'python', lines: ['Variables & Print', 'Numbers & Casting', 'Operators & Booleans', 'Boss: Stack-Overflow Dragon'] },
      { track: 'cpp', lines: ['Syntax & Cout', 'Types & Arithmetic', 'Operators & Expressions', 'Boss: Stack-Overflow Dragon'] },
      { track: 'javascript', lines: ['Console, Let & Const', 'Template Literals', 'Arrow Functions', 'Boss: Stack-Overflow Dragon'] },
    ],
    foot: 'Every track ends on the same boss: Stack-Overflow Dragon, 952 HP.',
  },
  editor: {
    kicker: 'EDITOR',
    path: '/play',
    bullets: [
      'Python editor right on the battle screen',
      'Per-stage checklist, not a single output',
      'Passing code fires the strike',
    ],
    title: 'CODE INSIDE THE GAME',
    desc: 'The editor sits in the battle screen. Every stage has its own check list, not a single output.',
    checks: ['hero_name = "Aria"', 'hero_level = 1', 'print(hero_name)', 'print(hero_level)'],
    checkTitle: 'CHECKLIST · STAGE 1',
    goldTitle: 'HINT ECONOMY',
    goldRows: [
      { k: 'STAGE 5 REWARD', v: '50 G', c: 'lime' },
      { k: 'STAGE 5 HINT', v: '70 G', c: 'gold' },
      { k: 'FORMULA', v: 'reward 20+6n · hint 20+10n', c: 'muted' },
    ],
    note: 'A hint always costs more than the stage pays, so it can never be farmed.',
  },
  overworld: {
    kicker: 'OVERWORLD',
    path: '/play',
    bullets: ['Walk with WASD or the arrow keys', 'NPCs set up the next stage', '45 stages across three tracks'],
    title: 'EXPLORE & TALK',
    desc: 'Walk with WASD, press [E] to talk. NPCs give context before the next stage.',
    prompt: '[E] Talk',
    npc: 'Sage Eldrin · Code Mentor',
    dialog: 'Your code is your blade. Write it right and the blade cuts.',
    npc2: 'Blacksmith Torin · Blacksmith',
    zone: 'EMERALD WILDWOOD',
    controls: ['W A S D · walk', 'E · talk', 'ESC · menu'],
  },
  battle: {
    kicker: 'BATTLE',
    title: 'TURNS & COMBOS',
    desc: 'Right code = strike. Combos add 5% damage per turn, up to 40%. Crits deal 1.5x.',
    rows: [
      { name: 'Syntax Slime', stage: 'STAGE 1', hp: 60 },
      { name: 'Memory-Leak Golem', stage: 'STAGE 8', hp: 436 },
      { name: 'Stack-Overflow Dragon', stage: 'STAGE 15', hp: 952 },
    ],
    fail: 'Wrong code: your hero loses HP. A knockout sends you back with 30% HP.',
    xp: '100–500 XP, first clear only. Refights pay 0 XP and 0 gold.',
    youTag: 'YOU',
    hpTag: 'MONSTER HP',
  },
  heroes: {
    kicker: 'HEROES & WEAPONS',
    path: '/play',
    bullets: ['8 heroes, 22 weapons, 10 armors', 'Unlock with XP or gold', 'Bestiary of 11 monsters'],
    title: '8 HEROES · 22 WEAPONS',
    desc: 'Each hero owns a weapon class plus stat bonuses. Unlock with XP or gold, one level every 180 XP.',
    rarityNote: 'Common → Rare → Epic → Legendary',
    weaponTag: 'WEAPON',
  },
  pvp: {
    kicker: 'BY1 DUEL',
    path: '/arena',
    bullets: ['1v1 duel straight in the browser', 'First passing code lands the hit', 'Win +32 ELO, lose −20'],
    title: 'FIRST TO FINISH STRIKES',
    desc: '1v1 duel: the first code to pass lands the hit. Win +32 ELO, lose −20.',
    ready: 'READY',
    fight: 'FIGHT!',
    you: 'YOU',
    rival: 'RIVAL',
    win: '+32 ELO',
    lose: '−20 ELO',
    ranksTag: '6 ARENA RANKS',
  },
  live: {
    no: 'REAL GAMEPLAY',
    title: 'IN THE BROWSER',
    crit: 'STRIKE LANDS',
    badge: 'LIVE CAPTURE',
    urlTag: 'PIXELCODE.MUARAAI.COM',
  },
  dashboard: {
    kicker: 'PROGRESS',
    path: '/dashboard',
    bullets: ['XP, gold, rank, per-track progress', 'Username and password editable', 'Duel history kept on the profile'],
    title: 'DASHBOARD & RANKS',
    desc: 'XP, gold, rank, per-track progress and duel history on one page. Username and password can be changed from the profile.',
    statLabels: ['XP', 'GOLD', 'RANK', 'STAGE'],
    board: 'ARENA LEADERBOARD',
    boardRows: [
      { name: 'AbyssalOne', score: 2680 },
      { name: 'NullPointer', score: 2410 },
      { name: 'You', score: 2280 },
      { name: 'regex_goblin', score: 1940 },
    ],
    trackTitle: 'PROGRESS BY TRACK',
    accountTitle: 'ACCOUNT',
    accountRows: ['Username can change', 'Password can change', 'Login always required'],
  },
  leaderboard: {
    kicker: 'RANKS',
    path: '/leaderboard',
    bullets: ['Arena and campaign standings', 'Filter by learning track', 'Search any username'],
    title: 'LEADERBOARD',
    desc: 'Top 50 players, arena and campaign, straight from live data.',
  },
  cta: {
    title: 'PIXELCODER',
    tagline: 'Free in your browser. Account required, no guest mode.',
    button: 'PLAY NOW',
    small: 'NO INSTALL · 3 LANGUAGES',
    urlLabel: 'PLAY FREE',
  },
};

export const COPY = { id: idCopy, en: enCopy };
export const T = COPY[LANG];

/* ------------------------------------------------------------------ timing */
// Scene seconds sum to TARGET_SECONDS + the transition overlap, so the edit
// lands on exactly TARGET_SECONDS * FPS frames.
export const SCENES = [
  { id: 'hook', seconds: 5.0 },
  { id: 'howto', seconds: 5.5 },
  { id: 'tracks', seconds: 5.5 },
  { id: 'editor', seconds: 6.0 },
  { id: 'overworld', seconds: 5.5 },
  { id: 'armory', seconds: 5.5 },
  { id: 'arena', seconds: 5.5 },
  { id: 'leaderboard', seconds: 5.5 },
  { id: 'live', seconds: 7.0 },
  { id: 'dashboard', seconds: 5.5 },
  { id: 'cta', seconds: 3.5 },
] as const;

export type SceneId = (typeof SCENES)[number]['id'];

const rawFrames = SCENES.map((s) => Math.round(s.seconds * FPS));
const overlapTotal = (SCENES.length - 1) * TRANSITION_FRAMES;
const wantedSum = TARGET_SECONDS * FPS + overlapTotal;
const haveSum = rawFrames.reduce((a, b) => a + b, 0);
rawFrames[rawFrames.length - 1] += wantedSum - haveSum;

export const TOTAL_FRAMES = wantedSum - overlapTotal;

export type SceneTiming = { id: SceneId; from: number; duration: number };

export const TIMELINE: SceneTiming[] = (() => {
  const out: SceneTiming[] = [];
  let cursor = 0;
  SCENES.forEach((scene, i) => {
    out.push({ id: scene.id, from: cursor, duration: rawFrames[i] });
    cursor += rawFrames[i] - TRANSITION_FRAMES;
  });
  return out;
})();

export const sceneAt = (id: SceneId): SceneTiming => {
  const found = TIMELINE.find((s) => s.id === id);
  if (!found) throw new Error('unknown scene ' + id);
  return found;
};

/* --------------------------------------------------------------- presenter */
// Mascot caption: a hero sprite plus one short line, never a voice-over.
export const PRESENTER_COPY = {
  id: {
    hook: 'Mulai dari nol sampai boss.',
    howto: 'Akun dulu, baru main.',
    tracks: '45 stage, 3 bahasa.',
    // Site-tour scenes show the real screenshot and carry their own copy, so the
    // mascot stays off them and never covers the product shot.
  },
  en: {
    hook: 'From zero to the final boss.',
    howto: 'Account first, then play.',
    tracks: '45 stages, 3 languages.',
    // Site-tour scenes carry their own copy.
  },
} as const;

export const PRESENTER: Partial<Record<SceneId, string>> = PRESENTER_COPY[LANG];

/* ------------------------------------------------------------------- audio */
/** Set false to render a silent cut without touching the audio files. */
export const AUDIO_ENABLED = true;

export const AUDIO = {
  bgm: 'audio/bgm.wav',
  bgmVolume: 0.34,
  bgmFadeInSeconds: 1.5,
  bgmFadeOutSeconds: 2.5,
  sfxVolume: 0.6,
};

/** No narration: the edit explains itself on screen. SFX only. */
export const VOICEOVER: [] = [];

/** SFX cues in scene-local seconds. Files live in public/audio/sfx/. */
export const SFX: { file: string; scene: SceneId; atSeconds: number; volume?: number }[] = [
  { file: 'sfx-impact.wav', scene: 'hook', atSeconds: 0.08, volume: 0.45 },
  { file: 'sfx-powerup.wav', scene: 'hook', atSeconds: 2.2, volume: 0.32 },
  { file: 'sfx-whoosh.wav', scene: 'howto', atSeconds: 0.05, volume: 0.28 },
  { file: 'sfx-step.wav', scene: 'howto', atSeconds: 0.7, volume: 0.25 },
  { file: 'sfx-step.wav', scene: 'howto', atSeconds: 1.6, volume: 0.25 },
  { file: 'sfx-step.wav', scene: 'howto', atSeconds: 2.5, volume: 0.25 },
  { file: 'sfx-whoosh.wav', scene: 'tracks', atSeconds: 0.05, volume: 0.28 },
  { file: 'sfx-coin.wav', scene: 'tracks', atSeconds: 1.7, volume: 0.3 },
  { file: 'sfx-whoosh.wav', scene: 'editor', atSeconds: 0.05, volume: 0.28 },
  { file: 'sfx-type.wav', scene: 'editor', atSeconds: 0.8, volume: 0.22 },
  { file: 'sfx-crit.wav', scene: 'editor', atSeconds: 2.3, volume: 0.32 },
  { file: 'sfx-whoosh.wav', scene: 'overworld', atSeconds: 0.05, volume: 0.28 },
  { file: 'sfx-step.wav', scene: 'overworld', atSeconds: 0.8, volume: 0.22 },
  { file: 'sfx-blink.wav', scene: 'overworld', atSeconds: 1.7, volume: 0.28 },
  { file: 'sfx-whoosh.wav', scene: 'armory', atSeconds: 0.05, volume: 0.28 },
  { file: 'sfx-coin.wav', scene: 'armory', atSeconds: 1.2, volume: 0.3 },
  { file: 'sfx-powerup.wav', scene: 'armory', atSeconds: 2.4, volume: 0.3 },
  { file: 'sfx-whoosh.wav', scene: 'arena', atSeconds: 0.05, volume: 0.28 },
  { file: 'sfx-countdown.wav', scene: 'arena', atSeconds: 0.9, volume: 0.4 },
  { file: 'sfx-slash.wav', scene: 'arena', atSeconds: 2.3, volume: 0.42 },
  { file: 'sfx-whoosh.wav', scene: 'leaderboard', atSeconds: 0.05, volume: 0.28 },
  { file: 'sfx-coin.wav', scene: 'leaderboard', atSeconds: 1.6, volume: 0.3 },
  { file: 'sfx-whoosh.wav', scene: 'dashboard', atSeconds: 0.05, volume: 0.28 },
  { file: 'sfx-coin.wav', scene: 'dashboard', atSeconds: 1.3, volume: 0.3 },
  { file: 'sfx-victory.wav', scene: 'dashboard', atSeconds: 2.6, volume: 0.3 },
  { file: 'sfx-powerup.wav', scene: 'cta', atSeconds: 0.5, volume: 0.34 },
  { file: 'sfx-victory.wav', scene: 'cta', atSeconds: 1.3, volume: 0.3 },
];
