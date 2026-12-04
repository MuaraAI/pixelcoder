import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Copy, RefreshCw, Swords, Trophy, Users } from 'lucide-react';
import CodePlayground from './CodePlayground';
import { getHeroStats, getPvpRankInfo } from '../data/gameCatalog';
import { SYLLABUS_TRACKS } from '../data/syllabus';
import { getLocalizedStage } from '../data/syllabusTranslations';
import { evaluateStageCode } from '../lib/codeEvaluator';
import {
  createCombatAnimatorState,
  preloadCombatSprites,
  stepAndRenderPvpArena,
  triggerCombatEvent,
} from '../lib/combatAnimator';
import { t } from '../lib/i18n';
import { soundEngine } from '../lib/soundEngine';
import {
  createOrJoinPvpMatch,
  submitPvpCodingStrike,
  subscribeToPvpMatch,
  supabase,
  updatePvpProgress,
} from '../lib/supabase';

export default function PvpArenaView({
  lang = 'id',
  username = 'PixelKnight',
  heroStats,
  pvpScore = 1000,
  pvpWins = 0,
  pvpLosses = 0,
  soundMuted = false,
  onMatchRewards,
  onExitPvp,
}) {
  const [phase, setPhase] = useState('lobby'); // 'lobby' | 'waiting' | 'active' | 'finished'
  const [trackId, setTrackId] = useState('python');
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [openRooms, setOpenRooms] = useState([]);
  const [isLoadingLobby, setIsLoadingLobby] = useState(false);
  const [activeMatch, setActiveMatch] = useState(null);
  const [myRole, setMyRole] = useState('player1');
  const [isAiSpar, setIsAiSpar] = useState(false);
  const [aiProgress, setAiProgress] = useState(0);
  // Timing source for the spar bot; state updaters must stay pure, so the tick reads this ref.
  const aiProgressRef = useRef(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [lobbyError, setLobbyError] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evalResult, setEvalResult] = useState(null);
  const [duelLog, setDuelLog] = useState('');
  const [combatTrigger, setCombatTrigger] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const lastStrikeSeenRef = useRef(null);
  const rewardAppliedRef = useRef(false);

  const rank = getPvpRankInfo(pvpScore);
  const isEn = lang === 'en';

  // Speed race: my own solve progress, mirrored to the match row for the rival's bar.
  const [myProgress, setMyProgress] = useState(0);
  const progressSentRef = useRef({ at: 0, pct: -1 });
  const onlineMatchId = isAiSpar ? null : (activeMatch?.id ?? null);
  const pushProgress = useCallback(
    (pct) => {
      setMyProgress(pct);
      if (!onlineMatchId) return;
      const now = Date.now();
      if (now - progressSentRef.current.at < 1200) return;
      if (Math.abs(pct - progressSentRef.current.pct) < 4) return;
      progressSentRef.current = { at: now, pct };
      updatePvpProgress({ matchId: onlineMatchId, role: myRole, progress: pct });
    },
    [onlineMatchId, myRole]
  );

  const resetProgress = useCallback(() => {
    setMyProgress(0);
    progressSentRef.current = { at: 0, pct: -1 };
    if (onlineMatchId) updatePvpProgress({ matchId: onlineMatchId, role: myRole, progress: 0 });
  }, [onlineMatchId, myRole]);

  // Leaving mid-duel strands the opponent, so ask before dropping the match.
  const handleExit = useCallback(() => {
    if (phase === 'waiting' || phase === 'active') {
      const ok = window.confirm(
        lang === 'en'
          ? 'Leave the arena? Your current duel will be abandoned.'
          : 'Keluar dari arena? Duel yang sedang berjalan akan ditinggalkan.'
      );
      if (!ok) return;
    }
    onExitPvp?.();
  }, [phase, lang, onExitPvp]);

  const fetchOpenRooms = useCallback(async () => {
    setIsLoadingLobby(true);
    try {
      const { data, error } = await supabase
        .from('pixelcoder_pvp_matches')
        .select('*')
        .eq('status', 'waiting')
        .order('created_at', { ascending: false })
        .limit(10);
      if (error) throw error;
      setOpenRooms(data || []);
      setLobbyError('');
    } catch (err) {
      // An empty list on a network failure reads as "nobody is playing"; say it failed.
      setOpenRooms([]);
      setLobbyError(
        lang === 'en'
          ? 'Could not load open rooms. Check your connection and retry.'
          : 'Gagal memuat room terbuka. Cek koneksi lalu coba lagi.'
      );
      console.warn('Lobby fetch failed:', err?.message);
    } finally {
      setIsLoadingLobby(false);
    }
  }, [lang]);

  useEffect(() => {
    if (phase !== 'lobby') return undefined;
    let active = true;
    const tId = setTimeout(() => {
      if (active) fetchOpenRooms();
    }, 0);
    return () => {
      active = false;
      clearTimeout(tId);
    };
  }, [phase, fetchOpenRooms]);

  // Derived P1 & P2 Fighter Rigs
  const p1Stats = useMemo(() => {
    if (!activeMatch) return heroStats;
    return getHeroStats(
      activeMatch.player1_hero,
      activeMatch.player1_weapon,
      activeMatch.player1_armor,
      1200
    );
  }, [activeMatch, heroStats]);

  const p2Stats = useMemo(() => {
    if (!activeMatch?.player2_hero) {
      return getHeroStats('hero_reaper', 'weapon_boss_scythe', 'armor_obsidian_demon', 1200);
    }
    return getHeroStats(
      activeMatch.player2_hero,
      activeMatch.player2_weapon,
      activeMatch.player2_armor,
      1200
    );
  }, [activeMatch]);

  const pvpRenderStateRef = useRef(null);
  useEffect(() => {
    if (!activeMatch) return;
    pvpRenderStateRef.current = {
      p1Stats,
      p1Hp: activeMatch.player1_hp ?? p1Stats.maxHp,
      p1Name: activeMatch.player1_username || 'Player 1',
      p2Stats,
      p2Hp: activeMatch.player2_hp ?? p2Stats.maxHp,
      p2Name: activeMatch.player2_username || 'Challenger',
      stageNumber: activeMatch.stage_number || 12,
    };
    preloadCombatSprites(p1Stats, null);
    preloadCombatSprites(p2Stats, null);
  }, [activeMatch, p1Stats, p2Stats]);

  // Trigger Combat Animator when combatTrigger fires
  useEffect(() => {
    if (!animRef.current) animRef.current = createCombatAnimatorState();
    if (combatTrigger) {
      triggerCombatEvent(animRef.current, combatTrigger, combatTrigger.attackerStats || heroStats);
    }
  }, [combatTrigger, heroStats]);

  // 60 FPS PvP Canvas Loop
  useEffect(() => {
    if (phase !== 'active' && phase !== 'finished') return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!animRef.current) animRef.current = createCombatAnimatorState();
    let rafId;
    let tick = 0;

    const loop = () => {
      tick += 1;
      if (pvpRenderStateRef.current) {
        stepAndRenderPvpArena(ctx, canvas.width, canvas.height, animRef.current, pvpRenderStateRef.current, tick);
      }
      rafId = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(rafId);
  }, [phase]);

  const handleMatchSnapshot = useCallback(
    (row) => {
      if (!row) return;
      setActiveMatch(row);

      if (row.last_strike_at && row.last_strike_at !== lastStrikeSeenRef.current) {
        lastStrikeSeenRef.current = row.last_strike_at;
        const p1Struck = row.last_strike_by?.toLowerCase() === row.player1_username?.toLowerCase();
        const atkStats = p1Struck
          ? getHeroStats(row.player1_hero, row.player1_weapon, row.player1_armor, 1200)
          : getHeroStats(row.player2_hero || 'hero_reaper', row.last_strike_weapon || row.player2_weapon, row.player2_armor || 'armor_obsidian_demon', 1200);

        soundEngine.playWeaponAttack(atkStats.weapon.animStyle, soundMuted);
        setTimeout(() => soundEngine.playHit(row.last_strike_crit, soundMuted), 220);

        setCombatTrigger({
          id: `${row.last_strike_at}-${row.round_number}`,
          type: p1Struck ? 'pvp_p1_hit' : 'pvp_p2_hit',
          damage: row.last_strike_damage || atkStats.atk,
          isCrit: Boolean(row.last_strike_crit),
          attackerStats: atkStats,
        });
        setEvalResult(null);
        setDuelLog(
          `${row.last_strike_by} -> ${atkStats.weapon.artName} (${row.last_strike_damage} DMG)!`
        );
      }

      if (row.status === 'active') {
        setPhase('active');
      } else if (row.status === 'completed') {
        setPhase('finished');
        if (!rewardAppliedRef.current) {
          rewardAppliedRef.current = true;
          const won = row.winner_username?.toLowerCase() === username.toLowerCase();
          onMatchRewards?.({ won, eloDelta: won ? 32 : -20, refreshDb: true });
        }
      }
    },
    [soundMuted, username, onMatchRewards]
  );

  // Live Supabase Realtime + 2.5s resilient poll during Waiting/Active online match
  useEffect(() => {
    if (!activeMatch?.id || isAiSpar) return undefined;
    if (phase !== 'waiting' && phase !== 'active') return undefined;

    const unsub = subscribeToPvpMatch(activeMatch.id, handleMatchSnapshot);
    const poll = setInterval(async () => {
      try {
        const { data } = await supabase
          .from('pixelcoder_pvp_matches')
          .select('*')
          .eq('id', activeMatch.id)
          .maybeSingle();
        if (data) handleMatchSnapshot(data);
      } catch {
        // ignore transient poll error
      }
    }, 2500);

    return () => {
      unsub();
      clearInterval(poll);
    };
  }, [activeMatch?.id, isAiSpar, phase, handleMatchSnapshot]);

  // AI Quick Spar Simulation Timer (gives solo players a genuine live speed-race duel anytime!)
  useEffect(() => {
    if (!isAiSpar || phase !== 'active' || !activeMatch) return undefined;
    const timer = setInterval(() => {
      const next = aiProgressRef.current + 6;
      if (next < 100) {
        aiProgressRef.current = next;
        setAiProgress(next);
        return;
      }
      // AI Guardian executes strike!
      const aiStats = p2Stats;
      const dmg = Math.max(14, Math.round(aiStats.atk - heroStats.def * 0.35));
      const nextP1Hp = Math.max(0, activeMatch.player1_hp - dmg);
      const nextStage = activeMatch.stage_number >= 15 ? 1 : activeMatch.stage_number + 1;
      const done = nextP1Hp <= 0;

      aiProgressRef.current = 0;
      setAiProgress(0);
      handleMatchSnapshot({
        ...activeMatch,
        player1_hp: nextP1Hp,
        round_number: done ? activeMatch.round_number : activeMatch.round_number + 1,
        stage_number: done ? activeMatch.stage_number : nextStage,
        last_strike_by: activeMatch.player2_username,
        last_strike_damage: dmg,
        last_strike_weapon: aiStats.weapon.id,
        last_strike_crit: false,
        last_strike_at: new Date().toISOString(),
        status: done ? 'completed' : 'active',
        winner_username: done ? activeMatch.player2_username : null,
      });
    }, 850);

    return () => clearInterval(timer);
  }, [isAiSpar, phase, activeMatch, p2Stats, heroStats.def, handleMatchSnapshot]);

  const handleStartOnlineMatch = async (codeOverride = '') => {
    setErrorMsg('');
    setIsLoadingLobby(true);
    rewardAppliedRef.current = false;
    lastStrikeSeenRef.current = null;
    setMyProgress(0);
    progressSentRef.current = { at: 0, pct: -1 };
    try {
      const { match, role } = await createOrJoinPvpMatch({
        username,
        heroId: heroStats.hero.id,
        weaponId: heroStats.weapon.id,
        armorId: heroStats.armor.id,
        atk: heroStats.atk,
        def: heroStats.def,
        maxHp: Math.max(120, heroStats.maxHp),
        pvpScore,
        trackId,
        stageNumber: 1,
        roomCode: codeOverride || roomCodeInput,
      });
      setIsAiSpar(false);
      setMyRole(role);
      setActiveMatch(match);
      setPhase(match.status === 'active' ? 'active' : 'waiting');
    } catch (err) {
      setErrorMsg(err?.message || 'Could not start 1v1 match.');
    } finally {
      setIsLoadingLobby(false);
    }
  };

  const handleStartAiSpar = () => {
    setErrorMsg('');
    rewardAppliedRef.current = false;
    lastStrikeSeenRef.current = null;
    setMyProgress(0);
    progressSentRef.current = { at: 0, pct: -1 };
    setIsAiSpar(true);
    setMyRole('player1');
    aiProgressRef.current = 0;
    setAiProgress(0);
    setEvalResult(null);
    setDuelLog('');
    setActiveMatch({
      id: `spar-${Date.now()}`,
      room_code: 'SENTINEL-SPAR',
      status: 'active',
      track_id: trackId,
      stage_number: 1,
      player1_username: username,
      player1_hero: heroStats.hero.id,
      player1_weapon: heroStats.weapon.id,
      player1_armor: heroStats.armor.id,
      player1_atk: heroStats.atk,
      player1_def: heroStats.def,
      player1_hp: Math.max(120, heroStats.maxHp),
      player1_max_hp: Math.max(120, heroStats.maxHp),
      player2_username: 'Citadel Sentinel',
      player2_hero: 'hero_reaper',
      player2_weapon: 'weapon_boss_scythe',
      player2_armor: 'armor_obsidian_demon',
      player2_atk: 38,
      player2_def: 16,
      player2_hp: 150,
      player2_max_hp: 150,
      round_number: 1,
    });
    setPhase('active');
  };

  const handleCancelWaitingRoom = async () => {
    if (activeMatch?.id && !isAiSpar) {
      try {
        await supabase
          .from('pixelcoder_pvp_matches')
          .update({ status: 'cancelled' })
          .eq('id', activeMatch.id);
      } catch {
        // ignore cancel cleanup errors
      }
    }
    setActiveMatch(null);
    setPhase('lobby');
  };

  const duelTrack = SYLLABUS_TRACKS[activeMatch?.track_id || trackId] || SYLLABUS_TRACKS.python;
  const rawDuelStage =
    duelTrack.stages.find((s) => s.stageNumber === (activeMatch?.stage_number || 1)) || duelTrack.stages[0];
  const duelStage = useMemo(
    () => getLocalizedStage(rawDuelStage, duelTrack.id, lang),
    [rawDuelStage, duelTrack.id, lang]
  );

  const handlePvpSubmit = async ({ code, usedHint }) => {
    if (!activeMatch || isEvaluating) return;
    setIsEvaluating(true);
    const res = await evaluateStageCode(duelTrack.id, duelStage, code, lang);
    setIsEvaluating(false);
    setEvalResult(res);

    if (!res.passed) {
      soundEngine.playError(soundMuted);
      return;
    }

    resetProgress();

    // A hint halves the crit chance instead of granting a guaranteed crit on every clean run.
    const isCrit = Math.random() < heroStats.critChance * (usedHint ? 0.5 : 1);
    if (isAiSpar) {
      const dmg = Math.max(
        18,
        Math.round((heroStats.atk - p2Stats.def * 0.25) * (isCrit ? 1.35 : 1))
      );
      const nextP2Hp = Math.max(0, activeMatch.player2_hp - dmg);
      const done = nextP2Hp <= 0;
      const nextStage = activeMatch.stage_number >= 15 ? 1 : activeMatch.stage_number + 1;
      aiProgressRef.current = 0;
      setAiProgress(0);
      handleMatchSnapshot({
        ...activeMatch,
        player2_hp: nextP2Hp,
        round_number: done ? activeMatch.round_number : activeMatch.round_number + 1,
        stage_number: done ? activeMatch.stage_number : nextStage,
        last_strike_by: username,
        last_strike_damage: dmg,
        last_strike_weapon: heroStats.weapon.id,
        last_strike_crit: isCrit,
        last_strike_at: new Date().toISOString(),
        status: done ? 'completed' : 'active',
        winner_username: done ? username : null,
      });
      return;
    }

    try {
      const updated = await submitPvpCodingStrike({
        matchId: activeMatch.id,
        attackerUsername: username,
        weaponId: heroStats.weapon.id,
        weaponAtk: heroStats.atk,
        isCrit,
      });
      if (updated) handleMatchSnapshot(updated);
    } catch (err) {
      setErrorMsg(err?.message || 'Strike sync failed.');
    }
  };

  // Determine rival progress bar %
  const rivalProgressPct = isAiSpar
    ? aiProgress
    : myRole === 'player1'
      ? activeMatch?.player2_progress || 0
      : activeMatch?.player1_progress || 0;

  return (
    <section aria-label="1v1 Online Mode" className="flex-1 flex flex-col gap-3 min-h-0">
      {/* LOBBY PHASE */}
      {phase === 'lobby' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1 min-h-0 overflow-y-auto arcade-scroll">
          {/* Left: Rank & Duelist Summary */}
          <div className="lg:col-span-5 arcade-panel p-4 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 border-b-2 border-[#52627A] pb-2.5">
                <div>
                  <span className="font-pixel text-[9px] text-[#F43F5E] block">{t(lang, 'pvp.title')}</span>
                  <p className="font-mono text-[11px] text-[#94A3B8] mt-1">{t(lang, 'pvp.subtitle')}</p>
                </div>
                <button
                  type="button"
                  onClick={handleExit}
                  className="arcade-btn arcade-btn-dark text-xs px-2.5 py-1.5 gap-1 shrink-0"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> {isEn ? 'Overworld' : 'Dunia'}
                </button>
              </div>

              {/* Rank Emblem Card */}
              <div className="bg-[#090D16] border-2 border-[#FACC15] p-3 flex items-center gap-3">
                <img src={rank.sprite} alt={rank.name} className="w-12 h-12 pixelated shrink-0" />
                <div className="font-mono text-xs min-w-0 flex-1">
                  <div className="text-[#94A3B8] text-[10px] uppercase">{t(lang, 'pvp.yourRankCard')}</div>
                  <div className="font-pixel text-[11px] mt-0.5" style={{ color: rank.color }}>
                    {rank.name}
                  </div>
                  <div className="text-[#F8FAFC] mt-1 flex items-center justify-between">
                    <span>{pvpScore} RP</span>
                    <span>
                      <strong className="text-[#A3E635]">{pvpWins}W</strong> /{' '}
                      <strong className="text-[#F43F5E]">{pvpLosses}L</strong>
                    </span>
                  </div>
                </div>
              </div>

              {/* Active Equipped Hero & Weapon Preview */}
              <div className="bg-[#090D16] border-2 border-[#52627A] p-3 flex items-center gap-3 font-mono text-xs">
                <img src={heroStats.hero.frames.idle[0]} alt={heroStats.hero.name} className="w-10 h-10 pixelated" />
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-[#F8FAFC] truncate">
                    {username} · {heroStats.hero.name}
                  </div>
                  <div className="text-[#FACC15] truncate">
                    {heroStats.weapon.name} (ATK {heroStats.atk}) · {heroStats.armor.name} (DEF {heroStats.def})
                  </div>
                </div>
              </div>

              <div className="bg-[#090D16] border-2 border-[#22D3EE] p-3 font-mono text-[10px] text-[#94A3B8] leading-relaxed">
                <div className="text-[#22D3EE] font-bold uppercase mb-1">
                  {isEn ? 'Arena rules' : 'Aturan arena'}
                </div>
                {isEn
                  ? 'Same stage for both. First to clear the code lands the strike.'
                  : 'Stage sama untuk berdua. Siapa selesai duluan, dia menyerang.'}
              </div>

            </div>

            <div className="bg-[#090D16] border border-[#52627A] p-3 space-y-2">
              <p className="font-mono text-[11px] text-[#94A3B8]">{t(lang, 'pvp.practiceBotHint')}</p>
              <button
                type="button"
                onClick={handleStartAiSpar}
                className="arcade-btn bg-[#22D3EE] text-[#0B0F19] hover:bg-[#67E8F9] w-full py-2 font-pixel text-[9px] gap-1.5"
              >
                <Swords className="w-3.5 h-3.5" />
                <span>{t(lang, 'pvp.startAiSpar')}</span>
              </button>
            </div>
          </div>

          {/* Right: Create / Join Online Rooms */}
          <div className="lg:col-span-7 arcade-panel p-4 flex flex-col gap-3">
            {errorMsg && (
              <div role="alert" aria-live="assertive" className="bg-[#2D141C] border-2 border-[#F43F5E] p-2.5 font-mono text-xs text-[#F8FAFC]">
                {errorMsg}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#090D16] border-2 border-[#52627A] p-3">
              <div>
                <span className="font-mono text-[11px] text-[#94A3B8] block mb-1">{t(lang, 'pvp.trackLabel')}</span>
                <div className="flex items-center gap-1.5">
                  {['python', 'cpp', 'javascript'].map((tid) => (
                    <button
                      key={tid}
                      type="button"
                      onClick={() => setTrackId(tid)}
                      className={`px-3 py-1.5 border-2 font-mono text-xs font-bold uppercase cursor-pointer ${
                        trackId === tid ? 'bg-[#A3E635] text-[#0B0F19] border-[#05080F]' : 'bg-[#1E293B] text-[#94A3B8] border-[#52627A]'
                      }`}
                    >
                      {tid === 'cpp' ? 'C++' : tid}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                disabled={isLoadingLobby}
                onClick={() => handleStartOnlineMatch('')}
                className="arcade-btn arcade-btn-lime font-pixel text-[10px] px-4 py-2.5 gap-2"
              >
                <Swords className="w-4 h-4" />
                <span>{isLoadingLobby ? t(lang, 'pvp.creating') : t(lang, 'pvp.createRoom')}</span>
              </button>
            </div>

            {/* Join Room By Code */}
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={roomCodeInput}
                onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                placeholder={t(lang, 'pvp.joinPlaceholder')}
                className="flex-1 min-w-[180px] bg-[#090D16] border-2 border-[#52627A] focus:border-[#22D3EE] px-3 py-2 font-mono text-xs text-[#F8FAFC] uppercase outline-none"
              />
              <button
                type="button"
                disabled={!roomCodeInput.trim() || isLoadingLobby}
                onClick={() => handleStartOnlineMatch(roomCodeInput.trim())}
                className="arcade-btn arcade-btn-dark px-4 py-2 font-pixel text-[9px] gap-1.5"
              >
                <span>{t(lang, 'pvp.joinBtn')}</span>
              </button>
            </div>

            {/* Open Waiting Rooms List from Supabase */}
            <div className="flex-1 flex flex-col gap-2 min-h-[180px]">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[#22D3EE] flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" /> {t(lang, 'pvp.openRooms')} ({openRooms.length})
                </span>
                <button
                  type="button"
                  onClick={fetchOpenRooms}
                  className="px-3 py-1.5 bg-[#090D16] border-2 border-[#52627A] text-xs font-mono text-[#94A3B8] hover:text-[#F8FAFC] flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className={`w-3 h-3 ${isLoadingLobby ? 'animate-spin' : ''}`} />
                  {t(lang, 'pvp.refreshRooms')}
                </button>
              </div>

              <div className="flex-1 bg-[#090D16] border-2 border-[#52627A] p-3 overflow-y-auto arcade-scroll space-y-2">
                {openRooms.length === 0 ? (
                  <div className="h-full min-h-[140px] flex flex-col items-center justify-center text-center gap-1 py-6">
                    <p className="font-mono text-xs text-[#94A3B8]">
                      {lobbyError || t(lang, 'pvp.noRooms')}
                    </p>
                    {lobbyError && (
                      <button
                        type="button"
                        onClick={fetchOpenRooms}
                        className="mt-3 px-3 py-1.5 border-2 border-[#52627A] hover:border-[#22D3EE] font-mono text-[11px] text-[#F8FAFC] cursor-pointer"
                      >
                        {isEn ? 'Retry' : 'Coba lagi'}
                      </button>
                    )}
                  </div>
                ) : (
                  openRooms.map((room) => {
                    const hostRank = getPvpRankInfo(room.player1_pvp_score || 1000);
                    return (
                      <div key={room.id} className="p-2.5 bg-[#141B2D] border border-[#52627A] flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                        <div className="flex items-center gap-2">
                          <img src={hostRank.sprite} alt={hostRank.name} className="w-6 h-6 pixelated" />
                          <div>
                            <span className="font-bold text-[#F8FAFC]">{room.player1_username}</span>{' '}
                            <span className="text-[#FACC15]">({room.room_code})</span>
                            <div className="text-[10px] text-[#94A3B8]">
                              {room.track_id.toUpperCase()} · ATK {room.player1_atk}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleStartOnlineMatch(room.room_code)}
                          className="arcade-btn arcade-btn-lime text-[10px] px-3 py-1"
                        >
                          {t(lang, 'pvp.joinBtn')}
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* WAITING FOR CHALLENGER PHASE */}
      {phase === 'waiting' && activeMatch && (
        <div className="arcade-panel p-6 flex-1 flex flex-col items-center justify-center text-center gap-4">
          <div className="w-14 h-14 bg-[#090D16] border-2 border-[#FACC15] flex items-center justify-center">
            <img src={rank.sprite} alt={rank.name} className="w-10 h-10 pixelated animate-pulse" />
          </div>
          <h2 className="font-pixel text-xs sm:text-sm text-[#FACC15]">{t(lang, 'pvp.waitingTitle')}</h2>
          <p className="font-mono text-xs text-[#94A3B8]">{t(lang, 'pvp.roomCodeLabel')}</p>

          <div className="flex items-center gap-2 bg-[#090D16] border-[3px] border-[#A3E635] px-5 py-3">
            <span className="font-pixel text-base sm:text-lg text-[#A3E635]">{activeMatch.room_code}</span>
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(activeMatch.room_code);
                  setCopiedCode(true);
                  setTimeout(() => setCopiedCode(false), 1500);
                } catch {
                  setCopiedCode(false);
                }
              }}
              className="px-2 py-1 bg-[#1E293B] border border-[#52627A] font-mono text-xs text-[#F8FAFC] flex items-center gap-1 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copiedCode ? (isEn ? 'Copied' : 'Tersalin') : isEn ? 'Copy' : 'Salin'}</span>
            </button>
          </div>

          <button type="button" onClick={handleCancelWaitingRoom} className="arcade-btn bg-[#F43F5E] text-white text-xs px-4 py-2">
            {t(lang, 'pvp.cancelRoom')}
          </button>
        </div>
      )}

      {/* ACTIVE DUEL OR FINISHED PHASE */}
      {(phase === 'active' || phase === 'finished') && activeMatch && (
        <div className="flex-1 flex flex-col gap-2.5 min-h-0">
          {/* Top PvP Canvas Strip */}
          <section className="arcade-panel overflow-hidden shrink-0">
            <div className="px-3 py-1.5 bg-[#1E293B] border-b-[3px] border-[#52627A] flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
              <div className="flex items-center gap-2">
                <span className="font-pixel text-[8px] px-1.5 py-0.5 bg-[#F43F5E] text-white">
                  {t(lang, 'pvp.roundLabel')} {activeMatch.round_number}
                </span>
                <span className="font-bold text-[#F8FAFC]">{duelStage.title}</span>
                {duelLog && <span className="text-[#FACC15] hidden md:inline">· {duelLog}</span>}
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-[#A3E635]">{isEn ? 'You' : 'Kamu'}:</span>
                  <div className="w-16 h-2 bg-[#090D16] border border-[#52627A]">
                    <div className="h-full bg-[#A3E635] transition-all" style={{ width: `${myProgress}%` }} />
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-[#94A3B8]">{t(lang, 'pvp.opponentProgress')}:</span>
                  <div className="w-16 h-2 bg-[#090D16] border border-[#52627A]">
                    <div className="h-full bg-[#F43F5E] transition-all" style={{ width: `${rivalProgressPct}%` }} />
                  </div>
                </div>
                <button type="button" onClick={handleExit} className="arcade-btn arcade-btn-dark text-[10px] px-2 py-0.5">
                  {isEn ? 'Exit' : 'Keluar'}
                </button>
              </div>
            </div>

            <div className="relative bg-[#090D16] h-[175px] sm:h-[205px] flex items-center justify-center overflow-hidden">
              <canvas ref={canvasRef} width={720} height={236} className="w-full h-full object-contain pixelated block" />
              <div className="arcade-scanlines absolute inset-0" aria-hidden="true" />
            </div>
          </section>

          {phase === 'active' ? (
            <CodePlayground
              key={`pvp-${activeMatch.id}-${activeMatch.round_number}-${duelStage.stageNumber}`}
              trackId={duelTrack.id}
              stage={duelStage}
              lang={lang}
              savedDraft={duelStage.starterCode}
              isEvaluating={isEvaluating}
              disabled={false}
              evalResult={evalResult}
              weaponActionLabel={`${heroStats.weapon.artName}...`}
              executeLabel={t(lang, 'pvp.executeHit')}
              focusTrigger={activeMatch.round_number}
              hideMenuBack={true}
              onRunAttack={handlePvpSubmit}
              onTypingProgress={pushProgress}
            />
          ) : (
            <div className="arcade-panel border-[#FACC15] p-5 flex-1 flex flex-col items-center justify-center text-center gap-4">
              <Trophy className="w-10 h-10 text-[#FACC15]" />
              <h2 className="font-pixel text-sm sm:text-base text-[#A3E635]">
                {activeMatch.winner_username?.toLowerCase() === username.toLowerCase()
                  ? t(lang, 'pvp.winTitle')
                  : t(lang, 'pvp.loseTitle')}
              </h2>
              <p className="font-mono text-xs text-[#F8FAFC]" aria-live="polite">
                {isEn ? 'Winner:' : 'Pemenang:'} <strong className="text-[#FACC15]">{activeMatch.winner_username}</strong> · {duelLog}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setActiveMatch(null);
                    setPhase('lobby');
                  }}
                  className="arcade-btn arcade-btn-lime text-xs px-4 py-2"
                >
                  {t(lang, 'pvp.backLobby')}
                </button>
                <button type="button" onClick={onExitPvp} className="arcade-btn arcade-btn-dark text-xs px-4 py-2">
                  {t(lang, 'pvp.backOverworld')}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
