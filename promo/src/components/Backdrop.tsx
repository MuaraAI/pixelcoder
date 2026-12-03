import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C } from '../config';

const rng = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const PARTICLES = new Array(34).fill(0).map((_, i) => ({
  x: rng(i + 1) * 1920,
  y: rng(i + 91) * 1080,
  size: 4 + Math.floor(rng(i + 37) * 3) * 4,
  speed: 0.25 + rng(i + 55) * 0.8,
  accent: [C.lime, C.cyan, C.gold, C.violet, C.crimson][Math.floor(rng(i + 17) * 5)],
  alpha: 0.12 + rng(i + 71) * 0.25,
}));

export const Backdrop: React.FC<{
  accent?: string;
  glow?: string;
  gridSpeed?: number;
  particles?: boolean;
}> = ({ accent = C.cyan, glow = 'rgba(34,211,238,0.12)', gridSpeed = 0.4, particles = true }) => {
  const frame = useCurrentFrame();
  const shift = (frame * gridSpeed) % 96;

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(circle at 50% 22%, ' + glow + ' 0%, rgba(11,15,25,0) 62%)',
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage:
            'linear-gradient(' + accent + '1A 2px, transparent 2px), linear-gradient(90deg, ' + accent + '1A 2px, transparent 2px)',
          backgroundSize: '96px 96px',
          backgroundPosition: '0px ' + shift + 'px',
          opacity: 0.55,
        }}
      />
      {particles
        ? PARTICLES.map((p, i) => {
            const y = (p.y - frame * p.speed * 2 + 1080) % 1080;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: p.x,
                  top: y,
                  width: p.size,
                  height: p.size,
                  background: p.accent,
                  opacity: p.alpha,
                }}
              />
            );
          })
        : null}
      <AbsoluteFill
        style={{
          background: 'linear-gradient(rgba(0,0,0,0) 50%, rgba(0,0,0,0.22) 50%)',
          backgroundSize: '100% 4px',
          opacity: 0.55,
        }}
      />
      <AbsoluteFill
        style={{
          background: 'radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.62) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
