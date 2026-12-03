import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, PRESENTER, TIMELINE } from '../config';
import { HeroSprite } from './Character';
import { FONT } from './fonts';

/**
 * Lower-third host: a hero sprite plus a speech bubble, one line per feature
 * scene. Sits above the ProgressBar so the scenes keep their own layout.
 */
export const Presenter: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scene = TIMELINE.find((s) => frame >= s.from && frame < s.from + s.duration);
  const line = scene ? PRESENTER[scene.id] : undefined;
  if (!scene || !line) return null;

  const local = frame - scene.from;
  const left = scene.duration - local;

  // 8-frame beat before the host appears, 12-frame exit before the cut.
  const enter = spring({ frame: local - 8, fps, config: { damping: 15, mass: 0.7 }, durationInFrames: 20 });
  const exit = interpolate(left, [0, 12], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const opacity = enter * exit;
  const slide = (1 - enter) * 90 + (1 - exit) * 60;
  const bob = Math.sin(frame / 9) * 3;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          left: 44,
          bottom: 24,
          display: 'flex',
          alignItems: 'flex-end',
          gap: 0,
          opacity,
          transform: 'translateX(' + slide + 'px)',
        }}
      >
        <div
          style={{
            background: 'rgba(11,15,25,0.94)',
            border: '4px solid ' + C.lime,
            boxShadow: '10px 10px 0 ' + C.shadow,
            padding: '12px 18px 14px',
            maxWidth: 560,
          }}
        >
          <div
            style={{
              fontFamily: FONT.pixel,
              fontSize: 11,
              letterSpacing: 2,
              color: C.lime,
              marginBottom: 8,
            }}
          >
            SYNTAX SWORDSMAN
          </div>
          <div
            style={{
              fontFamily: FONT.sans,
              fontSize: 22,
              lineHeight: 1.3,
              fontWeight: 500,
              color: C.ink,
            }}
          >
            {line}
          </div>
        </div>

        {/* speech-bubble tail pointing at the hero */}
        <div
          style={{
            width: 0,
            height: 0,
            borderTop: '12px solid transparent',
            borderBottom: '12px solid transparent',
            borderLeft: '14px solid ' + C.lime,
            marginBottom: 26,
          }}
        />

        <div style={{ transform: 'translateY(' + bob + 'px)', marginLeft: -2 }}>
          <HeroSprite hero="hero_coder" frame={frame} scale={2} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
