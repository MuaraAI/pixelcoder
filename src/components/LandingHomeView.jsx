import React from 'react';
import { ArrowRight, BookOpen, Play, Shield, Swords, Trophy } from 'lucide-react';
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
    color: '#A3E635',
    blurb: { id: 'Pointer, array, memori, kelas.', en: 'Pointers, arrays, memory, classes.' },
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    color: '#FACC15',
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
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-4 pb-12 animate-fade-in text-[#F8FAFC]">
      <section className="bg-[#141B2D] border-[3px] border-[#334155] shadow-[4px_4px_0_#05080F] p-6 sm:p-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#A3E635]">
          {isEn ? '2D CODING RPG' : 'RPG KODING 2D'}
        </p>
        <h1 className="font-mono font-extrabold text-3xl sm:text-4xl mt-2 leading-none">
          PIXEL<span className="text-[#A3E635]">CODER</span>
        </h1>
        <p className="text-sm text-[#94A3B8] mt-3 max-w-xl leading-relaxed">
          {isEn
            ? 'Explore a 2D world, learn from NPC mentors, and defeat monsters by writing real code.'
            : 'Jelajahi dunia 2D, belajar dari NPC mentor, dan kalahkan monster dengan menulis kode asli.'}
        </p>

        <div className="flex flex-wrap items-center gap-3 mt-5">
          <button
            type="button"
            onClick={onStartGame}
            className="arcade-btn arcade-btn-lime font-pixel text-[10px] px-5 py-3 gap-2"
          >
            <Play className="w-4 h-4" />
            <span>
              {clearedCount > 0
                ? `${isEn ? 'CONTINUE' : 'LANJUTKAN'} · ${selectedTrack.name} ${clearedCount}/15`
                : `${isEn ? 'START' : 'MULAI'} · ${selectedTrack.name}`}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onOpenDashboard}
            className="font-mono text-xs text-[#94A3B8] hover:text-[#F8FAFC] underline underline-offset-4 cursor-pointer"
          >
            {isEn ? 'Profile & progress' : 'Profil & progres'}
          </button>
          <button
            type="button"
            onClick={onOpenPvp}
            className="font-mono text-xs text-[#F87171] hover:text-[#FCA5A5] underline underline-offset-4 cursor-pointer"
          >
            {isEn ? '1v1 arena' : 'Arena 1v1'}
          </button>
        </div>
      </section>

      <section className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { label: isEn ? 'ADVENTURER' : 'PETUALANG', value: username, color: '#F8FAFC' },
          { label: isEn ? 'EXP' : 'TOTAL XP', value: `${userXp} XP`, color: '#A3E635' },
          { label: isEn ? 'GOLD' : 'EMAS', value: `${userGold}`, color: '#FACC15' },
          { label: isEn ? 'PVP' : 'ARENA', value: `${pvpScore} · ${rank.name}`, color: '#38BDF8' },
        ].map((stat) => (
          <div key={stat.label} className="bg-[#0B0F19] border-2 border-[#334155] px-3 py-2.5">
            <div className="font-mono text-[9px] text-[#64748B] uppercase tracking-wider">{stat.label}</div>
            <div className="font-mono text-sm font-bold truncate" style={{ color: stat.color }}>
              {stat.value}
            </div>
          </div>
        ))}
      </section>

      <section className="bg-[#141B2D] border-2 border-[#1E293B] p-4">
        <div className="flex items-center gap-2 mb-1">
          <BookOpen className="w-4 h-4 text-[#A3E635]" />
          <h2 className="font-mono text-xs font-bold uppercase tracking-wider">
            {isEn ? 'Pick a learning track' : 'Pilih jalur belajar'}
          </h2>
        </div>
        <p className="font-mono text-[10px] text-[#64748B] mb-3">
          {isEn
            ? 'Choosing a track only selects it. Press START / CONTINUE above when you are ready.'
            : 'Pilih jalur dulu — tekan MULAI / LANJUTKAN di atas kalau sudah siap.'}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {TRACKS.map((track) => {
            const active = currentTrack === track.id;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => onSelectTrack && onSelectTrack(track.id)}
                aria-pressed={active}
                className={`text-left px-3 py-3 border-2 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#0B0F19] border-[#A3E635]'
                    : 'bg-[#0B0F19] border-[#334155] hover:border-[#475569]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold" style={{ color: track.color }}>
                    {track.name}
                  </span>
                  <span className="font-mono text-[9px] text-[#64748B]">
                    {(clearedByTrack[track.id] || []).length}/15
                  </span>
                </div>
                <p className="font-mono text-[10px] text-[#94A3B8] mt-1 leading-relaxed">
                  {isEn ? track.blurb.en : track.blurb.id}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      <details className="bg-[#141B2D] border-2 border-[#1E293B] px-4 py-3 group">
        <summary className="font-mono text-xs font-bold uppercase tracking-wider cursor-pointer list-none flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#38BDF8]" />
            {isEn ? 'How to play' : 'Cara main'}
          </span>
          <span className="text-[#64748B] group-open:rotate-180 transition-transform">▾</span>
        </summary>
        <ol className="mt-3 space-y-2 font-mono text-[11px] text-[#94A3B8] leading-relaxed">
          <li>1. {isEn ? 'Walk with WASD, talk to NPCs with E.' : 'Jalan dengan WASD, ngobrol dengan NPC pakai E.'}</li>
          <li>2. {isEn ? 'Touch the monster, then solve the code challenge to strike.' : 'Tabrak monster, lalu selesaikan soal kode untuk menyerang.'}</li>
          <li>3. {isEn ? 'Win 1v1 duels in the By1 arena to climb the rank ladder.' : 'Menang duel 1v1 di arena By1 untuk naik peringkat.'}</li>
        </ol>
      </details>

      <section className="bg-[#141B2D] border-2 border-[#1E293B] p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-[#FACC15]" />
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider">
              {isEn ? 'Heroes' : 'Pahlawan'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onOpenDashboard}
            className="font-mono text-[10px] text-[#A3E635] hover:underline cursor-pointer"
          >
            {isEn ? 'All heroes' : 'Semua pahlawan'}
          </button>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {HERO_CLASSES.map((hero) => (
            <div
              key={hero.id}
              className="shrink-0 w-[74px] bg-[#0B0F19] border border-[#334155] px-2 py-2 flex flex-col items-center gap-1"
              title={hero.name}
            >
              <img src={hero.frames?.idle?.[0]} alt={hero.name} className="w-8 h-8 object-contain pixelated" />
              <span className="font-mono text-[9px] text-[#94A3B8] truncate w-full text-center">{hero.name}</span>
            </div>
          ))}
        </div>
      </section>

      <button
        type="button"
        onClick={onOpenPvp}
        className="flex items-center justify-between gap-3 px-4 py-3 bg-[#2D141C] border-2 border-[#991B1B] hover:border-[#F43F5E] cursor-pointer text-left transition-colors"
      >
        <span className="flex items-center gap-2 font-mono text-xs text-[#FCA5A5]">
          <Swords className="w-4 h-4" />
          {isEn ? 'Challenge a live coder in the By1 arena' : 'Tantang pemain lain di arena By1'}
        </span>
        <ArrowRight className="w-4 h-4 text-[#F87171]" />
      </button>
    </div>
  );
}
