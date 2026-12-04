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

const PODIUM_META = [
  { accent: '#FACC15', order: 'sm:order-2', lift: 'sm:-translate-y-3', height: 'sm:min-h-[196px]' },
  { accent: '#CBD5E1', order: 'sm:order-1', lift: '', height: 'sm:min-h-[172px]' },
  { accent: '#D97706', order: 'sm:order-3', lift: '', height: 'sm:min-h-[160px]' },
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
      // Arena rank has no track dimension: a leftover campaign filter would hide every row.
      const nextTrack = nextMode === 'pvp' ? 'ALL' : opts.trackFilter ?? trackFilter;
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
        arenaTitle: '1v1 Arena rankings',
        arenaSub: 'Fastest solver strikes first. Highest RP climbs the ladder.',
        campaignTitle: 'Campaign rankings',
        campaignSub: 'Total knowledge XP across Python, C++ and JavaScript.',
      }
    : {
        arenaTitle: 'Peringkat Arena 1v1',
        arenaSub: 'Siapa selesai kode paling cepat, dia menyerang. RP tertinggi naik peringkat.',
        campaignTitle: 'Peringkat Kampanye',
        campaignSub: 'Total XP belajar dari jalur Python, C++ dan JavaScript.',
      };

  return (
    <section
      aria-label={isEn ? 'Leaderboard' : 'Peringkat'}
      className="w-full max-w-5xl mx-auto flex flex-col gap-4 pb-16 page-enter text-[#F8FAFC]"
    >
      <div className="anim-rise bg-[#0F1524] border-2 border-[#243044] p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="display text-3xl sm:text-4xl">
              {mode === 'pvp' ? modeCopy.arenaTitle : modeCopy.campaignTitle}
            </h1>
            <p className="text-sm text-[#94A3B8] mt-2 max-w-lg leading-relaxed">
              {mode === 'pvp' ? modeCopy.arenaSub : modeCopy.campaignSub}
            </p>
          </div>
          <button
            type="button"
            onClick={() => loadBoard({ force: true })}
            className="h-8 px-3 bg-[#0B0F19] hover:bg-[#141B2D] border-2 border-[#243044] hover:border-[#64748B] font-mono text-[10px] font-bold uppercase flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-[#22D3EE]' : ''}`} />
            <span>{isEn ? 'Refresh' : 'Muat ulang'}</span>
          </button>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-0.5 bg-[#0B0F19] border-2 border-[#243044] p-0.5">
            <button
              type="button"
              onClick={() => {
                setMode('pvp');
                setTrackFilter('ALL');
              }}
              aria-pressed={mode === 'pvp'}
              className={`px-3 py-1.5 max-sm:min-h-11 font-mono text-[11px] font-bold uppercase flex items-center gap-1.5 cursor-pointer transition-colors ${
                mode === 'pvp' ? 'bg-[#BE123C] text-white' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              <Swords className="w-3.5 h-3.5" />
              {isEn ? 'Arena' : 'Arena'}
            </button>
            <button
              type="button"
              onClick={() => setMode('level')}
              aria-pressed={mode === 'level'}
              className={`px-3 py-1.5 max-sm:min-h-11 font-mono text-[11px] font-bold uppercase flex items-center gap-1.5 cursor-pointer transition-colors ${
                mode === 'level' ? 'bg-[#A3E635] text-[#0B0F19]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              {isEn ? 'Campaign' : 'Kampanye'}
            </button>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isEn ? 'Find a player' : 'Cari pemain'}
              aria-label={isEn ? 'Search player' : 'Cari pemain'}
              className="bg-[#0B0F19] text-[#F8FAFC] border-2 border-[#243044] pl-8 pr-2 py-1.5 max-sm:min-h-11 font-mono text-xs w-40 sm:w-52 focus:border-[#22D3EE] outline-none placeholder:text-[#94A3B8]"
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
                  className={`px-2 py-1 max-sm:min-h-11 max-sm:min-w-11 font-mono text-[10px] font-bold uppercase border-2 cursor-pointer transition-colors ${
                    trackFilter === tr.id
                      ? 'bg-[#22D3EE] text-[#0B0F19] border-[#22D3EE]'
                      : 'bg-[#0B0F19] text-[#94A3B8] border-[#243044] hover:text-[#F8FAFC]'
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
        <div role="alert" className="p-3 border-2 border-[#F43F5E] bg-[#2D141C] font-mono text-xs">
          {loadError}
        </div>
      )}

      {isLoading && rows.length === 0 && (
        <div aria-busy="true" className="flex flex-col gap-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-40 bg-[#0F1524] border-2 border-[#1A2334] animate-pulse" />
            ))}
          </div>
          <div className="bg-[#0F1524] border-2 border-[#1A2334] p-3 space-y-2">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="h-9 bg-[#141B2D] animate-pulse" />
            ))}
          </div>
        </div>
      )}

      {!isLoading && rows.length === 0 && !loadError && (
        <div className="p-12 text-center border-2 border-dashed border-[#243044] bg-[#0B0F19]">
          <Trophy className="w-6 h-6 text-[#3B4A63] mx-auto" />
          <p className="mt-3 text-sm text-[#94A3B8]">
            {mode === 'pvp'
              ? isEn
                ? 'No arena duels recorded yet. Be the first.'
                : 'Belum ada duel arena tercatat. Jadilah yang pertama.'
              : isEn
                ? 'No campaign progress recorded yet.'
                : 'Belum ada progres kampanye tercatat.'}
          </p>
        </div>
      )}

      {podium.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          {podium.map((row, idx) => {
            const isYou = currentUsername && row.name?.toLowerCase() === currentUsername.toLowerCase();
            const rankInfo = getDarkFantasyRank(row.pvpScore);
            const meta = PODIUM_META[idx];
            return (
              <div
                key={row.id}
                className={`anim-pop relative bg-[#0F1524] border-2 p-4 flex flex-col gap-3 ${meta.order} ${meta.lift} ${meta.height} ${
                  idx === 0 ? 'border-[#FACC15]' : 'border-[#334155]'
                } ${isYou ? 'ring-2 ring-[#A3E635] ring-offset-2 ring-offset-[#0B0F19]' : ''}`}
                style={{ '--i': idx }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-pixel text-[10px]" style={{ color: meta.accent }}>
                    #{row.rank}
                  </span>
                  {idx === 0 && <Crown className="w-4 h-4 text-[#FACC15]" />}
                </div>
                <div className="flex items-center gap-3">
                  <img
                    src={heroFrame(row.heroId)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="w-11 h-11 pixelated bg-[#090D16] border border-[#243044]"
                  />
                  <div className="min-w-0">
                    <div className="font-bold text-sm truncate">{row.name}</div>
                    <div className="font-mono text-[10px] text-[#94A3B8]">
                      {mode === 'pvp' ? rankInfo.name : `LV. ${row.levelScore}`}
                    </div>
                  </div>
                </div>
                <div className="mt-auto flex items-end justify-between border-t border-[#1A2334] pt-3">
                  <span className="font-pixel text-base tabular-nums text-[#FACC15]">
                    {mode === 'pvp' ? row.pvpScore : row.xp}
                  </span>
                  <span className="font-mono text-[10px] text-[#94A3B8] uppercase">
                    {mode === 'pvp' ? 'RP' : 'XP'}
                  </span>
                </div>
                {isYou && (
                  <span className="absolute top-2 right-2 font-mono text-[9px] text-[#A3E635]">
                  {isEn ? 'YOU' : 'KAMU'}
                </span>
                )}
              </div>
            );
          })}
          {podium.length === 2 && (
            <div
              aria-hidden="true"
              className="hidden sm:flex sm:order-3 h-32 items-center justify-center border-2 border-dashed border-[#334155] font-mono text-[10px] uppercase tracking-wide text-[#94A3B8]"
            >
              {isEn ? 'Rank 3 open' : 'Peringkat 3 kosong'}
            </div>
          )}
        </div>
      )}

      {rest.length > 0 && (
        <div className="bg-[#0F1524] border-2 border-[#243044] overflow-x-auto">
          <table className="w-full text-left font-mono text-xs border-collapse min-w-[520px]">
            <thead>
              <tr className="border-b-2 border-[#243044] text-[#94A3B8] uppercase text-[10px] tracking-wider">
                <th className="py-2.5 px-4 w-14 font-normal">#</th>
                <th className="py-2.5 px-3 font-normal">{isEn ? 'Player' : 'Pemain'}</th>
                {mode === 'pvp' ? (
                  <>
                    <th className="py-2.5 px-3 font-normal">{isEn ? 'Rank' : 'Peringkat'}</th>
                    <th className="py-2.5 px-3 text-right font-normal">W / L</th>
                    <th className="py-2.5 px-4 text-right font-normal">RP</th>
                  </>
                ) : (
                  <>
                    <th className="py-2.5 px-3 font-normal">{isEn ? 'Track' : 'Jalur'}</th>
                    <th className="py-2.5 px-3 text-right font-normal">{isEn ? 'Stages' : 'Stage'}</th>
                    <th className="py-2.5 px-4 text-right font-normal">XP</th>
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
                    className={`border-b border-[#1A2334] transition-colors ${
                      isYou ? 'bg-[#A3E635]/10' : 'hover:bg-[#141B2D]'
                    }`}
                  >
                    <td className="py-2.5 px-4 text-[#FACC15] tabular-nums">{row.rank}</td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2">
                        <img
                          src={heroFrame(row.heroId)}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className="w-6 h-6 pixelated bg-[#090D16] border border-[#243044]"
                        />
                        <span className={`truncate max-w-[160px] ${isYou ? 'text-[#A3E635] font-bold' : 'font-bold'}`}>
                          {row.name}
                        </span>
                        {isYou && <span className="text-[10px] text-[#A3E635]">({isEn ? 'YOU' : 'KAMU'})</span>}
                      </div>
                    </td>
                    {mode === 'pvp' ? (
                      <>
                        <td className="py-2.5 px-3 text-[11px]" style={{ color: rankInfo.color }}>
                          {rankInfo.name}
                        </td>
                        <td className="py-2.5 px-3 text-right tabular-nums">
                          <span className="text-[#A3E635]">{row.pvpWins}</span>
                          <span className="text-[#475569]"> / </span>
                          <span className="text-[#F87171]">{row.pvpLosses}</span>
                        </td>
                        <td className="py-2.5 px-4 text-right tabular-nums text-[#FACC15]">{row.pvpScore}</td>
                      </>
                    ) : (
                      <>
                        <td className="py-2.5 px-3 text-[11px] text-[#38BDF8]">{row.track}</td>
                        <td className="py-2.5 px-3 text-right tabular-nums">{row.stages}</td>
                        <td className="py-2.5 px-4 text-right tabular-nums text-[#A3E635]">{row.xp}</td>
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
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0B0F19] border-2 border-[#243044] p-4">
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
            className="h-9 px-4 bg-[#BE123C] hover:bg-[#9F1239] text-white font-mono font-bold text-[11px] uppercase border-2 border-[#9F1239] shadow-[0_2px_0_0_#4C0519] cursor-pointer flex items-center gap-1.5"
          >
            <Swords className="w-3.5 h-3.5" />
            {isEn ? 'Enter Arena' : 'Masuk Arena'}
          </button>
        </div>
      )}
    </section>
  );
}
