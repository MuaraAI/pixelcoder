import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Crown, RefreshCw, Search, Shield, Swords, Trophy, Zap } from 'lucide-react';
import { HERO_CLASSES } from '../data/gameCatalog';
import { fetchLiveLeaderboards, getDarkFantasyRank } from '../lib/supabase';

const TRACKS = [
  { id: 'ALL', label: 'Semua', enLabel: 'All' },
  { id: 'Python', label: 'Python', enLabel: 'Python' },
  { id: 'C++', label: 'C++', enLabel: 'C++' },
  { id: 'JavaScript', label: 'JavaScript', enLabel: 'JS' },
];

function heroFrame(heroId) {
  const hero = HERO_CLASSES.find((h) => h.id === heroId) || HERO_CLASSES[0];
  return hero?.frames?.idle?.[0];
}

export default function LeaderboardView({
  lang = 'id',
  currentUsername = '',
  initialMode = 'pvp',
  onPlayArena,
}) {
  const isEn = lang === 'en';
  const [mode, setMode] = useState(initialMode);
  const [trackFilter, setTrackFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [rows, setRows] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  const loadBoard = useCallback(
    async (opts = {}) => {
      const nextMode = opts.mode ?? mode;
      const nextTrack = opts.trackFilter ?? trackFilter;
      const nextSearch = opts.search ?? search;
      setIsLoading(true);
      setLoadError('');
      try {
        const liveRows = await fetchLiveLeaderboards({
          mode: nextMode,
          trackFilter: nextTrack,
          search: nextSearch,
          limit: 50,
          force: Boolean(opts.force),
        });
        setRows(liveRows);
      } catch (err) {
        setLoadError(err?.message || (isEn ? 'Could not load rankings.' : 'Gagal memuat peringkat.'));
        setRows([]);
      } finally {
        setIsLoading(false);
      }
    },
    [mode, trackFilter, search, isEn]
  );

  // Search is debounced so typing does not hammer the API.
  useEffect(() => {
    const id = setTimeout(() => loadBoard({ mode, trackFilter, search }), search ? 350 : 0);
    return () => clearTimeout(id);
  }, [mode, trackFilter, search, loadBoard]);

  const podium = useMemo(() => rows.slice(0, 3), [rows]);
  const rest = useMemo(() => rows.slice(3), [rows]);
  const myIndex = useMemo(
    () =>
      currentUsername
        ? rows.findIndex((r) => r.name?.toLowerCase() === currentUsername.toLowerCase())
        : -1,
    [rows, currentUsername]
  );

  const modeCopy = isEn
    ? {
        arenaTitle: 'By1 Arena Rankings',
        arenaSub: 'Fastest solver strikes first. Highest RP climbs the ladder.',
        campaignTitle: 'Campaign Rankings',
        campaignSub: 'Total knowledge XP across Python, C++ and JavaScript.',
      }
    : {
        arenaTitle: 'Peringkat Arena By1',
        arenaSub: 'Siapa selesai kode paling cepat, dia menyerang. RP tertinggi naik peringkat.',
        campaignTitle: 'Peringkat Kampanye',
        campaignSub: 'Total XP belajar dari jalur Python, C++ dan JavaScript.',
      };

  return (
    <section
      aria-label={isEn ? 'Leaderboard' : 'Peringkat'}
      className="w-full max-w-5xl mx-auto flex flex-col gap-4 pb-16 animate-fade-in text-[#F8FAFC]"
    >
      <div className="bg-[#141B2D] border-2 border-[#1E293B] p-4 sm:p-5 shadow-[0_4px_0_0_#0F172A]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="w-11 h-11 bg-[#0B0F19] border-2 border-[#FACC15] flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5 text-[#FACC15]" />
            </span>
            <div>
              <h1 className="text-lg font-bold font-mono uppercase tracking-tight">
                {mode === 'pvp' ? modeCopy.arenaTitle : modeCopy.campaignTitle}
              </h1>
              <p className="text-xs text-[#94A3B8] font-sans mt-0.5">
                {mode === 'pvp' ? modeCopy.arenaSub : modeCopy.campaignSub}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => loadBoard({ force: true })}
            className="px-3 py-1.5 bg-[#1E293B] hover:bg-[#334155] border-2 border-[#334155] font-mono text-[11px] font-bold uppercase flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-[#22D3EE]' : ''}`} />
            <span>{isEn ? 'Refresh' : 'Muat ulang'}</span>
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-0.5 bg-[#090D16] border-2 border-[#334155] p-0.5">
            <button
              type="button"
              onClick={() => setMode('pvp')}
              aria-pressed={mode === 'pvp'}
              className={`px-3 py-1.5 font-mono text-[11px] font-bold uppercase flex items-center gap-1.5 cursor-pointer ${
                mode === 'pvp' ? 'bg-[#F43F5E] text-white' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              <Swords className="w-3.5 h-3.5" />
              {isEn ? 'Arena' : 'Arena'}
            </button>
            <button
              type="button"
              onClick={() => setMode('level')}
              aria-pressed={mode === 'level'}
              className={`px-3 py-1.5 font-mono text-[11px] font-bold uppercase flex items-center gap-1.5 cursor-pointer ${
                mode === 'level' ? 'bg-[#A3E635] text-[#0B0F19]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              {isEn ? 'Campaign' : 'Kampanye'}
            </button>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-2 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isEn ? 'Find a player' : 'Cari pemain'}
              aria-label={isEn ? 'Search player' : 'Cari pemain'}
              className="bg-[#0B0F19] text-[#F8FAFC] border-2 border-[#334155] pl-7 pr-2 py-1.5 font-mono text-xs w-40 sm:w-48 focus:border-[#22D3EE] outline-none"
            />
          </div>

          {mode === 'level' && (
            <div className="flex items-center gap-1">
              {TRACKS.map((tr) => (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => setTrackFilter(tr.id)}
                  aria-pressed={trackFilter === tr.id}
                  className={`px-2 py-1 font-mono text-[10px] font-bold uppercase border-2 cursor-pointer ${
                    trackFilter === tr.id
                      ? 'bg-[#22D3EE] text-[#0B0F19] border-[#22D3EE]'
                      : 'bg-[#0B0F19] text-[#94A3B8] border-[#334155] hover:text-[#F8FAFC]'
                  }`}
                >
                  {isEn ? tr.enLabel : tr.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {loadError && (
        <div className="p-3 border-2 border-[#F43F5E] bg-[#2D141C] font-mono text-xs">{loadError}</div>
      )}

      {isLoading && rows.length === 0 && (
        <div className="p-10 text-center font-mono text-xs text-[#22D3EE] animate-pulse">
          {isEn ? 'Loading rankings...' : 'Memuat peringkat...'}
        </div>
      )}

      {!isLoading && rows.length === 0 && !loadError && (
        <div className="p-10 text-center font-mono text-xs text-[#94A3B8] border-2 border-[#334155] bg-[#090D16]">
          {mode === 'pvp'
            ? isEn
              ? 'No arena duels recorded yet. Be the first.'
              : 'Belum ada duel arena tercatat. Jadilah yang pertama.'
            : isEn
              ? 'No campaign progress recorded yet.'
              : 'Belum ada progres kampanye tercatat.'}
        </div>
      )}

      {podium.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {podium.map((row, idx) => {
            const isYou = currentUsername && row.name?.toLowerCase() === currentUsername.toLowerCase();
            const rankInfo = getDarkFantasyRank(row.pvpScore);
            const accents = ['#FACC15', '#CBD5E1', '#D97706'];
            return (
              <div
                key={row.id}
                className={`relative bg-[#141B2D] border-2 p-4 flex flex-col gap-2 ${
                  idx === 0 ? 'sm:order-2 border-[#FACC15]' : idx === 1 ? 'sm:order-1 border-[#334155]' : 'sm:order-3 border-[#334155]'
                } ${isYou ? 'ring-2 ring-[#A3E635]' : ''}`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-pixel text-[10px]" style={{ color: accents[idx] }}>
                    #{row.rank}
                  </span>
                  {idx === 0 && <Crown className="w-4 h-4 text-[#FACC15]" />}
                </div>
                <div className="flex items-center gap-2.5">
                  <img
                    src={heroFrame(row.heroId)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="w-10 h-10 pixelated bg-[#090D16] border border-[#334155]"
                  />
                  <div className="min-w-0">
                    <div className="font-bold font-mono text-sm truncate">{row.name}</div>
                    <div className="font-mono text-[10px] text-[#94A3B8]">
                      {mode === 'pvp' ? rankInfo.name : `LV. ${row.levelScore}`}
                    </div>
                  </div>
                </div>
                <div className="flex items-end justify-between border-t border-[#1E293B] pt-2">
                  <span className="font-mono text-lg font-bold tabular-nums text-[#FACC15]">
                    {mode === 'pvp' ? row.pvpScore : row.xp}
                  </span>
                  <span className="font-mono text-[10px] text-[#94A3B8] uppercase">
                    {mode === 'pvp' ? 'RP' : 'XP'}
                  </span>
                </div>
                {isYou && <span className="absolute top-2 right-2 font-mono text-[9px] text-[#A3E635]">YOU</span>}
              </div>
            );
          })}
        </div>
      )}

      {rest.length > 0 && (
        <div className="bg-[#141B2D] border-2 border-[#1E293B] overflow-x-auto">
          <table className="w-full text-left font-mono text-xs border-collapse min-w-[520px]">
            <thead>
              <tr className="border-b-2 border-[#334155] text-[#94A3B8] uppercase text-[10px]">
                <th className="py-2 px-3 w-14">#</th>
                <th className="py-2 px-3">{isEn ? 'Player' : 'Pemain'}</th>
                {mode === 'pvp' ? (
                  <>
                    <th className="py-2 px-3">{isEn ? 'Rank' : 'Peringkat'}</th>
                    <th className="py-2 px-3 text-right">W / L</th>
                    <th className="py-2 px-3 text-right">RP</th>
                  </>
                ) : (
                  <>
                    <th className="py-2 px-3">{isEn ? 'Track' : 'Jalur'}</th>
                    <th className="py-2 px-3 text-right">{isEn ? 'Stages' : 'Stage'}</th>
                    <th className="py-2 px-3 text-right">XP</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {rest.map((row) => {
                const isYou = currentUsername && row.name?.toLowerCase() === currentUsername.toLowerCase();
                const rankInfo = getDarkFantasyRank(row.pvpScore);
                return (
                  <tr
                    key={row.id}
                    className={`border-b border-[#1E293B] ${isYou ? 'bg-[#1A2E1A] text-[#A3E635]' : 'hover:bg-[#1E293B]'}`}
                  >
                    <td className="py-2 px-3 text-[#FACC15] tabular-nums">{row.rank}</td>
                    <td className="py-2 px-3">
                      <div className="flex items-center gap-2">
                        <img
                          src={heroFrame(row.heroId)}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className="w-6 h-6 pixelated bg-[#090D16] border border-[#334155]"
                        />
                        <span className="font-bold truncate max-w-[160px]">{row.name}</span>
                        {isYou && <span className="text-[10px] text-[#A3E635]">(YOU)</span>}
                      </div>
                    </td>
                    {mode === 'pvp' ? (
                      <>
                        <td className="py-2 px-3 text-[11px]" style={{ color: rankInfo.color }}>
                          {rankInfo.name}
                        </td>
                        <td className="py-2 px-3 text-right tabular-nums">
                          <span className="text-[#A3E635]">{row.pvpWins}</span>
                          <span className="text-[#64748B]"> / </span>
                          <span className="text-[#F87171]">{row.pvpLosses}</span>
                        </td>
                        <td className="py-2 px-3 text-right tabular-nums text-[#FACC15]">{row.pvpScore}</td>
                      </>
                    ) : (
                      <>
                        <td className="py-2 px-3 text-[11px] text-[#38BDF8]">{row.track}</td>
                        <td className="py-2 px-3 text-right tabular-nums">{row.stages}</td>
                        <td className="py-2 px-3 text-right tabular-nums text-[#A3E635]">{row.xp}</td>
                      </>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {mode === 'pvp' && onPlayArena && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#090D16] border-2 border-[#334155] p-4">
          <div className="flex items-center gap-2 font-mono text-[11px] text-[#94A3B8]">
            <Zap className="w-4 h-4 text-[#FACC15]" />
            <span>
              {myIndex >= 0
                ? isEn
                  ? `You are #${myIndex + 1} with ${rows[myIndex].pvpScore} RP.`
                  : `Kamu peringkat #${myIndex + 1} dengan ${rows[myIndex].pvpScore} RP.`
                : isEn
                  ? 'Win arena duels to climb the ladder.'
                  : 'Menang duel arena untuk naik peringkat.'}
            </span>
          </div>
          <button
            type="button"
            onClick={onPlayArena}
            className="px-4 py-2 bg-[#F43F5E] hover:bg-[#E11D48] text-white font-mono font-bold text-xs uppercase border-2 border-[#9F1239] shadow-[0_2px_0_0_#4C0519] cursor-pointer flex items-center gap-1.5"
          >
            <Swords className="w-3.5 h-3.5" />
            {isEn ? 'Enter Arena' : 'Masuk Arena'}
          </button>
        </div>
      )}
    </section>
  );
}
