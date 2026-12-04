import React from 'react';
import { ArrowRight, Play, Swords, Trophy } from 'lucide-react';
import { HERO_CLASSES } from '../data/gameCatalog';

const TRACKS = [
  {
    id: 'python',
    name: 'Python',
    color: '#38BDF8',
    blurb: { id: 'Variabel, list, fungsi, OOP.', en: 'Variables, lists, functions, OOP.' },
  },
  {
    id: 'cpp',
    name: 'C++',
    color: '#A855F7',
    blurb: { id: 'Pointer, array, memori, kelas.', en: 'Pointers, arrays, memory, classes.' },
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    color: '#FB923C',
    blurb: { id: 'Arrow fn, array, promise, async.', en: 'Arrow fns, arrays, promises, async.' },
  },
];

export default function LandingHomeView({
  lang = 'id',
  username = 'PixelKnight',
  userXp = 0,
  userGold = 100,
  pvpScore = 1000,
  currentTrack = 'python',
  clearedByTrack = {},
  onSelectTrack,
  onStartGame,
  onOpenDashboard,
  onOpenPvp,
}) {
  const isEn = lang === 'en';
  const clearedCount = (clearedByTrack[currentTrack] || []).length;
  const selectedTrack = TRACKS.find((tr) => tr.id === currentTrack) || TRACKS[0];
  const rank = [
    { min: 2600, name: 'Abyssal Sovereign' },
    { min: 2200, name: 'Dread Lord' },
    { min: 1800, name: 'Shadow Warden' },
    { min: 1400, name: 'Blood Knight' },
    { min: 1000, name: 'Iron Oath' },
  ].find((r) => pvpScore >= r.min) || { name: 'Ash Squire' };

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-5 pb-12 page-enter text-[#F8FAFC]">
      {/* WELCOME: asymmetric split, primary action left, progress right. */}
      <section className="grid lg:grid-cols-[1.5fr_1fr] gap-3">
        <div className="anim-rise relative overflow-hidden bg-[#0F1524] border-2 border-[#243044] p-6 sm:p-8">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#A3E635] to-transparent" />
          <p className="kicker text-[#94A3B8]">
            {isEn ? 'Welcome back' : 'Selamat datang'}, {username}
          </p>
          <h1 className="display text-4xl sm:text-5xl mt-3">
            {selectedTrack.name}
            <span className="text-[#94A3B8] text-3xl sm:text-4xl ml-2">{clearedCount}/15</span>
          </h1>
          <p className="mt-3 text-sm text-[#94A3B8] max-w-md leading-relaxed">
            {isEn
              ? 'Touch a monster on the map, clear the code challenge, land the strike.'
              : 'Tabrak monster di peta, selesaikan soal kode, lancarkan serangan.'}
          </p>

          <div className="flex flex-wrap items-center gap-3 mt-6">
            <button
              type="button"
              onClick={onStartGame}
              className="arcade-btn arcade-btn-lime font-pixel text-[11px] px-5 py-3.5 gap-2"
            >
              <Play className="w-4 h-4" />
              <span>
                {clearedCount > 0
                  ? `${isEn ? 'CONTINUE' : 'LANJUTKAN'} ${selectedTrack.name} ${clearedCount}/15`
                  : `${isEn ? 'START' : 'MULAI'} ${selectedTrack.name}`}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onOpenDashboard}
              className="h-11 px-3 border-2 border-[#52627A] font-mono text-[10px] font-bold uppercase tracking-wide text-[#CBD5E1] hover:border-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
            >
              {isEn ? 'Profile & progress' : 'Profil & progres'}
            </button>
          </div>
        </div>

        <div className="anim-rise grid grid-rows-3 gap-px bg-[#243044] border-2 border-[#243044]" style={{ '--i': 1 }}>
          {[
            { label: isEn ? 'TOTAL XP' : 'TOTAL XP', value: userXp.toLocaleString('id-ID'), accent: '#A3E635' },
            { label: isEn ? 'GOLD' : 'EMAS', value: userGold, accent: '#FACC15' },
            { label: isEn ? 'ARENA' : 'ARENA', value: `${pvpScore} ${rank.name}`, accent: '#38BDF8' },
          ].map((stat) => (
            <div key={stat.label} className="bg-[#0B0F19] px-4 min-h-14 flex items-center justify-between gap-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#94A3B8]">{stat.label}</span>
              <span className="font-mono text-sm font-bold tabular-nums truncate" style={{ color: stat.accent }}>
                {stat.value}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* TRACKS: rows with real progress bars, no equal-card grid. */}
      <section className="bg-[#0F1524] border-2 border-[#243044]">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#1A2334]">
          <h2 className="font-sans text-sm font-bold uppercase tracking-[0.14em] text-[#CBD5E1]">
            {isEn ? 'Learning tracks' : 'Jalur belajar'}
          </h2>
          <span className="font-mono text-[10px] text-[#94A3B8]">{isEn ? 'pick one' : 'pilih satu'}</span>
        </div>
        <div className="divide-y divide-[#1A2334]">
          {TRACKS.map((track, idx) => {
            const active = currentTrack === track.id;
            const done = (clearedByTrack[track.id] || []).length;
            const pct = Math.round((done / 15) * 100);
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => onSelectTrack && onSelectTrack(track.id)}
                aria-pressed={active}
                className={`w-full text-left px-5 py-4 flex items-center gap-4 cursor-pointer transition-colors ${
                  active ? 'bg-[#141B2D]' : 'hover:bg-[#121A29]'
                }`}
              >
                <span
                  className="w-1.5 h-10 shrink-0"
                  style={{ background: active ? track.color : '#243044' }}
                />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline gap-2">
                    <span className="font-sans text-lg font-bold" style={{ color: active ? track.color : '#F8FAFC' }}>
                      {track.name}
                    </span>
                    <span className="font-mono text-[10px] text-[#94A3B8]">{isEn ? track.blurb.en : track.blurb.id}</span>
                  </span>
                  <span className="mt-2 block h-1.5 bg-[#1A2334] overflow-hidden">
                    <span
                      className="block h-full bar-fill"
                      style={{ width: pct + '%', background: track.color, animationDelay: (idx * 70) + 'ms' }}
                    />
                  </span>
                </span>
                <span className="shrink-0 font-mono text-xs tabular-nums text-[#94A3B8] w-12 text-right">
                  {done}/15
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* HEROES + ARENA: two different weights, roster strip is the smaller one. */}
      <section className="grid lg:grid-cols-[1.6fr_1fr] gap-3">
        <div className="bg-[#0F1524] border-2 border-[#243044] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-sans text-sm font-bold uppercase tracking-[0.14em] text-[#CBD5E1]">
              {isEn ? 'Hero roster' : 'Daftar hero'}
            </h2>
            <button
              type="button"
              onClick={onOpenDashboard}
              className="h-11 px-3 border-2 border-[#52627A] font-mono text-[10px] font-bold uppercase tracking-wide text-[#CBD5E1] hover:border-[#A3E635] hover:text-[#A3E635] cursor-pointer"
            >
              {isEn ? 'Open armory' : 'Buka perlengkapan'}
            </button>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {HERO_CLASSES.map((hero) => (
              <div
                key={hero.id}
                className="group flex flex-col items-center gap-1.5 bg-[#0B0F19] border border-[#1E293B] py-2 hover:border-[#52627A]"
                title={hero.name}
              >
                <img
                  src={hero.frames?.idle?.[0]}
                  alt={hero.name}
                  loading="lazy"
                  decoding="async"
                  className="w-8 h-8 object-contain pixelated transition-transform group-hover:-translate-y-0.5"
                />
                <span className="font-mono text-[9px] sm:text-[10px] leading-tight text-[#94A3B8] w-full text-center px-1 break-words">
                  {hero.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenPvp}
          className="card-lift text-left bg-[#160B12] border-2 border-[#3B0A1E] hover:border-[#F43F5E] p-5 cursor-pointer flex flex-col justify-between gap-4"
        >
          <span className="flex items-center justify-between">
            <Swords className="w-5 h-5 text-[#F43F5E]" />
            <Trophy className="w-4 h-4 text-[#FACC15]" />
          </span>
          <span>
            <span className="block font-sans text-lg font-bold">{isEn ? '1v1 Arena' : 'Arena 1v1'}</span>
            <span className="block mt-1 font-mono text-[11px] text-[#94A3B8]">
              {isEn ? 'Duel 1v1, fastest solve strikes.' : 'Duel 1v1, yang cepat menyerang.'}
            </span>
          </span>
          <span className="font-mono text-[10px] uppercase text-[#F43F5E]">
            {isEn ? 'Enter arena' : 'Masuk arena'} <ArrowRight className="inline w-3 h-3" />
          </span>
        </button>
      </section>
    </div>
  );
}
