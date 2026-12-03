import React from 'react';
import { Audio } from '@remotion/media';
import { Sequence, interpolate, staticFile } from 'remotion';
import { AUDIO, AUDIO_ENABLED, FPS, SFX, TOTAL_FRAMES, sceneAt } from '../config';

/** Music bed plus SFX cues. There is no narration: the scenes explain themselves. */
export const Soundtrack: React.FC = () => {
  if (!AUDIO_ENABLED) return null;

  const fadeIn = AUDIO.bgmFadeInSeconds * FPS;
  const fadeOut = AUDIO.bgmFadeOutSeconds * FPS;

  return (
    <>
      <Audio
        src={staticFile(AUDIO.bgm)}
        loop
        volume={(f) =>
          interpolate(f, [0, fadeIn, TOTAL_FRAMES - fadeOut, TOTAL_FRAMES], [0, AUDIO.bgmVolume, AUDIO.bgmVolume, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        }
      />
      {SFX.map((cue, i) => (
        <Sequence
          key={'sfx' + i}
          from={sceneAt(cue.scene).from + Math.round(cue.atSeconds * FPS)}
          durationInFrames={90}
          layout="none"
        >
          <Audio src={staticFile('audio/sfx/' + cue.file)} volume={cue.volume ?? AUDIO.sfxVolume} />
        </Sequence>
      ))}
    </>
  );
};
