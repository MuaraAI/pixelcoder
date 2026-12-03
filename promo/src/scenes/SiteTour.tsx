import React from 'react';
import { SiteShot } from '../components/SiteShot';
import { T } from '../config';

/** Feature scenes that show the deployed site itself instead of a recreated UI. */
export const SiteEditor: React.FC = () => (
  <SiteShot
    file="site/battle.png"
    path={T.editor.path}
    kicker={T.editor.kicker}
    title={T.editor.title}
    bullets={T.editor.bullets}
    accent="#22D3EE"
  />
);

export const SiteOverworld: React.FC = () => (
  <SiteShot
    file="site/overworld.png"
    path={T.overworld.path}
    kicker={T.overworld.kicker}
    title={T.overworld.title}
    bullets={T.overworld.bullets}
    accent="#A3E635"
  />
);

export const SiteArmory: React.FC = () => (
  <SiteShot
    file="site/armory-heroes.png"
    path={T.heroes.path}
    kicker={T.heroes.kicker}
    title={T.heroes.title}
    bullets={T.heroes.bullets}
    accent="#FACC15"
  />
);

export const SiteArena: React.FC = () => (
  <SiteShot
    file="site/arena.png"
    path={T.pvp.path}
    kicker={T.pvp.kicker}
    title={T.pvp.title}
    bullets={T.pvp.bullets}
    accent="#F43F5E"
  />
);

export const SiteLeaderboard: React.FC = () => (
  <SiteShot
    file="site/leaderboard.png"
    path={T.leaderboard.path}
    kicker={T.leaderboard.kicker}
    title={T.leaderboard.title}
    bullets={T.leaderboard.bullets}
    accent="#A855F7"
  />
);

export const SiteDashboard: React.FC = () => (
  <SiteShot
    file="site/dashboard.png"
    path={T.dashboard.path}
    kicker={T.dashboard.kicker}
    title={T.dashboard.title}
    bullets={T.dashboard.bullets}
    accent="#38BDF8"
  />
);
