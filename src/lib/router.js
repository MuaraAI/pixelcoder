// Tiny history router: one page per tab, real URLs, no dependency.
// "/" is the public homepage (marketing landing) and never a game page.
// The in-game home ("Beranda") lives at "/beranda", so the two can never collide.
export const TAB_PATHS = Object.freeze({
  HOME: '/beranda',
  ADVENTURE: '/play',
  PVP_BY1: '/arena',
  LEADERBOARD: '/leaderboard',
  DASHBOARD: '/dashboard',
});

// Sentinel tab for "/" and for any unknown path: the public homepage.
export const PUBLIC_TAB = 'PUBLIC';
export const PUBLIC_PATH = '/';

const PATH_TABS = Object.fromEntries(Object.entries(TAB_PATHS).map(([tab, path]) => [path, tab]));

export function normalizePath(pathname) {
  const clean = String(pathname || '/').replace(/\/+$/, '');
  return clean === '' ? '/' : clean;
}

export function tabForPath(pathname) {
  return PATH_TABS[normalizePath(pathname)] || PUBLIC_TAB;
}

export function pathForTab(tab) {
  if (tab === PUBLIC_TAB) return PUBLIC_PATH;
  return TAB_PATHS[tab] || PUBLIC_PATH;
}
