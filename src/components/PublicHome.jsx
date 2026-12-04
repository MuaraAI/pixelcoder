import React from 'react';
import { ArrowRight, Globe, Play, Swords, Terminal, UserPlus } from 'lucide-react';
import { HERO_CLASSES, WEAPONS } from '../data/gameCatalog';

const TRACKS = [
  {
    id: 'python',
    name: 'Python',
    color: '#38BDF8',
    topics: { id: ['Variabel & tipe data', 'List, dict, loop', 'Fungsi & OOP'], en: ['Variables & types', 'Lists, dicts, loops', 'Functions & OOP'] },
  },
  {
    id: 'cpp',
    name: 'C++',
    color: '#A855F7',
    topics: { id: ['Pointer & referensi', 'Array & memori', 'Class & struct'], en: ['Pointers & references', 'Arrays & memory', 'Classes & structs'] },
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    color: '#FB923C',
    topics: { id: ['Arrow function', 'Array method', 'Promise & async'], en: ['Arrow functions', 'Array methods', 'Promises & async'] },
  },
];

const RANKS = [
  { name: 'Ash Squire', rp: 0 },
  { name: 'Iron Oath', rp: 1000 },
  { name: 'Blood Knight', rp: 1400 },
  { name: 'Shadow Warden', rp: 1800 },
  { name: 'Dread Lord', rp: 2200 },
  { name: 'Abyssal Sovereign', rp: 2600 },
];

const STAGES = 45;

// Public landing page: the first thing a visitor sees, before any account exists.
export default function PublicHome({ lang = 'id', onToggleLanguage, onLogin, onRegister, onPlayGuest, accountName = '', onEnter, onArena }) {
  const isEn = lang === 'en';
  const hero = HERO_CLASSES[0];
  // A signed-in visitor gets "open beranda" instead of "sign up" on every CTA.
  const signedIn = Boolean(onEnter);
  const primaryAction = onEnter || onRegister;
  const arenaAction = onArena || onRegister;
  const arenaLabel = onArena
    ? isEn ? 'Open the arena' : 'Buka arena'
    : isEn ? 'Enter the arena' : 'Masuk arena';

  return (
    <div className="min-h-screen bg-[#0B0F19] text-[#F8FAFC] flex flex-col">
      <header className="h-16 border-b-2 border-[#243044] bg-[#0F1524]">
        <div className="max-w-6xl h-full mx-auto px-4 sm:px-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 bg-[#090D16] border-2 border-[#A3E635] flex items-center justify-center">
              <Terminal className="w-4 h-4 text-[#A3E635]" />
            </span>
            <span className="font-pixel text-[11px] text-[#F8FAFC] tracking-wider">
              PIXEL<span className="text-[#A3E635]">CODER</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleLanguage && onToggleLanguage(isEn ? 'id' : 'en')}
              className="h-11 px-3 bg-[#090D16] border-2 border-[#243044] font-mono text-[10px] font-bold text-[#94A3B8] uppercase flex items-center gap-1.5 cursor-pointer hover:border-[#64748B] hover:text-[#C7D2FE]"
              aria-label={isEn ? 'Ganti ke Indonesia' : 'Switch to English'}
            >
              <Globe className="w-3.5 h-3.5" />
              {lang.toUpperCase()}
            </button>
            <button
              type="button"
              onClick={signedIn ? onEnter : onLogin}
              className="h-11 px-3.5 bg-transparent border-2 border-[#243044] font-mono text-[10px] font-bold text-[#F8FAFC] uppercase flex items-center cursor-pointer hover:border-[#A3E635] hover:text-[#A3E635]"
            >
              {signedIn ? (isEn ? 'Beranda' : 'BERANDA') : isEn ? 'Sign in' : 'Masuk'}
            </button>
            {signedIn && accountName ? (
              <span className="hidden sm:inline font-mono text-[10px] text-[#94A3B8] uppercase max-w-[10rem] truncate">
                {accountName}
              </span>
            ) : null}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* HERO: copy left, real gameplay capture right. Fits 1024x768. */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 lg:pt-16 pb-10 grid lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] gap-8 lg:gap-12 items-center">
          <div>
            <p className="kicker text-[#A3E635]">{isEn ? '2D CODING RPG' : 'RPG KODING 2D'}</p>
            <h1 className="display text-[40px] sm:text-6xl mt-4">
              {isEn ? (
                <>
                  Code is your
                  <br />
                  <span className="text-[#A3E635]">weapon.</span>
                </>
              ) : (
                <>
                  Kode jadi
                  <br />
                  <span className="text-[#A3E635]">senjata.</span>
                </>
              )}
            </h1>
            <p className="text-[15px] sm:text-base text-[#94A3B8] mt-5 max-w-md leading-relaxed">
              {isEn
                ? 'Learn Python, C++ and JavaScript through turn-based battles. Real code, real execution.'
                : 'Belajar Python, C++ dan JavaScript lewat pertarungan turn-based. Kode asli, dieksekusi asli.'}
            </p>

            <div className="flex flex-wrap items-center gap-3 mt-7">
              <button
                type="button"
                onClick={primaryAction}
                className="arcade-btn arcade-btn-lime font-pixel text-[11px] px-6 py-4 gap-2.5"
              >
                <UserPlus className="w-4 h-4" />
                {signedIn ? (isEn ? 'OPEN BERANDA' : 'BUKA BERANDA') : isEn ? 'PLAY FREE' : 'MAIN GRATIS'}
                <ArrowRight className="w-4 h-4" />
              </button>
              {signedIn ? null : (
                <button
                  type="button"
                  onClick={onPlayGuest}
                  className="h-11 px-4 border-2 border-[#52627A] bg-transparent text-[#CBD5E1] font-mono text-[11px] font-bold uppercase tracking-wide flex items-center gap-2 cursor-pointer hover:border-[#94A3B8] hover:text-[#F8FAFC]"
                >
                  {isEn ? 'Try as guest, 2 stages' : 'Coba sebagai tamu, 2 stage'}
                </button>
              )}
            </div>

            <dl className="grid grid-cols-3 gap-px mt-9 bg-[#243044] border-2 border-[#243044]">
              {[
                { k: String(STAGES), v: isEn ? 'stages' : 'stage' },
                { k: '3', v: isEn ? 'languages' : 'bahasa' },
                { k: String(HERO_CLASSES.length), v: isEn ? 'heroes' : 'hero' },
              ].map((item) => (
                <div key={item.v} className="bg-[#0B0F19] px-3 py-3">
                  <dt className="font-display text-[22px] font-extrabold leading-none tabular-nums text-[#A3E635]">{item.k}</dt>
                  <dd className="font-mono text-[10px] uppercase tracking-wider text-[#94A3B8] mt-1.5">{item.v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative">
            <div className="relative border-[3px] border-[#52627A] bg-[#0F1524] shadow-[8px_8px_0_#05080F] overflow-hidden">
              <div className="h-8 flex items-center gap-1.5 px-3 border-b-2 border-[#243044]">
                <span className="w-2 h-2 bg-[#F43F5E]" />
                <span className="w-2 h-2 bg-[#FACC15]" />
                <span className="w-2 h-2 bg-[#A3E635]" />
                <span className="ml-2 font-mono text-[9px] uppercase tracking-[0.16em] text-[#94A3B8]">
                  {isEn ? 'Live gameplay' : 'Gameplay asli'}
                </span>
              </div>
              <div className="relative aspect-[16/10] overflow-hidden bg-[#090D16]">
                <img
                  src="/assets/screens/game-battle.jpg"
                  alt={isEn
                    ? 'PixelCoder battle screen: the hero strikes a slime after the code passes'
                    : 'Layar pertarungan PixelCoder: hero menyerang slime setelah kode lolos'}
                  className="absolute inset-0 w-full h-full object-cover object-top shot-drift pixelated"
                  width="1600"
                  height="900"
                  fetchPriority="high"
                />
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#090D16] to-transparent" />
                <div className="absolute left-3 bottom-3 flex items-center gap-2">
                  <img src={hero?.frames?.idle?.[0]} alt="" className="w-9 h-9 pixelated anim-float" />
                  <span className="font-mono text-[10px] text-[#CBD5E1]">
                    {isEn ? 'Stage clear' : 'Stage selesai'} <span className="text-[#A3E635]">+100 XP</span>
                  </span>
                </div>
              </div>
            </div>
            <span className="hidden sm:flex absolute -top-3 right-4 bg-[#A3E635] text-[#0B0F19] font-pixel text-[9px] px-2 py-1.5 shadow-[3px_3px_0_#05080F]">
              {isEn ? 'NO INSTALL' : 'TANPA INSTALL'}
            </span>
          </div>
        </section>

        {/* WHAT IT IS: explains the project before asking for a language. */}
        <section className="border-t-2 border-[#1A2334] bg-[#0F1524]/40">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] gap-8 lg:gap-12 items-start">
            <div>
              <h2 className="display text-3xl sm:text-[34px] leading-[1.1]">
                {isEn ? (
                  <>
                    Not a course.
                    <br />
                    <span className="text-[#A3E635]">A game you play with code.</span>
                  </>
                ) : (
                  <>
                    Bukan kelas online.
                    <br />
                    <span className="text-[#A3E635]">Game yang dimainkan pakai kode.</span>
                  </>
                )}
              </h2>
              <p className="mt-4 text-sm text-[#CBD5E1] leading-relaxed max-w-[46ch]">
                {isEn
                  ? 'PixelCoder is a browser RPG where every monster is a programming problem. You walk the map, meet the boss, open the editor, and the code you write becomes the attack. No installs, no videos to sit through: 45 stages across Python, C++ and JavaScript, from variables to async.'
                  : 'PixelCoder itu RPG di browser yang tiap monsternya adalah satu soal programming. Kamu jalan di peta, ketemu boss, buka editor, lalu kode yang kamu tulis jadi seranganmu. Tanpa install, tanpa nonton video panjang: 45 stage untuk Python, C++ dan JavaScript, dari variabel sampai async.'}
              </p>
              <p className="mt-3 text-sm text-[#94A3B8] leading-relaxed max-w-[46ch]">
                {isEn
                  ? 'Built for people who already tried a course and quit halfway. Bite-sized stages, instant feedback, and a hero, weapon and rank that grow with you.'
                  : 'Dibuat buat yang udah sempat coba course terus berhenti di tengah. Stage-nya pendek, hasilnya langsung kelihatan, dan hero, senjata serta rank kamu ikut naik.'}
              </p>
            </div>

            <dl className="grid sm:grid-cols-2 gap-px bg-[#243044] border-2 border-[#243044]">
              {[
                {
                  t: isEn ? 'Your code runs' : 'Kodenya dijalankan',
                  d: isEn
                    ? 'The editor runs the code you type, then matches its output against the stage target.'
                    : 'Editor menjalankan kode yang kamu tulis, lalu mencocokkan output-nya dengan target stage.',
                },
                {
                  t: isEn ? 'Clears are recorded' : 'Clear dicatat',
                  d: isEn
                    ? 'A cleared stage is sent to the history table through an RPC after its tests pass, not just kept in the browser.'
                    : 'Stage yang selesai dikirim ke tabel riwayat lewat RPC setelah tesnya lolos, bukan cuma disimpan di browser.',
                },
                {
                  t: isEn ? 'Progress lives on this device' : 'Progres di perangkat ini',
                  d: isEn
                    ? 'XP, gold, heroes and cleared stages are saved in this browser. Cross-device sync is not live yet, so do not clear browser data.'
                    : 'XP, emas, hero dan stage tersimpan di browser ini. Sinkron lintas device belum aktif, jadi jangan hapus data browser dulu.',
                },
                {
                  t: isEn ? 'Duel other players' : 'Duel sesama pemain',
                  d: isEn
                    ? '1v1 arena on the same stage. Fastest correct answer strikes first and takes the rank points.'
                    : 'Arena 1v1 di stage yang sama. Yang paling cepat benar, dia yang menyerang dan ambil poin rank.',
                },
              ].map((item, idx) => (
                <div key={item.t} className="anim-rise bg-[#0B0F19] p-4 sm:p-5" style={{ '--i': idx }}>
                  <dt className="font-sans text-sm font-bold text-[#F8FAFC]">{item.t}</dt>
                  <dd className="mt-1.5 text-[12px] text-[#94A3B8] leading-relaxed">{item.d}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* TRACKS: asymmetric, the Python path gets the wide slot. */}
        <section className="border-y-2 border-[#1A2334] bg-[#0A0E17]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="display text-3xl sm:text-4xl">{isEn ? 'Pick your lane' : 'Pilih jalurmu'}</h2>
              <p className="font-mono text-[11px] text-[#94A3B8]">
                {isEn ? '15 stages per track, same battle system' : '15 stage per jalur, sistem battle sama'}
              </p>
            </div>

            <div className="mt-7 grid lg:grid-cols-[1.35fr_1fr] gap-3">
              {[TRACKS[0]].map((track) => (
                <article
                  key={track.id}
                  className="anim-rise card-lift relative bg-[#0F1524] border-2 border-[#243044] p-5 sm:p-6 hover:border-[#52627A]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#94A3B8]">01</span>
                      <h3 className="display text-3xl mt-2" style={{ color: track.color }}>{track.name}</h3>
                    </div>
                    <span className="font-mono text-[10px] text-[#94A3B8] border border-[#243044] px-2 py-1">
                      15 {isEn ? 'stages' : 'stage'}
                    </span>
                  </div>
                  <ul className="mt-5 space-y-2.5">
                    {(isEn ? track.topics.en : track.topics.id).map((topic) => (
                      <li key={topic} className="flex items-center gap-2.5 text-sm text-[#CBD5E1]">
                        <span className="w-1.5 h-1.5 bg-[#A3E635]" />
                        {topic}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 h-1.5 bg-[#1A2334] overflow-hidden">
                    <span className="block h-full bar-fill" style={{ width: '100%', background: track.color }} />
                  </div>
                </article>
              ))}

              <div className="grid gap-3">
                {TRACKS.slice(1).map((track, idx) => (
                  <article
                    key={track.id}
                    className="anim-rise card-lift bg-[#0F1524] border-2 border-[#243044] p-5 hover:border-[#52627A]"
                    style={{ '--i': idx + 1 }}
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="display text-2xl" style={{ color: track.color }}>{track.name}</h3>
                      <span className="font-mono text-[10px] text-[#94A3B8]">15</span>
                    </div>
                    <p className="mt-3 font-mono text-[11px] leading-relaxed text-[#94A3B8]">
                      {(isEn ? track.topics.en : track.topics.id).join(' / ')}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS: numbered timeline, no identical card row. */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
          <h2 className="display text-3xl sm:text-4xl">{isEn ? 'How a battle works' : 'Cara satu battle jalan'}</h2>
          <ol className="mt-8 grid gap-0 sm:grid-cols-3 border-l-2 sm:border-l-0 sm:border-t-2 border-[#243044]">
            {[
              {
                n: '1',
                t: isEn ? 'Walk the map' : 'Jelajah peta',
                d: isEn ? 'Move with WASD, talk to NPCs with E.' : 'Jalan pakai WASD, ngobrol dengan NPC pakai E.',
              },
              {
                n: '2',
                t: isEn ? 'Solve the challenge' : 'Selesaikan soal',
                d: isEn ? 'Write code in the editor, run it, pass the tests.' : 'Tulis kode di editor, jalankan, lolos tes.',
              },
              {
                n: '3',
                t: isEn ? 'Land the strike' : 'Lancarkan serangan',
                d: isEn ? 'Passing code becomes damage. Clear the stage, earn XP.' : 'Kode yang lolos jadi damage. Stage clear, dapat XP.',
              },
            ].map((step, idx) => (
              <li
                key={step.n}
                className="anim-rise relative pl-5 sm:pl-0 sm:pt-5 sm:pr-6 pb-6 sm:pb-0"
                style={{ '--i': idx }}
              >
                <span className="absolute -left-[9px] top-1 sm:static sm:block font-pixel text-[11px] text-[#A3E635]">
                  {step.n}
                </span>
                <h3 className="font-sans text-lg font-bold text-[#F8FAFC]">{step.t}</h3>
                <p className="mt-1.5 text-sm text-[#94A3B8] leading-relaxed max-w-[30ch]">{step.d}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* ARENA: crimson band, rank ladder instead of a sprite strip. */}
        <section className="border-y-2 border-[#3B0A1E] bg-[#160B12]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid lg:grid-cols-[1fr_1.1fr] gap-8 items-center">
            <div>
              <p className="kicker text-[#F43F5E]">{isEn ? 'PVP' : 'PVP'}</p>
              <h2 className="display text-3xl sm:text-4xl mt-3">
                {isEn ? 'First to solve strikes first.' : 'Siapa cepat, dia menyerang.'}
              </h2>
              <p className="mt-3 text-sm text-[#94A3B8] max-w-md leading-relaxed">
                {isEn
                  ? 'Duel 1v1 on the same stage. Every win moves your rank up the ladder.'
                  : 'Duel 1v1 di stage yang sama. Tiap kemenangan menaikkan peringkatmu.'}
              </p>
              <button
                type="button"
                onClick={arenaAction}
                className="mt-6 inline-flex items-center gap-2 min-h-11 font-mono text-xs font-bold uppercase text-[#F43F5E] border-2 border-[#F43F5E]/70 px-3.5 hover:border-[#F43F5E] hover:bg-[#F43F5E]/10 cursor-pointer"
              >
                <Swords className="w-4 h-4" />
                {arenaLabel}
              </button>
            </div>

            <ol className="space-y-1.5">
              {RANKS.map((rank, idx) => (
                <li key={rank.name} className="flex items-center gap-3">
                  <span className="w-6 font-mono text-[10px] text-[#94A3B8] tabular-nums">{idx + 1}</span>
                  <span className="flex-1 relative h-8 bg-[#0F0710] border border-[#2A1020]">
                    <span
                      className="absolute inset-y-0 left-0 bg-[#F43F5E]/15 border-r border-[#F43F5E]/50"
                      style={{ width: `${28 + idx * 12}%` }}
                    />
                    <span className="relative z-10 h-full flex items-center px-2 font-mono text-[11px] text-[#CBD5E1]">
                      {rank.name}
                    </span>
                  </span>
                  <span className="w-12 text-right font-mono text-[10px] text-[#F43F5E] tabular-nums">{rank.rp}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
          <div className="bg-[#0F1524] border-2 border-[#243044] p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <h2 className="display text-3xl sm:text-4xl">
                {isEn ? 'Your first battle is one click away.' : 'Battle pertamamu tinggal satu klik.'}
              </h2>
              <p className="mt-2 font-mono text-[11px] text-[#94A3B8]">
                {WEAPONS.length} {isEn ? 'weapons, no download, no setup' : 'senjata, tanpa download, tanpa setup'}
              </p>
            </div>
            <button
              type="button"
              onClick={primaryAction}
              className="arcade-btn arcade-btn-lime font-pixel text-[11px] px-6 py-4 gap-2.5 shrink-0"
            >
              <Play className="w-4 h-4" />
              {signedIn ? (isEn ? 'OPEN BERANDA' : 'BUKA BERANDA') : isEn ? 'START NOW' : 'MULAI SEKARANG'}
            </button>
          </div>
        </section>
      </main>

      <footer className="border-t-2 border-[#1A2334]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <span className="font-mono text-[10px] text-[#94A3B8]">
            PixelCoder {isEn ? 'by' : 'oleh'} MuaraAI
          </span>
          <button
            type="button"
            onClick={signedIn ? onEnter : onPlayGuest}
            className="h-11 px-2 font-mono text-[10px] text-[#94A3B8] hover:text-[#A3E635] underline decoration-[#52627A] underline-offset-4 cursor-pointer"
          >
            {signedIn ? (isEn ? 'Beranda' : 'Beranda') : isEn ? 'Guest trial' : 'Coba tanpa akun'}
          </button>
        </div>
      </footer>
    </div>
  );
}
