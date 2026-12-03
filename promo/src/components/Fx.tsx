import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, TOTAL_FRAMES } from '../config';

/** Slow push-in per scene so nothing ever sits perfectly still. */
export const Camera: React.FC<{ children: React.ReactNode; amount?: number; drift?: number }> = ({
  children,
  amount = 0.045,
  drift = 10,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 1], {
    extrapolateRight: 'clamp',
  });
  const eased = p * p * (3 - 2 * p);
  return (
    <AbsoluteFill
      style={{ transform: 'scale(' + (1 + amount * eased) + ') translate3d(' + drift * eased + 'px, 0, 0)' }}
    >
      {children}
    </AbsoluteFill>
  );
};

const GRAIN = new Array(90).fill(0).map((_, i) => {
  const r = (s: number) => {
    const x = Math.sin(s * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  return { x: r(i + 5) * 1920, y: r(i + 77) * 1080, s: 2 + Math.floor(r(i + 13) * 2) * 2 };
});

/** Film grain + moving highlight sweep, shared by every scene. */
export const GlobalFx: React.FC = () => {
  const frame = useCurrentFrame();
  const sweep = ((frame * 6) % 2400) - 240;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <AbsoluteFill
        style={{
          background: 'linear-gradient(100deg, rgba(255,255,255,0) 45%, rgba(255,255,255,0.045) 50%, rgba(255,255,255,0) 55%)',
          transform: 'translateX(' + sweep + 'px)',
          scale: 0.961
        }}
      />
      {GRAIN.map((g, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: g.x,
            top: (g.y + frame * 2.5) % 1080,
            width: g.s,
            height: g.s,
            background: i % 3 === 0 ? C.ink : C.muted,
            opacity: 0.05,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

/** Arcade progress strip pinned to the bottom edge. */
export const ProgressBar: React.FC = () => {
  const frame = useCurrentFrame();
  const pct = Math.min(1, frame / TOTAL_FRAMES);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 8, background: 'rgba(148,163,184,0.18)' }}>
      <div
        style={{
          width: pct * 100 + '%',
          height: '100%',
          background: 'linear-gradient(90deg,' + C.cyan + ',' + C.lime + ')',
          boxShadow: '0 0 18px ' + C.lime,
        }}
      />
    </div>
  );
};

/** Springy entrance wrapper for anything that should pop in. */
export const Pop: React.FC<{
  children: React.ReactNode;
  delay?: number;
  from?: number;
  style?: React.CSSProperties;
}> = ({ children, delay = 0, from = 30, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 12, mass: 0.55 }, durationInFrames: 22 });
  return (
    <div
      style={{
        opacity: Math.min(1, s * 1.4),
        transform: 'translateY(' + (1 - s) * from + 'px) scale(' + (0.94 + s * 0.06) + ')',
        ...style,
      }}
    >
      {children}
    </div>
  );
};
