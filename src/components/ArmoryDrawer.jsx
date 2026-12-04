import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Check, Lock, Search, Shield, Swords, User, X, Zap } from 'lucide-react';
import {
  ARMORS,
  HERO_CLASSES,
  MONSTERS,
  RARITY_META,
  WEAPONS,
  WEAPON_CATEGORIES,
  canHeroEquipWeapon,
  getBiomeForStage,
  getHeroStats,
  getMonsterForStage,
  isWeaponUnlocked,
} from '../data/gameCatalog';
import { t } from '../lib/i18n';
import useDialogA11y from '../lib/useDialogA11y';
import {
  createCombatAnimatorState,
  preloadCombatSprites,
  stepAndRenderArena,
  triggerCombatEvent,
} from '../lib/combatAnimator';

export default function ArmoryDrawer({
  isOpen,
  initialTab = 'weapons',
  lang = 'id',
  onClose,
  xp,
  selectedHero,
  equippedWeapon,
  equippedArmor,
  defeatedMonsters,
  onSelectHero,
  onEquipWeapon,
  onEquipArmor,
}) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [filterMode, setFilterMode] = useState('all');
  const [classOnly, setClassOnly] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [previewOverride, setPreviewOverride] = useState(null);
  const canvasRef = useRef(null);
  const animRef = useRef(null);

  const effectiveHeroId = previewOverride?.type === 'hero' ? previewOverride.id : selectedHero;
  const effectiveWeaponId = previewOverride?.type === 'weapon' ? previewOverride.id : equippedWeapon;
  const effectiveArmorId = previewOverride?.type === 'armor' ? previewOverride.id : equippedArmor;

  const activeHeroObj = useMemo(
    () => HERO_CLASSES.find((h) => h.id === effectiveHeroId) || HERO_CLASSES[0],
    [effectiveHeroId]
  );

  const previewStats = useMemo(
    () => getHeroStats(effectiveHeroId, effectiveWeaponId, effectiveArmorId, xp),
    [effectiveHeroId, effectiveWeaponId, effectiveArmorId, xp]
  );

  const dummyMonster = useMemo(() => getMonsterForStage(2), []);
  const previewStateRef = useRef(null);
  const dialogRef = useRef(null);
  useDialogA11y({ isOpen, onClose, containerRef: dialogRef });

  useEffect(() => {
    previewStateRef.current = {
      heroStats: previewStats,
      heroHp: previewStats.maxHp,
      monster: dummyMonster,
      monsterHp: dummyMonster.maxHp,
      biome: getBiomeForStage(3),
      isEvaluating: false,
      stageNumber: 3,
    };
    if (isOpen) preloadCombatSprites(previewStats, dummyMonster);
  }, [isOpen, previewStats, dummyMonster]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!animRef.current) animRef.current = createCombatAnimatorState();
    let rafId;
    let tick = 0;

    const render = () => {
      tick += 1;
      if (previewStateRef.current) {
        stepAndRenderArena(ctx, canvas.width, canvas.height, animRef.current, previewStateRef.current, tick);
      }
      rafId = requestAnimationFrame(render);
    };
    render();
    return () => cancelAnimationFrame(rafId);
  }, [isOpen]);

  if (!isOpen) return null;

  const isEn = lang === 'en';

  const triggerPreviewArt = (statsOverride = previewStats) => {
    if (!animRef.current) animRef.current = createCombatAnimatorState();
    triggerCombatEvent(
      animRef.current,
      { id: Date.now(), type: 'attack', damage: statsOverride.atk, isCrit: true, xpAwarded: 0 },
      statsOverride
    );
  };

  const q = searchQuery.trim().toLowerCase();

  const filteredWeapons = WEAPONS.filter((w) => {
    if (classOnly && w.category !== activeHeroObj.weaponCategory) return false;
    const unlocked = isWeaponUnlocked(w, xp, effectiveHeroId);
    if (filterMode === 'unlocked' && !unlocked) return false;
    if (filterMode === 'locked' && unlocked) return false;
    if (q && !w.name.toLowerCase().includes(q) && !w.artName.toLowerCase().includes(q)) return false;
    return true;
  });

  const filteredArmors = ARMORS.filter((a) => {
    const unlocked = xp >= a.unlockXp;
    if (filterMode === 'unlocked' && !unlocked) return false;
    if (filterMode === 'locked' && unlocked) return false;
    if (q && !a.name.toLowerCase().includes(q)) return false;
    return true;
  });

  const filteredMonsters = MONSTERS.filter((m) => {
    if (!q) return true;
    return m.name.toLowerCase().includes(q) || m.weakness.toLowerCase().includes(q);
  });

  const resetFilters = () => {
    setFilterMode('all');
    setClassOnly(false);
    setSearchQuery('');
  };

  const activeCategoryMeta = WEAPON_CATEGORIES[activeHeroObj.weaponCategory];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#05080F]/80"
      role="dialog"
      aria-modal="true"
      aria-label="Armory and Bestiary"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <div ref={dialogRef} className="w-full max-w-3xl bg-[#141B2D] border-l-[3px] border-[#94A3B8] shadow-[-6px_0_0_#05080F] flex flex-col h-full text-[#F8FAFC]">
        {/* Header */}
        <div className="p-4 bg-[#1E293B] border-b-[3px] border-[#52627A] flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display font-extrabold text-base sm:text-lg uppercase text-[#F8FAFC]">
              {t(lang, 'armory.title')}
            </h2>
            <p className="font-mono text-xs text-[#94A3B8]">
              {t(lang, 'armory.sub')} <strong className="text-[#FACC15]">{xp.toLocaleString()} XP</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="arcade-btn arcade-btn-dark w-11 h-11 p-0 shrink-0"
            aria-label="Close Armory"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Animation Stage */}
        <div className="bg-[#090D16] border-b-[3px] border-[#52627A] p-3 flex flex-col sm:flex-row items-center gap-3">
          <div className="relative border-2 border-[#52627A] bg-[#0B0F19] shrink-0 overflow-hidden">
            <canvas ref={canvasRef} width={720} height={236} className="w-[300px] sm:w-[320px] h-[106px] object-contain pixelated block" />
            <div className="arcade-scanlines absolute inset-0" aria-hidden="true" />
          </div>

          <div className="flex-1 w-full font-mono text-xs space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-pixel text-[10px] text-[#A3E635] truncate">
                {previewStats.hero.name}
              </span>
              <span className="px-1.5 py-0.5 bg-[#1E293B] border border-[#22D3EE] text-[#22D3EE] text-[10px] font-bold">
                {isEn ? activeCategoryMeta?.label_en : activeCategoryMeta?.label_id}
              </span>
            </div>
            <div className="text-[#F8FAFC] truncate">
              <span className="text-[#94A3B8]">Weapon:</span> {previewStats.weapon.name}{' '}
              <span className="text-[#FACC15]">({previewStats.weapon.artName} · VFX ★{previewStats.weapon.vfxTier})</span>
            </div>
            <div className="text-[#F8FAFC] truncate">
              <span className="text-[#94A3B8]">Armor:</span> {previewStats.armor.name} ·{' '}
              <span className="text-[#22D3EE]">ATK {previewStats.atk} · DEF {previewStats.def} · HP {previewStats.maxHp}</span>
            </div>
            <button
              type="button"
              onClick={() => triggerPreviewArt(previewStats)}
              className="arcade-btn arcade-btn-lime text-[9px] font-pixel px-2.5 py-1.5 gap-1"
            >
              <Zap className="w-3 h-3" /> {t(lang, 'armory.testArt')}
            </button>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="px-4 py-2.5 bg-[#090D16] border-b-[3px] border-[#52627A] flex flex-wrap gap-2">
          {[
            { id: 'heroes', label: t(lang, 'armory.tabHeroes', { n: HERO_CLASSES.length }), icon: User },
            { id: 'weapons', label: t(lang, 'armory.tabWeapons', { n: WEAPONS.length }), icon: Swords },
            { id: 'armors', label: t(lang, 'armory.tabArmors', { n: ARMORS.length }), icon: Shield },
            { id: 'bestiary', label: t(lang, 'armory.tabBestiary', { n: MONSTERS.length }), icon: BookOpen },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 border-2 font-mono text-xs font-bold uppercase flex items-center gap-1.5 cursor-pointer ${
                  active
                    ? 'bg-[#A3E635] text-[#0B0F19] border-[#05080F]'
                    : 'bg-[#1E293B] text-[#94A3B8] border-[#52627A] hover:border-[#22D3EE] hover:text-[#F8FAFC]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Filter Bar */}
        {(activeTab === 'weapons' || activeTab === 'armors' || activeTab === 'bestiary') && (
          <div className="px-4 py-2 bg-[#141B2D] border-b-2 border-[#52627A] flex flex-wrap items-center justify-between gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-2 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t(lang, 'armory.searchPlaceholder')}
                className="bg-[#090D16] text-[#F8FAFC] border-2 border-[#52627A] pl-7 pr-2 py-1 font-mono text-xs w-44"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {activeTab === 'weapons' && (
                <button
                  type="button"
                  onClick={() => setClassOnly((c) => !c)}
                  className={`px-2 py-1 border font-mono text-[10px] font-bold uppercase cursor-pointer ${
                    classOnly
                      ? 'bg-[#22D3EE] text-[#0B0F19] border-[#05080F]'
                      : 'bg-[#090D16] text-[#94A3B8] border-[#52627A]'
                  }`}
                >
                  {classOnly ? t(lang, 'armory.classOnlyToggle') : t(lang, 'armory.showAllToggle')}
                </button>
              )}

              {activeTab !== 'bestiary' && (
                <>
                  {[
                    { id: 'all', label: t(lang, 'armory.filterAll') },
                    { id: 'unlocked', label: t(lang, 'armory.filterUnlocked') },
                    { id: 'locked', label: t(lang, 'armory.filterLocked') },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFilterMode(f.id)}
                      className={`px-2 py-1 border font-mono text-[10px] font-bold uppercase cursor-pointer ${
                        filterMode === f.id
                          ? 'bg-[#FACC15] text-[#0B0F19] border-[#05080F]'
                          : 'bg-[#090D16] text-[#94A3B8] border-[#52627A]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </>
              )}
            </div>
          </div>
        )}

        {/* Drawer Body */}
        <div className="p-4 overflow-y-auto arcade-scroll flex-1 space-y-3">
          {activeTab === 'heroes' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {HERO_CLASSES.map((hero) => {
                const isSelected = selectedHero === hero.id;
                const catMeta = WEAPON_CATEGORIES[hero.weaponCategory];
                return (
                  <div
                    key={hero.id}
                    className={`p-3 border-[3px] flex flex-col justify-between gap-2.5 ${
                      isSelected ? 'bg-[#1A2E1A] border-[#A3E635]' : 'bg-[#1E293B] border-[#52627A]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 bg-[#090D16] border-2 border-[#52627A] flex items-center justify-center shrink-0">
                        <img src={hero.frames.idle[0]} alt={hero.name} className="w-10 h-10 pixelated" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-display font-extrabold text-sm uppercase text-[#F8FAFC] truncate">
                          {hero.name}
                        </h3>
                        <p className="font-mono text-[11px] font-bold" style={{ color: hero.accent }}>
                          {isEn ? catMeta?.label_en : catMeta?.label_id}
                        </p>
                        <p className="font-mono text-[11px] text-[#94A3B8] mt-1">
                          {isEn ? hero.description : hero.description_id}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#52627A]">
                      <span className="font-mono text-[10px] text-[#A3E635]">
                        {isEn ? hero.perkLabel : hero.perkLabel_id}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectHero(hero.id);
                          setPreviewOverride(null);
                        }}
                        className={`arcade-btn text-[10px] px-3 py-1 ${
                          isSelected ? 'arcade-btn-lime' : 'arcade-btn-dark'
                        }`}
                      >
                        {isSelected ? (
                          <span className="flex items-center gap-1">
                            <Check className="w-3 h-3" /> {t(lang, 'armory.selected')}
                          </span>
                        ) : (
                          t(lang, 'armory.selectHero')
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'weapons' &&
            (filteredWeapons.length === 0 ? (
              <div className="bg-[#090D16] border-2 border-[#52627A] p-6 text-center space-y-2">
                <p className="font-mono text-xs text-[#94A3B8]">{t(lang, 'armory.emptyMsg')}</p>
                <button type="button" onClick={resetFilters} className="arcade-btn arcade-btn-dark text-xs px-3 py-1.5">
                  {t(lang, 'armory.resetFilters')}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {filteredWeapons.map((wp) => {
                  const classMatches = canHeroEquipWeapon(effectiveHeroId, wp.id);
                  const xpMet = xp >= wp.unlockXp || activeHeroObj.signatureWeaponId === wp.id;
                  const unlocked = classMatches && xpMet;
                  const equipped = equippedWeapon === wp.id && classMatches;
                  const rarity = RARITY_META[wp.rarity] || RARITY_META.common;
                  const catInfo = WEAPON_CATEGORIES[wp.category];

                  return (
                    <div
                      key={wp.id}
                      onMouseEnter={() => {
                        if (classMatches) setPreviewOverride({ type: 'weapon', id: wp.id });
                      }}
                      onMouseLeave={() => setPreviewOverride(null)}
                      className={`p-3 border-[3px] flex flex-col justify-between gap-2 ${
                        equipped
                          ? 'bg-[#1A2E1A] border-[#A3E635]'
                          : !classMatches
                            ? 'bg-[#0F172A] border-[#52627A] opacity-75'
                            : 'bg-[#1E293B] border-[#52627A]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className="w-12 h-12 bg-[#090D16] border-2 flex items-center justify-center shrink-0"
                          style={{ borderColor: rarity.border }}
                        >
                          <img src={wp.sprite} alt={wp.name} className="w-10 h-10 pixelated" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className="font-pixel text-[7px] px-1 py-0.5 border"
                              style={{ backgroundColor: rarity.bg, borderColor: rarity.border, color: rarity.text }}
                            >
                              {isEn ? rarity.label_en : rarity.label_id}
                            </span>
                            <span className="font-mono text-[10px] text-[#94A3B8]">
                              VFX {'★'.repeat(wp.vfxTier || 1)}
                            </span>
                          </div>
                          <h3 className="font-display font-extrabold text-sm text-[#F8FAFC] mt-0.5 truncate">
                            {wp.name}
                          </h3>
                          <p className="font-mono text-[11px] font-bold text-[#FACC15]">
                            {wp.artName} · ATK +{wp.atk}
                          </p>
                          <p className="font-mono text-[11px] text-[#94A3B8] mt-1">
                            {isEn ? wp.description : wp.description_id}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-[#52627A] gap-2">
                        <span className="font-mono text-[10px] text-[#94A3B8] truncate">
                          {isEn ? catInfo?.label_en : catInfo?.label_id}
                        </span>
                        {!classMatches ? (
                          <span className="font-mono text-[10px] font-bold text-[#F43F5E] flex items-center gap-1 shrink-0">
                            <Lock className="w-3 h-3" /> {t(lang, 'armory.classLockedTag')} {wp.category.toUpperCase()}
                          </span>
                        ) : !unlocked ? (
                          <span className="font-mono text-[10px] text-[#FACC15] flex items-center gap-1 shrink-0">
                            <Lock className="w-3 h-3" /> {t(lang, 'armory.lockedXp', { xp: wp.unlockXp })}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onEquipWeapon(wp.id)}
                            className={`arcade-btn text-[10px] px-3 py-1 shrink-0 ${
                              equipped ? 'arcade-btn-lime' : 'arcade-btn-dark'
                            }`}
                          >
                            {equipped ? t(lang, 'armory.equipped') : t(lang, 'armory.equip')}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}

          {activeTab === 'armors' &&
            (filteredArmors.length === 0 ? (
              <div className="bg-[#090D16] border-2 border-[#52627A] p-6 text-center space-y-2">
                <p className="font-mono text-xs text-[#94A3B8]">{t(lang, 'armory.emptyMsg')}</p>
                <button type="button" onClick={resetFilters} className="arcade-btn arcade-btn-dark text-xs px-3 py-1.5">
                  {t(lang, 'armory.resetFilters')}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {filteredArmors.map((ar) => {
                  const unlocked = xp >= ar.unlockXp;
                  const equipped = equippedArmor === ar.id;
                  const rarity = RARITY_META[ar.rarity] || RARITY_META.common;
                  return (
                    <div
                      key={ar.id}
                      onMouseEnter={() => setPreviewOverride({ type: 'armor', id: ar.id })}
                      onMouseLeave={() => setPreviewOverride(null)}
                      className={`p-3 border-[3px] flex flex-col justify-between gap-2 ${
                        equipped ? 'bg-[#1A2E1A] border-[#A3E635]' : 'bg-[#1E293B] border-[#52627A]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className="w-12 h-12 bg-[#090D16] border-2 flex items-center justify-center shrink-0"
                          style={{ borderColor: rarity.border }}
                        >
                          <img src={ar.sprite} alt={ar.name} className="w-10 h-10 pixelated" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span
                            className="font-pixel text-[7px] px-1 py-0.5 border inline-block"
                            style={{ backgroundColor: rarity.bg, borderColor: rarity.border, color: rarity.text }}
                          >
                            TIER {ar.tier} · {isEn ? rarity.label_en : rarity.label_id}
                          </span>
                          <h3 className="font-display font-extrabold text-sm text-[#F8FAFC] mt-0.5">
                            {ar.name}
                          </h3>
                          <p className="font-mono text-[11px] font-bold text-[#22D3EE]">
                            DEF +{ar.def} · HP +{ar.hpBonus}
                          </p>
                          <p className="font-mono text-[11px] text-[#94A3B8] mt-1">
                            {isEn ? ar.description : ar.description_id}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-[#52627A]">
                        {unlocked ? (
                          <button
                            type="button"
                            onClick={() => onEquipArmor(ar.id)}
                            className={`arcade-btn text-[10px] px-3 py-1 ml-auto ${
                              equipped ? 'arcade-btn-lime' : 'arcade-btn-dark'
                            }`}
                          >
                            {equipped ? t(lang, 'armory.equipped') : t(lang, 'armory.equip')}
                          </button>
                        ) : (
                          <span className="font-mono text-[10px] text-[#FACC15] flex items-center gap-1 ml-auto">
                            <Lock className="w-3 h-3" /> {t(lang, 'armory.lockedXp', { xp: ar.unlockXp })}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}

          {activeTab === 'bestiary' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredMonsters.map((m) => (
                <div key={m.id} className="p-3 bg-[#1E293B] border-2 border-[#52627A] flex items-start gap-3">
                  <div className="w-12 h-12 bg-[#090D16] border-2 border-[#F43F5E] flex items-center justify-center shrink-0">
                    <img src={m.frames.idle[0]} alt={m.name} className="w-10 h-10 pixelated" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display font-extrabold text-sm text-[#F8FAFC] truncate">{m.name}</h3>
                      <span className="font-pixel text-[8px] text-[#A3E635]">
                        x{defeatedMonsters?.[m.id] || 0}
                      </span>
                    </div>
                    <p className="font-mono text-[10px] text-[#F43F5E]">
                      HP {m.hp} · ATK {m.atk} · {m.weakness}
                    </p>
                    <p className="font-mono text-[11px] text-[#94A3B8] mt-1">{m.description}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
