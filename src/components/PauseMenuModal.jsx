import React, { useRef } from 'react';
import {
  Map as MapIcon,
  Play,
  ShieldAlert,
  Swords,
  Trophy,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { getPvpRankInfo } from '../data/gameCatalog';
import { t } from '../lib/i18n';
import useDialogA11y from '../lib/useDialogA11y';

export default function PauseMenuModal({
  isOpen,
  lang = 'id',
  onClose,
  heroStats,
  pvpScore = 1000,
  username,
  isAdmin = false,
  track,
  stageNumber,
  clearedCount,
  soundMuted,
  hasNewUnlock,
  onToggleSound,
  onOpenPvp,
  onOpenArmory,
  onOpenRoadmap,
  onOpenLeaderboard,
  onOpenAccount,
  onOpenAdmin,
}) {
  const dialogRef = useRef(null);
  useDialogA11y({ isOpen, onClose, containerRef: dialogRef });
  if (!isOpen) return null;

  const { hero, weapon, armor, level, atk, def } = heroStats;
  const rank = getPvpRankInfo(pvpScore);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="System Menu"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#05080F]/80 p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <div ref={dialogRef} className="w-full max-w-md arcade-modal p-4 sm:p-5 text-[#F8FAFC] flex flex-col gap-3 max-h-[92vh] overflow-y-auto arcade-scroll">
        <div className="flex items-center justify-between border-b-[3px] border-[#52627A] pb-2.5">
          <div>
            <span className="font-pixel text-[10px] text-[#FACC15]">{t(lang, 'menu.title')}</span>
            <p className="font-mono text-[11px] text-[#94A3B8] mt-1">
              {t(lang, 'menu.sub', { track: track.name, stage: stageNumber, total: track.stages.length })}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="arcade-btn arcade-btn-dark w-11 h-11 p-0"
            aria-label="Close System Menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Active Hero + Dark Fantasy Rank Card */}
        <div className="bg-[#090D16] border-2 border-[#52627A] p-3 flex items-center gap-3">
          <div className="w-12 h-12 bg-[#141B2D] border-2 border-[#A3E635] flex items-center justify-center shrink-0">
            <img src={hero.frames.idle[0]} alt={hero.name} className="w-10 h-10 pixelated" />
          </div>
          <div className="min-w-0 flex-1 font-mono text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-[#F8FAFC] uppercase truncate">{hero.name}</span>
              <span className="text-[10px] px-1.5 py-0.5 bg-[#1E293B] text-[#22D3EE] border border-[#52627A]">
                LV.{level}
              </span>
            </div>
            <div className="text-[11px] text-[#94A3B8] truncate mt-0.5">
              {weapon.name} · {armor.name}
            </div>
            <div className="flex items-center gap-1.5 text-[10px] mt-1">
              <img src={rank.sprite} alt={rank.name} className="w-4 h-4 pixelated" />
              <span className="font-bold" style={{ color: rank.color }}>{rank.name}</span>
              <span className="text-[#94A3B8]">({pvpScore} RP)</span>
              <span className="text-[#A3E635] ml-auto">ATK {atk} · DEF {def}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenPvp();
            }}
            className="arcade-command-btn border-[#F43F5E] px-3.5 py-2.5 flex items-center justify-between text-left"
          >
            <span className="flex items-center gap-2.5 font-display font-bold text-sm uppercase text-[#F43F5E]">
              <Swords className="w-4 h-4 stroke-[2.25]" />
              <span>{t(lang, 'menu.by1Mode')}</span>
            </span>
            <span className="flex items-center gap-1 font-pixel text-[8px] px-1.5 py-0.5 bg-[#090D16] border border-[#F43F5E] text-[#FACC15]">
              <img src={rank.sprite} alt="" className="w-3.5 h-3.5 pixelated" />
              1V1
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenArmory();
            }}
            className="arcade-command-btn px-3.5 py-2.5 flex items-center justify-between text-left"
          >
            <span className="flex items-center gap-2.5 font-display font-bold text-sm uppercase">
              <Swords className="w-4 h-4 text-[#A3E635] stroke-[2.25]" />
              <span>{t(lang, 'menu.armory')}</span>
            </span>
            <span className="font-pixel text-[8px] px-1.5 py-0.5 bg-[#090D16] border border-[#52627A] text-[#FACC15]">
              {hasNewUnlock ? 'NEW!' : 'CLASS-LOCK'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenRoadmap();
            }}
            className="arcade-command-btn px-3.5 py-2.5 flex items-center justify-between text-left"
          >
            <span className="flex items-center gap-2.5 font-display font-bold text-sm uppercase">
              <MapIcon className="w-4 h-4 text-[#22D3EE] stroke-[2.25]" />
              <span>{t(lang, 'menu.worldMap')}</span>
            </span>
            <span className="font-mono text-xs font-bold text-[#22D3EE]">
              {clearedCount}/{track.stages.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenLeaderboard();
            }}
            className="arcade-command-btn px-3.5 py-2.5 flex items-center justify-between text-left"
          >
            <span className="flex items-center gap-2.5 font-display font-bold text-sm uppercase">
              <Trophy className="w-4 h-4 text-[#FACC15] stroke-[2.25]" />
              <span>{t(lang, 'menu.rankings')}</span>
            </span>
            <span className="font-mono text-[11px] text-[#A3E635]">LIVE DB</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenAccount();
            }}
            className="arcade-command-btn px-3.5 py-2.5 flex items-center justify-between text-left"
          >
            <span className="flex items-center gap-2.5 font-display font-bold text-sm uppercase">
              <User className="w-4 h-4 text-[#22D3EE] stroke-[2.25]" />
              <span>{t(lang, 'menu.account')}</span>
            </span>
            <span className="font-mono text-[11px] text-[#94A3B8] truncate max-w-[110px]">
              {username}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            className="arcade-command-btn px-3.5 py-2.5 flex items-center justify-between text-left"
          >
            <span className="flex items-center gap-2.5 font-display font-bold text-sm uppercase">
              {soundMuted ? (
                <VolumeX className="w-4 h-4 text-[#F43F5E] stroke-[2.25]" />
              ) : (
                <Volume2 className="w-4 h-4 text-[#A3E635] stroke-[2.25]" />
              )}
              <span>{t(lang, 'menu.audio')}</span>
            </span>
            <span
              className={`font-pixel text-[8px] px-2 py-0.5 border ${
                soundMuted
                  ? 'bg-[#090D16] text-[#F43F5E] border-[#F43F5E]'
                  : 'bg-[#090D16] text-[#A3E635] border-[#A3E635]'
              }`}
            >
              {soundMuted ? t(lang, 'menu.off') : t(lang, 'menu.on')}
            </span>
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAdmin();
              }}
              className="arcade-command-btn px-3.5 py-2.5 flex items-center justify-between text-left"
            >
              <span className="flex items-center gap-2.5 font-display font-bold text-sm uppercase">
                <ShieldAlert className="w-4 h-4 text-[#94A3B8] stroke-[2.25]" />
                <span>{t(lang, 'menu.admin')}</span>
              </span>
              <span className="font-mono text-[11px] text-[#94A3B8]">ADMIN</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="arcade-btn arcade-btn-lime font-pixel text-[10px] min-h-11 gap-2 w-full mt-1"
        >
          <Play className="w-3.5 h-3.5 fill-[#0B0F19]" />
          <span>{t(lang, 'menu.resume')}</span>
        </button>
      </div>
    </div>
  );
}
