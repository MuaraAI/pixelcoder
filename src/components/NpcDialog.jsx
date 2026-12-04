import React, { useEffect, useMemo, useState } from 'react';
import { ChevronRight, MessageSquare, Swords } from 'lucide-react';
import { NPC_ASSETS } from '../data/gameCatalog';
import { highlightCode } from '../lib/codeHighlight';
import { t } from '../lib/i18n';

export default function NpcDialog({
  trackId,
  lang = 'id',
  dialog,
  onClose,
  onOpenArmory,
}) {
  const [pageIndex, setPageIndex] = useState(0);
  const pages = dialog?.pages || [];
  const currentPage = pages[pageIndex] || { text: '', codeSnippet: '' };
  const fullText = currentPage.text || '';

  const [visibleChars, setVisibleChars] = useState(0);
  const [spriteFrame, setSpriteFrame] = useState(0);
  const isTyping = visibleChars < fullText.length;
  const isLastPage = pageIndex >= pages.length - 1;

  // Typewriter reveal per page
  useEffect(() => {
    if (!dialog) return undefined;
    const timer = setInterval(() => {
      setVisibleChars((prev) => {
        if (prev >= fullText.length) {
          clearInterval(timer);
          return prev;
        }
        return Math.min(fullText.length, prev + 4);
      });
    }, 15);
    return () => clearInterval(timer);
  }, [dialog, pageIndex, fullText.length]);

  // Subtle 2-frame animated NPC portrait while talking
  useEffect(() => {
    if (!dialog) return undefined;
    const anim = setInterval(() => setSpriteFrame((f) => (f + 1) % 2), 340);
    return () => clearInterval(anim);
  }, [dialog]);

  const handleAdvance = () => {
    if (isTyping) {
      setVisibleChars(fullText.length);
      return;
    }
    if (!isLastPage) {
      setPageIndex((i) => i + 1);
      setVisibleChars(0);
      return;
    }
    onClose();
  };

  useEffect(() => {
    if (!dialog) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        if (visibleChars < fullText.length) {
          setVisibleChars(fullText.length);
        } else if (pageIndex < pages.length - 1) {
          setPageIndex((i) => i + 1);
          setVisibleChars(0);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKey, true);
    return () => window.removeEventListener('keydown', handleKey, true);
  }, [dialog, visibleChars, fullText.length, pageIndex, pages.length, onClose]);

  const highlightedSnippet = useMemo(
    () => (currentPage.codeSnippet ? highlightCode(trackId, currentPage.codeSnippet) : ''),
    [trackId, currentPage.codeSnippet]
  );

  if (!dialog) return null;

  const npcFrames =
    dialog.npcKind === 'blacksmith' ? NPC_ASSETS.blacksmith.idle : NPC_ASSETS.mentor.idle;
  const portraitSrc = npcFrames[spriteFrame % npcFrames.length];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={dialog.speaker}
      onClick={() => {
        if (isTyping) setVisibleChars(fullText.length);
      }}
      className="bg-[#141B2D] border-[3px] border-[#22D3EE] shadow-[6px_6px_0_#05080F] p-3.5 sm:p-4 text-[#F8FAFC]"
    >
      {/* NPC Header */}
      <div className="flex items-start justify-between gap-3 mb-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 bg-[#090D16] border-2 border-[#22D3EE] shrink-0 flex items-center justify-center">
            <img src={portraitSrc} alt={dialog.speaker} className="w-9 h-9 pixelated" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-pixel text-[8px] px-1.5 py-0.5 bg-[#090D16] border border-[#FACC15] text-[#FACC15]">
                {dialog.speaker}
              </span>
              <span className="font-mono text-[11px] text-[#22D3EE] truncate">
                {dialog.roleTitle}
              </span>
            </div>
            <h2 className="font-display font-extrabold text-sm sm:text-base uppercase text-[#F8FAFC] mt-0.5 truncate">
              {dialog.concept}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="font-pixel text-[8px] px-2 py-1 bg-[#090D16] border border-[#52627A] text-[#94A3B8]">
            {pageIndex + 1}/{Math.max(1, pages.length)}
          </span>
          <MessageSquare className="w-4 h-4 text-[#22D3EE]" />
        </div>
      </div>

      {/* NPC Dialogue Text + Optional Syntax Snippet */}
      <div className={`grid gap-3 ${currentPage.codeSnippet ? 'grid-cols-1 md:grid-cols-12' : 'grid-cols-1'}`}>
        <div className={currentPage.codeSnippet ? 'md:col-span-6' : ''}>
          <p className="font-display text-xs sm:text-sm text-[#F8FAFC] leading-relaxed bg-[#090D16] border-2 border-[#52627A] p-3 min-h-[82px] whitespace-pre-line">
            {fullText.slice(0, visibleChars)}
            {isTyping && <span className="inline-block w-2 h-3.5 bg-[#22D3EE] ml-1 align-middle animate-pulse" />}
          </p>
        </div>

        {currentPage.codeSnippet && (
          <div className="md:col-span-6 bg-[#090D16] border-2 border-[#52627A] p-2.5 overflow-x-auto arcade-scroll">
            <div className="font-pixel text-[8px] text-[#94A3B8] mb-1">
              {t(lang, 'overworld.codeExample')}
            </div>
            <pre
              className="font-mono text-xs leading-5 text-[#F8FAFC] m-0 whitespace-pre"
              dangerouslySetInnerHTML={{ __html: highlightedSnippet }}
            />
          </div>
        )}
      </div>

      {/* Footer Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-2.5 border-t-2 border-[#52627A]">
        <span className="font-mono text-[11px] text-[#94A3B8]">
          {isTyping ? t(lang, 'overworld.skipHint') : t(lang, 'overworld.advanceHint')}
        </span>

        <div className="flex items-center gap-2">
          {dialog.npcKind === 'blacksmith' && onOpenArmory && (
            <button
              type="button"
              onClick={onOpenArmory}
              className="arcade-btn bg-[#FACC15] text-[#0B0F19] hover:bg-[#FDE047] font-pixel text-[9px] px-3 py-2 gap-1.5"
            >
              <Swords className="w-3.5 h-3.5 stroke-[2.25]" />
              <span>{t(lang, 'overworld.openArmory')}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleAdvance}
            className="arcade-btn bg-[#22D3EE] text-[#0B0F19] hover:bg-[#67E8F9] font-pixel text-[9px] px-3.5 py-2 gap-1.5"
          >
            <span>{isLastPage ? t(lang, 'overworld.finishTalk') : t(lang, 'overworld.nextPage')}</span>
            <ChevronRight className="w-3.5 h-3.5 stroke-[2.5]" />
          </button>
        </div>
      </div>
    </div>
  );
}
