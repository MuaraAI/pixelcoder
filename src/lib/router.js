// Tiny history router: one page per tab, real URLs, no dependency.
export const TAB_PATHS = Object.freeze({
  HOME: '/',
  ADVENTURE: '/play',
  PVP_BY1: '/arena',
  LEADERBOARD: '/leaderboard',
  DASHBOARD: '/dashboard',
});

const PATH_TABS = Object.fromEntries(Object.entries(TAB_PATHS).map(([tab, path]) => [path, tab]));

export function normalizePath(pathname) {
  const clean = String(pathname || '/').replace(/\/+$/, '');
  return clean === '' ? '/' : clean;
}

export function tabForPath(pathname) {
  return PATH_TABS[normalizePath(pathname)] || 'HOME';
}

export function pathForTab(tab) {
  return TAB_PATHS[tab] || '/';
}
