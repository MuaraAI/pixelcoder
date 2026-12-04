import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Check,
  Copy,
  Eye,
  Lightbulb,
  Play,
  RotateCcw,
} from 'lucide-react';
import { parseStageHint } from '../lib/codeEvaluator';
import { highlightCode } from '../lib/codeHighlight';
import { t } from '../lib/i18n';

export default function CodePlayground({
  trackId,
  stage,
  lang = 'id',
  savedDraft,
  isEvaluating,
  disabled,
  evalResult,
  weaponActionLabel = 'ATTACKING...',
  executeLabel = null,
  focusTrigger,
  hideMenuBack = false,
  gold = 0,
  hintPrice = 0,
  hintUnlocked = false,
  onSaveDraft,
  onRunAttack,
  onBuyHint,
  onBackToCommand,
  onTypingProgress,
}) {
  const stageKey = `${trackId}-${stage.stageNumber}`;
  // A draft that is byte-identical to the reference solution is never replayed:
  // the stage opens from the starter skeleton so the player solves it themself.
  const opensSolved =
    !!savedDraft && !!stage.solution && savedDraft.trim() === stage.solution.trim();
  const [code, setCode] = useState(
    opensSolved ? stage.starterCode ?? '' : savedDraft ?? stage.starterCode ?? ''
  );
  const [sidePanel, setSidePanel] = useState('none');
  const [showSolution, setShowSolution] = useState(false);
  const [copiedPattern, setCopiedPattern] = useState(false);
  const [usedHintThisStage, setUsedHintThisStage] = useState(false);
  const [noGoldNotice, setNoGoldNotice] = useState(false);
  const [keystrokes, setKeystrokes] = useState(0);

  const stageOpenTimeRef = useRef(0);
  const textareaRef = useRef(null);
  const preRef = useRef(null);
  const gutterRef = useRef(null);

  useEffect(() => {
    stageOpenTimeRef.current = Date.now();
  }, []);

  useEffect(() => {
    if (focusTrigger >= 0 && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [focusTrigger]);

  // One hint per stage, paid in gold. Already-unlocked stages reopen for free.
  const requestHint = () => {
    if (sidePanel === 'hint') {
      setSidePanel('none');
      return;
    }
    // Without a purchase handler (arena sparring) hints stay free.
    if (!hintUnlocked && onBuyHint) {
      if (!onBuyHint()) {
        setNoGoldNotice(true);
        return;
      }
    }
    setNoGoldNotice(false);
    setUsedHintThisStage(true);
    setSidePanel('hint');
  };

  const requestHintRef = useRef(requestHint);
  useEffect(() => {
    requestHintRef.current = requestHint;
  });

  useEffect(() => {
    const onKey = (e) => {
      // Alt+H only: a plain "h" used to buy a hint while the player was typing
      // anywhere else on the page, which silently spent gold.
      if (e.altKey && e.key.toLowerCase() === 'h') {
        e.preventDefault();
        requestHintRef.current();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const hintMeta = useMemo(() => {
    const parsed = parseStageHint(stage);
    return {
      ...parsed,
      explanation: stage.hintExplanation || parsed.explanation,
      codeSnippet: stage.hintCode || parsed.codeSnippet,
    };
  }, [stage]);

  const highlightedHtml = useMemo(() => highlightCode(trackId, code), [trackId, code]);
  const highlightedHintHtml = useMemo(
    () => highlightCode(trackId, hintMeta.codeSnippet),
    [trackId, hintMeta.codeSnippet]
  );

  const linesCount = Math.max(8, code.split('\n').length);
  const ext = trackId === 'python' ? 'py' : trackId === 'cpp' ? 'cpp' : 'js';

  const handleCodeChange = (e) => {
    const val = e.target.value;
    setCode(val);
    setKeystrokes((k) => k + 1);
    onSaveDraft?.(stageKey, val);
    if (onTypingProgress && stage.solution) {
      const pct = Math.min(98, Math.round((val.trim().length / Math.max(20, stage.solution.length)) * 100));
      onTypingProgress(pct);
    }
  };

  const handleScroll = (e) => {
    const { scrollTop, scrollLeft } = e.target;
    if (preRef.current) {
      preRef.current.scrollTop = scrollTop;
      preRef.current.scrollLeft = scrollLeft;
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = scrollTop;
    }
  };

  const triggerRun = () => {
    if (isEvaluating || disabled) return;
    onRunAttack({
      code,
      usedHint: usedHintThisStage,
      keystrokes,
      durationMs: Math.max(100, Date.now() - (stageOpenTimeRef.current || Date.now())),
    });
  };

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      triggerRun();
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const el = e.target;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const indent = trackId === 'javascript' ? '  ' : '    ';
      const next = code.slice(0, start) + indent + code.slice(end);
      setCode(next);
      onSaveDraft?.(stageKey, next);
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start + indent.length;
      });
    }
  };

  const handleReset = () => {
    const starter = stage.starterCode || '';
    if (code !== starter) {
      const ok = window.confirm(
        lang === 'en'
          ? 'Reset the editor to the starter code? Your current draft will be lost.'
          : 'Kembalikan editor ke kode awal? Draft yang sekarang akan hilang.'
      );
      if (!ok) return;
    }
    setCode(starter);
    onSaveDraft?.(stageKey, starter);
    textareaRef.current?.focus();
  };

  const handleCopyPattern = async () => {
    if (!hintMeta.codeSnippet) return;
    try {
      await navigator.clipboard.writeText(hintMeta.codeSnippet);
      setCopiedPattern(true);
      setTimeout(() => setCopiedPattern(false), 1500);
    } catch {
      setCopiedPattern(false);
    }
  };

  const hasError = evalResult && !evalResult.passed;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1 min-h-0">
      <section
        aria-label={lang === 'en' ? 'Mission briefing and hints' : 'Brief misi dan bantuan'}
        className="lg:col-span-5 arcade-panel p-3.5 flex flex-col gap-2.5 overflow-y-auto arcade-scroll min-h-0"
      >
        <div className="flex items-center justify-between gap-2 pb-2 border-b-2 border-[#52627A]">
          {!hideMenuBack ? (
            <button
              type="button"
              onClick={onBackToCommand}
              className="px-2 py-1 bg-[#090D16] hover:bg-[#1E293B] border border-[#52627A] hover:border-[#22D3EE] text-[#94A3B8] hover:text-[#F8FAFC] font-mono text-[11px] font-bold flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t(lang, 'battle.backToMenu')}</span>
            </button>
          ) : (
            <span className="font-pixel text-[8px] text-[#FACC15]">DUEL QUEST</span>
          )}

          <span className="font-mono text-[10px] font-bold uppercase text-[#22D3EE] truncate">
            {stage.concept}
          </span>
        </div>

        <p className="font-display text-xs sm:text-sm font-semibold text-[#F8FAFC] leading-relaxed">
          {stage.question}
        </p>

        <div className="bg-[#090D16] border border-[#52627A] px-2.5 py-1.5 font-mono text-[11px] flex items-start gap-2">
          <span className="text-[#94A3B8] shrink-0">{t(lang, 'battle.expectedOutput')}</span>
          <code className="text-[#A3E635] whitespace-pre-wrap break-all">{stage.expectedOutput}</code>
        </div>

        {hasError && (
          <div
            role="alert"
            aria-live="assertive"
            className="bg-[#090D16] border-2 border-[#F43F5E] p-2.5 flex items-start gap-2"
          >
            <AlertTriangle className="w-4 h-4 text-[#F43F5E] shrink-0 mt-0.5" />
            <div className="font-mono text-[11px] text-[#F8FAFC] leading-snug">
              <span className="font-bold text-[#F43F5E] block">{t(lang, 'battle.strikeFailed')}</span>
              <span>{evalResult.errorMessage}</span>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={requestHint}
            title={lang === 'en' ? 'Open hint (Alt+H)' : 'Buka petunjuk (Alt+H)'}
            aria-keyshortcuts="Alt+H"
            className={`px-2.5 py-1 border-2 font-mono text-[11px] font-bold uppercase flex items-center gap-1.5 cursor-pointer ${
              sidePanel === 'hint'
                ? 'bg-[#FACC15] text-[#0B0F19] border-[#05080F]'
                : 'bg-[#090D16] text-[#FACC15] border-[#52627A] hover:border-[#FACC15]'
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>
              {hintUnlocked
                ? t(lang, 'battle.hintBtn')
                : t(lang, 'battle.hintBuyBtn', { cost: hintPrice })}
            </span>
          </button>

          <span
            className={`px-2 py-1 border-2 font-mono text-[11px] font-bold ${
              gold >= hintPrice || hintUnlocked
                ? 'border-[#52627A] text-[#FACC15] bg-[#090D16]'
                : 'border-[#F43F5E] text-[#F43F5E] bg-[#090D16]'
            }`}
            title={t(lang, 'battle.goldLabel')}
          >
            {gold}G
          </span>

          <button
            type="button"
            onClick={() => setSidePanel((p) => (p === 'theory' ? 'none' : 'theory'))}
            className={`px-2.5 py-1 border-2 font-mono text-[11px] font-bold uppercase flex items-center gap-1.5 cursor-pointer ${
              sidePanel === 'theory'
                ? 'bg-[#22D3EE] text-[#0B0F19] border-[#05080F]'
                : 'bg-[#090D16] text-[#22D3EE] border-[#52627A] hover:border-[#22D3EE]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{t(lang, 'battle.theoryBtn')}</span>
          </button>

          {sidePanel === 'hint' && !hideMenuBack && (
            <button
              type="button"
              onClick={() => {
                setShowSolution((prev) => {
                  // Reading the answer is a hint, so it carries the same penalty.
                  if (!prev) setUsedHintThisStage(true);
                  return !prev;
                });
              }}
              aria-expanded={showSolution}
              className="px-2 py-1 border border-[#52627A] bg-[#1E293B] hover:border-[#F43F5E] text-[#94A3B8] hover:text-[#F8FAFC] font-mono text-[10px] font-bold uppercase flex items-center gap-1 cursor-pointer ml-auto"
            >
              <Eye className="w-3 h-3" />
              <span>{showSolution ? t(lang, 'battle.hideBtn') : t(lang, 'battle.solutionBtn')}</span>
            </button>
          )}
        </div>

        {noGoldNotice && (
          <div className="bg-[#090D16] border-2 border-[#F43F5E] px-2.5 py-2 font-mono text-[11px] text-[#F43F5E] flex items-center justify-between gap-2">
            <span>{t(lang, 'battle.hintNoGold', { cost: hintPrice })}</span>
            <button
              type="button"
              onClick={() => setNoGoldNotice(false)}
              className="px-1.5 border border-[#52627A] text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
            >
              ×
            </button>
          </div>
        )}

        {sidePanel === 'hint' && (
          <div className="bg-[#090D16] border-2 border-[#FACC15] p-2.5 flex flex-col gap-2">
            <div>
              <span className="font-pixel text-[8px] text-[#FACC15] block mb-1">
                {t(lang, 'battle.explainHeading')}
              </span>
              <p className="font-display text-xs text-[#F8FAFC] leading-relaxed">
                {hintMeta.explanation}
              </p>
            </div>
            {hintMeta.codeSnippet && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="font-pixel text-[8px] text-[#22D3EE]">
                    {t(lang, 'battle.patternHeading')}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyPattern}
                    className="px-1.5 py-0.5 bg-[#1E293B] border border-[#52627A] hover:border-[#22D3EE] font-mono text-[10px] text-[#F8FAFC] flex items-center gap-1 cursor-pointer"
                  >
                    {copiedPattern ? (
                      <>
                        <Check className="w-3 h-3 text-[#A3E635]" />
                        <span className="text-[#A3E635]">{t(lang, 'battle.copiedBtn')}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 text-[#22D3EE]" />
                        <span>{t(lang, 'battle.copyBtn')}</span>
                      </>
                    )}
                  </button>
                </div>
                <pre
                  className="font-mono text-[11px] leading-5 bg-[#05080F] border border-[#52627A] p-2 overflow-x-auto text-[#F8FAFC]"
                  dangerouslySetInnerHTML={{ __html: highlightedHintHtml }}
                />
              </div>
            )}
            {showSolution && (
              <div className="border-t border-[#52627A] pt-2">
                <span className="font-pixel text-[8px] text-[#A3E635] block mb-1">
                  {t(lang, 'battle.refSolution')}
                </span>
                <pre className="font-mono text-[11px] bg-[#05080F] text-[#A3E635] p-2 border border-[#52627A] overflow-x-auto">
                  {stage.solution}
                </pre>
                <p className="font-mono text-[10px] text-[#94A3B8] mt-1.5 leading-snug">
                  {t(lang, 'battle.solutionNote')}
                </p>
              </div>
            )}
          </div>
        )}

        {sidePanel === 'theory' && (
          <pre className="bg-[#090D16] border-2 border-[#22D3EE] p-2.5 font-mono text-[11px] leading-relaxed text-[#F8FAFC] whitespace-pre-wrap overflow-x-auto">
            {stage.theory}
          </pre>
        )}
      </section>

      <section aria-label={lang === 'en' ? 'Code attack editor' : 'Editor serangan kode'} className="lg:col-span-7 arcade-panel bg-[#090D16] text-[#F8FAFC] overflow-hidden flex flex-col min-h-0">
        <div className="bg-[#1E293B] px-3 py-1.5 border-b-[3px] border-[#52627A] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="px-1.5 py-0.5 bg-[#A3E635] text-[#0B0F19] text-[10px] font-bold uppercase border border-[#05080F]">
              {ext}
            </span>
            <span className="font-semibold text-[#F8FAFC]">
              strike_{String(stage.stageNumber).padStart(2, '0')}.{ext}
            </span>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="px-2 py-1 bg-[#090D16] hover:bg-[#141B2D] text-[#F8FAFC] border border-[#52627A] hover:border-[#22D3EE] font-mono text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>{t(lang, 'battle.resetBtn')}</span>
          </button>
        </div>

        <div className="flex bg-[#090D16] relative flex-1 min-h-[165px]">
          <div
            ref={gutterRef}
            aria-hidden="true"
            className="py-2.5 px-2.5 font-mono text-base sm:text-xs leading-6 text-[#94A3B8] select-none text-right bg-[#05080F] border-r border-[#1E293B] overflow-hidden w-10 shrink-0"
          >
            {Array.from({ length: linesCount }, (_, i) => (
              <div key={i}>{i + 1}</div>
            ))}
          </div>

          <div className="relative flex-1 overflow-hidden">
            <pre
              ref={preRef}
              aria-hidden="true"
              className="m-0 p-2.5 font-mono text-base sm:text-xs leading-6 whitespace-pre overflow-hidden pointer-events-none absolute inset-0 text-[#F8FAFC]"
              dangerouslySetInnerHTML={{ __html: highlightedHtml }}
            />
            <textarea
              ref={textareaRef}
              value={code}
              onChange={handleCodeChange}
              onScroll={handleScroll}
              onKeyDown={handleKeyDown}
              disabled={disabled || isEvaluating}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              aria-label={lang === 'en' ? 'Solution code editor' : 'Editor kode solusi'}
              className="w-full h-full min-h-[165px] p-2.5 bg-transparent text-transparent caret-[#A3E635] font-mono text-base sm:text-xs leading-6 outline-none resize-none relative z-10 selection:bg-[#22D3EE]/30"
              placeholder={lang === 'en' ? '// Write your solution here...' : '// Tulis solusimu di sini...'}
            />
          </div>
        </div>

        <div className="bg-[#141B2D] px-3 py-2 border-t-[3px] border-[#52627A] flex flex-wrap items-center justify-between gap-2 shrink-0">
          <span className="font-mono text-[11px] text-[#94A3B8]">
            {t(lang, 'battle.sandboxReady')}
          </span>

          <button
            type="button"
            onClick={triggerRun}
            disabled={isEvaluating || disabled}
            className="arcade-btn arcade-btn-lime font-pixel text-[9px] sm:text-[10px] px-4 py-2 gap-2"
          >
            {isEvaluating ? (
              <>
                <span className="w-2 h-2 bg-[#0B0F19] animate-pulse" aria-hidden="true" />
                <span>{weaponActionLabel}</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-[#0B0F19]" />
                <span>{executeLabel || t(lang, 'battle.executeBtn')}</span>
              </>
            )}
          </button>
        </div>
      </section>
    </div>
  );
}
