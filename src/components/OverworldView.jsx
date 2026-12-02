import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Compass, Swords } from 'lucide-react';
import NpcDialog from './NpcDialog';
import { HERO_CLASSES } from '../data/gameCatalog';
import { t } from '../lib/i18n';
import {
  OVERWORLD_HEIGHT,
  OVERWORLD_WIDTH,
  createOverworldState,
  preloadOverworldSprites,
  renderOverworld,
  stepOverworld,
} from '../lib/overworldEngine';

const TRACK_CHIPS = [
  { id: 'python', label: 'PY', color: '#38BDF8' },
  { id: 'cpp', label: 'C++', color: '#A3E635' },
  { id: 'javascript', label: 'JS', color: '#FACC15' },
];

export default function OverworldView({
  track,
  trackId,
  onSelectTrack,
  stage,
  lang = 'id',
  monster,
  heroStats,
  isCleared,
  hasNextStage,
  spawnConfig,
  readNpcs,
  isPausedOrModal,
  activeDialog,
  onOpenDialog,
  onCloseDialog,
  onOpenArmory,
  onTriggerEncounter,
  onNextStage,
  onPrevStage,
  onSelectHero,
  onOpenPvp,
}) {
  const canvasRef = useRef(null);
  const worldRef = useRef(null);
  const keysRef = useRef(new Set());
  const eventLockRef = useRef(false);
  const lastNearestRef = useRef(null);
  const toastTimerRef = useRef(null);

  const [nearestEnt, setNearestEnt] = useState(null);
  const [heroSwapBanner, setHeroSwapBanner] = useState(null);

  const propsRef = useRef({
    stage,
    monster,
    heroStats,
    isCleared,
    hasNextStage,
    readNpcs,
    trackName: track.name,
    lang,
  });

  useEffect(() => {
    propsRef.current = {
      stage,
      monster,
      heroStats,
      isCleared,
      hasNextStage,
      readNpcs,
      trackName: track.name,
      lang,
    };
    preloadOverworldSprites(heroStats, monster);
  }, [stage, monster, heroStats, isCleared, hasNextStage, readNpcs, track.name, lang]);

  // Build Overworld state cleanly on stage / spawn / language changes
  useEffect(() => {
    worldRef.current = createOverworldState(stage, monster, isCleared, {
      spawnX: spawnConfig.x,
      spawnY: spawnConfig.y,
      cooldownMs: spawnConfig.cooldownMs,
      lang,
    });
    eventLockRef.current = false;
    keysRef.current.clear();
  }, [track.id, stage, monster, isCleared, spawnConfig, lang]);

  const interactWithEntity = useCallback(
    (ent) => {
      if (!ent) return;
      keysRef.current.clear();
      if (ent.type === 'npc') {
        onOpenDialog(ent);
      } else if (ent.type === 'monster') {
        eventLockRef.current = true;
        onTriggerEncounter();
      } else if (ent.type === 'next_gate') {
        if (isCleared && hasNextStage) {
          eventLockRef.current = true;
          onNextStage();
        } else if (isCleared && !hasNextStage) {
          onOpenDialog({
            id: 'final-clear-notice',
            type: 'npc',
            npcRole: 'mentor',
            dialog: {
              npcKind: 'mentor',
              speaker: 'Sage Eldrin',
              roleTitle: lang === 'en' ? 'Final Victory' : 'Kemenangan Akhir',
              concept: track.name,
              pages: [
                {
                  text:
                    lang === 'en'
                      ? 'Magnificent! You conquered all 15 stages up to the Obsidian Dragon Throne! Open World Map [ESC] to try another language or test your speed in 1v1 By1 Online Duel.'
                      : 'Luar biasa! Kamu menaklukkan seluruh 15 Stage hingga Tahta Naga Obsidian! Buka Peta Dunia [ESC] untuk jalur bahasa lain atau tantang pemain di Duel By1 Online.',
                  codeSnippet: '',
                },
              ],
            },
          });
        } else {
          onOpenDialog({
            id: 'locked-gate-notice',
            type: 'npc',
            npcRole: 'mentor',
            dialog: {
              npcKind: 'mentor',
              speaker: 'Oracle Lyra',
              roleTitle: lang === 'en' ? 'Sealed Portal' : 'Portal Tersegel',
              concept: monster.name,
              pages: [
                {
                  text:
                    lang === 'en'
                      ? `The portal to Stage ${stage.stageNumber + 1} is sealed by ${monster.name}. Head back west to engage in Turn-Based Coding Battle!`
                      : `Portal menuju Stage ${stage.stageNumber + 1} masih disegel oleh ${monster.name}. Kembali ke kiri untuk menghadapinya dalam duel coding!`,
                  codeSnippet: '',
                },
              ],
            },
          });
        }
      } else if (ent.type === 'prev_gate') {
        eventLockRef.current = true;
        onPrevStage();
      }
    },
    [isCleared, hasNextStage, monster.name, stage.stageNumber, track.name, lang, onOpenDialog, onTriggerEncounter, onNextStage, onPrevStage]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    let rafId;
    let tick = 0;

    const frame = () => {
      tick += 1;
      const world = worldRef.current;
      const p = propsRef.current;
      if (world && !eventLockRef.current) {
        const paused = Boolean(activeDialog) || isPausedOrModal;
        const activeKeys = paused ? new Set() : keysRef.current;
        const step = stepOverworld(world, activeKeys, p, tick, Date.now());

        const nextId = step.nearestInteractable?.id || null;
        if (nextId !== lastNearestRef.current) {
          lastNearestRef.current = nextId;
          setNearestEnt(step.nearestInteractable || null);
        }

        if (step.event === 'ENCOUNTER') {
          eventLockRef.current = true;
          keysRef.current.clear();
          onTriggerEncounter();
        } else if (step.event === 'NEXT_STAGE') {
          eventLockRef.current = true;
          keysRef.current.clear();
          onNextStage();
        }

        renderOverworld(ctx, canvas.width, canvas.height, world, {
          ...p,
          nearestId: lastNearestRef.current,
        }, tick);
      }
      rafId = requestAnimationFrame(frame);
    };

    frame();
    return () => cancelAnimationFrame(rafId);
  }, [activeDialog, isPausedOrModal, onTriggerEncounter, onNextStage]);

  useEffect(() => {
    if (activeDialog || isPausedOrModal) {
      keysRef.current.clear();
      return undefined;
    }

    const handleKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }

      if (e.code === 'KeyE' || e.code === 'Space') {
        if (!e.repeat && lastNearestRef.current && worldRef.current) {
          const ent = worldRef.current.entities.find((x) => x.id === lastNearestRef.current);
          if (ent) interactWithEntity(ent);
        }
        return;
      }

      if (e.code === 'KeyB' && !e.repeat && onOpenPvp) {
        keysRef.current.clear();
        onOpenPvp();
        return;
      }

      if (!e.repeat && /^Digit[1-8]$/.test(e.code)) {
        const idx = Number(e.code.replace('Digit', '')) - 1;
        const chosen = HERO_CLASSES[idx];
        if (chosen) {
          onSelectHero(chosen.id);
          setHeroSwapBanner(`${chosen.name} (${lang === 'en' ? chosen.perkLabel : chosen.perkLabel_id})`);
          if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
          toastTimerRef.current = setTimeout(() => setHeroSwapBanner(null), 1600);
        }
        return;
      }

      keysRef.current.add(e.code);
    };

    const handleKeyUp = (e) => keysRef.current.delete(e.code);
    const handleBlur = () => keysRef.current.clear();

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, [activeDialog, isPausedOrModal, interactWithEntity, onSelectHero, onOpenPvp, lang]);

  const bindVirtualKey = (dir) => ({
    onPointerDown: (e) => {
      e.preventDefault();
      keysRef.current.add(dir);
    },
    onPointerUp: () => keysRef.current.delete(dir),
    onPointerLeave: () => keysRef.current.delete(dir),
    onPointerCancel: () => keysRef.current.delete(dir),
  });

  return (
    <section aria-label="2D Overworld Exploration" className="flex-1 flex flex-col gap-2.5 min-h-0">
      <div className="relative flex-1 min-h-[260px] bg-[#090D16] border-[3px] border-[#334155] shadow-[4px_4px_0_#05080F] overflow-hidden flex items-center justify-center">
        <canvas
          ref={canvasRef}
          width={OVERWORLD_WIDTH}
          height={OVERWORLD_HEIGHT}
          className="w-full h-full object-contain pixelated block"
        />
        <div className="arcade-scanlines absolute inset-0" aria-hidden="true" />

        {onSelectTrack && (
          <div className="absolute top-2 left-2 z-20 flex items-center gap-0.5 bg-[#0B0F19]/90 border-2 border-[#334155] p-0.5">
            {TRACK_CHIPS.map((tr) => {
              const active = trackId === tr.id;
              return (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => onSelectTrack(tr.id)}
                  aria-pressed={active}
                  className="px-2 py-0.5 font-mono text-[10px] font-bold uppercase cursor-pointer"
                  style={active ? { backgroundColor: tr.color, color: '#0B0F19' } : { color: '#94A3B8' }}
                >
                  {tr.label}
                </button>
              );
            })}
          </div>
        )}

        {heroSwapBanner && (
          <div className="absolute top-12 left-3 z-20 bg-[#0B0F19] border-2 border-[#A3E635] px-2.5 py-1.5 font-mono text-xs text-[#A3E635] shadow-[3px_3px_0_#05080F]">
            {t(lang, 'overworld.heroSwapped')}: {heroSwapBanner}
          </div>
        )}

        {!activeDialog && (
          <>
            <div className="md:hidden absolute bottom-3 left-3 z-20 grid grid-cols-3 gap-1 w-28 touch-none select-none">
              <div />
              <button
                type="button"
                aria-label="Walk Up"
                {...bindVirtualKey('up')}
                className="h-9 bg-[#141B2D]/85 border-2 border-[#334155] active:border-[#A3E635] flex items-center justify-center text-[#F8FAFC]"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
              <div />
              <button
                type="button"
                aria-label="Walk Left"
                {...bindVirtualKey('left')}
                className="h-9 bg-[#141B2D]/85 border-2 border-[#334155] active:border-[#A3E635] flex items-center justify-center text-[#F8FAFC]"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Walk Down"
                {...bindVirtualKey('down')}
                className="h-9 bg-[#141B2D]/85 border-2 border-[#334155] active:border-[#A3E635] flex items-center justify-center text-[#F8FAFC]"
              >
                <ArrowDown className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Walk Right"
                {...bindVirtualKey('right')}
                className="h-9 bg-[#141B2D]/85 border-2 border-[#334155] active:border-[#A3E635] flex items-center justify-center text-[#F8FAFC]"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {nearestEnt && (
              <button
                type="button"
                onClick={() => interactWithEntity(nearestEnt)}
                className="md:hidden absolute bottom-4 right-4 z-20 w-14 h-14 bg-[#FACC15] text-[#0B0F19] border-[3px] border-[#05080F] shadow-[3px_3px_0_#05080F] font-pixel text-xs flex items-center justify-center touch-none"
                aria-label="Interact"
              >
                [E]
              </button>
            )}
          </>
        )}

        {activeDialog && (
          <div className="absolute inset-x-3 bottom-3 z-30">
            <NpcDialog
              key={`${activeDialog.npcKind}-${stage.stageNumber}-${activeDialog.concept}-${lang}`}
              trackId={track.id}
              lang={lang}
              dialog={activeDialog}
              onClose={onCloseDialog}
              onOpenArmory={() => {
                onCloseDialog();
                onOpenArmory();
              }}
            />
          </div>
        )}
      </div>

      {/* Slim Bottom Guide + Context / PvP By1 Trigger */}
      <div className="bg-[#141B2D] border-[3px] border-[#334155] px-3 py-2 flex flex-wrap items-center justify-between gap-2">
        <div className="font-mono text-[11px] sm:text-xs text-[#94A3B8]">
          {t(lang, 'overworld.controls')}
        </div>

        <div className="flex items-center gap-2">
          {nearestEnt ? (
            <button
              type="button"
              onClick={() => interactWithEntity(nearestEnt)}
              className="arcade-btn bg-[#FACC15] text-[#0B0F19] hover:bg-[#FDE047] font-pixel text-[8px] sm:text-[9px] px-3 py-1.5 gap-1.5"
            >
              <Compass className="w-3.5 h-3.5 stroke-[2.25]" />
              <span>{nearestEnt.actionText}</span>
            </button>
          ) : (
            <div className="font-mono text-[11px] text-[#94A3B8] hidden sm:flex items-center gap-1.5">
              <img src={heroStats.weapon.sprite} alt={heroStats.weapon.name} className="w-4 h-4 pixelated" />
              <span className="text-[#F8FAFC] font-bold">{heroStats.hero.name}</span>
              <span>· {heroStats.weapon.name}</span>
            </div>
          )}

          {onOpenPvp && (
            <button
              type="button"
              onClick={onOpenPvp}
              className="arcade-btn bg-[#F43F5E] text-white hover:bg-[#FB7185] font-pixel text-[8px] px-2.5 py-1.5 gap-1.5"
              title="1v1 By1 Online Mode [B]"
            >
              <Swords className="w-3.5 h-3.5 stroke-[2.25]" />
              <span>{t(lang, 'overworld.btnBy1')}</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
