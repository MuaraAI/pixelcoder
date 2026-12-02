import fs from 'fs';
const p = 'C:/Users/fakeg/Documents/Projects/pixelcoder/src/data/gameCatalog.js';
let src = fs.readFileSync(p, 'utf-8');

const heroUpdates = [
  { id: 'hero_coder', type: 'free', cost: 0, xp: 0 },
  { id: 'hero_reaper', type: 'gold', cost: 1200, xp: 0 },
  { id: 'hero_mage', type: 'free', cost: 0, xp: 0 },
  { id: 'hero_ranger', type: 'xp', cost: 0, xp: 400 },
  { id: 'hero_rogue', type: 'gold', cost: 250, xp: 0 },
  { id: 'hero_knight', type: 'xp', cost: 0, xp: 1000 },
  { id: 'hero_paladin', type: 'xp', cost: 0, xp: 2000 },
  { id: 'hero_necromancer', type: 'gold', cost: 600, xp: 0 },
];

for (const h of heroUpdates) {
  const target = id: '',;
  const replacement = id: '',\n    unlockType: '',\n    unlockCost: ,\n    unlockXp: ,;
  if (src.includes(target) && !src.includes(unlockType: '')) {
    src = src.replace(target, replacement);
  }
}

fs.writeFileSync(p, src, 'utf-8');
console.log('Heroes successfully patched with unlock metrics!');
