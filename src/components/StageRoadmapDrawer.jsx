import React, { useRef } from 'react';
import { Check, Lock, Play, X } from 'lucide-react';
import { getMonsterForStage } from '../data/gameCatalog';
import { getLocalizedStage } from '../data/syllabusTranslations';
import { t } from '../lib/i18n';
import { getStageBackdropTheme } from '../lib/stageBackdrops';
import useDialogA11y from '../lib/useDialogA11y';

export default function StageRoadmapDrawer({
  isOpen,
  lang = 'id',
  onClose,
  track,
  currentStageNumber,
  clearedStageNumbers,
  onSelectStage,
}) {
  const dialogRef = useRef(null);
  useDialogA11y({ isOpen, onClose, containerRef: dialogRef });
  if (!isOpen) return null;

  const clearedCount = clearedStageNumbers.length;
  const pct = Math.round((clearedCount / track.stages.length) * 100);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#05080F]/80"
      role="dialog"
      aria-modal="true"
      aria-label="Stage Roadmap"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <div ref={dialogRef} className="w-full max-w-2xl bg-[#141B2D] border-l-[3px] border-[#94A3B8] shadow-[-6px_0_0_#05080F] flex flex-col h-full text-[#F8FAFC]">
        <div className="p-4 bg-[#1E293B] border-b-[3px] border-[#52627A] flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className={`font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 border ${track.badgeClass}`}>
                {track.name}
              </span>
              <h2 className="font-display font-extrabold text-lg uppercase text-[#F8FAFC]">
                {t(lang, 'roadmap.title')}
              </h2>
            </div>
            <p className="font-mono text-xs text-[#94A3B8] mt-1">
              {t(lang, 'roadmap.progress', { done: clearedCount, total: track.stages.length, pct })}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="arcade-btn arcade-btn-dark w-11 h-11 p-0"
            aria-label="Close Roadmap"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 py-2.5 bg-[#090D16] border-b-2 border-[#52627A]">
          <div className="w-full h-3 bg-[#1E293B] border-2 border-[#52627A]">
            <div className="h-full bg-[#A3E635] transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>

        <div className="p-4 overflow-y-auto arcade-scroll flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {track.stages.map((rawStage) => {
              const stage = getLocalizedStage(rawStage, track.id, lang);
              const isCleared = clearedStageNumbers.includes(stage.stageNumber);
              const isCurrent = currentStageNumber === stage.stageNumber;
              const isUnlocked =
                stage.stageNumber === 1 ||
                isCleared ||
                clearedStageNumbers.includes(stage.stageNumber - 1);
              const mon = getMonsterForStage(stage.stageNumber);
              const zone = getStageBackdropTheme(stage.stageNumber);

              return (
                <button
                  key={stage.stageNumber}
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => {
                    if (!isUnlocked) return;
                    onSelectStage(stage.stageNumber);
                    onClose();
                  }}
                  className={`p-3 text-left transition-all flex flex-col justify-between gap-2 ${
                    isCurrent
                      ? 'bg-[#1A2E1A] border-[3px] border-[#A3E635] shadow-[3px_3px_0_#05080F] cursor-pointer'
                      : isUnlocked
                        ? 'bg-[#1E293B] border-2 border-[#52627A] hover:border-[#22D3EE] cursor-pointer'
                        : 'bg-[#0F172A] text-[#94A3B8] border-2 border-dashed border-[#52627A] cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-pixel text-[9px] text-[#FACC15]">
                      STG {String(stage.stageNumber).padStart(2, '0')}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {mon.isBoss && (
                        <span className="font-mono text-[9px] font-bold uppercase px-1 bg-[#F43F5E] text-white border border-[#05080F]">
                          {mon.tierLabel}
                        </span>
                      )}
                      {isCleared ? (
                        <span className="w-5 h-5 bg-[#A3E635] text-[#0B0F19] border border-[#05080F] flex items-center justify-center">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                      ) : isUnlocked ? (
                        <Play className={`w-4 h-4 ${isCurrent ? 'text-[#A3E635] fill-[#A3E635]' : 'text-[#22D3EE]'}`} />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-[#94A3B8]" />
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="font-display font-bold text-xs text-[#F8FAFC] line-clamp-2">
                      {stage.title}
                    </div>
                    <div className="font-mono text-[10px] text-[#22D3EE] mt-0.5 truncate">
                      {lang === 'en' ? zone.zone_en : zone.zone_id}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1.5 border-t border-[#52627A]">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <img src={mon.frames.idle[0]} alt={mon.name} className="w-6 h-6 pixelated shrink-0 bg-[#090D16] border border-[#52627A]" />
                      <span className="font-mono text-[10px] text-[#94A3B8] truncate">{mon.name}</span>
                    </div>
                    <span className="font-mono text-[10px] font-bold text-[#FACC15] shrink-0">
                      +{stage.xp}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
