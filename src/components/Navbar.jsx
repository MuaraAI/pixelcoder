import React from 'react';
import { Home, Menu, Swords, Terminal, Trophy, User } from 'lucide-react';
import { t } from '../lib/i18n';

const TABS = [
  { id: 'HOME', icon: Home, idLabel: 'Beranda', enLabel: 'Home' },
  { id: 'PVP_BY1', icon: Swords, idLabel: 'Arena', enLabel: 'Arena' },
  { id: 'LEADERBOARD', icon: Trophy, idLabel: 'Peringkat', enLabel: 'Ranks' },
  { id: 'DASHBOARD', icon: User, idLabel: 'Profil', enLabel: 'Profile' },
];

export default function Navbar({
  activeNavTab = 'HOME',
  onSelectNavTab,
  lang = 'id',
  onToggleLanguage,
  xp = 0,
  username,
  onOpenAccount,
  onOpenMenu,
  onOpenLoadout,
  heroName = '',
  weaponName = '',
  armorName = '',
}) {
  const isEn = lang === 'en';

  return (
    <header className="sticky top-0 z-30 h-12 bg-[#141B2D] border-b-[3px] border-[#334155] text-[#F8FAFC]">
      <div className="max-w-6xl h-full mx-auto px-2 sm:px-4 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onSelectNavTab && onSelectNavTab('HOME')}
          className="flex items-center gap-2 shrink-0 cursor-pointer"
          aria-label={t(lang, 'brand')}
        >
          <span className="w-7 h-7 bg-[#090D16] border-2 border-[#A3E635] flex items-center justify-center">
            <Terminal className="w-4 h-4 text-[#A3E635] stroke-[2.25]" />
          </span>
          <span className="font-pixel text-[10px] text-[#A3E635] tracking-wider hidden sm:inline">PIXELCODER</span>
        </button>

        <nav aria-label="Navigasi utama" className="flex items-center gap-0.5 bg-[#090D16] border-2 border-[#334155] p-0.5">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeNavTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectNavTab && onSelectNavTab(tab.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-1.5 px-2 sm:px-3 py-1.5 font-mono text-[10px] sm:text-[11px] font-bold uppercase cursor-pointer transition-colors ${
                  active ? 'bg-[#A3E635] text-[#0B0F19]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden md:inline">{isEn ? tab.enLabel : tab.idLabel}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 shrink-0">
          {onOpenLoadout && (
            <button
              type="button"
              onClick={onOpenLoadout}
              title={
                isEn
                  ? `Hero: ${heroName} · Weapon: ${weaponName} · Armor: ${armorName}`
                  : `Hero: ${heroName} · Senjata: ${weaponName} · Zirah: ${armorName}`
              }
              className="h-7 px-1.5 bg-[#090D16] border-2 border-[#334155] flex items-center gap-1.5 text-[#22D3EE] hover:text-[#F8FAFC] hover:border-[#22D3EE] cursor-pointer"
              aria-label={isEn ? 'Open equipment' : 'Buka perlengkapan'}
            >
              <Swords className="w-4 h-4" />
              <span className="hidden xl:inline font-mono text-[10px] font-bold uppercase">
                {isEn ? 'Loadout' : 'Perlengkapan'}
              </span>
            </button>
          )}

          {onOpenMenu && (activeNavTab === 'ADVENTURE' || activeNavTab === 'PVP_BY1') && (
            <button
              type="button"
              onClick={onOpenMenu}
              className="w-7 h-7 bg-[#090D16] border-2 border-[#334155] flex items-center justify-center text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
              aria-label={isEn ? 'Open menu' : 'Buka menu'}
            >
              <Menu className="w-4 h-4" />
            </button>
          )}

          <span className="hidden lg:inline font-pixel text-[9px] text-[#FACC15] tabular-nums">{xp} XP</span>

          <button
            type="button"
            onClick={() => onToggleLanguage && onToggleLanguage(isEn ? 'id' : 'en')}
            className="px-2 py-1 bg-[#090D16] border-2 border-[#334155] font-mono text-[10px] font-bold text-[#22D3EE] uppercase cursor-pointer"
            aria-label={isEn ? 'Ganti ke Indonesia' : 'Switch to English'}
          >
            {lang.toUpperCase()}
          </button>

          <button
            type="button"
            onClick={onOpenAccount}
            className="max-w-[140px] px-2 py-1.5 border-2 font-mono text-[10px] font-bold uppercase flex items-center gap-1.5 cursor-pointer bg-[#1A2E1A] border-[#A3E635] text-[#A3E635]"
            title={username}
          >
            <User className="w-3.5 h-3.5" />
            <span className="hidden sm:inline truncate">{username}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
