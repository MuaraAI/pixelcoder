import { CANVAS_ANCHOR_SPEC, FX_ASSETS, NPC_ASSETS } from '../data/gameCatalog.js';
import { drawStageBackdrop } from './stageBackdrops.js';

const spriteCache = new Map();
export function getCachedSprite(src) {
  if (!src || typeof Image === 'undefined') return null;
  let img = spriteCache.get(src);
  if (!img) {
    img = new Image();
    img.src = src;
    spriteCache.set(src, img);
  }
  return img;
}

export function preloadCombatSprites(heroStats, monster) {
  const { hero, weapon, armor } = heroStats;
  const urls = [
    ...hero.frames.idle,
    ...hero.frames.attack,
    armor.sprite,
    weapon.sprite,
    ...NPC_ASSETS.mentor.idle,
    ...NPC_ASSETS.blacksmith.idle,
    FX_ASSETS.slash,
    FX_ASSETS.coinXp,
    FX_ASSETS.projArrow,
    FX_ASSETS.projMagic,
    FX_ASSETS.shieldBlock,
    FX_ASSETS.vfxKatanaFlash,
    FX_ASSETS.vfxFireSlash,
    FX_ASSETS.vfxLightningBolt,
    FX_ASSETS.vfxXSlash,
    FX_ASSETS.vfxScytheWave,
    FX_ASSETS.vfxRuneCircle,
    ...FX_ASSETS.torchesRed,
    ...FX_ASSETS.torchesBlue,
  ];
  if (monster?.frames) {
    urls.push(...(monster.frames.idle || []), monster.frames.hit);
  }
  urls.filter(Boolean).forEach(getCachedSprite);
}

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);
const easeOutQuint = (t) => 1 - Math.pow(1 - clamp01(t), 5);
const easeInOutQuart = (t) => {
  const x = clamp01(t);
  return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
};

export function createCombatAnimatorState() {
  return {
    mode: 'idle', // 'idle' | 'attack' | 'defeat' | 'counter' | 'heal' | 'pvp_p1_hit' | 'pvp_p2_hit'
    animStyle: 'sword_basic',
    vfxTier: 1,
    trailColor: '#CBD5E1',
    artName: '',
    actionSec: 0,
    actionDurationSec: 0.9,
    hitstopSec: 0,
    shakeSec: 0,
    shakeAmp: 4,
    flashAlpha: 0,
    flashColor: '#FFFFFF',
    damage: 0,
    isCrit: false,
    xpAwarded: 0,
    blocked: 0,
    hitsFired: new Set(),
    ghosts: [],
    smears: [],
    shockwaves: [],
    particles: [],
    popups: [],
    motes: Array.from({ length: 18 }, (_, i) => ({
      x: (i * 43) % 720,
      y: 28 + ((i * 37) % 155),
      vy: -14 - (i % 4) * 5,
      size: i % 3 === 0 ? 3 : 2,
    })),
    lastTriggerId: null,
    lastFrameMs: 0,
    elapsedSec: 0,
  };
}

function getDurationSecForStyle(animStyle, mode, vfxTier = 1) {
  if (mode === 'defeat') return vfxTier >= 4 ? 1.35 : 1.15;
  if (mode === 'counter') return 0.85;
  if (mode === 'heal') return 0.65;
  if (vfxTier === 1) return 0.72;
  if (vfxTier >= 4) return 1.18;
  switch (animStyle) {
    case 'katana_iaijutsu':
    case 'dagger_blink':
    case 'staff_arcane':
      return 1.02;
    case 'scythe_boomerang':
      return 1.12;
    default:
      return 0.95;
  }
}

export function triggerCombatEvent(anim, trigger, heroStats) {
  if (!trigger || trigger.id === anim.lastTriggerId) return;
  const activeStats = trigger.attackerStats || heroStats;
  anim.lastTriggerId = trigger.id;
  anim.mode = trigger.type;
  anim.animStyle = activeStats.weapon.animStyle || 'sword_basic';
  anim.vfxTier = activeStats.weapon.vfxTier || 1;
  anim.trailColor = activeStats.weapon.trailColor || '#A3E635';
  anim.artName = activeStats.weapon.artName || 'STRIKE';
  anim.actionSec = 0;
  anim.actionDurationSec = getDurationSecForStyle(anim.animStyle, trigger.type, anim.vfxTier);
  anim.hitstopSec = 0;
  anim.damage = trigger.damage || 0;
  anim.isCrit = Boolean(trigger.isCrit);
  anim.xpAwarded = trigger.xpAwarded || 0;
  anim.blocked = trigger.blocked || 0;
  anim.hitsFired = new Set();
  anim.ghosts = [];
  anim.smears = [];

  if (trigger.type === 'counter') {
    anim.shakeSec = 0.22;
    anim.shakeAmp = 5;
    anim.popups.push({ x: 148, y: 92, text: `-${anim.damage} HP`, color: '#F43F5E', life: 0.9 });
    if (anim.blocked > 0) {
      anim.popups.push({ x: 136, y: 74, text: `BLOCKED ${anim.blocked}`, color: '#22D3EE', life: 0.9 });
    }
  } else if (trigger.type === 'heal') {
    anim.popups.push({ x: 146, y: 88, text: `+${trigger.healAmount || 45} HP`, color: '#A3E635', life: 0.8 });
    spawnBurst(anim, 178, 148, 14, '#A3E635', -90);
  }
}

function spawnBurst(anim, x, y, count, color, riseBiasPx = -70) {
  for (let i = 0; i < count; i += 1) {
    const a = (Math.PI * 2 * i) / Math.max(1, count) + (Math.random() - 0.5) * 0.45;
    const spd = 65 + Math.random() * 145;
    anim.particles.push({
      x,
      y,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd + riseBiasPx,
      life: 0.4 + Math.random() * 0.35,
      maxLife: 0.75,
      color,
      size: i % 3 === 0 ? 5 : 3,
      gravity: riseBiasPx < -100 ? -20 : 280,
    });
  }
}

function spawnShockwave(anim, x, y, color, maxRadius = 64) {
  anim.shockwaves.push({ x, y, color, radius: 8, maxRadius, life: 0.38, maxLife: 0.38 });
}

function registerImpact(anim, key, x, y, dmgSlice, color, opts = {}) {
  if (anim.hitsFired.has(key)) return;
  anim.hitsFired.add(key);

  const tier = anim.vfxTier || 1;
  const hitstopSec = opts.hitstopSec ?? (tier >= 4 ? 0.08 : tier === 3 ? 0.055 : tier === 2 ? 0.035 : 0.015);
  const shakeAmp = opts.shakeAmp ?? (tier >= 4 ? 8 : tier === 3 ? 5 : tier === 2 ? 3 : 2);
  anim.hitstopSec = anim.isCrit ? hitstopSec + 0.025 : hitstopSec;
  anim.shakeSec = tier === 1 ? 0.12 : 0.24;
  anim.shakeAmp = shakeAmp;

  if (opts.flash && tier >= 3) {
    anim.flashAlpha = tier >= 4 ? 0.48 : 0.28;
    anim.flashColor = opts.flash;
  }
  if (tier >= 3 || opts.shockwave) {
    spawnShockwave(anim, x, y, color, tier >= 4 ? 76 : 48);
  }

  const pCount = opts.particles ?? (tier >= 4 ? 22 : tier === 3 ? 14 : tier === 2 ? 9 : 5);
  spawnBurst(anim, x, y, pCount, color, opts.riseBias ?? -75);

  const label = opts.isFinal && anim.isCrit ? `CRIT -${dmgSlice}!` : `-${dmgSlice}`;
  anim.popups.push({
    x: x - 24 + (Math.random() - 0.5) * 14,
    y: y - 48,
    text: label,
    color: opts.isFinal && anim.isCrit ? '#FACC15' : '#F8FAFC',
    life: 0.92,
  });
  if (opts.isFinal && anim.xpAwarded > 0) {
    anim.popups.push({
      x: x - 18,
      y: y - 68,
      text: `+${anim.xpAwarded} XP`,
      color: '#A3E635',
      life: 1.08,
    });
  }
}

function drawSpriteAnchored(ctx, img, x, y, w, h, scaleX = 1, scaleY = 1, flipX = false, alpha = 1) {
  if (!img || !img.complete || img.naturalWidth === 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x + w / 2, y + h);
  ctx.scale(flipX ? -scaleX : scaleX, scaleY);
  ctx.drawImage(img, -w / 2, -h, w, h);
  ctx.restore();
}

/**
 * Draw composed hero sprite + equipped armor overlay + anchored class-locked weapon.
 * Includes smooth breathing, optional jump shadow compression, and Epic/Legendary weapon aura.
 */
export function drawPixelHeroRig(ctx, opts) {
  const {
    x,
    y,
    scale = 3,
    heroStats,
    tick = 0,
    timeSec = tick / 60,
    facingLeft = false,
    isMoving = false,
    isAttacking = false,
    weaponAngleDeg = -14,
    alpha = 1,
    scaleX = 1,
    scaleY = 1,
    hideWeapon = false,
    drawShadow = false,
    shadowScale = 1,
  } = opts;

  const heroSize = 32 * scale;
  const frameDiv = isMoving ? 8 : 22;
  const idleFrame = Math.floor(tick / frameDiv) % 2;
  const breathY = isAttacking ? 0 : isMoving ? Math.sin(timeSec * 16) * 2.5 : Math.sin(timeSec * 3.1) * 1.4;
  const weaponSway = isAttacking ? 0 : isMoving ? Math.sin(timeSec * 16) * 9 : Math.sin(timeSec * 2.6) * 3.5;

  if (drawShadow && alpha > 0.2) {
    ctx.save();
    ctx.fillStyle = 'rgba(5, 8, 15, 0.48)';
    const sw = 20 * scale * Math.max(0.45, shadowScale);
    const sx = x + heroSize / 2 - sw / 2;
    const sy = opts.groundY ? opts.groundY - 3 : y + heroSize - 2;
    ctx.fillRect(Math.round(sx), Math.round(sy), Math.round(sw), 6);
    ctx.restore();
  }

  // Subtle Epic/Legendary Armor Aura behind hero
  const armorAura = heroStats.armor?.auraColor;
  if (armorAura && alpha > 0.4) {
    ctx.save();
    ctx.strokeStyle = armorAura;
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.22 + Math.sin(timeSec * 4) * 0.1;
    ctx.strokeRect(Math.round(x + 12), Math.round(y + 10 + breathY), Math.round(heroSize - 24), Math.round(heroSize - 14));
    ctx.restore();
  }

  const hSrc = isAttacking ? heroStats.hero.frames.attack[0] : heroStats.hero.frames.idle[idleFrame];
  drawSpriteAnchored(ctx, getCachedSprite(hSrc), x, y + breathY, heroSize, heroSize, scaleX, scaleY, facingLeft, alpha);

  const aImg = getCachedSprite(heroStats.armor.sprite);
  drawSpriteAnchored(ctx, aImg, x, y + breathY, heroSize, heroSize, scaleX, scaleY, facingLeft, alpha);

  if (!hideWeapon) {
    const wpImg = getCachedSprite(heroStats.weapon.sprite);
    if (wpImg?.complete && wpImg.naturalWidth > 0) {
      const hand = isAttacking ? CANVAS_ANCHOR_SPEC.weaponHandAnchor.attack : CANVAS_ANCHOR_SPEC.weaponHandAnchor.idle;
      const grip = heroStats.weapon.gripPivot || CANVAS_ANCHOR_SPEC.weaponGripPivot;
      const handScreenX = facingLeft ? x + (32 - hand[0]) * scale : x + hand[0] * scale;
      const handScreenY = y + breathY + hand[1] * scale;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(handScreenX, handScreenY);
      const deg = weaponAngleDeg + weaponSway;
      ctx.rotate(((facingLeft ? -deg : deg) * Math.PI) / 180);

      // Glowing spark mote near Legendary weapon blade
      if ((heroStats.weapon.vfxTier || 1) >= 4 && Math.floor(timeSec * 12) % 2 === 0) {
        ctx.fillStyle = heroStats.weapon.trailColor || '#FACC15';
        ctx.globalAlpha = 0.75 * alpha;
        ctx.fillRect(14, -18, 4, 4);
        ctx.globalAlpha = alpha;
      }

      const shouldFlip = Boolean(heroStats.weapon.flipHorizontal) !== facingLeft;
      if (shouldFlip) {
        ctx.scale(-1, 1);
        ctx.drawImage(wpImg, -(32 - grip[0]) * scale, -grip[1] * scale, 32 * scale, 32 * scale);
      } else {
        ctx.drawImage(wpImg, -grip[0] * scale, -grip[1] * scale, 32 * scale, 32 * scale);
      }
      ctx.restore();
    }
  }
}

function advanceDeltaTime(anim) {
  const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const rawDt = anim.lastFrameMs > 0 ? (nowMs - anim.lastFrameMs) / 1000 : 1 / 60;
  anim.lastFrameMs = nowMs;
  const dt = Math.min(0.05, Math.max(0.004, rawDt));
  anim.elapsedSec += dt;

  if (anim.hitstopSec > 0) {
    anim.hitstopSec = Math.max(0, anim.hitstopSec - dt);
  } else if (anim.mode !== 'idle') {
    anim.actionSec += dt;
    if (anim.actionSec >= anim.actionDurationSec) {
      anim.mode = 'idle';
      anim.actionSec = 0;
      anim.ghosts = [];
      anim.smears = [];
    }
  }
  if (anim.shakeSec > 0) anim.shakeSec = Math.max(0, anim.shakeSec - dt);
  if (anim.flashAlpha > 0) anim.flashAlpha = Math.max(0, anim.flashAlpha - dt * 2.2);
  return dt;
}

function renderParticlesAndPopups(ctx, anim, dt) {
  // Shockwave Rings
  for (let i = anim.shockwaves.length - 1; i >= 0; i -= 1) {
    const sw = anim.shockwaves[i];
    sw.life -= dt;
    const prog = 1 - Math.max(0, sw.life / sw.maxLife);
    sw.radius = 10 + prog * sw.maxRadius;
    ctx.save();
    ctx.strokeStyle = sw.color;
    ctx.lineWidth = 3;
    ctx.globalAlpha = Math.max(0, 1 - prog);
    ctx.strokeRect(
      Math.round(sw.x - sw.radius),
      Math.round(sw.y - sw.radius * 0.6),
      Math.round(sw.radius * 2),
      Math.round(sw.radius * 1.2)
    );
    ctx.restore();
    if (sw.life <= 0) anim.shockwaves.splice(i, 1);
  }

  // Particles
  for (let i = anim.particles.length - 1; i >= 0; i -= 1) {
    const pt = anim.particles[i];
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += (pt.gravity ?? 260) * dt;
    pt.life -= dt;
    ctx.fillStyle = pt.color;
    ctx.globalAlpha = Math.max(0, Math.min(1, pt.life / 0.35));
    ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
    if (pt.life <= 0) anim.particles.splice(i, 1);
  }
  ctx.globalAlpha = 1;

  // Floating Popups
  for (let i = anim.popups.length - 1; i >= 0; i -= 1) {
    const pop = anim.popups[i];
    pop.y -= 34 * dt;
    pop.life -= dt;
    ctx.font = 'bold 11px "Press Start 2P", monospace';
    ctx.fillStyle = '#05080F';
    ctx.fillText(pop.text, Math.round(pop.x) + 2, Math.round(pop.y) + 2);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, Math.round(pop.x), Math.round(pop.y));
    if (pop.life <= 0) anim.popups.splice(i, 1);
  }

  if (anim.flashAlpha > 0) {
    ctx.fillStyle = anim.flashColor;
    ctx.globalAlpha = anim.flashAlpha;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.globalAlpha = 1;
  }
}

function computeChoreography({
  anim,
  style,
  vfxTier,
  p,
  totalDmg,
  baseAttackerX,
  baseAttackerY,
  baseTargetX,
  baseTargetY,
  targetW,
  targetH,
  facingLeft,
  heroStats,
  groundY,
  timeSec,
}) {
  const dir = facingLeft ? -1 : 1;
  let ax = baseAttackerX;
  let ay = baseAttackerY;
  let aFlip = facingLeft;
  let aAlpha = 1;
  let aScaleX = 1;
  let aScaleY = 1;
  let useAttackPose = false;
  let weaponAngleDeg = -14;
  let hideWeapon = false;

  let tx = baseTargetX;
  let ty = baseTargetY;
  let tScaleX = 1;
  let tScaleY = 1;
  let tHit = false;

  const vfxLayers = [];
  const impactX = baseTargetX + targetW * 0.5;
  const impactY = baseTargetY + targetH * 0.5;
  const dashDist = Math.abs(baseTargetX - baseAttackerX) - 72;

  const spawnGhostIfNeeded = () => {
    if (anim.ghosts.length < 7 && Math.floor(anim.actionSec * 36) > anim.ghosts.length) {
      anim.ghosts.push({ x: ax, y: ay, flip: aFlip, alpha: 0.45, stats: heroStats });
    }
  };

  // TIER 1 COMMON STYLES (Clean, understated, no flashy explosion)
  if (vfxTier === 1) {
    if (style === 'bow_basic') {
      useAttackPose = p < 0.7;
      ax = p < 0.25 ? baseAttackerX - dir * easeOutCubic(p / 0.25) * 10 : baseAttackerX - dir * 10 * (1 - clamp01((p - 0.25) / 0.45));
      weaponAngleDeg = p < 0.25 ? -10 : 8;
      const ap = (p - 0.2) / 0.46;
      if (ap >= 0 && ap <= 1) {
        const px = ax + (facingLeft ? 10 : 78) + dir * ap * (Math.abs(impactX - ax) - 44);
        vfxLayers.push({ src: FX_ASSETS.projArrow, x: px, y: ay + 42, w: 30, h: 30, rot: facingLeft ? 180 : 0 });
      }
      if (p >= 0.62) {
        tHit = p < 0.78;
        registerImpact(anim, 'c_bow', impactX, impactY, totalDmg, '#A3E635', { isFinal: true });
      }
    } else if (style === 'staff_basic') {
      useAttackPose = p < 0.72;
      weaponAngleDeg = p < 0.3 ? -26 : 16;
      const mp = (p - 0.22) / 0.46;
      if (mp >= 0 && mp <= 1) {
        const px = ax + (facingLeft ? 10 : 76) + dir * mp * (Math.abs(impactX - ax) - 44);
        vfxLayers.push({ src: FX_ASSETS.projMagic, x: px, y: ay + 38, w: 28, h: 28, rot: timeSec * 320 });
      }
      if (p >= 0.64) {
        tHit = p < 0.8;
        registerImpact(anim, 'c_staff', impactX, impactY, totalDmg, '#60A5FA', { isFinal: true });
      }
    } else {
      // Standard melee cleave / stab / hook
      if (p < 0.28) {
        ax = baseAttackerX + dir * easeOutCubic(p / 0.28) * Math.min(230, dashDist);
        weaponAngleDeg = -48;
      } else if (p < 0.58) {
        const t = (p - 0.28) / 0.3;
        ax = baseAttackerX + dir * Math.min(230, dashDist);
        useAttackPose = true;
        weaponAngleDeg = -48 + t * 92;
        vfxLayers.push({ src: FX_ASSETS.slash, x: baseTargetX - 10, y: baseTargetY + 10, w: 72, h: 72, rot: t * 35 });
        if (p >= 0.36) {
          tHit = p < 0.54;
          tx += tHit ? dir * 7 : 0;
          registerImpact(anim, 'c_melee', impactX, impactY, totalDmg, anim.trailColor || '#CBD5E1', { isFinal: true });
        }
      } else {
        ax = baseAttackerX + dir * Math.min(230, dashDist) * (1 - easeInOutQuart((p - 0.58) / 0.42));
      }
    }
    return { ax, ay, aFlip, aAlpha, aScaleX, aScaleY, useAttackPose, weaponAngleDeg, hideWeapon, tx, ty, tScaleX, tScaleY, tHit, vfxLayers };
  }

  // TIER 2–4 ENHANCED & LEGENDARY DARK FANTASY CHOREOGRAPHIES
  if (style === 'dragon_blade_ult' || style === 'katana_iaijutsu' || style === 'claymore_flame') {
    const isDragon = style === 'dragon_blade_ult';
    const isFlame = style === 'claymore_flame';
    if (p < 0.22) {
      aScaleX = 1.12;
      aScaleY = 0.88;
      weaponAngleDeg = -112;
    } else if (p < 0.45) {
      const t = easeOutQuint((p - 0.22) / 0.23);
      ax = baseAttackerX + dir * t * (dashDist + 95);
      ay = baseAttackerY - (isDragon ? Math.sin(t * Math.PI) * 32 : 0);
      useAttackPose = true;
      weaponAngleDeg = 42;
      spawnGhostIfNeeded();
      if (t > 0.38) {
        vfxLayers.push({ src: isDragon || isFlame ? FX_ASSETS.vfxFireSlash : FX_ASSETS.vfxKatanaFlash, x: baseTargetX - 20, y: baseTargetY - 8, w: 120, h: 110, rot: isDragon ? -12 : 0 });
      }
      if (p >= 0.34) {
        const s1 = isDragon ? Math.round(totalDmg * 0.4) : totalDmg;
        registerImpact(anim, 'ult_s1', impactX, impactY, s1, isDragon ? '#FACC15' : isFlame ? '#F97316' : '#22D3EE', {
          isFinal: !isDragon,
          flash: isDragon ? '#F97316' : isFlame ? '#F97316' : '#E2E8F0',
        });
      }
    } else if (isDragon && p < 0.72) {
      ax = baseAttackerX + dir * (dashDist + 95);
      aFlip = !facingLeft;
      useAttackPose = true;
      weaponAngleDeg = 75;
      vfxLayers.push({ src: FX_ASSETS.vfxKatanaFlash, x: baseTargetX - 24, y: baseTargetY - 12, w: 126, h: 126, rot: 20 });
      vfxLayers.push({ src: FX_ASSETS.vfxXSlash, x: baseTargetX - 18, y: baseTargetY - 4, w: 112, h: 112, rot: 0 });
      tHit = true;
      tx += dir * 14;
      registerImpact(anim, 'ult_s2', impactX, impactY, Math.max(1, totalDmg - Math.round(totalDmg * 0.4)), '#F43F5E', {
        isFinal: true,
        flash: '#FACC15',
      });
    } else if (p < 0.72) {
      ax = baseAttackerX + dir * (dashDist + 95);
      aFlip = !facingLeft;
      tHit = true;
    } else {
      const t = easeInOutQuart((p - 0.72) / 0.28);
      ax = baseAttackerX + dir * (dashDist + 95) * (1 - t);
      aFlip = facingLeft;
    }
  } else if (style === 'scythe_boomerang' || style === 'scythe_eclipse_ult') {
    const isEclipse = style === 'scythe_eclipse_ult';
    useAttackPose = p < 0.84;
    if (p < 0.18) {
      weaponAngleDeg = -115;
    } else if (p < 0.86) {
      hideWeapon = true;
      const sp = (p - 0.18) / 0.68;
      const travelX = dashDist + 90;
      const sx = sp < 0.5
        ? baseAttackerX + dir * (56 + easeOutCubic(sp / 0.5) * travelX)
        : baseAttackerX + dir * (56 + travelX - easeInOutQuart((sp - 0.5) / 0.5) * travelX);
      const sy = baseTargetY + targetH * 0.22;
      if (isEclipse) {
        vfxLayers.push({ src: FX_ASSETS.vfxRuneCircle, x: baseTargetX - 10, y: groundY - 28, w: 110, h: 32, rot: timeSec * 120 });
      }
      vfxLayers.push({ src: FX_ASSETS.vfxScytheWave, x: sx, y: sy, w: isEclipse ? 104 : 84, h: isEclipse ? 104 : 84, rot: timeSec * 1100 });
      if (isEclipse && sp > 0.3 && sp < 0.85) {
        vfxLayers.push({ src: FX_ASSETS.vfxScytheWave, x: baseTargetX - 14, y: baseTargetY - 6, w: 112, h: 112, rot: -timeSec * 900 });
      }
      const halfA = Math.round(totalDmg * 0.45);
      const halfB = Math.max(1, totalDmg - halfA);
      if (sp >= 0.34) {
        if (sp <= 0.46) tHit = true;
        registerImpact(anim, 'sc1', impactX, impactY, halfA, '#F43F5E', { isFinal: false });
      }
      if (sp >= 0.62) {
        if (sp <= 0.78) tHit = true;
        registerImpact(anim, 'sc2', impactX, impactY, halfB, isEclipse ? '#FACC15' : '#A3E635', {
          isFinal: true,
          flash: '#F43F5E',
        });
      }
    }
  } else if (style === 'staff_arcane' || style === 'staff_celestial_ult') {
    const isCelestial = style === 'staff_celestial_ult';
    useAttackPose = p < 0.82;
    weaponAngleDeg = p < 0.25 ? -36 : 18;
    const runeSize = isCelestial ? 116 : 84;
    if (p < 0.75) {
      vfxLayers.push({
        src: FX_ASSETS.vfxRuneCircle,
        x: baseAttackerX + 6,
        y: groundY - 26,
        w: runeSize,
        h: 32,
        rot: Math.sin(timeSec * 6) * 14,
      });
    }
    if (isCelestial && p > 0.25 && p < 0.85) {
      vfxLayers.push({ src: FX_ASSETS.vfxRuneCircle, x: baseTargetX - 16, y: baseTargetY - 40, w: 120, h: 36, rot: 0 });
    }
    const launches = isCelestial ? [0.16, 0.28, 0.4, 0.52] : [0.18, 0.3, 0.42];
    const perDmg = Math.max(1, Math.round(totalDmg / launches.length));
    launches.forEach((st, idx) => {
      const op = (p - st) / 0.32;
      if (op >= 0 && op <= 1) {
        const ox = baseAttackerX + (facingLeft ? 10 : 72) + dir * op * (Math.abs(impactX - baseAttackerX) - 36);
        const oy = isCelestial
          ? baseTargetY - 90 + op * (targetH * 0.4 + 90)
          : baseAttackerY + 34 + Math.sin(op * Math.PI * 2 + idx) * 14;
        vfxLayers.push({ src: FX_ASSETS.projMagic, x: ox, y: oy, w: isCelestial ? 42 : 34, h: isCelestial ? 42 : 34, rot: timeSec * 480 });
      }
      if (p >= st + 0.3) {
        if (p <= st + 0.39) tHit = true;
        registerImpact(anim, `mag${idx}`, impactX, impactY, perDmg, isCelestial ? '#FACC15' : '#22D3EE', {
          isFinal: idx === launches.length - 1,
          flash: isCelestial && idx === launches.length - 1 ? '#22D3EE' : null,
        });
      }
    });
  } else if (style === 'bow_volley' || style === 'bow_phoenix_ult') {
    const isPhoenix = style === 'bow_phoenix_ult';
    useAttackPose = p < 0.78;
    ax = p < 0.24 ? baseAttackerX - dir * easeOutCubic(p / 0.24) * 20 : baseAttackerX - dir * 20 * (1 - clamp01((p - 0.24) / 0.54));
    ay = p < 0.28 ? baseAttackerY - Math.sin((p / 0.28) * Math.PI) * 18 : baseAttackerY;
    weaponAngleDeg = p < 0.24 ? -18 : 6;
    const angles = isPhoenix ? [-18, -9, 0, 9, 18] : [-10, 0, 10];
    const ap = (p - 0.22) / 0.42;
    if (ap >= 0 && ap <= 1) {
      angles.forEach((deg) => {
        const px = ax + (facingLeft ? 6 : 74) + dir * ap * (Math.abs(impactX - ax) - 42);
        const py = ay + 40 + ap * deg * 1.4 - Math.sin(ap * Math.PI) * 12;
        vfxLayers.push({ src: FX_ASSETS.projArrow, x: px, y: py, w: isPhoenix ? 38 : 34, h: isPhoenix ? 38 : 34, rot: (facingLeft ? 180 : 0) + deg });
      });
    }
    if (p >= 0.6) {
      tHit = p < 0.78;
      if (isPhoenix) {
        vfxLayers.push({ src: FX_ASSETS.vfxFireSlash, x: baseTargetX - 18, y: baseTargetY - 10, w: 120, h: 120, rot: 12 });
      }
      registerImpact(anim, 'bow_v', impactX, impactY, totalDmg, isPhoenix ? '#F97316' : '#FACC15', {
        isFinal: true,
        flash: isPhoenix ? '#F97316' : null,
      });
    }
  } else if (style === 'dagger_blink' || style === 'dagger_abyss_ult') {
    const isAbyss = style === 'dagger_abyss_ult';
    const strikes = isAbyss ? 5 : 3;
    if (p < 0.16) {
      aAlpha = Math.max(0.15, 1 - p / 0.16);
      spawnGhostIfNeeded();
    } else if (p < 0.76) {
      useAttackPose = true;
      const sp = (p - 0.16) / 0.6;
      const idx = Math.min(strikes - 1, Math.floor(sp * strikes));
      const side = idx % 2 === 0 ? -1 : 1;
      ax = baseTargetX + side * (idx % 2 === 0 ? -62 : 76);
      ay = baseTargetY + (idx % 2 === 0 ? -4 : -14);
      aFlip = side > 0;
      weaponAngleDeg = 42;
      spawnGhostIfNeeded();
      vfxLayers.push({ src: FX_ASSETS.vfxXSlash, x: baseTargetX - 14, y: baseTargetY - 6, w: 108, h: 108, rot: idx * 28 });
      tHit = true;
      const slice = Math.max(1, Math.round(totalDmg / strikes));
      registerImpact(anim, `dag${idx}`, impactX, impactY, slice, idx === strikes - 1 ? '#F43F5E' : '#C084FC', {
        isFinal: idx === strikes - 1,
        flash: isAbyss && idx === strikes - 1 ? '#A855F7' : null,
      });
    } else {
      const t = easeInOutQuart((p - 0.76) / 0.24);
      ax = (baseTargetX + 76) * (1 - t) + baseAttackerX * t;
      aFlip = facingLeft;
    }
  } else if (style === 'halberd_thrust' || style === 'halberd_glaive_ult') {
    const isUlt = style === 'halberd_glaive_ult';
    if (p < 0.22) {
      ax = baseAttackerX - dir * (p / 0.22) * 18;
      weaponAngleDeg = 20;
    } else if (p < 0.62) {
      const t = easeOutCubic((p - 0.22) / 0.22);
      ax = baseAttackerX + dir * (-18 + t * (dashDist + 18));
      ay = baseAttackerY - (isUlt ? Math.sin(Math.min(1, (p - 0.22) / 0.4) * Math.PI) * 44 : 0);
      useAttackPose = true;
      weaponAngleDeg = 32;
      spawnGhostIfNeeded();
      vfxLayers.push({ src: isUlt ? FX_ASSETS.vfxFireSlash : FX_ASSETS.slash, x: baseTargetX - 24, y: baseTargetY + 4, w: 104, h: 88, rot: 35 });
      if (p >= 0.38) {
        tHit = p < 0.58;
        tx += tHit ? dir * (isUlt ? 24 : 16) : 0;
        registerImpact(anim, 'halb', impactX, impactY, totalDmg, isUlt ? '#F43F5E' : '#22D3EE', {
          isFinal: true,
          flash: isUlt ? '#F43F5E' : null,
        });
      }
    } else {
      ax = baseAttackerX + dir * dashDist * (1 - easeInOutQuart((p - 0.62) / 0.38));
    }
  } else {
    // greatsword_slam | blade_thunder (Paladin)
    const isThunder = style === 'blade_thunder';
    if (p < 0.36) {
      const t = easeOutCubic(p / 0.36);
      ax = baseAttackerX + dir * t * (dashDist - 22);
      ay = baseAttackerY - Math.sin(t * Math.PI) * 68;
      weaponAngleDeg = -85;
      spawnGhostIfNeeded();
    } else if (p < 0.64) {
      ax = baseAttackerX + dir * (dashDist - 22);
      useAttackPose = true;
      weaponAngleDeg = 46;
      if (isThunder) {
        vfxLayers.push({ src: FX_ASSETS.vfxLightningBolt, x: baseTargetX - 18, y: 12, w: 92, h: 174, rot: 0 });
        vfxLayers.push({ src: FX_ASSETS.vfxLightningBolt, x: baseTargetX + 24, y: 24, w: 72, h: 162, rot: 6 });
      } else {
        vfxLayers.push({ src: FX_ASSETS.slash, x: baseTargetX - 18, y: baseTargetY - 6, w: 112, h: 112, rot: 25 });
      }
      tHit = true;
      tScaleY = 0.78;
      tScaleX = 1.2;
      registerImpact(anim, 'slam', impactX, impactY, totalDmg, isThunder ? '#22D3EE' : '#A3E635', {
        isFinal: true,
        flash: isThunder ? '#22D3EE' : '#F8FAFC',
      });
    } else {
      ax = baseAttackerX + dir * (dashDist - 22) * (1 - easeInOutQuart((p - 0.64) / 0.36));
    }
  }

  return { ax, ay, aFlip, aAlpha, aScaleX, aScaleY, useAttackPose, weaponAngleDeg, hideWeapon, tx, ty, tScaleX, tScaleY, tHit, vfxLayers };
}

export function stepAndRenderArena(ctx, width, height, anim, state, tick) {
  ctx.imageSmoothingEnabled = false;
  const dt = advanceDeltaTime(anim);
  const timeSec = anim.elapsedSec;
  const { heroStats, heroHp, monster, monsterHp, isEvaluating, stageNumber } = state;

  const shakeX = anim.shakeSec > 0 ? Math.round((Math.random() - 0.5) * anim.shakeAmp * 2) : 0;
  const shakeY = anim.shakeSec > 0 ? Math.round((Math.random() - 0.5) * anim.shakeAmp * 1.4) : 0;

  ctx.save();
  ctx.clearRect(0, 0, width, height);
  ctx.translate(shakeX, shakeY);

  // 1. Progressive Stage 1-15 Dark Fantasy Backdrop
  const groundY = 190;
  const theme = drawStageBackdrop(ctx, width, height, stageNumber || 1, timeSec * 12, timeSec, {
    horizonY: groundY,
    drawGroundStrip: true,
  });

  // Ambient Biome Motes
  ctx.fillStyle = theme.moteColor || '#A3E635';
  anim.motes.forEach((m) => {
    m.y += m.vy * dt;
    if (m.y < 18) m.y = groundY - 12;
    ctx.globalAlpha = 0.45;
    ctx.fillRect(Math.round(m.x), Math.round(m.y), m.size, m.size);
  });
  ctx.globalAlpha = 1;

  // Torches on Stone Pillars
  const torchFrames = stageNumber > 5 && stageNumber <= 10 ? FX_ASSETS.torchesBlue : FX_ASSETS.torchesRed;
  const torchImg = getCachedSprite(torchFrames[Math.floor(timeSec * 8) % torchFrames.length]);
  [74, 630].forEach((tx) => {
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(tx, 150, 16, 40);
    ctx.strokeStyle = '#05080F';
    ctx.lineWidth = 2;
    ctx.strokeRect(tx, 150, 16, 40);
    if (torchImg?.complete && torchImg.naturalWidth > 0) {
      ctx.drawImage(torchImg, tx, 118, 16, 32);
    }
  });

  // 2. Hero & Monster Positions
  const scale = 3;
  const heroSize = 32 * scale;
  const baseHeroX = 132;
  const baseHeroY = groundY - heroSize;

  const monScale = (monster.width >= 48 ? 2.15 : 2.95) * (monster.visualScale || 1);
  const monW = Math.round(monster.width * monScale);
  const monH = Math.round(monster.height * monScale);
  const baseMonX = monster.width >= 48 ? 496 : 512;
  const floatOffset = monster.isFlying ? Math.round(Math.sin(timeSec * 3.4) * 8) - 10 : Math.sin(timeSec * 2.4) * 1.5;
  const baseMonY = groundY - monH + floatOffset;

  const isAttacking = anim.mode === 'attack' || anim.mode === 'defeat';
  const p = clamp01(anim.actionSec / Math.max(0.01, anim.actionDurationSec));

  let framePose = {
    ax: baseHeroX,
    ay: baseHeroY,
    aFlip: false,
    aAlpha: 1,
    aScaleX: 1,
    aScaleY: 1,
    useAttackPose: isEvaluating,
    weaponAngleDeg: -14,
    hideWeapon: false,
    tx: baseMonX,
    ty: baseMonY,
    tScaleX: 1,
    tScaleY: 1,
    tHit: false,
    vfxLayers: [],
  };

  if (isAttacking) {
    framePose = computeChoreography({
      anim,
      style: anim.animStyle,
      vfxTier: anim.vfxTier,
      p,
      totalDmg: anim.damage || 24,
      baseAttackerX: baseHeroX,
      baseAttackerY: baseHeroY,
      baseTargetX: baseMonX,
      baseTargetY: baseMonY,
      targetW: monW,
      targetH: monH,
      facingLeft: false,
      heroStats,
      groundY,
      timeSec,
    });
  } else if (anim.mode === 'counter') {
    if (p < 0.45) {
      framePose.tx -= Math.sin((p / 0.45) * Math.PI) * 225;
    }
    if (p > 0.24 && p < 0.64) {
      framePose.ax -= Math.sin(((p - 0.24) / 0.4) * Math.PI) * 22;
      framePose.aScaleX = 0.9;
      framePose.aScaleY = 1.08;
    }
  }

  // 3. Draw Monster Shadow
  if (monsterHp > 0 || anim.mode === 'defeat') {
    ctx.fillStyle = 'rgba(5, 8, 15, 0.45)';
    ctx.fillRect(Math.round(framePose.tx + 12), groundY - 2, monW - 24, 6);
  }

  // 4. Draw Dash Afterimages
  for (let i = anim.ghosts.length - 1; i >= 0; i -= 1) {
    const g = anim.ghosts[i];
    g.alpha -= dt * 1.8;
    if (g.alpha <= 0) {
      anim.ghosts.splice(i, 1);
      continue;
    }
    const gImg = getCachedSprite(g.stats.hero.frames.attack[0]);
    drawSpriteAnchored(ctx, gImg, g.x, g.y, heroSize, heroSize, 1, 1, g.flip, g.alpha);
  }

  // 5. Draw Hero Rig (with jump shadow compression!)
  const jumpHeight = Math.max(0, baseHeroY - framePose.ay);
  drawPixelHeroRig(ctx, {
    x: framePose.ax,
    y: framePose.ay,
    scale,
    heroStats,
    tick,
    timeSec,
    facingLeft: framePose.aFlip,
    isMoving: false,
    isAttacking: framePose.useAttackPose,
    weaponAngleDeg: framePose.weaponAngleDeg,
    alpha: framePose.aAlpha,
    scaleX: framePose.aScaleX,
    scaleY: framePose.aScaleY,
    hideWeapon: framePose.hideWeapon,
    drawShadow: true,
    groundY,
    shadowScale: 1 - jumpHeight / 140,
  });

  // Counter-Attack Shield Block Spark
  if (anim.mode === 'counter' && p > 0.16 && p < 0.68) {
    const shImg = getCachedSprite(FX_ASSETS.shieldBlock);
    if (shImg?.complete && shImg.naturalWidth > 0) {
      ctx.drawImage(shImg, framePose.ax + 66, framePose.ay + 28, 36, 36);
    }
  }

  // 6. Monster Sprite & Boss Aura
  const isDefeatFade = anim.mode === 'defeat' && p > 0.65;
  const monDefeated = monsterHp <= 0 && anim.mode !== 'defeat';
  if (!monDefeated) {
    if (monster.auraColor && !isDefeatFade) {
      ctx.save();
      ctx.strokeStyle = monster.auraColor;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.45 + Math.sin(timeSec * 6) * 0.25;
      ctx.strokeRect(framePose.tx - 4, framePose.ty - 4, monW + 8, monH + 8);
      ctx.restore();
    }
    const monAlpha = isDefeatFade ? Math.max(0, 1 - (p - 0.65) / 0.35) : 1;
    const mImg = getCachedSprite(framePose.tHit ? monster.frames.hit : monster.frames.idle[Math.floor(timeSec * 3.5) % 2]);
    drawSpriteAnchored(ctx, mImg, framePose.tx, framePose.ty, monW, monH, framePose.tScaleX, framePose.tScaleY, false, monAlpha);
  } else {
    const coinImg = getCachedSprite(FX_ASSETS.coinXp);
    if (coinImg?.complete && coinImg.naturalWidth > 0) {
      ctx.drawImage(coinImg, 542, groundY - 40 + Math.sin(timeSec * 5) * 5, 32, 32);
    }
  }

  // 7. Weapon VFX Layers
  framePose.vfxLayers.forEach((v) => {
    const vImg = getCachedSprite(v.src);
    if (!vImg?.complete || vImg.naturalWidth === 0) return;
    ctx.save();
    ctx.translate(v.x + v.w / 2, v.y + v.h / 2);
    if (v.rot) ctx.rotate((v.rot * Math.PI) / 180);
    ctx.drawImage(vImg, -v.w / 2, -v.h / 2, v.w, v.h);
    ctx.restore();
  });

  // 8. Shockwaves, Particles, Popups & Flash
  renderParticlesAndPopups(ctx, anim, dt);

  // 9. Fighter HP Bars + Weapon Art Callout
  drawArcadeHpBar(ctx, 16, 26, 220, 14, heroHp, heroStats.maxHp, '#A3E635', `P1 ${heroStats.hero.shortName}`, `${heroHp}/${heroStats.maxHp}`);
  drawArcadeHpBar(ctx, 484, 26, 220, 14, monsterHp, monster.maxHp, '#F43F5E', monster.name.toUpperCase().slice(0, 16), monster.tierLabel, monster.isBoss);

  if (isAttacking && p < 0.85 && anim.artName) {
    ctx.fillStyle = '#0B0F19';
    ctx.fillRect(256, 12, 208, 22);
    ctx.strokeStyle = anim.vfxTier >= 4 ? '#FACC15' : '#22D3EE';
    ctx.lineWidth = 2;
    ctx.strokeRect(256, 12, 208, 22);
    ctx.fillStyle = anim.vfxTier >= 4 ? '#FACC15' : '#F8FAFC';
    ctx.font = 'bold 8px "Press Start 2P", monospace';
    const tw = ctx.measureText(anim.artName).width;
    ctx.fillText(anim.artName, Math.round(360 - tw / 2), 27);
  }

  ctx.restore();
}

/**
 * 1v1 By1 PvP Duel Arena Renderer (P1 Left vs P2 Right, supporting strikes in both directions).
 */
export function stepAndRenderPvpArena(ctx, width, height, anim, pvpState, tick) {
  ctx.imageSmoothingEnabled = false;
  const dt = advanceDeltaTime(anim);
  const timeSec = anim.elapsedSec;
  const { p1Stats, p1Hp, p1Name, p2Stats, p2Hp, p2Name, stageNumber = 12 } = pvpState;

  const shakeX = anim.shakeSec > 0 ? Math.round((Math.random() - 0.5) * anim.shakeAmp * 2) : 0;
  const shakeY = anim.shakeSec > 0 ? Math.round((Math.random() - 0.5) * anim.shakeAmp * 1.4) : 0;

  ctx.save();
  ctx.clearRect(0, 0, width, height);
  ctx.translate(shakeX, shakeY);

  const groundY = 190;
  drawStageBackdrop(ctx, width, height, stageNumber, timeSec * 15, timeSec, {
    horizonY: groundY,
    drawGroundStrip: true,
  });

  const scale = 3;
  const heroSize = 32 * scale;
  const baseP1X = 126;
  const baseP1Y = groundY - heroSize;
  const baseP2X = 500;
  const baseP2Y = groundY - heroSize;

  let p1Pose = { ax: baseP1X, ay: baseP1Y, aFlip: false, aAlpha: 1, aScaleX: 1, aScaleY: 1, useAttackPose: false, weaponAngleDeg: -14, hideWeapon: false };
  let p2Pose = { ax: baseP2X, ay: baseP2Y, aFlip: true, aAlpha: 1, aScaleX: 1, aScaleY: 1, useAttackPose: false, weaponAngleDeg: -14, hideWeapon: false };
  let vfxLayers = [];

  const p = clamp01(anim.actionSec / Math.max(0.01, anim.actionDurationSec));
  if (anim.mode === 'pvp_p1_hit') {
    const res = computeChoreography({
      anim,
      style: anim.animStyle,
      vfxTier: anim.vfxTier,
      p,
      totalDmg: anim.damage || 30,
      baseAttackerX: baseP1X,
      baseAttackerY: baseP1Y,
      baseTargetX: baseP2X,
      baseTargetY: baseP2Y,
      targetW: heroSize,
      targetH: heroSize,
      facingLeft: false,
      heroStats: p1Stats,
      groundY,
      timeSec,
    });
    p1Pose = res;
    p2Pose.ax = res.tx;
    p2Pose.ay = res.ty;
    p2Pose.aScaleX = res.tHit ? 0.88 : res.tScaleX;
    p2Pose.aScaleY = res.tScaleY;
    vfxLayers = res.vfxLayers;
  } else if (anim.mode === 'pvp_p2_hit') {
    const res = computeChoreography({
      anim,
      style: anim.animStyle,
      vfxTier: anim.vfxTier,
      p,
      totalDmg: anim.damage || 30,
      baseAttackerX: baseP2X,
      baseAttackerY: baseP2Y,
      baseTargetX: baseP1X,
      baseTargetY: baseP1Y,
      targetW: heroSize,
      targetH: heroSize,
      facingLeft: true,
      heroStats: p2Stats,
      groundY,
      timeSec,
    });
    p2Pose = res;
    p1Pose.ax = res.tx;
    p1Pose.ay = res.ty;
    p1Pose.aScaleX = res.tHit ? 0.88 : res.tScaleX;
    p1Pose.aScaleY = res.tScaleY;
    vfxLayers = res.vfxLayers;
  }

  for (let i = anim.ghosts.length - 1; i >= 0; i -= 1) {
    const g = anim.ghosts[i];
    g.alpha -= dt * 1.8;
    if (g.alpha <= 0) {
      anim.ghosts.splice(i, 1);
      continue;
    }
    const gImg = getCachedSprite(g.stats.hero.frames.attack[0]);
    drawSpriteAnchored(ctx, gImg, g.x, g.y, heroSize, heroSize, 1, 1, g.flip, g.alpha);
  }

  drawPixelHeroRig(ctx, {
    x: p1Pose.ax, y: p1Pose.ay, scale, heroStats: p1Stats, tick, timeSec,
    facingLeft: p1Pose.aFlip, isAttacking: p1Pose.useAttackPose, weaponAngleDeg: p1Pose.weaponAngleDeg,
    alpha: p1Pose.aAlpha, scaleX: p1Pose.aScaleX, scaleY: p1Pose.aScaleY, hideWeapon: p1Pose.hideWeapon,
    drawShadow: true, groundY, shadowScale: 1 - Math.max(0, baseP1Y - p1Pose.ay) / 140,
  });

  drawPixelHeroRig(ctx, {
    x: p2Pose.ax, y: p2Pose.ay, scale, heroStats: p2Stats, tick, timeSec,
    facingLeft: p2Pose.aFlip, isAttacking: p2Pose.useAttackPose, weaponAngleDeg: p2Pose.weaponAngleDeg,
    alpha: p2Pose.aAlpha, scaleX: p2Pose.aScaleX, scaleY: p2Pose.aScaleY, hideWeapon: p2Pose.hideWeapon,
    drawShadow: true, groundY, shadowScale: 1 - Math.max(0, baseP2Y - p2Pose.ay) / 140,
  });

  vfxLayers.forEach((v) => {
    const vImg = getCachedSprite(v.src);
    if (!vImg?.complete || vImg.naturalWidth === 0) return;
    ctx.save();
    ctx.translate(v.x + v.w / 2, v.y + v.h / 2);
    if (v.rot) ctx.rotate((v.rot * Math.PI) / 180);
    ctx.drawImage(vImg, -v.w / 2, -v.h / 2, v.w, v.h);
    ctx.restore();
  });

  renderParticlesAndPopups(ctx, anim, dt);

  drawArcadeHpBar(ctx, 16, 26, 224, 14, p1Hp, p1Stats.maxHp, '#A3E635', (p1Name || 'PLAYER 1').toUpperCase().slice(0, 15), `${p1Hp}/${p1Stats.maxHp}`);
  drawArcadeHpBar(ctx, 480, 26, 224, 14, p2Hp, p2Stats.maxHp, '#F43F5E', (p2Name || 'PLAYER 2').toUpperCase().slice(0, 15), `${p2Hp}/${p2Stats.maxHp}`, true);

  // VS Crest at top center
  ctx.fillStyle = '#0B0F19';
  ctx.fillRect(334, 10, 52, 24);
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 2;
  ctx.strokeRect(334, 10, 52, 24);
  ctx.fillStyle = '#FACC15';
  ctx.font = 'bold 10px "Press Start 2P", monospace';
  ctx.fillText('BY1', 343, 27);

  ctx.restore();
}

function drawArcadeHpBar(ctx, x, y, w, h, current, max, fillColor, label, rightTag, isBoss = false) {
  const ratio = Math.max(0, Math.min(1, max > 0 ? current / max : 0));
  ctx.fillStyle = '#0B0F19';
  ctx.fillRect(x - 4, y - 18, w + 8, h + 24);
  ctx.strokeStyle = isBoss ? '#F43F5E' : '#334155';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 4, y - 18, w + 8, h + 24);

  ctx.fillStyle = '#F8FAFC';
  ctx.font = 'bold 8px "Press Start 2P", monospace';
  ctx.fillText(label, x + 2, y - 6);

  if (rightTag) {
    ctx.fillStyle = isBoss ? '#F43F5E' : '#94A3B8';
    ctx.font = 'bold 9px "JetBrains Mono", monospace';
    const rw = ctx.measureText(rightTag).width;
    ctx.fillText(rightTag, x + w - rw - 2, y - 6);
  }

  ctx.fillStyle = '#1E293B';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fillColor;
  ctx.fillRect(x, y, Math.round(w * ratio), h);
  ctx.strokeStyle = '#05080F';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
}
