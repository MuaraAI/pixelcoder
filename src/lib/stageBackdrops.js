/**
 * 15-Stage Progressive Dark-Fantasy Pixel Backdrops:
 * Stage 1: Lush Jungle / Canopy Forest
 * Stage 2: Dark Shrouded Forest + Misty Fogs
 * Stage 3-5: Dusk Forest + Distant Dark-Fantasy Royal Castle appearing on the horizon
 * Stage 6-8: Cursed Moor + Looming Gothic Fortress & Red Moon
 * Stage 9-11: Obsidian Castle Outer Gates & Fortress Walls
 * Stage 12-14: Interior Gothic Citadel Stained-Glass Hall
 * Stage 15: Obsidian Dragon Throne Sanctum (Molten Fissures & Crimson Crest)
 */
export function getStageBackdropTheme(stageNumber = 1) {
  const n = Math.max(1, Math.min(15, Number(stageNumber) || 1));

  if (n === 1) {
    return {
      stageNumber: n,
      zone_id: 'Hutan Rimba Zamrud',
      zone_en: 'Emerald Wildwood',
      skyTop: '#0B1D26',
      skyMid: '#123134',
      skyBottom: '#1C4532',
      moonColor: '#A3E635',
      moonRadius: 18,
      castleScale: 0,
      castleMode: 'none',
      treeDensity: 1.0,
      treeColorBack: '#153626',
      treeColorFront: '#0E2419',
      foliageColor: '#2E6B34',
      fogAlpha: 0.1,
      fogColor: '#A3E635',
      grassTop: '#4D7C0F',
      grassShade: '#365314',
      earth: '#1B2824',
      roadBase: '#1F2D27',
      roadAlt: '#263830',
      moteColor: '#A3E635',
      isInterior: false,
    };
  }

  if (n === 2) {
    return {
      stageNumber: n,
      zone_id: 'Hutan Gelap Berkabut',
      zone_en: 'Shrouded Darkwood',
      skyTop: '#080B18',
      skyMid: '#0F1528',
      skyBottom: '#181E33',
      moonColor: '#94A3B8',
      moonRadius: 20,
      castleScale: 0,
      castleMode: 'none',
      treeDensity: 0.95,
      treeColorBack: '#101624',
      treeColorFront: '#090D16',
      foliageColor: '#1E293B',
      fogAlpha: 0.24,
      fogColor: '#64748B',
      grassTop: '#2E4C1B',
      grassShade: '#1A2E0E',
      earth: '#141926',
      roadBase: '#192030',
      roadAlt: '#20283B',
      moteColor: '#22D3EE',
      isInterior: false,
    };
  }

  if (n <= 5) {
    const progress = (n - 2) / 3; // 0.33, 0.66, 1.0
    return {
      stageNumber: n,
      zone_id: n === 3 ? 'Tepi Hutan · Penampakan Kastil' : 'Jalan Senja Menuju Kastil',
      zone_en: n === 3 ? 'Forest Edge · Distant Castle' : 'Twilight Castle Approach',
      skyTop: '#0B0B1D',
      skyMid: '#181332',
      skyBottom: '#2A1B47',
      moonColor: '#E2E8F0',
      moonRadius: 24,
      castleScale: 0.34 + progress * 0.22,
      castleMode: 'distant',
      castleWindow: '#FACC15',
      treeDensity: 0.72 - progress * 0.14,
      treeColorBack: '#141129',
      treeColorFront: '#0B0917',
      foliageColor: '#231942',
      fogAlpha: 0.22,
      fogColor: '#A855F7',
      grassTop: '#134E4A',
      grassShade: '#0F292E',
      earth: '#171929',
      roadBase: '#1E2236',
      roadAlt: '#262B44',
      moteColor: '#A855F7',
      isInterior: false,
    };
  }

  if (n <= 8) {
    const progress = (n - 5) / 3;
    return {
      stageNumber: n,
      zone_id: 'Pelataran Luar Kastil Gelap',
      zone_en: 'Cursed Castle Outskirts',
      skyTop: '#0F0819',
      skyMid: '#1F102E',
      skyBottom: '#33153E',
      moonColor: '#F43F5E',
      moonRadius: 28,
      castleScale: 0.64 + progress * 0.24,
      castleMode: 'approach',
      castleWindow: '#F43F5E',
      treeDensity: 0.38,
      treeColorBack: '#180E24',
      treeColorFront: '#0D0714',
      foliageColor: '#2E1437',
      fogAlpha: 0.2,
      fogColor: '#F43F5E',
      grassTop: '#0E7490',
      grassShade: '#164E63',
      earth: '#161626',
      roadBase: '#1E1E30',
      roadAlt: '#2A2842',
      moteColor: '#22D3EE',
      isInterior: false,
    };
  }

  if (n <= 11) {
    const progress = (n - 8) / 3;
    return {
      stageNumber: n,
      zone_id: 'Gerbang Benteng Obsidian',
      zone_en: 'Obsidian Fortress Gates',
      skyTop: '#110713',
      skyMid: '#240D21',
      skyBottom: '#3D132B',
      moonColor: '#EF4444',
      moonRadius: 34,
      castleScale: 0.94 + progress * 0.22,
      castleMode: 'gates',
      castleWindow: '#FACC15',
      treeDensity: 0,
      treeColorBack: '#1E0D1D',
      treeColorFront: '#110710',
      foliageColor: '#3B112B',
      fogAlpha: 0.16,
      fogColor: '#F43F5E',
      grassTop: '#475569',
      grassShade: '#1E293B',
      earth: '#161421',
      roadBase: '#221F30',
      roadAlt: '#2D2940',
      moteColor: '#FACC15',
      isInterior: false,
    };
  }

  return {
    stageNumber: n,
    zone_id: n === 15 ? 'Tahta Obsidian Sang Naga' : 'Aula Dalam Istana Gelap',
    zone_en: n === 15 ? 'Obsidian Dragon Throne' : 'Dark Citadel Cathedral Hall',
    skyTop: n === 15 ? '#1B060D' : '#120816',
    skyMid: n === 15 ? '#2F0A14' : '#210F26',
    skyBottom: n === 15 ? '#4C101B' : '#321433',
    moonColor: '#F43F5E',
    moonRadius: n === 15 ? 42 : 30,
    castleScale: 1.25,
    castleMode: n === 15 ? 'throne' : 'interior',
    castleWindow: n === 15 ? '#F43F5E' : '#A855F7',
    treeDensity: 0,
    treeColorBack: '#260B18',
    treeColorFront: '#14060E',
    foliageColor: '#4C112B',
    fogAlpha: 0.2,
    fogColor: n === 15 ? '#F97316' : '#A855F7',
    grassTop: '#BE123C',
    grassShade: '#881337',
    earth: '#16101B',
    roadBase: '#211826',
    roadAlt: '#2D2034',
    moteColor: n === 15 ? '#FACC15' : '#F43F5E',
    isInterior: true,
  };
}

function drawGothicCastleCluster(ctx, cx, horizonY, scale, winColor, mode) {
  ctx.save();
  ctx.translate(cx, horizonY);
  ctx.scale(scale, scale);

  // Main Keep Silhouette
  ctx.fillStyle = '#0D0B18';
  ctx.fillRect(-130, -110, 260, 110);
  // Central Citadel Spire
  ctx.fillRect(-42, -185, 84, 185);
  // Roof Triangle / Spire Point
  for (let i = 0; i < 6; i += 1) {
    ctx.fillRect(-38 + i * 6, -195 - i * 9, 76 - i * 12, 10);
  }
  // Twin Flanking Towers
  ctx.fillRect(-165, -145, 52, 145);
  ctx.fillRect(113, -145, 52, 145);
  for (let i = 0; i < 4; i += 1) {
    ctx.fillRect(-162 + i * 6, -155 - i * 8, 46 - i * 12, 9);
    ctx.fillRect(116 + i * 6, -155 - i * 8, 46 - i * 12, 9);
  }
  // Battlements / Crenellations
  for (let bx = -126; bx <= 116; bx += 18) {
    ctx.fillRect(bx, -120, 10, 10);
  }

  // Glowing Castle Windows & Gate Portcullis
  ctx.fillStyle = winColor || '#FACC15';
  ctx.globalAlpha = mode === 'distant' ? 0.55 : 0.82;
  [-146, -134, 130, 142].forEach((wx) => ctx.fillRect(wx, -115, 5, 14));
  [-20, 12].forEach((wx) => ctx.fillRect(wx, -145, 7, 18));
  [-86, -64, 56, 78].forEach((wx) => ctx.fillRect(wx, -78, 6, 16));

  if (mode === 'gates' || mode === 'approach') {
    ctx.fillStyle = '#07050E';
    ctx.globalAlpha = 1;
    ctx.fillRect(-28, -56, 56, 56);
    ctx.fillStyle = winColor || '#F43F5E';
    ctx.globalAlpha = 0.35;
    ctx.fillRect(-22, -50, 44, 50);
  }

  ctx.restore();
}

function drawInteriorCitadelHall(ctx, width, horizonY, theme, timeSec, camX) {
  const offset = -Math.round(camX * 0.35) % 190;
  for (let px = offset - 190; px < width + 190; px += 190) {
    // Gothic stone pillar
    ctx.fillStyle = '#1E162B';
    ctx.fillRect(px, 14, 34, horizonY - 14);
    ctx.fillStyle = '#332447';
    ctx.fillRect(px + 4, 14, 6, horizonY - 14);

    // Tall stained-glass pointed window between pillars
    const wx = px + 68;
    ctx.fillStyle = theme.castleWindow;
    ctx.globalAlpha = 0.24 + Math.sin(timeSec * 2 + px * 0.02) * 0.06;
    ctx.fillRect(wx, 34, 62, 108);
    ctx.fillRect(wx + 12, 22, 38, 14);
    ctx.globalAlpha = 1;

    // Window Mullions
    ctx.fillStyle = '#0D0814';
    ctx.fillRect(wx + 29, 22, 4, 120);
    ctx.fillRect(wx, 78, 62, 4);
  }

  if (theme.castleMode === 'throne') {
    // Glowing Crimson Dragon Crest behind central throne sky
    ctx.fillStyle = '#F43F5E';
    ctx.globalAlpha = 0.22 + Math.sin(timeSec * 3) * 0.08;
    ctx.fillRect(width / 2 - 44, 24, 88, 88);
    ctx.globalAlpha = 1;
  }
}

function drawForestCanopyLayer(ctx, width, horizonY, theme, camX) {
  if (theme.treeDensity <= 0) return;

  // Back dense silhouette woods
  const backStep = theme.stageNumber === 1 ? 66 : 86;
  const backOff = -Math.round(camX * 0.22) % backStep;
  ctx.fillStyle = theme.treeColorBack;
  for (let tx = backOff - backStep; tx < width + backStep; tx += backStep) {
    const h = 48 + ((Math.abs(tx) * 13) % 34);
    ctx.fillRect(tx + 12, horizonY - h, 14, h);
    ctx.fillStyle = theme.foliageColor;
    ctx.globalAlpha = 0.45;
    ctx.fillRect(tx - 6, horizonY - h - 22, 50, 32);
    ctx.fillRect(tx + 4, horizonY - h - 36, 30, 16);
    ctx.globalAlpha = 1;
    ctx.fillStyle = theme.treeColorBack;
  }

  // Midground foreground trees (thinner as stage approaches the castle)
  const frontStep = theme.stageNumber === 1 ? 110 : theme.stageNumber === 2 ? 128 : 175;
  const frontOff = -Math.round(camX * 0.45) % frontStep;
  for (let tx = frontOff - frontStep; tx < width + frontStep; tx += frontStep) {
    ctx.fillStyle = theme.treeColorFront;
    ctx.fillRect(tx + 18, horizonY - 76, 16, 76);
    ctx.fillStyle = theme.foliageColor;
    ctx.fillRect(tx - 4, horizonY - 94, 60, 32);
    ctx.fillRect(tx + 8, horizonY - 110, 36, 18);
  }
}

export function drawStageBackdrop(ctx, width, height, stageNumber, cameraX, timeSec, opts = {}) {
  const theme = getStageBackdropTheme(stageNumber);
  const horizonY = opts.horizonY ?? 186;

  // 1. Sky Bands
  const b1 = Math.round(horizonY * 0.38);
  const b2 = Math.round(horizonY * 0.72);
  ctx.fillStyle = theme.skyTop;
  ctx.fillRect(0, 0, width, b1);
  ctx.fillStyle = theme.skyMid;
  ctx.fillRect(0, b1, width, b2 - b1);
  ctx.fillStyle = theme.skyBottom;
  ctx.fillRect(0, b2, width, horizonY - b2);

  // Stars / Embers in upper sky
  ctx.fillStyle = theme.moteColor;
  for (let i = 0; i < 20; i += 1) {
    const sx = ((i * 89 - Math.round(cameraX * 0.06)) % width + width) % width;
    const sy = 14 + ((i * 23) % (horizonY * 0.48));
    ctx.globalAlpha = 0.25 + 0.25 * Math.abs(Math.sin(timeSec * 1.4 + i));
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;

  // Moon (subtle halo + pixel disc)
  if (!theme.isInterior) {
    const moonX = Math.round(width * 0.78 - (cameraX * 0.03));
    const moonY = Math.round(horizonY * 0.26);
    ctx.fillStyle = theme.moonColor;
    ctx.globalAlpha = 0.14;
    ctx.fillRect(moonX - theme.moonRadius - 6, moonY - theme.moonRadius - 6, (theme.moonRadius + 6) * 2, (theme.moonRadius + 6) * 2);
    ctx.globalAlpha = 0.88;
    ctx.fillRect(moonX - theme.moonRadius, moonY - theme.moonRadius, theme.moonRadius * 2, theme.moonRadius * 2);
    ctx.globalAlpha = 1;
  }

  // 2. Dark Fantasy Castle / Interior Cathedral Layer
  if (theme.isInterior) {
    drawInteriorCitadelHall(ctx, width, horizonY, theme, timeSec, cameraX);
  } else if (theme.castleScale > 0) {
    const castleX = Math.round(width * 0.56 - cameraX * 0.12);
    drawGothicCastleCluster(ctx, castleX, horizonY + 2, theme.castleScale, theme.castleWindow, theme.castleMode);
  }

  // 3. Trees / Mist Layer
  drawForestCanopyLayer(ctx, width, horizonY, theme, cameraX);

  if (theme.fogAlpha > 0) {
    ctx.fillStyle = theme.fogColor;
    ctx.globalAlpha = theme.fogAlpha * 0.35;
    ctx.fillRect(0, horizonY - 26, width, 26);
    ctx.globalAlpha = 1;
  }

  // 4. Grass / Stone Turf Floor (if requested for arena)
  if (opts.drawGroundStrip) {
    ctx.fillStyle = theme.grassTop;
    ctx.fillRect(0, horizonY, width, 9);
    ctx.fillStyle = theme.grassShade;
    ctx.fillRect(0, horizonY + 9, width, 5);
    ctx.fillStyle = theme.earth;
    ctx.fillRect(0, horizonY + 14, width, height - (horizonY + 14));
    ctx.fillStyle = '#05080F';
    ctx.fillRect(0, horizonY, width, 3);
    for (let gx = 0; gx < width; gx += 36) {
      ctx.fillRect(gx, horizonY + 14, 2, height - horizonY);
    }
    if (stageNumber === 15) {
      // Glowing molten dragon fissure cracks along Obsidian Sanctum ground
      ctx.fillStyle = '#F97316';
      ctx.globalAlpha = 0.5 + Math.sin(timeSec * 3.6) * 0.25;
      [60, 210, 420, 590].forEach((lx) => {
        ctx.fillRect(lx, horizonY + 18, 42, 3);
        ctx.fillRect(lx + 18, horizonY + 21, 18, 3);
      });
      ctx.globalAlpha = 1;
    }
  }

  return theme;
}
