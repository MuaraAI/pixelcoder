import React, { useEffect, useRef } from 'react';
import { getBiomeForStage } from '../data/gameCatalog';
import {
  createCombatAnimatorState,
  preloadCombatSprites,
  stepAndRenderArena,
  triggerCombatEvent,
} from '../lib/combatAnimator';

const W = 720;
const H = 236;

// Battle canvas: the shared combat animator draws the stage backdrop, hero rig,
// weapon-specific VFX tiers, damage popups and HP bars.
export default function GameCanvas({
  track,
  stage,
  totalStages = 0,
  lang = 'id',
  battlePhase = 'BATTLE_COMMAND',
  heroStats,
  heroHp = 0,
  monster,
  monsterHp = 0,
  combo = 1,
  combatTrigger = null,
  compact = false,
}) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const stateRef = useRef(null);
  const isEn = lang === 'en';
  const heroName = heroStats?.hero?.name || (isEn ? 'Hero' : 'Hero');
  const monsterName = monster?.name || (isEn ? 'Monster' : 'Monster');
  const heroMaxHp = heroStats?.maxHp || 0;
  const monsterMaxHp = monster?.maxHp || 0;

  useEffect(() => {
    if (!heroStats || !monster) return;
    if (!animRef.current) animRef.current = createCombatAnimatorState();
    stateRef.current = {
      heroStats,
      heroHp,
      monster,
      monsterHp,
      biome: getBiomeForStage(stage?.stageNumber || 1),
      isEvaluating: battlePhase === 'BATTLE_CODE' || battlePhase === 'BATTLE_TRANSITION',
      stageNumber: stage?.stageNumber || 1,
    };
  }, [heroStats, heroHp, monster, monsterHp, battlePhase, stage]);

  useEffect(() => {
    if (!heroStats || !monster) return;
    preloadCombatSprites(heroStats, monster);
  }, [heroStats, monster]);

  useEffect(() => {
    if (!combatTrigger || !heroStats) return;
    if (!animRef.current) animRef.current = createCombatAnimatorState();
    triggerCombatEvent(animRef.current, combatTrigger, combatTrigger.attackerStats || heroStats);
  }, [combatTrigger, heroStats]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    let frameId;
    let tick = 0;
    const render = () => {
      tick += 1;
      if (stateRef.current && animRef.current) {
        stepAndRenderArena(ctx, canvas.width, canvas.height, animRef.current, stateRef.current, tick);
      }
      frameId = requestAnimationFrame(render);
    };
    render();
    return () => cancelAnimationFrame(frameId);
  }, []);

  return (
    <section className="arcade-panel overflow-hidden shrink-0" aria-label={isEn ? 'Battle arena' : 'Arena pertarungan'}>
      <div
        className={`relative bg-[#05080F] flex items-center justify-center overflow-hidden ${
          compact ? 'h-[112px] sm:h-[132px]' : 'h-[175px] sm:h-[205px]'
        }`}
      >
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          aria-hidden="true"
          className="w-full h-full object-contain pixelated block"
        />
        <div className="arcade-scanlines absolute inset-0" aria-hidden="true" />
        <div className="absolute left-2 bottom-1.5 font-mono text-[9px] sm:text-[10px] text-[#E2E8F0] bg-[#05080F]/70 border border-[#52627A] px-1.5 py-0.5 pointer-events-none">
          {track?.name || ''} · STAGE {stage?.stageNumber || 1}
          {totalStages ? `/${totalStages}` : ''}
          {combo > 1 ? ` · COMBO x${combo}` : ''}
        </div>
      </div>
      {/* The canvas is decoration; HP lives only in pixels, so the same numbers are
          exposed as text for screen readers and small phones. */}
      <p className="sr-only">
        {isEn
          ? `${heroName} HP ${Math.max(0, heroHp)} of ${heroMaxHp}. ${monsterName} HP ${Math.max(0, monsterHp)} of ${monsterMaxHp}.`
          : `${heroName} HP ${Math.max(0, heroHp)} dari ${heroMaxHp}. ${monsterName} HP ${Math.max(0, monsterHp)} dari ${monsterMaxHp}.`}
      </p>
      <div
        aria-hidden="true"
        className="flex items-center justify-between gap-2 px-2 py-1 border-t border-[#243044] bg-[#0B0F19] font-mono text-[9px] sm:text-[10px] text-[#94A3B8] tabular-nums"
      >
        <span className="truncate">
          {heroName} <span className="text-[#A3E635]">{Math.max(0, heroHp)}/{heroMaxHp}</span>
        </span>
        <span className="truncate text-right">
          {monsterName} <span className="text-[#F43F5E]">{Math.max(0, monsterHp)}/{monsterMaxHp}</span>
        </span>
      </div>
    </section>
  );
}
