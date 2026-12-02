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
    <section className="arcade-panel overflow-hidden shrink-0" aria-label="Battle scene">
      <div
        className={`relative bg-[#05080F] flex items-center justify-center overflow-hidden ${
          compact ? 'h-[112px] sm:h-[132px]' : 'h-[175px] sm:h-[205px]'
        }`}
      >
        <canvas ref={canvasRef} width={W} height={H} className="w-full h-full object-contain pixelated block" />
        <div className="arcade-scanlines absolute inset-0" aria-hidden="true" />
        <div className="absolute left-2 bottom-1.5 font-mono text-[9px] sm:text-[10px] text-[#E2E8F0] bg-[#05080F]/70 border border-[#334155] px-1.5 py-0.5 pointer-events-none">
          {track?.name || ''} · STAGE {stage?.stageNumber || 1}
          {totalStages ? `/${totalStages}` : ''}
          {combo > 1 ? ` · COMBO x${combo}` : ''}
        </div>
      </div>
    </section>
  );
}
