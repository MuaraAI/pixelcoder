import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

console.log('?? [DevOps] Starting PixelCoder Arcade Pipeline Verification...');

let errors = [];
let warnings = [];

// 1. Asset Manifest Verification
const manifestPath = path.join(projectRoot, 'public', 'assets', 'custom', 'manifest.json');
if (!fs.existsSync(manifestPath)) {
  errors.push(`Manifest missing at: ${manifestPath}`);
} else {
  try {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    console.log(`? Loaded manifest.json (v${manifest.version || '1.0'})`);

    let checkedAssets = 0;
    const checkFile = (relPath, category) => {
      if (!relPath) return;
      checkedAssets++;
      const cleanRel = typeof relPath === 'string' ? relPath.replace(/^\//, '') : '';
      const fullPath = path.join(projectRoot, 'public', cleanRel);
      if (!fs.existsSync(fullPath)) {
        errors.push(`Missing [${category}] asset: ${cleanRel}`);
      }
    };

    // Check heroes
    for (const [id, hero] of Object.entries(manifest.characters || {})) {
      for (const f of hero.frames?.idle || []) checkFile(f, `Hero Idle ${id}`);
      for (const f of hero.frames?.attack || []) checkFile(f, `Hero Attack ${id}`);
    }

    // Check armors
    for (const [id, armor] of Object.entries(manifest.armors || {})) {
      checkFile(armor.sprite, `Armor ${id}`);
    }

    // Check weapons
    for (const [id, weapon] of Object.entries(manifest.weapons || {})) {
      checkFile(weapon.sprite, `Weapon ${id}`);
    }

    // Check monsters
    for (const [id, monster] of Object.entries(manifest.monsters || {})) {
      for (const f of monster.frames?.idle || []) checkFile(f, `Monster Idle ${id}`);
      if (monster.frames?.hit) checkFile(monster.frames.hit, `Monster Hit ${id}`);
    }

    // Check FX
    for (const [id, fxPath] of Object.entries(manifest.fx || {})) {
      checkFile(typeof fxPath === 'string' ? fxPath : fxPath?.sprite, `FX ${id}`);
    }

    console.log(`? Verified ${checkedAssets} sprite assets on disk without missing files.`);
  } catch (err) {
    errors.push(`Manifest parse error: ${err.message}`);
  }
}

// 2. Game Catalog & Weapon Diversity Verification
try {
  const { HERO_CLASSES, WEAPONS, MONSTERS, getMonsterForStage } = await import(
    `file:///${projectRoot.replace(/\\/g, '/')}/src/data/gameCatalog.js`
  );

  console.log(`? Game Catalog loaded: ${HERO_CLASSES.length} Heroes, ${WEAPONS.length} Weapons, ${MONSTERS.length} Monsters.`);

  // Check weapon types
  const weaponIds = WEAPONS.map((w) => w.id);
  const requiredWeapons = [
    { id: 'weapon_wood_sword', label: 'Starter Sword' },
    { id: 'weapon_void_dagger', label: 'Twin Dagger' },
    { id: 'weapon_python_staff', label: 'Magic Staff' },
    { id: 'weapon_boss_scythe', label: 'Null-Pointer Scythe' },
    { id: 'weapon_pixel_bow', label: 'Regex Longbow' },
    { id: 'weapon_cpp_halberd', label: 'Pointer Halberd' },
    { id: 'weapon_flame_claymore', label: 'Flame Claymore' },
  ];
  for (const req of requiredWeapons) {
    if (!weaponIds.includes(req.id)) {
      warnings.push(`Recommended weapon archetype missing: ${req.label} (${req.id})`);
    }
  }

  // Check stage monster progression
  console.log('? Checking Stage Monster Progression (1-15):');
  const stageMonsters = [];
  for (let s = 1; s <= 15; s++) {
    const mon = getMonsterForStage(s);
    stageMonsters.push({ stage: s, monsterId: mon.id, name: mon.name, hp: mon.hp, atk: mon.atk });
  }
  
  const stage1 = stageMonsters[0];
  const stage2 = stageMonsters[1];
  console.log(`  Stage 1: ${stage1.name} (HP: ${stage1.hp})`);
  console.log(`  Stage 2: ${stage2.name} (HP: ${stage2.hp})`);
  console.log(`  Stage 15 (Boss): ${stageMonsters[14].name} (HP: ${stageMonsters[14].hp})`);

  if (stage1.monsterId === stage2.monsterId) {
    warnings.push(`Stage 1 and Stage 2 currently share '${stage1.name}'. Requirement specifies diverse monsters (e.g. Stage 1 slime, Stage 2 goblin).`);
  }
} catch (err) {
  errors.push(`GameCatalog check error: ${err.message}`);
}

// 3. Syllabus & Hint Code Snippet Verification
try {
  const { SYLLABUS_TRACKS } = await import(
    `file:///${projectRoot.replace(/\\/g, '/')}/src/data/syllabus.js`
  );

  let totalStages = 0;
  let stagesWithCodeInHint = 0;
  const stagesNeedingCodeHint = [];

  for (const [trackId, track] of Object.entries(SYLLABUS_TRACKS)) {
    for (const stage of track.stages) {
      totalStages++;
      const hasCodeSnippet =
        stage.hint &&
        (stage.hint.includes('`') ||
          /\(.*\)/.test(stage.hint) ||
          stage.hint.includes('=') ||
          stage.hint.includes('{') ||
          stage.hint.includes('<'));
      if (hasCodeSnippet) {
        stagesWithCodeInHint++;
      } else {
        stagesNeedingCodeHint.push(`${trackId.toUpperCase()} Stage ${stage.stageNumber}`);
      }
      
      if (!stage.question || !stage.solution || !stage.starterCode) {
        errors.push(`Track ${trackId} Stage ${stage.stageNumber} has incomplete problem definition.`);
      }
    }
  }

  console.log(`? Syllabus verification: ${totalStages} stages verified across tracks.`);
  console.log(`  Hints containing code references: ${stagesWithCodeInHint}/${totalStages}`);
  if (stagesNeedingCodeHint.length > 0) {
    warnings.push(`Stages whose hints lack concrete code snippets: ${stagesNeedingCodeHint.join(', ')}`);
  }
} catch (err) {
  errors.push(`Syllabus check error: ${err.message}`);
}

// Summary Report
console.log('\n==========================================');
console.log('?? PIPELINE HEALTH REPORT');
console.log('==========================================');
if (warnings.length > 0) {
  console.log(`? NOTICE / ACTIONABLE FINDINGS (${warnings.length}):`);
  for (const w of warnings) console.log(`  - ${w}`);
}
if (errors.length > 0) {
  console.error(`? CRITICAL ERRORS (${errors.length}):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
} else {
  console.log('? ALL SPRITE ASSETS, CATALOG CONFIGS, AND STRUCTURAL CHECKS PASSED.');
}
