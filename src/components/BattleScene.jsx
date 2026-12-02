import React, { useEffect, useState } from 'react';
import { Backpack, ChevronRight, Footprints, Heart, Shield, Swords } from 'lucide-react';
import GameCanvas from './GameCanvas';
import CodePlayground from './CodePlayground';
import { t } from '../lib/i18n';
import { goldReward } from '../lib/economy';

export default function BattleScene({
  track,
  stage,
  lang = 'id',
  battlePhase,
  isEvaluating,
  heroStats,
  heroHp,
  monster,
  monsterHp,
  potions,
  gold = 0,
  hintPrice = 0,
  hintUnlocked = false,
  combo,
  combatTrigger,
  savedDraft,
  evalResult,
  battleLog,
  lastVictoryInfo,
  isStageCleared = false,
  focusTrigger,
  isModalOpen,
  onEnterCodeAttack,
  onBackToCommand,
  onUsePotion,
  onOpenArmory,
  onFlee,
  onSaveDraft,
  onRunAttack,
  onBuyHint,
  onContinueAdventure,
  onEquipUnlock,
}) {
  const [bagOpen, setBagOpen] = useState(false);

  useEffect(() => {
    if (isModalOpen) return undefined;
    const handleKey = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (battlePhase === 'BATTLE_COMMAND') {
        if (e.key === '1') {
          e.preventDefault();
          setBagOpen(false);
          onEnterCodeAttack();
        } else if (e.key === '2') {
          e.preventDefault();
          setBagOpen((b) => !b);
        } else if (e.key === '3') {
          e.preventDefault();
          setBagOpen(false);
          onFlee();
        }
      } else if (battlePhase === 'BATTLE_VICTORY' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        onContinueAdventure();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [battlePhase, isModalOpen, onEnterCodeAttack, onFlee, onContinueAdventure]);

  const isLockedTurn = battlePhase === 'BATTLE_ANIMATING' || battlePhase === 'BATTLE_ENEMY_TURN';

  return (
    <div className="flex-1 flex flex-col gap-3 min-h-0">
      <GameCanvas
        track={track}
        stage={stage}
        totalStages={track.stages.length}
        lang={lang}
        battlePhase={battlePhase}
        compact={battlePhase === 'BATTLE_CODE'}
        heroStats={heroStats}
        heroHp={heroHp}
        monster={monster}
        monsterHp={monsterHp}
        combo={combo}
        combatTrigger={combatTrigger}
      />

      {battlePhase === 'BATTLE_CODE' && (
        <CodePlayground
          key={`${track.id}-${stage.stageNumber}`}
          trackId={track.id}
          stage={stage}
          lang={lang}
          savedDraft={savedDraft}
          isEvaluating={isEvaluating}
          disabled={false}
          evalResult={evalResult}
          weaponActionLabel={`${heroStats.weapon.artName}...`}
          gold={gold}
          hintPrice={hintPrice}
          hintUnlocked={hintUnlocked}
          onBuyHint={onBuyHint}
          focusTrigger={focusTrigger}
          onSaveDraft={onSaveDraft}
          onRunAttack={onRunAttack}
          onBackToCommand={onBackToCommand}
        />
      )}

      {(battlePhase === 'BATTLE_COMMAND' || isLockedTurn) && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1 min-h-0">
          <section
            aria-label="Battle Narration"
            className="lg:col-span-7 arcade-panel p-4 flex flex-col justify-between gap-3"
          >
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`font-pixel text-[9px] px-2 py-1 border ${
                    battlePhase === 'BATTLE_ENEMY_TURN'
                      ? 'bg-[#F43F5E] text-white border-[#05080F]'
                      : battlePhase === 'BATTLE_ANIMATING'
                        ? 'bg-[#FACC15] text-[#0B0F19] border-[#05080F]'
                        : 'bg-[#090D16] text-[#A3E635] border-[#A3E635]'
                  }`}
                >
                  {battlePhase === 'BATTLE_ENEMY_TURN'
                    ? `${t(lang, 'battle.cmdTitleEnemyTurn')} · ${monster.name.toUpperCase()}`
                    : battlePhase === 'BATTLE_ANIMATING'
                      ? `${t(lang, 'battle.cmdTitleExecuting')} · ${heroStats.weapon.artName}`
                      : t(lang, 'battle.cmdTitleYourTurn')}
                </span>

                <span className="font-mono text-xs text-[#94A3B8]">
                  {heroStats.hero.name} · ATK {heroStats.atk} · DEF {heroStats.def}
                </span>
              </div>

              <div className="bg-[#090D16] border-2 border-[#334155] p-3 font-display text-sm sm:text-base text-[#F8FAFC] leading-relaxed">
                {battleLog || t(lang, 'battle.encounterDefault', { monster: monster.name, weapon: heroStats.weapon.name })}
              </div>
            </div>

            {bagOpen && battlePhase === 'BATTLE_COMMAND' ? (
              <div className="bg-[#090D16] border-2 border-[#22D3EE] p-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onUsePotion();
                      setBagOpen(false);
                    }}
                    disabled={potions <= 0 || heroHp >= heroStats.maxHp}
                    className="arcade-btn arcade-btn-dark text-xs px-3 py-1.5 gap-1.5"
                  >
                    <Heart className="w-3.5 h-3.5 text-[#F43F5E]" />
                    <span>{t(lang, 'battle.potionBtn', { potions })}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setBagOpen(false);
                      onOpenArmory();
                    }}
                    className="arcade-btn bg-[#22D3EE] text-[#0B0F19] text-xs px-3 py-1.5 gap-1.5"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    <span>{t(lang, 'battle.openArmoryBtn')}</span>
                  </button>
                </div>

                <span className="font-mono text-[11px] text-[#94A3B8]">{heroStats.weapon.name}</span>
              </div>
            ) : (
              <div className="font-mono text-[11px] text-[#94A3B8] flex flex-wrap items-center justify-between gap-2 pt-2 border-t-2 border-[#334155]">
                <span>{t(lang, 'battle.challengeLabel')}: {stage.title} ({stage.concept})</span>
                <span className={isStageCleared ? 'text-[#94A3B8]' : 'text-[#FACC15]'}>
                  {isStageCleared
                    ? lang === 'en'
                      ? 'Cleared · rematch pays 0 XP'
                      : 'Sudah selesai · tanding ulang 0 XP'
                    : `${t(lang, 'battle.rewardLabel', { xp: stage.xp })} · +${goldReward(stage.stageNumber)}G`}
                </span>
              </div>
            )}
          </section>

          <section aria-label="Battle Commands" className="lg:col-span-5 flex flex-col gap-2.5 justify-center">
            <button
              type="button"
              disabled={isLockedTurn}
              onClick={() => {
                setBagOpen(false);
                onEnterCodeAttack();
              }}
              className="arcade-command-btn p-3.5 flex items-center justify-between text-left border-[#A3E635]"
            >
              <div className="flex items-center gap-3">
                <Swords className="w-5 h-5 text-[#A3E635] shrink-0 stroke-[2.25]" />
                <div>
                  <div className="font-pixel text-[10px] text-[#A3E635]">
                    ▶ {t(lang, 'battle.codeAttack')}
                  </div>
                  <div className="font-mono text-[11px] text-[#94A3B8] mt-1">
                    {t(lang, 'battle.codeAttackSub')} · {heroStats.weapon.artName}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#A3E635]" />
            </button>

            <button
              type="button"
              disabled={isLockedTurn}
              onClick={() => setBagOpen((b) => !b)}
              className="arcade-command-btn p-3.5 flex items-center justify-between text-left"
            >
              <div className="flex items-center gap-3">
                <Backpack className="w-5 h-5 text-[#22D3EE] shrink-0 stroke-[2.25]" />
                <div>
                  <div className="font-pixel text-[10px]">{t(lang, 'battle.bagGear')}</div>
                  <div className="font-mono text-[11px] text-[#94A3B8] mt-1">
                    {t(lang, 'battle.bagGearSub', { potions })}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
            </button>

            <button
              type="button"
              disabled={isLockedTurn}
              onClick={() => {
                setBagOpen(false);
                onFlee();
              }}
              className="arcade-command-btn p-3.5 flex items-center justify-between text-left"
            >
              <div className="flex items-center gap-3">
                <Footprints className="w-5 h-5 text-[#FACC15] shrink-0 stroke-[2.25]" />
                <div>
                  <div className="font-pixel text-[10px]">{t(lang, 'battle.fleeMap')}</div>
                  <div className="font-mono text-[11px] text-[#94A3B8] mt-1">
                    {t(lang, 'battle.fleeMapSub')}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
            </button>
          </section>
        </div>
      )}

      {battlePhase === 'BATTLE_VICTORY' && (
        <section
          aria-label="Battle Victory"
          className="arcade-panel border-[#A3E635] p-4 sm:p-5 flex flex-col justify-between gap-4 flex-1"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="font-pixel text-[10px] px-2 py-1 bg-[#A3E635] text-[#0B0F19] inline-block">
                {t(lang, 'battle.stageCleared')}
              </span>
              <h2 className="font-display font-extrabold text-lg sm:text-xl uppercase text-[#F8FAFC] mt-2">
                {t(lang, 'battle.monsterDefeated', { name: monster.name })}
              </h2>
              <p className="font-mono text-xs text-[#94A3B8] mt-1">{battleLog}</p>
            </div>

            <div className="bg-[#090D16] border-2 border-[#FACC15] px-3 py-2 text-right">
              <div className="font-pixel text-xs text-[#FACC15]">
                +{lastVictoryInfo?.xpAwarded ?? stage.xp} XP
              </div>
              {lastVictoryInfo?.goldAwarded > 0 && (
                <div className="font-pixel text-[10px] text-[#FACC15] mt-1">
                  +{lastVictoryInfo.goldAwarded}G
                </div>
              )}
              {lastVictoryInfo?.isRematch ? (
                <div className="font-mono text-[10px] text-[#94A3B8] mt-1">
                  {lang === 'en' ? 'REMATCH · NO REWARD' : 'TANDING ULANG · TANPA HADIAH'}
                </div>
              ) : (
                <div className="font-mono text-[11px] text-[#A3E635] mt-1">COMBO {combo}x</div>
              )}
            </div>
          </div>

          {lastVictoryInfo?.newGear && (
            <div className="bg-[#090D16] border-2 border-[#FACC15] p-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <img
                  src={lastVictoryInfo.newGear.sprite}
                  alt={lastVictoryInfo.newGear.name}
                  className="w-8 h-8 bg-[#141B2D] border border-[#FACC15] p-0.5 pixelated"
                />
                <div className="font-mono text-xs text-[#FACC15]">
                  <strong>{t(lang, 'battle.gearUnlocked')}</strong> {lastVictoryInfo.newGear.name}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onEquipUnlock(lastVictoryInfo.newGear)}
                className="arcade-btn arcade-btn-lime text-xs px-3 py-1.5"
              >
                {t(lang, 'battle.equipNow')}
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t-2 border-[#334155]">
            <span className="font-mono text-xs text-[#94A3B8]">{t(lang, 'battle.gateOpenedNote')}</span>

            <button
              type="button"
              onClick={onContinueAdventure}
              className="arcade-btn arcade-btn-lime font-pixel text-[10px] px-4 py-2.5 gap-2"
            >
              <span>{t(lang, 'battle.continueBtn')}</span>
              <ChevronRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
