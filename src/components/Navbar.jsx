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
  isGuest = false,
  onOpenAuth,
  onOpenAccount,
  onOpenMenu,
  onOpenLoadout,
  heroName = '',
  weaponName = '',
  armorName = '',
}) {
  const isEn = lang === 'en';

  return (
    <header className="sticky top-0 z-30 bg-[#0F1524]/95 backdrop-blur-sm border-b-2 border-[#243044] text-[#F8FAFC]">
      <div className="max-w-6xl h-14 mx-auto px-2 sm:px-5 flex items-center justify-between gap-1 sm:gap-2">
        <button
          type="button"
          onClick={() => onSelectNavTab && onSelectNavTab('HOME')}
          className="hidden min-[380px]:flex items-center gap-2 h-11 min-w-11 shrink-0 cursor-pointer group"
          aria-label={t(lang, 'brand')}
        >
          <span className="w-8 h-8 bg-[#090D16] border-2 border-[#243044] group-hover:border-[#A3E635] flex items-center justify-center transition-colors">
            <Terminal className="w-4 h-4 text-[#A3E635] stroke-[2.25]" />
          </span>
          <span className="font-pixel text-[10px] text-[#F8FAFC] tracking-wider hidden sm:inline">
            PIXEL<span className="text-[#A3E635]">CODER</span>
          </span>
        </button>

        <nav aria-label={isEn ? 'Main navigation' : 'Navigasi utama'} className="flex items-center gap-0.5 sm:gap-2 h-full">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeNavTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectNavTab && onSelectNavTab(tab.id)}
                aria-current={active ? 'page' : undefined}
                aria-label={isEn ? tab.enLabel : tab.idLabel}
                title={isEn ? tab.enLabel : tab.idLabel}
                className={`nav-tab relative flex items-center justify-center gap-1.5 h-full min-w-9 px-1 sm:min-w-11 sm:px-3 font-sans text-[11px] sm:text-xs font-bold tracking-wide cursor-pointer ${
                  active ? 'text-[#A3E635]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden lg:inline">{isEn ? tab.enLabel : tab.idLabel}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-0.5 sm:gap-1.5 shrink-0">
          {onOpenLoadout && (
            <button
              type="button"
              onClick={onOpenLoadout}
              title={
                isEn
                  ? `Hero: ${heroName}, weapon: ${weaponName}, armor: ${armorName}`
                  : `Hero: ${heroName}, senjata: ${weaponName}, zirah: ${armorName}`
              }
              className="hidden sm:flex h-11 min-w-11 px-2.5 bg-[#0B0F19] border-2 border-[#243044] items-center justify-center gap-1.5 text-[#94A3B8] hover:text-[#F8FAFC] hover:border-[#64748B] cursor-pointer"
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
              className="w-11 h-11 bg-[#0B0F19] border-2 border-[#243044] flex items-center justify-center text-[#94A3B8] hover:text-[#F8FAFC] hover:border-[#64748B] cursor-pointer"
              aria-label={isEn ? 'Open menu' : 'Buka menu'}
            >
              <Menu className="w-4 h-4" />
            </button>
          )}

          <span className="hidden lg:inline font-mono text-[10px] font-bold tabular-nums text-[#FACC15]">
            {xp.toLocaleString('id-ID')} XP
          </span>

          <button
            type="button"
            onClick={() => onToggleLanguage && onToggleLanguage(isEn ? 'id' : 'en')}
            className="h-11 min-w-11 px-2 bg-[#0B0F19] border-2 border-[#243044] font-mono text-[10px] font-bold text-[#94A3B8] uppercase cursor-pointer hover:text-[#22D3EE] hover:border-[#64748B]"
            aria-label={isEn ? 'Ganti ke Indonesia' : 'Switch to English'}
          >
            {lang.toUpperCase()}
          </button>

          {isGuest ? (
            <button
              type="button"
              onClick={() => onOpenAuth && onOpenAuth()}
              className="h-11 w-11 sm:w-auto px-0 sm:px-3 border-2 border-[#A3E635] bg-[#A3E635]/10 text-[#A3E635] font-mono text-[10px] font-bold uppercase flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#A3E635]/20"
              title={isEn ? 'Create an account to save progress' : 'Buat akun untuk menyimpan progres'}
              aria-label={isEn ? 'Create an account' : 'Buat akun'}
            >
              <User className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isEn ? 'Sign up' : 'Daftar'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAccount}
              className="h-11 w-11 max-w-[170px] sm:w-auto px-0 sm:px-3 border-2 border-[#243044] bg-[#0B0F19] text-[#CBD5E1] font-mono text-[10px] font-bold flex items-center justify-center sm:justify-start gap-1.5 cursor-pointer hover:border-[#A3E635] hover:text-[#A3E635]"
              title={username}
              aria-label={(isEn ? 'Account: ' : 'Akun: ') + (username || '')}
            >
              <User className="w-3.5 h-3.5" />
              <span className="hidden lg:inline truncate">{username}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
