import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import Navbar from './components/Navbar';
import OverworldView from './components/OverworldView';
import BattleScene from './components/BattleScene';
import PauseMenuModal from './components/PauseMenuModal';
import StageRoadmapDrawer from './components/StageRoadmapDrawer';
import ArmoryDrawer from './components/ArmoryDrawer';
import LandingHomeView from './components/LandingHomeView';
import AuthGate from './components/AuthGate';
import ErrorBoundary from './components/ErrorBoundary';
import { normalizePath, pathForTab, tabForPath } from './lib/router';

// Page-level code splitting: the first paint only needs the home screen.
const PvpArenaView = lazy(() => import('./components/PvpArenaView'));
const PlayerDashboardView = lazy(() => import('./components/PlayerDashboardView'));
const LeaderboardView = lazy(() => import('./components/LeaderboardView'));
const AdminPanel = lazy(() => import('./components/AdminPanel'));
import { SYLLABUS_TRACKS } from './data/syllabus';
import { getLocalizedStage } from './data/syllabusTranslations';
import {
  ARMORS,
  HERO_CLASSES,
  WEAPONS,
  getDefaultWeaponForHero,
  getHeroStats,
  getMonsterForStage,
} from './data/gameCatalog';
import { evaluateStageCode } from './lib/codeEvaluator';
import { goldReward, hintCost } from './lib/economy';
import { t } from './lib/i18n';
import { soundEngine } from './lib/soundEngine';
import {
  fetchPlayerProfile,
  getSavedAuthSession,
  saveAuthSession,
  loadGameState,
  logoutPlayerAccount,
  recordCombatTelemetry,
  resetGameState,
  saveGameState,
  supabase,
  syncVerifiedStageClear,
} from './lib/supabase';

export default function App() {
  const [state, setState] = useState(() => loadGameState());
  const [authSession, setAuthSession] = useState(() => getSavedAuthSession());
  const [currentTrackId, setCurrentTrackId] = useState('python');
  const [currentStageNumber, setCurrentStageNumber] = useState(1);

  // 'OVERWORLD' | 'BATTLE_TRANSITION' | 'BATTLE_COMMAND' | 'BATTLE_CODE' | 'BATTLE_ANIMATING' | 'BATTLE_ENEMY_TURN' | 'BATTLE_VICTORY' | 'PVP_BY1'
  const [activeNavTab, setActiveNavTab] = useState(() =>
    typeof window === 'undefined' ? 'HOME' : tabForPath(window.location.pathname)
  );
  const [gameMode, setGameMode] = useState('OVERWORLD');
  const [activeDialog, setActiveDialog] = useState(null);
  const [overworldSpawn, setOverworldSpawn] = useState({ x: 150, y: 304, cooldownMs: 0, rev: 0 });
  const [readNpcs, setReadNpcs] = useState({});
  const [openedForge, setOpenedForge] = useState({});

  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evalResult, setEvalResult] = useState(null);
  const [battleLog, setBattleLog] = useState('');
  const [focusTrigger, setFocusTrigger] = useState(0);
  const [lastVictoryInfo, setLastVictoryInfo] = useState(null);

  const [isPauseMenuOpen, setIsPauseMenuOpen] = useState(false);
  const [isRoadmapOpen, setIsRoadmapOpen] = useState(false);
  const [armoryState, setArmoryState] = useState({ open: false, tab: 'weapons', session: 0 });
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [hasNewUnlock, setHasNewUnlock] = useState(false);

  // One URL per page: /, /play, /arena, /leaderboard, /dashboard.
  const navigateTab = useCallback((tab, { replace = false } = {}) => {
    if (typeof window !== 'undefined') {
      const path = pathForTab(tab);
      if (normalizePath(window.location.pathname) !== path) {
        window.history[replace ? 'replaceState' : 'pushState']({ tab }, '', path);
      }
    }
    setActiveNavTab(tab);
    if (tab === 'ADVENTURE') setGameMode('OVERWORLD');
    else if (tab === 'PVP_BY1') setGameMode('PVP_BY1');
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const tab = tabForPath(window.location.pathname);
      setActiveNavTab(tab);
      if (tab === 'PVP_BY1') setGameMode('PVP_BY1');
      else if (tab === 'ADVENTURE') setGameMode('OVERWORLD');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const titles = {
      HOME: 'PixelCoder',
      ADVENTURE: 'Petualangan · PixelCoder',
      PVP_BY1: 'Arena By1 · PixelCoder',
      LEADERBOARD: 'Peringkat · PixelCoder',
      DASHBOARD: 'Profil · PixelCoder',
    };
    document.title = titles[activeNavTab] || 'PixelCoder';
  }, [activeNavTab]);

  const timersRef = useRef([]);
  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  // Fired ids are dropped from the list so it does not grow for the whole session.
  const queueTimer = useCallback((fn, ms) => {
    const id = setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const lang = state.language === 'en' ? 'en' : 'id';
  const currentTrack = SYLLABUS_TRACKS[currentTrackId] || SYLLABUS_TRACKS.python;
  const rawCurrentStage =
    currentTrack.stages.find((s) => s.stageNumber === currentStageNumber) || currentTrack.stages[0];
  const currentStage = useMemo(
    () => getLocalizedStage(rawCurrentStage, currentTrackId, lang),
    [rawCurrentStage, currentTrackId, lang]
  );

  const clearedStages = state.clearedStages[currentTrackId] || [];
  const isCurrentStageCleared = clearedStages.includes(currentStageNumber);

  // Resume point for a track: first stage not yet cleared, else the last stage.
  const firstUnclearedStage = (trackId) => {
    const list = state.clearedStages[trackId] || [];
    const stages = (SYLLABUS_TRACKS[trackId] || currentTrack).stages;
    const next = stages.find((s) => !list.includes(s.stageNumber));
    return next ? next.stageNumber : stages.length;
  };

  const heroStats = useMemo(
    () => getHeroStats(state.selectedHero, state.equippedWeapon, state.equippedArmor, state.xp),
    [state.selectedHero, state.equippedWeapon, state.equippedArmor, state.xp]
  );

  const stageMonster = useMemo(() => getMonsterForStage(currentStageNumber), [currentStageNumber]);
  const [heroHp, setHeroHp] = useState(() => heroStats.maxHp);
  const [monsterHp, setMonsterHp] = useState(() => (isCurrentStageCleared ? 0 : stageMonster.maxHp));
  const [combatTrigger, setCombatTrigger] = useState(null);

  // Debounced: the draft autosave fires on every keystroke.
  useEffect(() => {
    const id = setTimeout(() => saveGameState(state), 400);
    return () => clearTimeout(id);
  }, [state]);

  // Hero switch or login can lower maxHp; HP must never sit above the bar.
  useEffect(() => {
    setHeroHp((hp) => Math.min(hp, heroStats.maxHp));
  }, [heroStats.maxHp]);

  const anyModalOpen = isPauseMenuOpen || armoryState.open || isRoadmapOpen || isAdminOpen;

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key !== 'Escape') return;
      if (armoryState.open) {
        setArmoryState((s) => ({ ...s, open: false }));
      } else if (isRoadmapOpen) {
        setIsRoadmapOpen(false);
      } else if (isAdminOpen) {
        setIsAdminOpen(false);
      } else if (isPauseMenuOpen) {
        setIsPauseMenuOpen(false);
      } else if (activeDialog) {
        setActiveDialog(null);
      } else if (gameMode === 'BATTLE_CODE') {
        setGameMode('BATTLE_COMMAND');
      } else {
        setIsPauseMenuOpen(true);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [
    armoryState.open,
    isRoadmapOpen,
    isAdminOpen,
    isPauseMenuOpen,
    activeDialog,
    gameMode,
  ]);

  const navigateStage = useCallback(
    (nextTrackId, nextStageNum, spawnOpts = { x: 150, y: 304, cooldownMs: 400 }) => {
      const targetCleared = (state.clearedStages[nextTrackId] || []).includes(nextStageNum);
      const targetMonster = getMonsterForStage(nextStageNum);
      setCurrentTrackId(nextTrackId);
      setCurrentStageNumber(nextStageNum);
      setMonsterHp(targetCleared ? 0 : targetMonster.maxHp);
      setHeroHp((hp) => Math.min(hp, heroStats.maxHp));
      setEvalResult(null);
      setBattleLog('');
      setActiveDialog(null);
      setLastVictoryInfo(null);
      setGameMode('OVERWORLD');
      setOverworldSpawn((prev) => ({
        x: spawnOpts.x ?? 150,
        y: spawnOpts.y ?? 304,
        cooldownMs: spawnOpts.cooldownMs ?? 400,
        rev: prev.rev + 1,
      }));
    },
    [state.clearedStages, heroStats.maxHp]
  );

  // Drafts are namespaced per account: a blob left by another login must never
  // pre-fill a stage with code the current player did not write.
  const draftKey = useCallback(
    (stageKey) => `${(state.username || '').toLowerCase()}::${stageKey}`,
    [state.username]
  );

  // Hints are bought with gold, once per stage. Returns false when the purse is short.
  const handleBuyHint = (stageKey) => {
    const key = stageKey || `${currentTrackId}-${currentStageNumber}`;
    if ((state.unlockedHints || []).includes(key)) return true;
    const cost = hintCost(currentStageNumber);
    if ((state.gold || 0) < cost) return false;
    setState((prev) => {
      if ((prev.unlockedHints || []).includes(key)) return prev;
      if ((prev.gold || 0) < cost) return prev;
      return {
        ...prev,
        gold: Math.max(0, (prev.gold || 0) - cost),
        unlockedHints: [...(prev.unlockedHints || []), key],
      };
    });
    return true;
  };

  const handleSaveDraft = (stageKey, draftCode) => {
    setState((prev) => ({
      ...prev,
      savedCode: {
        ...prev.savedCode,
        [`${(prev.username || '').toLowerCase()}::${stageKey}`]: draftCode,
      },
    }));
  };

  // Class-locked hero selection: picking a Hero automatically equips the best unlocked weapon of THAT class!
  const handleSelectHero = useCallback(
    (heroId) => {
      const heroDef = HERO_CLASSES.find((h) => h.id === heroId);
      if (!heroDef) return;
      soundEngine.playEquip(state.soundMuted);
      const classWeapon = getDefaultWeaponForHero(heroId, state.xp);
      setState((prev) => ({
        ...prev,
        selectedHero: heroId,
        equippedWeapon: classWeapon.id || heroDef.signatureWeaponId,
      }));
    },
    [state.soundMuted, state.xp]
  );

  const handleOpenOverworldDialog = useCallback(
    (ent) => {
      soundEngine.playInteract(state.soundMuted);
      if (ent.type === 'npc') {
        setReadNpcs((prev) => ({ ...prev, [ent.id]: true }));
        if (ent.npcRole === 'blacksmith') {
          const forgeKey = `${currentTrackId}-${currentStageNumber}`;
          if (!openedForge[forgeKey]) {
            setOpenedForge((prev) => ({ ...prev, [forgeKey]: true }));
            if (heroHp < heroStats.maxHp) {
              setHeroHp((hp) => Math.min(heroStats.maxHp, hp + 25));
            } else {
              setState((prev) => ({ ...prev, potions: prev.potions + 1 }));
            }
          }
        }
      }
      setActiveDialog(ent.dialog);
    },
    [state.soundMuted, currentTrackId, currentStageNumber, openedForge, heroHp, heroStats.maxHp]
  );

  const handleTriggerEncounter = useCallback(() => {
    soundEngine.playEncounter(state.soundMuted);
    setActiveDialog(null);
    setMonsterHp(stageMonster.maxHp);
    setEvalResult(null);
    setLastVictoryInfo(null);
    setBattleLog(
      t(lang, 'battle.encounterDefault', { monster: stageMonster.name, weapon: heroStats.weapon.name })
    );
    setGameMode('BATTLE_TRANSITION');
    queueTimer(() => {
      setGameMode((prev) => (prev === 'BATTLE_TRANSITION' ? 'BATTLE_COMMAND' : prev));
    }, 340);
  }, [state.soundMuted, stageMonster, heroStats.weapon.name, lang, queueTimer]);

  const handleFleeBattle = useCallback(() => {
    clearTimers();
    soundEngine.playInteract(state.soundMuted);
    setEvalResult(null);
    setBattleLog('');
    setGameMode('OVERWORLD');
    setOverworldSpawn((prev) => ({
      x: 1020,
      y: 304,
      cooldownMs: 1700,
      rev: prev.rev + 1,
    }));
  }, [state.soundMuted, clearTimers]);

  const handleContinueAfterVictory = useCallback(() => {
    soundEngine.playGateOpen(state.soundMuted);
    setGameMode('OVERWORLD');
    setOverworldSpawn((prev) => ({
      x: 1210,
      y: 304,
      cooldownMs: 800,
      rev: prev.rev + 1,
    }));
  }, [state.soundMuted]);

  const handleUsePotion = () => {
    if (state.potions <= 0 || heroHp >= heroStats.maxHp) return;
    soundEngine.playHeal(state.soundMuted);
    setHeroHp((hp) => Math.min(heroStats.maxHp, hp + 45));
    setState((prev) => ({ ...prev, potions: Math.max(0, prev.potions - 1) }));
    setCombatTrigger({ id: Date.now(), type: 'heal', healAmount: 45 });
    setBattleLog(t(lang, 'battle.healLog', { hero: heroStats.hero.name }));
  };

  const handleRunAttack = async ({ code, usedHint, keystrokes, durationMs }) => {
    setIsEvaluating(true);
    setGameMode('BATTLE_ANIMATING');
    soundEngine.playWeaponAttack(heroStats.weapon.animStyle, state.soundMuted);
    if ((heroStats.weapon.vfxTier || 1) >= 4) {
      soundEngine.playUltimateBurst(state.soundMuted);
    }

    const startedDelay = new Promise((r) => setTimeout(r, 260));
    const [result] = await Promise.all([
      evaluateStageCode(currentTrackId, currentStage, code, lang),
      startedDelay,
    ]);

    setIsEvaluating(false);
    setEvalResult(result);

    const rapidFlag = result.passed && durationMs < 1500 && keystrokes < 5;
    const secFlag = result.securityFlags?.[0];
    const logEntry = {
      id: `LOG-${String(Date.now()).slice(-4)}`,
      user: state.username,
      type: secFlag
        ? secFlag.type
        : rapidFlag
          ? 'RAPID_PASTE'
          : result.passed
            ? 'VERIFIED_STRIKE'
            : 'FAILED_ATTEMPT',
      detail: secFlag
        ? `${secFlag.name || secFlag.type}: ${secFlag.detail}`
        : `${currentTrack.name} Stage ${currentStageNumber} (${durationMs}ms, ${keystrokes} keystrokes)`,
      time: new Date().toLocaleTimeString(),
      severity: secFlag ? 'CRITICAL' : rapidFlag ? 'HIGH' : 'OK',
    };

    if (result.passed) {
      const nextCombo = state.combo + 1;
      // A hint halves the crit chance instead of granting a guaranteed crit on every clean run.
    const isCrit = Math.random() < heroStats.critChance * (usedHint ? 0.5 : 1);
      const effectiveDamage = Math.max(
        monsterHp > 0 ? monsterHp : stageMonster.maxHp,
        Math.round(
          (heroStats.atk + stageMonster.maxHp * 0.5) *
            (isCrit ? 1.5 : 1) *
            (1 + Math.min(0.4, nextCombo * 0.05))
        )
      );
      const isFirstClear = !isCurrentStageCleared;
      const updatedClearedList = clearedStages.includes(currentStageNumber)
        ? clearedStages
        : [...clearedStages, currentStageNumber];
      const nextClearedMap = { ...state.clearedStages, [currentTrackId]: updatedClearedList };
      const estimatedGain = isFirstClear ? currentStage.xp + (isCrit ? 20 : 0) : 0;

      const syncRes = await syncVerifiedStageClear({
        username: authSession ? state.username : '',
        trackId: currentTrackId,
        stageNumber: currentStageNumber,
        heroId: state.selectedHero,
        weaponId: state.equippedWeapon,
        armorId: state.equippedArmor,
        monsterId: stageMonster.id,
        usedHint,
        isCrit,
        executionMs: result.executionMs,
        baseStageXp: currentStage.xp,
        isFirstClear,
        totalXp: state.xp + estimatedGain,
        clearedStages: nextClearedMap,
      });
      const xpEarned = syncRes.xpAwarded;

      recordCombatTelemetry({
        username: state.username,
        trackId: currentTrackId,
        stageNumber: currentStageNumber,
        heroId: state.selectedHero,
        weaponId: state.equippedWeapon,
        animStyle: heroStats.weapon.animStyle,
        monsterId: stageMonster.id,
        passed: true,
        isCrit,
        damage: effectiveDamage,
        executionMs: result.executionMs,
      });

      soundEngine.playHit(isCrit, state.soundMuted);
      queueTimer(() => soundEngine.playVictory(state.soundMuted), 280);

      setMonsterHp(0);
      setBattleLog(
        t(lang, 'battle.victoryLog', {
          hero: heroStats.hero.name,
          art: heroStats.weapon.artName,
          weapon: heroStats.weapon.name,
          dmg: effectiveDamage,
        })
      );

      setCombatTrigger({
        id: Date.now(),
        type: 'defeat',
        damage: effectiveDamage,
        isCrit,
        xpAwarded: xpEarned,
      });

      confetti({
        particleCount: isCrit ? 60 : 40,
        spread: 60,
        origin: { y: 0.68 },
        colors: ['#A3E635', '#FACC15', '#22D3EE', '#F43F5E'],
      });

      const prevXp = state.xp;
      const nextXp = prevXp + xpEarned;
      const newlyUnlockedWeapon = WEAPONS.find(
        (w) => w.category === heroStats.hero.weaponCategory && prevXp < w.unlockXp && nextXp >= w.unlockXp
      );
      const newlyUnlockedArmor = ARMORS.find((a) => prevXp < a.unlockXp && nextXp >= a.unlockXp);
      const newGear = newlyUnlockedWeapon
        ? { type: 'weapon', ...newlyUnlockedWeapon }
        : newlyUnlockedArmor
          ? { type: 'armor', ...newlyUnlockedArmor }
          : null;

      if (newGear) {
        soundEngine.playUnlock(state.soundMuted);
        setHasNewUnlock(true);
      }

      const goldEarned = isFirstClear ? goldReward(currentStageNumber) : 0;
      setLastVictoryInfo({
        xpAwarded: xpEarned,
        goldAwarded: goldEarned,
        newGear,
        isRematch: !isFirstClear,
      });

      setState((prev) => ({
        ...prev,
        xp: prev.xp + xpEarned,
        gold: isFirstClear ? (prev.gold || 0) + goldEarned : prev.gold || 0,
        combo: nextCombo,
        potions: isFirstClear && currentStageNumber % 3 === 0 ? prev.potions + 1 : prev.potions,
        clearedStages: nextClearedMap,
        // A cleared stage drops its draft so a rematch starts from the starter code.
        savedCode: isFirstClear
          ? Object.fromEntries(
              Object.entries(prev.savedCode || {}).filter(
                ([key]) =>
                  key !== `${(prev.username || '').toLowerCase()}::${currentTrackId}-${currentStageNumber}`
              )
            )
          : prev.savedCode,
        defeatedMonsters: isFirstClear
          ? {
              ...prev.defeatedMonsters,
              [stageMonster.id]: (prev.defeatedMonsters[stageMonster.id] || 0) + 1,
            }
          : prev.defeatedMonsters,
        auditLogs: [logEntry, ...prev.auditLogs].slice(0, 25),
      }));

      queueTimer(() => {
        setGameMode((prev) => (prev === 'BATTLE_ANIMATING' ? 'BATTLE_VICTORY' : prev));
      }, 1200);
    } else {
      soundEngine.playError(state.soundMuted);
      queueTimer(() => soundEngine.playPlayerHit(state.soundMuted), 150);

      recordCombatTelemetry({
        username: state.username,
        trackId: currentTrackId,
        stageNumber: currentStageNumber,
        heroId: state.selectedHero,
        weaponId: state.equippedWeapon,
        animStyle: heroStats.weapon.animStyle,
        monsterId: stageMonster.id,
        passed: false,
        isCrit: false,
        damage: 0,
        executionMs: result.executionMs,
      });

      // Diminishing-returns mitigation instead of flat subtraction: armor never reaches immunity,
      // every tier still helps, and the same armor blocks less against a stronger monster.
      const armorRatio = (heroStats.def || 0) / (heroStats.def + stageMonster.atk * 0.8 || 1);
      const dmgTaken = Math.max(1, Math.round(stageMonster.atk * (1 - armorRatio)));
      const blocked = Math.max(0, stageMonster.atk - dmgTaken);
      const knockedOut = heroHp - dmgTaken <= 0;
      // Knockout costs the attempt, not the account: a slice of gold and XP on top of the HP hit.
      const goldLoss = knockedOut ? Math.min(state.gold || 0, 15 + currentStageNumber * 3) : 0;
      const xpLoss = knockedOut ? Math.min(state.xp || 0, 20 + currentStageNumber * 5) : 0;
      const penaltyLogEntry = knockedOut
        ? {
            id: `LOG-${String(Date.now()).slice(-4)}`,
            user: state.username,
            type: 'KNOCKOUT_PENALTY',
            detail: `Stage ${currentStageNumber} knockout: -${goldLoss}G, -${xpLoss} XP`,
            time: new Date().toLocaleTimeString(),
            severity: 'HIGH',
          }
        : null;

      setGameMode('BATTLE_ENEMY_TURN');
      setBattleLog(
        t(lang, 'battle.counterLog', {
          monster: stageMonster.name,
          dmg: dmgTaken,
          blocked,
          armor: heroStats.armor.name,
        })
      );
      setCombatTrigger({
        id: Date.now(),
        type: 'counter',
        damage: dmgTaken,
        blocked,
      });

      // Knockout costs the fight: you come back at 30% max HP, not full.
      setHeroHp((hp) => {
        const rem = hp - dmgTaken;
        return rem <= 0 ? Math.max(1, Math.round(heroStats.maxHp * 0.3)) : rem;
      });

      setState((prev) => ({
        ...prev,
        combo: 0,
        gold: Math.max(0, (prev.gold || 0) - goldLoss),
        xp: Math.max(0, (prev.xp || 0) - xpLoss),
        auditLogs: (penaltyLogEntry ? [penaltyLogEntry, logEntry, ...prev.auditLogs] : [logEntry, ...prev.auditLogs]).slice(
          0,
          25
        ),
      }));

      if (knockedOut) {
        setBattleLog(
          t(lang, 'battle.knockoutLog', {
            hp: Math.round(heroStats.maxHp * 0.3),
            gold: goldLoss,
            xp: xpLoss,
          })
        );
      }

      queueTimer(() => {
        setGameMode((prev) => {
          if (prev !== 'BATTLE_ENEMY_TURN') return prev;
          return knockedOut ? 'OVERWORLD' : 'BATTLE_CODE';
        });
        if (knockedOut) {
          setOverworldSpawn((prev) => ({
            x: 150,
            y: 304,
            cooldownMs: 800,
            rev: prev.rev + 1,
          }));
        } else {
          setFocusTrigger((f) => f + 1);
        }
      }, 950);
    }
  };

  const handleAuthSuccess = (profile) => {
    setAuthSession(profile);
    const chosenHero = profile.selected_hero || state.selectedHero;
    const xpVal = Number.isFinite(Number(profile.total_xp)) ? Number(profile.total_xp) : state.xp;
    const defaultWp = getDefaultWeaponForHero(chosenHero, xpVal).id;
    setState((prev) => ({
      ...prev,
      userId: profile.id || prev.userId,
      username: profile.username || prev.username,
      email: profile.email || prev.email,
      role: profile.role === 'admin' ? 'admin' : 'user',
      xp: xpVal,
      // Drafts are per-browser, not per-account: never carry another account's code in.
      savedCode: {},
      pvpScore: Number(profile.pvp_score) || 1000,
      pvpRank: profile.pvp_rank || prev.pvpRank,
      pvpWins: Number(profile.pvp_wins) || 0,
      pvpLosses: Number(profile.pvp_losses) || 0,
      selectedHero: chosenHero,
      equippedWeapon: profile.equipped_weapon || defaultWp,
      equippedArmor: profile.equipped_armor || prev.equippedArmor,
      // Progress comes from the account row only, so a fresh login never inherits the browser's old clears.
      clearedStages: {
        python: profile.cleared_stages?.python || [],
        cpp: profile.cleared_stages?.cpp || [],
        javascript: profile.cleared_stages?.javascript || [],
      },
    }));
  };

  // The cached session can lag behind the account row (XP grants, rank changes), so the
  // authoritative numbers are pulled once per page load instead of trusting localStorage.
  useEffect(() => {
    const userId = authSession?.id;
    if (!userId) return undefined;
    let cancelled = false;
    fetchPlayerProfile(userId)
      .then((profile) => {
        if (cancelled || !profile) return;
        setAuthSession((prev) => {
          if (!prev) return prev;
          const merged = { ...prev, ...profile };
          saveAuthSession(merged);
          return merged;
        });
        setState((prev) => ({
          ...prev,
          role: profile.role === 'admin' ? 'admin' : 'user',
          username: profile.username || prev.username,
          email: profile.email || prev.email,
          xp: Number(profile.total_xp) || 0,
          pvpScore: Number(profile.pvp_score) || prev.pvpScore,
          pvpRank: profile.pvp_rank || prev.pvpRank,
          pvpWins: Number(profile.pvp_wins) || 0,
          pvpLosses: Number(profile.pvp_losses) || 0,
        }));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [authSession?.id]);

  const totalClearedAcrossTracks =
    (state.clearedStages.python?.length || 0) +
    (state.clearedStages.cpp?.length || 0) +
    (state.clearedStages.javascript?.length || 0);

  if (!authSession) {
    return (
      <AuthGate
        lang={lang}
        onToggleLanguage={(nextLang) => setState((p) => ({ ...p, language: nextLang }))}
        onAuthenticated={handleAuthSuccess}
      />
    );
  }

  return (
    <div className="min-h-screen lg:h-screen bg-[#0B0F19] text-[#F8FAFC] flex flex-col lg:overflow-hidden">
      <Navbar
        activeNavTab={activeNavTab}
        onSelectNavTab={navigateTab}
        lang={lang}
        onToggleLanguage={(nextLang) => setState((p) => ({ ...p, language: nextLang }))}
        xp={state.xp}
        username={state.username}
        onOpenAccount={() => navigateTab('DASHBOARD')}
        onOpenMenu={() => setIsPauseMenuOpen(true)}
        // Hidden mid-fight so a hero swap can never act as a free heal.
        onOpenLoadout={
          !gameMode.startsWith('BATTLE_')
            ? () => {
                setHasNewUnlock(false);
                setArmoryState((s) => ({ open: true, tab: 'weapons', session: s.session + 1 }));
              }
            : undefined
        }
        heroName={heroStats.hero.name}
        weaponName={heroStats.weapon.name}
        armorName={heroStats.armor.name}
      />

      {gameMode === 'BATTLE_TRANSITION' && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-40 pointer-events-none animate-encounter-flash"
        />
      )}

      <main className="flex-1 w-full max-w-6xl mx-auto p-3 sm:p-4 flex flex-col min-h-0 lg:h-[calc(100vh-48px)] overflow-y-auto">
        <Suspense
          fallback={
            <div className="flex-1 flex items-center justify-center font-pixel text-[10px] text-[#94A3B8]">
              LOADING...
            </div>
          }
        >
        <ErrorBoundary key={`${activeNavTab}-${gameMode}`}>
        {activeNavTab === 'HOME' ? (
          <LandingHomeView
            lang={lang}
            username={state.username}
            userXp={state.xp || 0}
            userGold={state.gold || 250}
            pvpScore={state.pvpScore || 1000}
            currentTrack={currentTrackId}
            clearedByTrack={state.clearedStages}
            onSelectTrack={(tid) => setCurrentTrackId(tid)}
            onStartGame={() => {
              navigateTab('ADVENTURE');
              navigateStage(currentTrackId, firstUnclearedStage(currentTrackId), {
                x: 150,
                y: 304,
                cooldownMs: 400,
              });
            }}
            onOpenDashboard={() => navigateTab('DASHBOARD')}
            onOpenPvp={() => navigateTab('PVP_BY1')}
          />
        ) : activeNavTab === 'DASHBOARD' ? (
          <PlayerDashboardView
            lang={lang}
            state={state}
            onSelectHero={(heroId) => {
              soundEngine.playEquip(state.soundMuted);
              setState((p) => ({
                ...p,
                selectedHero: heroId,
                equippedWeapon: getDefaultWeaponForHero(heroId, p.xp).id,
              }));
            }}
            onUnlockHeroWithGold={(heroId, cost) => {
              setState((p) => ({
                ...p,
                gold: Math.max(0, (p.gold || 0) - cost),
                unlockedHeroes: Array.from(new Set([...(p.unlockedHeroes || []), heroId])),
                selectedHero: heroId,
                equippedWeapon: getDefaultWeaponForHero(heroId, p.xp).id,
              }));
            }}
            onStartAdventure={() => navigateTab('ADVENTURE')}
            onOpenPvp={() => navigateTab('PVP_BY1')}
            onOpenLeaderboard={() => navigateTab('LEADERBOARD')}
            onProfileUpdated={(updated) => {
              setAuthSession((session) => ({ ...session, ...updated }));
              setState((prev) => ({ ...prev, username: updated.username || prev.username }));
            }}
            onLogout={() => {
              logoutPlayerAccount();
              setAuthSession(null);
              navigateTab('HOME', { replace: true });
            }}
          />
        ) : activeNavTab === 'LEADERBOARD' ? (
          <LeaderboardView
            lang={lang}
            currentUsername={state.username}
            onPlayArena={() => navigateTab('PVP_BY1')}
          />
        ) : (gameMode === 'PVP_BY1' || activeNavTab === 'PVP_BY1') ? (
          <PvpArenaView
            lang={lang}
            username={state.username}
            heroStats={heroStats}
            pvpScore={state.pvpScore || 1000}
            pvpWins={state.pvpWins || 0}
            pvpLosses={state.pvpLosses || 0}
            soundMuted={state.soundMuted}
            onExitPvp={() => navigateTab('ADVENTURE')}
            onMatchRewards={async ({ won, eloDelta, refreshDb }) => {
              if (refreshDb && authSession) {
                try {
                  const { data } = await supabase
                    .from('pixelcoder_profiles')
                    .select('pvp_score, pvp_rank, pvp_wins, pvp_losses, total_xp')
                    .eq('username', state.username)
                    .maybeSingle();
                  if (data) {
                    setState((p) => ({
                      ...p,
                      pvpScore: Number(data.pvp_score) || p.pvpScore,
                      pvpRank: data.pvp_rank || p.pvpRank,
                      pvpWins: Number(data.pvp_wins) || p.pvpWins,
                      pvpLosses: Number(data.pvp_losses) || p.pvpLosses,
                      xp: Number(data.total_xp) || p.xp,
                    }));
                    return;
                  }
                } catch {
                  // fallback local delta below
                }
              }
              setState((p) => ({
                ...p,
                pvpScore: Math.max(100, (p.pvpScore || 1000) + eloDelta),
                pvpWins: (p.pvpWins || 0) + (won ? 1 : 0),
                pvpLosses: (p.pvpLosses || 0) + (won ? 0 : 1),
              }));
            }}
          />
        ) : gameMode === 'OVERWORLD' ? (
          <OverworldView
            track={currentTrack}
            trackId={currentTrackId}
            onSelectTrack={(tid) => navigateStage(tid, firstUnclearedStage(tid))}
            stage={currentStage}
            lang={lang}
            monster={stageMonster}
            heroStats={heroStats}
            isCleared={isCurrentStageCleared}
            hasNextStage={currentStageNumber < currentTrack.stages.length}
            spawnConfig={overworldSpawn}
            readNpcs={readNpcs}
            isPausedOrModal={anyModalOpen}
            activeDialog={activeDialog}
            onOpenDialog={handleOpenOverworldDialog}
            onCloseDialog={() => setActiveDialog(null)}
            onOpenArmory={() => {
              setHasNewUnlock(false);
              setArmoryState((s) => ({ open: true, tab: 'weapons', session: s.session + 1 }));
            }}
            onOpenPvp={() => navigateTab('PVP_BY1')}
            onTriggerEncounter={handleTriggerEncounter}
            onNextStage={() => {
              soundEngine.playGateOpen(state.soundMuted);
              navigateStage(currentTrackId, Math.min(currentTrack.stages.length, currentStageNumber + 1), {
                x: 140,
                y: 304,
                cooldownMs: 600,
              });
            }}
            onPrevStage={() => {
              soundEngine.playGateOpen(state.soundMuted);
              navigateStage(currentTrackId, Math.max(1, currentStageNumber - 1), {
                x: 1380,
                y: 304,
                cooldownMs: 600,
              });
            }}
            onSelectHero={handleSelectHero}
          />
        ) : (
          <BattleScene
            track={currentTrack}
            stage={currentStage}
            lang={lang}
            battlePhase={gameMode === 'BATTLE_TRANSITION' ? 'BATTLE_COMMAND' : gameMode}
            isEvaluating={isEvaluating}
            heroStats={heroStats}
            heroHp={heroHp}
            monster={stageMonster}
            monsterHp={monsterHp}
            potions={state.potions}
            gold={state.gold || 0}
            hintPrice={hintCost(currentStageNumber)}
            hintUnlocked={(state.unlockedHints || []).includes(
              `${currentTrackId}-${currentStageNumber}`
            )}
            onBuyHint={() => handleBuyHint(`${currentTrackId}-${currentStageNumber}`)}
            combo={state.combo}
            combatTrigger={combatTrigger}
            savedDraft={state.savedCode[draftKey(`${currentTrackId}-${currentStageNumber}`)]}
            evalResult={evalResult}
            battleLog={battleLog}
            lastVictoryInfo={lastVictoryInfo}
            focusTrigger={focusTrigger}
            isModalOpen={anyModalOpen}
            isStageCleared={isCurrentStageCleared}
            onEnterCodeAttack={() => {
              setGameMode('BATTLE_CODE');
              setFocusTrigger((f) => f + 1);
            }}
            onBackToCommand={() => setGameMode('BATTLE_COMMAND')}
            onUsePotion={handleUsePotion}
            onOpenArmory={() => {
              setHasNewUnlock(false);
              setArmoryState((s) => ({ open: true, tab: 'heroes', session: s.session + 1 }));
            }}
            onFlee={handleFleeBattle}
            onSaveDraft={handleSaveDraft}
            onRunAttack={handleRunAttack}
            onContinueAdventure={handleContinueAfterVictory}
            onEquipUnlock={(gear) => {
              soundEngine.playEquip(state.soundMuted);
              setState((prev) => ({
                ...prev,
                equippedWeapon: gear.type === 'weapon' ? gear.id : prev.equippedWeapon,
                equippedArmor: gear.type === 'armor' ? gear.id : prev.equippedArmor,
              }));
              setHasNewUnlock(false);
            }}
          />
        )}
        </ErrorBoundary>
        </Suspense>
      </main>

      <PauseMenuModal
        isOpen={isPauseMenuOpen}
        lang={lang}
        onClose={() => setIsPauseMenuOpen(false)}
        heroStats={heroStats}
        pvpScore={state.pvpScore || 1000}
        username={state.username}
        isAdmin={state.role === 'admin'}
        track={currentTrack}
        stageNumber={currentStageNumber}
        clearedCount={clearedStages.length}
        soundMuted={state.soundMuted}
        hasNewUnlock={hasNewUnlock}
        onToggleSound={() => setState((p) => ({ ...p, soundMuted: !p.soundMuted }))}
        onOpenPvp={() => {
          setIsPauseMenuOpen(false);
          navigateTab('PVP_BY1');
        }}
        onOpenArmory={() => {
          setHasNewUnlock(false);
          setArmoryState((s) => ({ open: true, tab: 'heroes', session: s.session + 1 }));
        }}
        onOpenRoadmap={() => setIsRoadmapOpen(true)}
        onOpenLeaderboard={() => {
          setIsPauseMenuOpen(false);
          navigateTab('LEADERBOARD');
        }}
        onOpenAccount={() => {
          setIsPauseMenuOpen(false);
          navigateTab('DASHBOARD');
        }}
        onOpenAdmin={() => setIsAdminOpen(true)}
      />

      <StageRoadmapDrawer
        isOpen={isRoadmapOpen}
        lang={lang}
        onClose={() => setIsRoadmapOpen(false)}
        track={currentTrack}
        currentStageNumber={currentStageNumber}
        clearedStageNumbers={clearedStages}
        onSelectStage={(num) => navigateStage(currentTrackId, num)}
      />

      <ArmoryDrawer
        key={armoryState.session}
        isOpen={armoryState.open}
        initialTab={armoryState.tab}
        lang={lang}
        onClose={() => setArmoryState((s) => ({ ...s, open: false }))}
        xp={state.xp}
        selectedHero={state.selectedHero}
        equippedWeapon={state.equippedWeapon}
        equippedArmor={state.equippedArmor}
        defeatedMonsters={state.defeatedMonsters}
        onSelectHero={handleSelectHero}
        onEquipWeapon={(weaponId) => {
          soundEngine.playEquip(state.soundMuted);
          setState((p) => ({ ...p, equippedWeapon: weaponId }));
        }}
        onEquipArmor={(armorId) => {
          soundEngine.playEquip(state.soundMuted);
          setState((p) => ({ ...p, equippedArmor: armorId }));
        }}
      />

      <AdminPanel
        isOpen={isAdminOpen}
        lang={lang}
        userRole={state.role}
        onClose={() => setIsAdminOpen(false)}
        auditLogs={state.auditLogs}
        xp={state.xp}
        clearedTotals={totalClearedAcrossTracks}
        onResetProgress={() => {
          const fresh = resetGameState();
          setAuthSession(null);
          setState(fresh);
          setHeroHp(110);
          setReadNpcs({});
          setOpenedForge({});
          navigateStage('python', 1);
          setIsAdminOpen(false);
        }}
      />
    </div>
  );
}
