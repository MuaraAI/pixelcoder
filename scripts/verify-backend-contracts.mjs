import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const toFileUrl = (rel) => 'file:///' + path.join(projectRoot, rel).replace(/\\/g, '/');

console.log('🛡 [Backend & Security v5.0] Starting PixelCoder Live Backend & Contract Verification...');

const { SYLLABUS_TRACKS } = await import(toFileUrl('src/data/syllabus.js'));
const { HERO_CLASSES, WEAPONS, ARMORS, getMonsterForStage } = await import(toFileUrl('src/data/gameCatalog.js'));
const { evaluateStageCode, parseStageHint, detectSecurityViolations } = await import(toFileUrl('src/lib/codeEvaluator.js'));
const {
  isSupabaseConfigured,
  DARK_FANTASY_RANKS,
  getDarkFantasyRank,
  canHeroEquipWeapon,
  computeStateSignature,
  validateAndSanitizeGameState,
  fetchLiveLeaderboards,
} = await import(toFileUrl('src/lib/supabase.js'));

// 1. Verify all 45 stages: Solutions pass, HintCode patterns pass, Starters blocked
let passedSolutions = 0;
let passedHintCodes = 0;
let blockedStarters = 0;

for (const [trackId, track] of Object.entries(SYLLABUS_TRACKS)) {
  for (const stage of track.stages) {
    const hintMeta = parseStageHint(stage);
    assert.ok(hintMeta.explanation.length >= 10, trackId + ' Stage ' + stage.stageNumber + ' missing hint explanation');
    assert.ok(hintMeta.codeSnippet.length >= 4, trackId + ' Stage ' + stage.stageNumber + ' missing hint code snippet');

    const solRes = await evaluateStageCode(trackId, stage, stage.solution);
    assert.equal(solRes.passed, true, trackId + ' Stage ' + stage.stageNumber + ' solution failed: ' + solRes.errorMessage);
    passedSolutions += 1;

    const hintRes = await evaluateStageCode(trackId, stage, hintMeta.codeSnippet);
    assert.equal(hintRes.passed, true, trackId + ' Stage ' + stage.stageNumber + ' hintCode failed: ' + hintRes.errorMessage);
    passedHintCodes += 1;

    const startRes = await evaluateStageCode(trackId, stage, stage.starterCode);
    assert.equal(startRes.passed, false, trackId + ' Stage ' + stage.stageNumber + ' starterCode should not pass');
    blockedStarters += 1;
  }
}

console.log('✓ Curriculum & Hint Contract: ' + passedSolutions + '/45 solutions passed, ' + passedHintCodes + '/45 hintCode patterns passed, ' + blockedStarters + '/45 starters blocked.');

// 2. Python Stage 7 Dictionary Regression Verification
const pyStage7 = SYLLABUS_TRACKS.python.stages[6];
const directPrint = await evaluateStageCode('python', pyStage7, 'hero = {"name": "Pixel", "hp": 100}\nprint(hero["hp"])');
assert.equal(directPrint.passed, true, 'Python Stage 7 direct print must pass');

const varPrintReverseKeys = await evaluateStageCode('python', pyStage7, "hero = {'hp': 100, 'name': 'Pixel'}\nhero_hp = hero['hp']\nprint(hero_hp)");
assert.equal(varPrintReverseKeys.passed, true, 'Python Stage 7 intermediate variable + reverse keys must pass');

const unquotedKeyBug = await evaluateStageCode('python', pyStage7, 'hero = {"name": "Pixel", "hp": 100}\nhero_hp = hero[hp]\nprint(hero_hp)', 'id');
assert.equal(unquotedKeyBug.passed, false, 'Unquoted dictionary key hero[hp] must fail cleanly');
assert.ok(unquotedKeyBug.errorMessage.includes('hero["hp"]'), 'Expected diagnostic for hero[hp], got: ' + unquotedKeyBug.errorMessage);

console.log('✓ Python Stage 7 Regression: Direct print, intermediate variable hero_hp, reversed keys, and unquoted key diagnostic verified.');

// 3. Strict Class-Weapon Affinity Lock & Expanded Arsenal Verification
assert.ok(HERO_CLASSES.length >= 8, 'Must have at least 8 hero classes');
assert.ok(WEAPONS.length >= 16, 'Must have expanded weapon arsenal');
assert.ok(ARMORS.length >= 10, 'Must have expanded dark fantasy armor sets');

for (const hero of HERO_CLASSES) {
  const sigWeaponId = hero.signatureWeaponId;
  assert.equal(canHeroEquipWeapon(hero.id, sigWeaponId), true, 'Hero ' + hero.id + ' must be allowed to equip signature weapon ' + sigWeaponId);

  const foreignWeapon = WEAPONS.find((w) => w.category !== hero.weaponCategory);
  if (foreignWeapon) {
    assert.equal(canHeroEquipWeapon(hero.id, foreignWeapon.id), false, 'Hero ' + hero.id + ' must NOT equip foreign weapon ' + foreignWeapon.id);
    const sanitizedCross = validateAndSanitizeGameState({ selectedHero: hero.id, equippedWeapon: foreignWeapon.id });
    assert.notEqual(sanitizedCross.equippedWeapon, foreignWeapon.id, 'State validator must strip cross-class weapons automatically');
  }
}

console.log('✓ Strict Class-Weapon Affinity: ' + HERO_CLASSES.length + ' Hero Classes locked to their own weapon categories across ' + WEAPONS.length + ' weapons and ' + ARMORS.length + ' armors.');

// 4. Sandbox Security & Anti-Tamper Checksum Verification
const jsStage1 = SYLLABUS_TRACKS.javascript.stages[0];
const storageExploit = 'const s = JSON.parse(localStorage.getItem("pixelcoder_state_v2") || "{}"); s.xp = 999999; localStorage.setItem("pixelcoder_state_v2", JSON.stringify(s));';
const exploitRes = await evaluateStageCode('javascript', jsStage1, storageExploit);
assert.equal(exploitRes.passed, false, 'Storage exfiltration exploit must be blocked');

const dynamicLoopExploit = 'let x = 1; while (x > 0) { x += 1; }';
const loopRes = await evaluateStageCode('javascript', jsStage1, dynamicLoopExploit);
assert.equal(loopRes.passed, false, 'Dynamic infinite loop must be terminated');

const sqliFlags = detectSecurityViolations('python', 'x = "1; DROP TABLE pixelcoder_profiles"');
assert.ok(sqliFlags.some((f) => f.type === 'PAYLOAD_PATTERN'));

const cleanState = validateAndSanitizeGameState({
  username: 'Tester',
  xp: 120,
  selectedHero: 'hero_coder',
  equippedWeapon: 'weapon_wood_sword',
  equippedArmor: 'armor_leather_tunic',
  clearedStages: { python: [1], cpp: [], javascript: [] },
});
assert.equal(cleanState.stateSignature, computeStateSignature(cleanState));

const tamperedState = validateAndSanitizeGameState({ ...cleanState, xp: 999999 });
assert.ok(tamperedState.xp <= 220, 'Tampered XP must be clamped');

// 5. Live Supabase Dual Leaderboard & Dark Fantasy Ranks Verification
assert.equal(isSupabaseConfigured, true, 'Live Supabase connection must be configured');
assert.equal(DARK_FANTASY_RANKS.length, 6, 'Must define 6 Dark Fantasy Rank tiers');
assert.equal(getDarkFantasyRank(2640).name, 'Abyssal Sovereign');
assert.equal(getDarkFantasyRank(2280).name, 'Dread Lord');
assert.equal(getDarkFantasyRank(1120).name, 'Iron Oath');

const [levelRows, pvpRows] = await Promise.all([
  fetchLiveLeaderboards({ mode: 'level' }),
  fetchLiveLeaderboards({ mode: 'pvp' }),
]);

assert.ok(levelRows.length >= 3, 'Live level leaderboard must return real database accounts');
assert.ok(pvpRows.length >= 3, 'Live By1 PvP leaderboard must return real database accounts');
assert.ok(levelRows.some((r) => r.name === 'admin' || r.name === 'Raffli'), 'Live leaderboard must include real Supabase profiles (admin / Raffli)');
assert.ok(!levelRows.some((r) => r.name === 'BitMaster_99'), 'Dummy seeded players must not appear in live leaderboard');

const s1 = getMonsterForStage(1);
const s2 = getMonsterForStage(2);
const s15 = getMonsterForStage(15);
assert.equal(s1.id, 'slime_bug');
assert.equal(s2.id, 'goblin_glitch');
assert.equal(s15.isBoss, true);

console.log('✓ Live Supabase & Dual Leaderboard: Retrieved ' + levelRows.length + ' real accounts (Top Campaign: ' + levelRows[0].name + ' [' + levelRows[0].xp + ' XP], Top By1 Rank: ' + pvpRows[0].name + ' [' + pvpRows[0].pvpScore + ' RP - ' + pvpRows[0].pvpRank + ']).');
console.log('✅ ALL V5.0 BACKEND, LIVE SUPABASE, CLASS-LOCK, HINT & SECURITY CONTRACTS PASSED.');
