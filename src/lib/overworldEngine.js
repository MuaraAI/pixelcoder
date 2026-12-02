import { FX_ASSETS, NPC_ASSETS } from '../data/gameCatalog.js';
import { buildNpcDialogues } from '../data/syllabusTranslations.js';
import { drawPixelHeroRig, getCachedSprite, preloadCombatSprites } from './combatAnimator.js';
import { drawStageBackdrop } from './stageBackdrops.js';

export const OVERWORLD_WIDTH = 960;
export const OVERWORLD_HEIGHT = 470;
export const WORLD_LENGTH = 1680;
export const WALK_MIN_X = 46;
export const WALK_MAX_X = 1620;
export const WALK_MIN_Y = 216;
export const WALK_MAX_Y = 398;

const PROP_ASSETS = {
  portalCrystal: '/assets/rpg/tiles/crystal_01.png',
};

export function preloadOverworldSprites(heroStats, monster) {
  preloadCombatSprites(heroStats, monster);
  Object.values(PROP_ASSETS).forEach(getCachedSprite);
}

/**
 * Builds deterministic Overworld entities with Animated Conversational NPCs:
 * [Prev Gate?] -> Sage Eldrin (Mentor) -> Blacksmith Torin -> Oracle Lyra -> Monster Guard -> Exit Gate
 */
export function createOverworldState(localizedStage, monster, isCleared, options = {}) {
  const stageNum = localizedStage.stageNumber;
  const lang = options.lang === 'en' ? 'en' : 'id';
  const npcs = buildNpcDialogues(localizedStage, monster, lang);
  const now = typeof Date !== 'undefined' ? Date.now() : 0;

  const entities = [];

  if (stageNum > 1) {
    entities.push({
      id: 'prev_gate',
      type: 'prev_gate',
      x: 56,
      y: 300,
      interactRadius: 84,
      label: `STAGE ${stageNum - 1}`,
      actionText: lang === 'en' ? `[E] Return to Stage ${stageNum - 1}` : `[E] Kembali ke Stage ${stageNum - 1}`,
    });
  }

  entities.push({
    id: `npc-mentor-${stageNum}`,
    type: 'npc',
    npcRole: 'mentor',
    spriteFrames: NPC_ASSETS.mentor.idle,
    accent: '#22D3EE',
    x: 410,
    y: 226,
    interactRadius: 98,
    solidRadius: 24,
    label: 'SAGE ELDRIN',
    actionText: lang === 'en' ? `[E] Talk to Sage Eldrin (${localizedStage.title})` : `[E] Bicara ke Sage Eldrin (${localizedStage.title})`,
    dialog: npcs.mentor,
  });

  entities.push({
    id: `npc-blacksmith-${stageNum}`,
    type: 'npc',
    npcRole: 'blacksmith',
    spriteFrames: NPC_ASSETS.blacksmith.idle,
    accent: '#FACC15',
    x: 690,
    y: 372,
    interactRadius: 96,
    solidRadius: 24,
    label: 'TORIN FORGE',
    actionText: lang === 'en' ? '[E] Talk to Blacksmith Torin (Armory)' : '[E] Bicara ke Pandai Besi Torin (Armory)',
    dialog: npcs.blacksmith,
  });

  entities.push({
    id: `npc-oracle-${stageNum}`,
    type: 'npc',
    npcRole: 'oracle',
    spriteFrames: NPC_ASSETS.mentor.idle,
    accent: '#A855F7',
    x: 920,
    y: 226,
    interactRadius: 98,
    solidRadius: 24,
    label: 'ORACLE LYRA',
    actionText: lang === 'en' ? `[E] Ask Oracle Lyra vs ${monster.name}` : `[E] Tanya Taktik Lawan ${monster.name}`,
    dialog: npcs.oracle,
  });

  entities.push({
    id: `monster-guard-${stageNum}`,
    type: 'monster',
    x: 1225,
    y: 304,
    originY: 304,
    interactRadius: 102,
    aggroRadius: 56,
    label: monster.name,
    actionText: isCleared
      ? lang === 'en'
        ? `[E] Rematch ${monster.name}`
        : `[E] Tantang Ulang ${monster.name}`
      : lang === 'en'
        ? `[E] Battle ${monster.name}!`
        : `[E] Lawan ${monster.name}!`,
  });

  entities.push({
    id: 'next_gate',
    type: 'next_gate',
    x: 1565,
    y: 300,
    interactRadius: 94,
    label: stageNum >= 15 ? 'THRONE END' : `PORTAL STG ${stageNum + 1}`,
    actionText: isCleared
      ? stageNum >= 15
        ? lang === 'en'
          ? '[E] Final Sanctum Cleared!'
          : '[E] Stage Akhir Selesai!'
        : lang === 'en'
          ? `[E] Enter Portal to Stage ${stageNum + 1}`
          : `[E] Lanjut ke Stage ${stageNum + 1}`
      : lang === 'en'
        ? `Defeat ${monster.name} first to unlock Portal`
        : `Kalahkan ${monster.name} dulu untuk membuka Portal`,
  });

  const spawnX = Math.max(WALK_MIN_X + 24, Math.min(WALK_MAX_X - 40, options.spawnX ?? 150));
  const spawnY = Math.max(WALK_MIN_Y + 12, Math.min(WALK_MAX_Y - 12, options.spawnY ?? 304));
  const initialCam = Math.max(0, Math.min(WORLD_LENGTH - OVERWORLD_WIDTH, spawnX - 340));

  return {
    stageNumber: stageNum,
    player: {
      x: spawnX,
      y: spawnY,
      speedPerSec: 275,
      facingLeft: false,
      isMoving: false,
    },
    cameraX: initialCam,
    lastStepMs: 0,
    elapsedSec: 0,
    encounterCooldownUntil: options.cooldownMs ? now + options.cooldownMs : 0,
    entities,
    dustParticles: [],
    ambientMotes: Array.from({ length: 28 }, (_, i) => ({
      x: (i * 61) % WORLD_LENGTH,
      y: 24 + ((i * 39) % 165),
      vy: -12 - (i % 3) * 5,
      size: i % 3 === 0 ? 3 : 2,
    })),
  };
}

export function stepOverworld(world, keysSet, props, tick, nowMs) {
  const { isCleared, hasNextStage } = props;
  const player = world.player;

  const dtSec = world.lastStepMs > 0 ? Math.min(0.05, Math.max(0.004, (nowMs - world.lastStepMs) / 1000)) : 1 / 60;
  world.lastStepMs = nowMs;
  world.elapsedSec += dtSec;

  let dx = 0;
  let dy = 0;
  if (keysSet.has('KeyA') || keysSet.has('ArrowLeft') || keysSet.has('left')) dx -= 1;
  if (keysSet.has('KeyD') || keysSet.has('ArrowRight') || keysSet.has('right')) dx += 1;
  if (keysSet.has('KeyW') || keysSet.has('ArrowUp') || keysSet.has('up')) dy -= 1;
  if (keysSet.has('KeyS') || keysSet.has('ArrowDown') || keysSet.has('down')) dy += 1;

  if (dx !== 0 && dy !== 0) {
    dx *= 0.7071;
    dy *= 0.7071;
  }

  player.isMoving = dx !== 0 || dy !== 0;
  if (dx < 0) player.facingLeft = true;
  if (dx > 0) player.facingLeft = false;

  const stepDist = player.speedPerSec * dtSec;
  let nextX = Math.max(WALK_MIN_X, Math.min(WALK_MAX_X, player.x + dx * stepDist));
  let nextY = Math.max(WALK_MIN_Y, Math.min(WALK_MAX_Y, player.y + dy * stepDist));

  for (const ent of world.entities) {
    if (!ent.solidRadius) continue;
    const vx = nextX - ent.x;
    const vy = nextY - ent.y;
    const dist = Math.hypot(vx, vy);
    const minDist = ent.solidRadius + 16;
    if (dist > 0.001 && dist < minDist) {
      const push = minDist - dist;
      nextX += (vx / dist) * push;
      nextY += (vy / dist) * push;
    }
  }

  player.x = Math.max(WALK_MIN_X, Math.min(WALK_MAX_X, nextX));
  player.y = Math.max(WALK_MIN_Y, Math.min(WALK_MAX_Y, nextY));

  if (player.isMoving && tick % 8 === 0) {
    world.dustParticles.push({
      x: player.x + (Math.random() - 0.5) * 14,
      y: player.y + 8,
      vx: -dx * 28 + (Math.random() - 0.5) * 16,
      vy: -18 - Math.random() * 14,
      life: 0.3,
    });
  }

  const targetCam = Math.max(0, Math.min(WORLD_LENGTH - OVERWORLD_WIDTH, player.x - 360));
  const camAlpha = 1 - Math.exp(-9 * dtSec);
  world.cameraX += (targetCam - world.cameraX) * camAlpha;

  const monEnt = world.entities.find((e) => e.type === 'monster');
  if (monEnt && !isCleared) {
    monEnt.y = monEnt.originY + Math.sin(world.elapsedSec * 2.5) * 26;
  }

  let nearestInteractable = null;
  let nearestDist = Infinity;

  for (const ent of world.entities) {
    const dist = Math.hypot(player.x - ent.x, player.y - ent.y);
    if (dist <= ent.interactRadius && dist < nearestDist) {
      nearestDist = dist;
      nearestInteractable = ent;
    }

    if (ent.type === 'monster' && !isCleared && nowMs >= world.encounterCooldownUntil) {
      if (dist <= ent.aggroRadius) {
        return { event: 'ENCOUNTER', entity: ent, nearestInteractable: ent };
      }
    }

    if (ent.type === 'next_gate' && isCleared && hasNextStage && nowMs >= world.encounterCooldownUntil) {
      if (dist <= 46 && player.x >= 1522) {
        return { event: 'NEXT_STAGE', entity: ent, nearestInteractable: ent };
      }
    }
  }

  // Smooth dust updates using dtSec
  for (let i = world.dustParticles.length - 1; i >= 0; i -= 1) {
    const pt = world.dustParticles[i];
    pt.x += pt.vx * dtSec;
    pt.y += pt.vy * dtSec;
    pt.life -= dtSec;
    if (pt.life <= 0) world.dustParticles.splice(i, 1);
  }
  world.ambientMotes.forEach((m) => {
    m.y += m.vy * dtSec;
    if (m.y < 16) m.y = 200;
  });

  return { event: null, nearestInteractable };
}

function drawRoundedRectStroke(ctx, x, y, w, h, fill, border, lw = 2) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = border;
  ctx.lineWidth = lw;
  ctx.strokeRect(x, y, w, h);
}

export function renderOverworld(ctx, width, height, world, props, tick) {
  ctx.imageSmoothingEnabled = false;
  const {
    stage,
    heroStats,
    monster,
    isCleared,
    readNpcs = {},
    nearestId = null,
    trackName = 'Python',
    lang = 'id',
  } = props;

  const camX = Math.round(world.cameraX);
  const horizonY = 186;
  const timeSec = world.elapsedSec;

  ctx.save();
  ctx.clearRect(0, 0, width, height);

  // 1. Progressive Stage 1-15 Dark Fantasy Parallax Backdrop
  const theme = drawStageBackdrop(ctx, width, height, stage.stageNumber, camX, timeSec, {
    horizonY,
    drawGroundStrip: false,
  });

  // 2. Camera World Space
  ctx.save();
  ctx.translate(-camX, 0);

  // Grass & Earth Meadow
  ctx.fillStyle = theme.grassShade;
  ctx.fillRect(0, horizonY, WORLD_LENGTH, 26);
  ctx.fillStyle = theme.grassTop;
  ctx.fillRect(0, horizonY, WORLD_LENGTH, 8);
  ctx.fillStyle = theme.earth;
  ctx.fillRect(0, horizonY + 26, WORLD_LENGTH, height - horizonY - 26);

  // Cobblestone / Obsidian Adventure Road
  const roadTop = 248;
  const roadH = 126;
  ctx.fillStyle = '#0B0F19';
  ctx.fillRect(0, roadTop - 4, WORLD_LENGTH, roadH + 8);
  ctx.fillStyle = theme.roadBase;
  ctx.fillRect(0, roadTop, WORLD_LENGTH, roadH);
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, roadTop, WORLD_LENGTH, 3);
  ctx.fillRect(0, roadTop + roadH - 3, WORLD_LENGTH, 3);

  for (let rx = 0; rx < WORLD_LENGTH; rx += 48) {
    ctx.fillStyle = rx % 96 === 0 ? theme.roadAlt : theme.roadBase;
    ctx.fillRect(rx + 4, roadTop + 10, 40, 46);
    ctx.fillRect(rx + 12, roadTop + 66, 34, 48);
  }

  // Torch Pillars lining north road edge
  const torchFrames = stage.stageNumber > 5 && stage.stageNumber <= 10 ? FX_ASSETS.torchesBlue : FX_ASSETS.torchesRed;
  const torchImg = getCachedSprite(torchFrames[Math.floor(timeSec * 8) % torchFrames.length]);
  [210, 560, 1050, 1410].forEach((tx) => {
    drawRoundedRectStroke(ctx, tx, horizonY - 18, 16, 40, '#1E293B', '#05080F', 2);
    if (torchImg?.complete && torchImg.naturalWidth > 0) {
      ctx.drawImage(torchImg, tx, horizonY - 46, 16, 30);
    }
  });

  // Ambient Motes & Footstep Dust
  ctx.fillStyle = theme.moteColor || '#A3E635';
  world.ambientMotes.forEach((m) => {
    ctx.globalAlpha = 0.42;
    ctx.fillRect(Math.round(m.x), Math.round(m.y), m.size, m.size);
  });
  ctx.fillStyle = '#94A3B8';
  world.dustParticles.forEach((pt) => {
    ctx.globalAlpha = Math.max(0, pt.life / 0.3) * 0.55;
    ctx.fillRect(Math.round(pt.x), Math.round(pt.y), 4, 4);
  });
  ctx.globalAlpha = 1;

  // 3. Y-Sorted Entities (Animated NPCs, Gates, Monster, Hero)
  const renderQueue = [];
  world.entities.forEach((ent) => renderQueue.push({ kind: 'entity', sortY: ent.y, ent }));
  renderQueue.push({ kind: 'player', sortY: world.player.y });
  renderQueue.sort((a, b) => a.sortY - b.sortY);

  for (const item of renderQueue) {
    if (item.kind === 'player') {
      const heroScale = 2.6;
      const hw = 32 * heroScale;
      const hh = 32 * heroScale;
      drawPixelHeroRig(ctx, {
        x: Math.round(world.player.x - hw / 2),
        y: Math.round(world.player.y - hh + 8),
        scale: heroScale,
        heroStats,
        tick,
        timeSec,
        facingLeft: world.player.facingLeft,
        isMoving: world.player.isMoving,
        isAttacking: false,
        drawShadow: true,
        groundY: Math.round(world.player.y + 8),
      });
      continue;
    }

    const { ent } = item;
    const isNear = ent.id === nearestId;

    if (ent.type === 'npc') {
      const talked = Boolean(readNpcs[ent.id]);
      const frameIdx = Math.floor(timeSec * 3.2) % ent.spriteFrames.length;
      const npcImg = getCachedSprite(ent.spriteFrames[frameIdx]);
      const npcScale = 2.45;
      const nw = Math.round(32 * npcScale);
      const nh = Math.round(32 * npcScale);
      const breath = Math.sin(timeSec * 2.8 + ent.x * 0.01) * 1.5;

      // Shadow + Ground Ring
      ctx.fillStyle = 'rgba(5, 8, 15, 0.5)';
      ctx.fillRect(Math.round(ent.x - 22), Math.round(ent.y + 2), 44, 6);
      if (isNear) {
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 2;
        ctx.strokeRect(Math.round(ent.x - 26), Math.round(ent.y - 6), 52, 14);
      }

      if (npcImg?.complete && npcImg.naturalWidth > 0) {
        ctx.save();
        ctx.translate(ent.x, ent.y + breath);
        if (world.player.x < ent.x) ctx.scale(-1, 1); // NPC turns to face hero naturally!
        ctx.drawImage(npcImg, -nw / 2, -nh + 6, nw, nh);
        ctx.restore();
      }

      // Speech Bubble '...' above NPC + Nameplate
      const bubbleBob = Math.round(Math.sin(timeSec * 4) * 2);
      if (!talked) {
        drawRoundedRectStroke(ctx, ent.x - 16, ent.y - nh - 24 + bubbleBob, 32, 14, '#090D16', ent.accent, 2);
        ctx.fillStyle = ent.accent;
        ctx.font = 'bold 8px "Press Start 2P", monospace';
        ctx.fillText('...', ent.x - 9, ent.y - nh - 14 + bubbleBob);
      }

      ctx.font = 'bold 8px "JetBrains Mono", monospace';
      const labelTxt = talked ? `${ent.label} OK` : ent.label;
      const pw = Math.round(ctx.measureText(labelTxt).width + 14);
      drawRoundedRectStroke(
        ctx,
        Math.round(ent.x - pw / 2),
        Math.round(ent.y - nh - 6),
        pw,
        15,
        '#090D16',
        talked ? '#A3E635' : ent.accent,
        2
      );
      ctx.fillStyle = talked ? '#A3E635' : ent.accent;
      ctx.fillText(labelTxt, Math.round(ent.x - ctx.measureText(labelTxt).width / 2), Math.round(ent.y - nh + 5));
    } else if (ent.type === 'monster') {
      if (!isCleared) {
        const monScale = (monster.width >= 48 ? 1.85 : 2.55) * (monster.visualScale || 1);
        const mw = Math.round(monster.width * monScale);
        const mh = Math.round(monster.height * monScale);
        const bob = monster.isFlying ? Math.round(Math.sin(timeSec * 3.8) * 7) - 6 : Math.sin(timeSec * 2.8) * 1.5;

        ctx.save();
        ctx.strokeStyle = monster.isBoss ? '#F43F5E' : '#FACC15';
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.4 + Math.sin(timeSec * 5) * 0.25;
        ctx.strokeRect(ent.x - ent.aggroRadius, ent.y - 16, ent.aggroRadius * 2, 26);
        ctx.restore();

        ctx.fillStyle = 'rgba(5, 8, 15, 0.5)';
        ctx.fillRect(Math.round(ent.x - mw * 0.35), Math.round(ent.y + 4), Math.round(mw * 0.7), 6);

        const mImg = getCachedSprite(monster.frames.idle[Math.floor(timeSec * 3.4) % 2]);
        if (mImg?.complete && mImg.naturalWidth > 0) {
          ctx.save();
          ctx.translate(ent.x, ent.y + bob);
          ctx.drawImage(mImg, -mw / 2, -mh + 6, mw, mh);
          ctx.restore();
        }

        const tag = `${monster.isBoss ? 'BOSS' : `LV.${stage.stageNumber}`} ! ${monster.name.toUpperCase()}`;
        ctx.font = 'bold 8px "JetBrains Mono", monospace';
        const bw = Math.max(106, Math.round(ctx.measureText(tag).width + 14));
        drawRoundedRectStroke(ctx, Math.round(ent.x - bw / 2), Math.round(ent.y - mh - 20), bw, 16, '#090D16', '#F43F5E', 2);
        ctx.fillStyle = '#F43F5E';
        ctx.fillText(tag, Math.round(ent.x - ctx.measureText(tag).width / 2), Math.round(ent.y - mh - 9));
      } else {
        const coinImg = getCachedSprite(FX_ASSETS.coinXp);
        const floatY = Math.round(Math.sin(timeSec * 4) * 5);
        if (coinImg?.complete && coinImg.naturalWidth > 0) {
          ctx.drawImage(coinImg, ent.x - 16, ent.y - 38 + floatY, 32, 32);
        }
        drawRoundedRectStroke(ctx, ent.x - 48, ent.y - 60, 96, 15, '#090D16', '#A3E635', 2);
        ctx.fillStyle = '#A3E635';
        ctx.font = 'bold 8px "JetBrains Mono", monospace';
        const txt = 'DEFEATED (E)';
        ctx.fillText(txt, Math.round(ent.x - ctx.measureText(txt).width / 2), ent.y - 50);
      }
    } else if (ent.type === 'next_gate' || ent.type === 'prev_gate') {
      const isExit = ent.type === 'next_gate';
      const unlocked = !isExit || isCleared;
      const borderCol = unlocked ? '#A3E635' : '#F43F5E';
      drawRoundedRectStroke(ctx, ent.x - 24, ent.y - 68, 48, 72, '#0B0F19', borderCol, 3);
      ctx.fillStyle = unlocked ? 'rgba(163, 230, 53, 0.25)' : 'rgba(244, 63, 94, 0.2)';
      ctx.fillRect(ent.x - 18, ent.y - 62, 36, 60);

      const crystal = getCachedSprite(PROP_ASSETS.portalCrystal);
      if (crystal?.complete && crystal.naturalWidth > 0) {
        const cy = Math.round(Math.sin(timeSec * 4) * 4);
        ctx.drawImage(crystal, ent.x - 16, ent.y - 46 + cy, 32, 32);
      }

      drawRoundedRectStroke(ctx, ent.x - 50, ent.y - 90, 100, 16, '#090D16', borderCol, 2);
      ctx.fillStyle = borderCol;
      ctx.font = 'bold 8px "JetBrains Mono", monospace';
      const gText = unlocked ? ent.label : 'LOCKED GATE';
      ctx.fillText(gText, Math.round(ent.x - ctx.measureText(gText).width / 2), ent.y - 79);
    }
  }

  // 4. Floating [E] Interaction Prompt above Nearest NPC / Portal / Monster
  if (nearestId) {
    const activeEnt = world.entities.find((e) => e.id === nearestId);
    if (activeEnt) {
      const badgeLabel =
        activeEnt.type === 'next_gate' && !isCleared
          ? '[!] LOCKED'
          : activeEnt.type === 'npc'
            ? lang === 'en'
              ? '[E] TALK'
              : '[E] BICARA'
            : '[E] INTERACT';
      ctx.font = 'bold 9px "Press Start 2P", monospace';
      const tw = ctx.measureText(badgeLabel).width;
      const bw = Math.max(94, tw + 16);
      const bx = Math.round(activeEnt.x - bw / 2);
      const by = Math.round(activeEnt.y - (activeEnt.type === 'next_gate' ? 114 : 112) + Math.sin(timeSec * 6) * 3);
      drawRoundedRectStroke(ctx, bx, by, bw, 20, '#0B0F19', '#FACC15', 2);
      ctx.fillStyle = '#FACC15';
      ctx.fillText(badgeLabel, Math.round(activeEnt.x - tw / 2), by + 14);
    }
  }

  ctx.restore(); // exit camera space

  // 5. Screen-Fixed Zone Banner & Mini Road Radar
  const biomeTag = (lang === 'en' ? theme.zone_en : theme.zone_id).toUpperCase();
  const zoneTitle = `STG ${String(stage.stageNumber).padStart(2, '0')} · ${stage.title.toUpperCase()} (${trackName.toUpperCase()})`;
  ctx.font = 'bold 9px "JetBrains Mono", monospace';
  const biomeW = Math.round(ctx.measureText(biomeTag).width);
  const titleW = Math.round(ctx.measureText(zoneTitle).width);
  const zw = Math.min(width - 236, biomeW + titleW + 34);
  drawRoundedRectStroke(ctx, 12, 10, zw, 24, 'rgba(11, 15, 25, 0.9)', '#334155', 2);
  ctx.fillStyle = '#22D3EE';
  ctx.fillText(biomeTag, 20, 25);
  ctx.fillStyle = '#334155';
  ctx.fillRect(26 + biomeW, 14, 2, 16);
  ctx.fillStyle = '#F8FAFC';
  ctx.fillText(zoneTitle, 34 + biomeW, 25);

  const mapW = 200;
  const mapX = width - mapW - 12;
  drawRoundedRectStroke(ctx, mapX, 10, mapW, 24, 'rgba(11, 15, 25, 0.9)', '#334155', 2);
  ctx.fillStyle = '#334155';
  ctx.fillRect(mapX + 14, 21, mapW - 28, 2);

  const pxNorm = (world.player.x - WALK_MIN_X) / (WORLD_LENGTH - WALK_MIN_X);
  world.entities.forEach((ent) => {
    if (ent.type === 'prev_gate') return;
    const ex = mapX + 14 + Math.max(0, Math.min(1, (ent.x - WALK_MIN_X) / (WORLD_LENGTH - WALK_MIN_X))) * (mapW - 28);
    ctx.fillStyle =
      ent.type === 'monster'
        ? isCleared
          ? '#A3E635'
          : '#F43F5E'
        : ent.type === 'next_gate'
          ? isCleared
            ? '#A3E635'
            : '#64748B'
          : '#FACC15';
    ctx.fillRect(Math.round(ex - 2), 18, 5, 8);
  });

  const heroPinX = mapX + 14 + Math.max(0, Math.min(1, pxNorm)) * (mapW - 28);
  drawRoundedRectStroke(ctx, Math.round(heroPinX - 4), 16, 8, 12, '#A3E635', '#05080F', 1);

  ctx.restore();
}
