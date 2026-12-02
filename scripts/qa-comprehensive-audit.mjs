// PixelCoder v5.0 QA/QC Comprehensive Audit Test Suite
// Authored by Asep - QA/QC Specialist
import fs from 'fs';
import {
  HERO_CLASSES,
  WEAPONS,
  ARMORS,
  MONSTERS,
  PVP_RANKS,
  canHeroEquipWeapon,
  getMonsterForStage,
  getBiomeForStage,
  getHeroStats,
  getPvpRankInfo
} from '../src/data/gameCatalog.js';
import { SYLLABUS_TRACKS } from '../src/data/syllabus.js';
import { getLocalizedStage, buildNpcDialogues } from '../src/data/syllabusTranslations.js';
import { parseStageHint, evaluateStageCode, detectSecurityViolations } from '../src/lib/codeEvaluator.js';
import { createCombatAnimatorState, triggerCombatEvent } from '../src/lib/combatAnimator.js';
import { getStageBackdropTheme } from '../src/lib/stageBackdrops.js';

let passedChecks = 0;
let totalChecks = 0;
const failures = [];

function assert(condition, testName, details = '') {
  totalChecks++;
  if (condition) {
    passedChecks++;
    console.log(`  ✓ [PASS] ${testName}`);
  } else {
    failures.push({ testName, details });
    console.error(`  ✗ [FAIL] ${testName}: ${details}`);
  }
}

console.log('====================================================================');
console.log('  PIXELCODER v5.0 QA/QC COMPREHENSIVE AUDIT & VERIFICATION SUITE');
console.log('  Inspector: Asep (QA/QC Specialist)');
console.log('====================================================================\n');

// ----------------------------------------------------
// TEST SUITE 1: WEAPON STYLES & DEDICATED ANIMATIONS (DELTA-TIME V5)
// ----------------------------------------------------
console.log('[SUITE 1] Weapon Animation Archetypes & Delta-Time Calibrations');
const expectedStyles = [
  'sword_basic',
  'katana_iaijutsu',
  'claymore_flame',
  'dragon_blade_ult',
  'scythe_basic',
  'scythe_boomerang',
  'scythe_eclipse_ult',
  'staff_basic',
  'staff_arcane',
  'staff_celestial_ult',
  'bow_basic',
  'bow_volley',
  'bow_phoenix_ult',
  'dagger_basic',
  'dagger_blink',
  'dagger_abyss_ult',
  'halberd_basic',
  'halberd_thrust',
  'halberd_glaive_ult',
  'greatsword_slam',
  'blade_thunder'
];

expectedStyles.forEach(style => {
  const matchingWeapons = WEAPONS.filter(w => w.animStyle === style);
  assert(matchingWeapons.length > 0, `Weapon archetype registered: ${style}`);
});

// Test trigger combat event & delta-time duration
expectedStyles.slice(0, 10).forEach(style => {
  const dummyWeapon = WEAPONS.find(w => w.animStyle === style);
  const heroStats = {
    hero: HERO_CLASSES[0],
    weapon: dummyWeapon,
    armor: ARMORS[0],
    atk: 25,
    def: 10,
    crit: 0.1
  };
  const animState = createCombatAnimatorState();
  const trigger = {
    id: 'trig_' + style,
    type: 'attack',
    damage: 45,
    isCrit: false,
    attackerStats: heroStats
  };
  triggerCombatEvent(animState, trigger, heroStats);
  assert(animState.mode === 'attack' && animState.animStyle === style, `Trigger initializes ${style} attack mode`);
  assert(animState.actionDurationSec >= 0.5 && animState.actionDurationSec <= 2.5, `Calibrated delta-time duration for ${style} (${animState.actionDurationSec}s)`);
});

// ----------------------------------------------------
// TEST SUITE 2: HERO CLASS DIVERSITY & STRICT CLASS-LOCKED WEAPONS
// ----------------------------------------------------
console.log('\n[SUITE 2] Hero Classes & Strict Class-Locked Weapons');
assert(HERO_CLASSES.length >= 8, `Hero pool expanded to 8 distinct classes (Actual: ${HERO_CLASSES.length})`);

// Verify each hero only equips their own category
HERO_CLASSES.forEach(hero => {
  const category = hero.weaponCategory;
  const validWeapons = WEAPONS.filter(w => w.category === category);
  const invalidWeapons = WEAPONS.filter(w => w.category !== category);

  assert(validWeapons.length >= 2, `${hero.name} has at least 2 weapons in category "${category}"`);
  
  // Can equip matching category
  const canEquipOwn = canHeroEquipWeapon(hero.id, validWeapons[0].id);
  assert(canEquipOwn === true, `${hero.name} can equip matching weapon (${validWeapons[0].name})`);

  // Blocked from cross-category equip
  if (invalidWeapons.length > 0) {
    const canEquipForeign = canHeroEquipWeapon(hero.id, invalidWeapons[0].id);
    assert(canEquipForeign === false, `${hero.name} blocked from foreign weapon (${invalidWeapons[0].name})`);
  }
});

// ----------------------------------------------------
// TEST SUITE 3: ARMORS & MYTHIC DRAGON ARMOR
// ----------------------------------------------------
console.log('\n[SUITE 3] Armor Catalog & Mythic Dragon Armor');
assert(ARMORS.length >= 10, `Armor catalog expanded to 10 armors (Actual: ${ARMORS.length})`);
const dragonArmor = ARMORS.find(a => a.id === 'armor_dragonscale');
assert(Boolean(dragonArmor), 'Dragonscale Sovereign Plate exists in ARMORS catalog');
if (dragonArmor) {
  assert(dragonArmor.def >= 80, `Dragon Armor provides high endgame defense (${dragonArmor.def} DEF)`);
  assert(dragonArmor.rarity === 'mythic', 'Dragon Armor is classified as Mythic rarity');
}

// ----------------------------------------------------
// TEST SUITE 4: STAGE PROGRESSION & DARK FANTASY BACKDROPS
// ----------------------------------------------------
console.log('\n[SUITE 4] Stage Progression & Dynamic Backdrops (Stages 1-15)');
const bd1 = getStageBackdropTheme(1);
assert(bd1.zone_id.includes('Hutan Rimba') || bd1.zone_en.includes('Wildwood'), 'Stage 1 backdrop is Emerald Jungle / Rimba');
assert(bd1.castleScale === 0, 'Stage 1 has no castle visible');

const bd2 = getStageBackdropTheme(2);
assert(bd2.zone_id.includes('Hutan Gelap') || bd2.zone_en.includes('Darkwood'), 'Stage 2 backdrop is Dark Shrouded Forest');

const bd4 = getStageBackdropTheme(4);
assert(bd4.castleMode === 'distant', 'Stage 4 shows distant dark fantasy castle on horizon');

const bd7 = getStageBackdropTheme(7);
assert(bd7.castleMode === 'approach' && bd7.castleScale >= 0.7, 'Stage 7 approaches the dark castle outskirts');

const bd10 = getStageBackdropTheme(10);
assert(bd10.castleMode === 'gates', 'Stage 10 reaches outer castle gates & walls');

const bd13 = getStageBackdropTheme(13);
assert(bd13.isInterior === true, 'Stage 13 is inside the gothic citadel hall');

const bd15 = getStageBackdropTheme(15);
assert(bd15.castleMode === 'throne', 'Stage 15 is the Obsidian Dragon Throne Sanctum');

// ----------------------------------------------------
// TEST SUITE 5: 1V1 PVP ARENA & DARK FANTASY RANKS
// ----------------------------------------------------
console.log('\n[SUITE 5] 1v1 PvP Dark Fantasy Ranks & Icons');
assert(PVP_RANKS.length === 6, 'PvP contains exactly 6 Dark Fantasy rank tiers');
const rankIds = PVP_RANKS.map(r => r.id);
assert(rankIds.includes('ash_squire'), 'Tier 1 rank: Ash Squire');
assert(rankIds.includes('iron_oath'), 'Tier 2 rank: Iron Oath');
assert(rankIds.includes('blood_knight'), 'Tier 3 rank: Blood Knight');
assert(rankIds.includes('shadow_warden'), 'Tier 4 rank: Shadow Warden');
assert(rankIds.includes('dread_lord'), 'Tier 5 rank: Dread Lord');
assert(rankIds.includes('abyssal_sovereign'), 'Tier 6 rank: Abyssal Sovereign (Apex)');

// Check rank calculation
assert(getPvpRankInfo(500).id === 'ash_squire', '500 RP maps to Ash Squire');
assert(getPvpRankInfo(1500).id === 'blood_knight', '1500 RP maps to Blood Knight');
assert(getPvpRankInfo(3000).id === 'abyssal_sovereign', '3000 RP maps to Abyssal Sovereign');

// ----------------------------------------------------
// TEST SUITE 6: NPC DIALOGUES & BILINGUAL SUPPORT (EN & ID)
// ----------------------------------------------------
console.log('\n[SUITE 6] NPC Mentors & Bilingual Curriculum (EN & ID)');
const st1 = SYLLABUS_TRACKS.python.stages[0];
const locSt1 = getLocalizedStage(st1, 'python', 'id');
const mon1 = getMonsterForStage(1);
const npcDialogs = buildNpcDialogues(locSt1, mon1, 'id');
assert(Boolean(npcDialogs && npcDialogs.mentor && npcDialogs.mentor.pages.length > 0), 'Stage 1 generates valid NPC Mentor dialogue pages');
assert(npcDialogs.mentor.speaker === 'Sage Eldrin', 'NPC Mentor is Sage Eldrin');
assert(Boolean(npcDialogs.blacksmith && npcDialogs.blacksmith.speaker === 'Pandai Besi Torin'), 'NPC Blacksmith Torin is available for armor & weapon advice');
assert(Boolean(npcDialogs.oracle && npcDialogs.oracle.speaker === 'Oracle Lyra'), 'NPC Oracle Lyra is available for battle scouting');

// Localization check across all 45 stages
let locFailures = 0;
for (const trackId of ['python', 'cpp', 'javascript']) {
  SYLLABUS_TRACKS[trackId].stages.forEach(st => {
    const locId = getLocalizedStage(st, trackId, 'id');
    const locEn = getLocalizedStage(st, trackId, 'en');
    if (!locId.title || !locEn.title || !locId.theoryExplanation || !locEn.theoryExplanation) {
      locFailures++;
    }
  });
}
assert(locFailures === 0, 'All 45 stages provide complete Indonesian and English translations');

// ----------------------------------------------------
// TEST SUITE 7: PYTHON STAGE 7 DICTIONARY REGRESSION AUDIT
// ----------------------------------------------------
console.log('\n[SUITE 7] Python Stage 7 Dictionary Regression & Diagnostics');

async function runStage7Tests() {
  const pyStage7 = SYLLABUS_TRACKS.python.stages[6];

  // Test 7.1: Standard double quotes solution
  const res1 = await evaluateStageCode('python', pyStage7, 'hero = {"name": "Pixel", "hp": 100}\nprint(hero["hp"])', 'id');
  assert(res1.passed === true, 'Stage 7: Standard double quotes solution passes');

  // Test 7.2: Single quotes solution
  const res2 = await evaluateStageCode('python', pyStage7, "hero = {'name': 'Pixel', 'hp': 100}\nprint(hero['hp'])", 'id');
  assert(res2.passed === true, 'Stage 7: Single quotes solution passes');

  // Test 7.3: Reversed key order
  const res3 = await evaluateStageCode('python', pyStage7, 'hero = {"hp": 100, "name": "Pixel"}\nprint(hero["hp"])', 'id');
  assert(res3.passed === true, 'Stage 7: Reversed dictionary key order passes');

  // Test 7.4: Intermediate variable assignment (the user flow)
  const res4 = await evaluateStageCode('python', pyStage7, 'hero = {"name": "Pixel", "hp": 100}\nhero_hp = hero["hp"]\nprint(hero_hp)', 'id');
  assert(res4.passed === true, 'Stage 7: Intermediate variable hero_hp = hero["hp"] passes');

  // Test 7.5: Unquoted key error diagnostic (catching hero[hp])
  const res5 = await evaluateStageCode('python', pyStage7, 'hero = {"name": "Pixel", "hp": 100}\nhero_hp = hero[hp]\nprint(hero_hp)', 'id');
  assert(res5.passed === false && res5.errorMessage.includes('tanda kutip'), 'Stage 7: Diagnoses unquoted key hero[hp] with clear warning');

  // Test 7.6: Missing dictionary error diagnostic
  const res6 = await evaluateStageCode('python', pyStage7, 'hero_hp = hero["hp"]\nprint(hero_hp)', 'id');
  assert(res6.passed === false && (res6.errorMessage.includes('belum mendefinisikan') || res6.errorMessage.includes('Define hero')), 'Stage 7: Clear message when dictionary definition is omitted');

  console.log('\n====================================================================');
  console.log(`  FINAL AUDIT SUMMARY: ${passedChecks}/${totalChecks} CHECKS PASSED (${failures.length} FAILURES)`);
  console.log('====================================================================');
  if (failures.length > 0) {
    process.exit(1);
  }
}

runStage7Tests();
