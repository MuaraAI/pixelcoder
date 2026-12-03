import React from 'react';
import { AbsoluteFill, Composition } from 'remotion';
import {
  TransitionSeries,
  springTiming,
  type TransitionPresentation,
} from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { slide } from '@remotion/transitions/slide';
import { wipe } from '@remotion/transitions/wipe';
import { FPS, HEIGHT, TRANSITION_FRAMES, TOTAL_FRAMES, WIDTH, sceneAt } from './config';
import { Soundtrack } from './components/Soundtrack';
import { Camera, GlobalFx, ProgressBar } from './components/Fx';
import { Presenter } from './components/Presenter';
import { Hook } from './scenes/Hook';
import { HowTo } from './scenes/HowTo';
import { Tracks } from './scenes/Tracks';
import {
  SiteArmory,
  SiteArena,
  SiteDashboard,
  SiteEditor,
  SiteLeaderboard,
  SiteOverworld,
} from './scenes/SiteTour';
import { LiveDemo } from './scenes/LiveDemo';
import { Cta } from './scenes/Cta';

const ORDER = [
  { id: 'hook', C: Hook },
  { id: 'howto', C: HowTo },
  { id: 'tracks', C: Tracks },
  { id: 'editor', C: SiteEditor },
  { id: 'overworld', C: SiteOverworld },
  { id: 'armory', C: SiteArmory },
  { id: 'arena', C: SiteArena },
  { id: 'leaderboard', C: SiteLeaderboard },
  { id: 'live', C: LiveDemo },
  { id: 'dashboard', C: SiteDashboard },
  { id: 'cta', C: Cta },
] as const;

/**
 * Transitions follow the story beat: a soft fade opens and closes the edit,
 * features push horizontally with alternating slide/wipe.
 */
const presentationFor = (boundary: number): TransitionPresentation<Record<string, unknown>> => {
  if (boundary === 0) return fade();
  if (boundary === ORDER.length - 1) return fade();
  const direction = boundary % 2 === 0 ? 'from-right' : 'from-bottom';
  return boundary % 3 === 2 ? wipe({ direction }) : slide({ direction });
};

export const PixelCoderPromo: React.FC = () => {
  return (
    <AbsoluteFill>
      <Soundtrack />
      <TransitionSeries>
        {ORDER.map((entry, i) => (
          <React.Fragment key={entry.id}>
            <TransitionSeries.Sequence durationInFrames={sceneAt(entry.id).duration}>
              <Camera>
                <entry.C />
              </Camera>
            </TransitionSeries.Sequence>
            {i < ORDER.length - 1 ? (
              <TransitionSeries.Transition
                presentation={presentationFor(i)}
                timing={springTiming({
                  config: { damping: 200 },
                  durationInFrames: TRANSITION_FRAMES,
                })}
              />
            ) : null}
          </React.Fragment>
        ))}
      </TransitionSeries>
      <GlobalFx />
      <Presenter />
      <ProgressBar />
    </AbsoluteFill>
  );
};

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="PixelCoderPromo"
      component={PixelCoderPromo}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
  );
};
