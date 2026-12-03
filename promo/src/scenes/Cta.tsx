import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Backdrop } from '../components/Backdrop';
import { HeroSprite } from '../components/Character';
import { Body, PixelButton, PixelTitle } from '../components/Panel';
import { C, HEROES, LANDING_URL, T } from '../config';
import { FONT } from '../components/fonts';

export const Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pulse = 1 + Math.sin(frame / 7) * 0.03;
  const press = frame > 40 && frame < 52 ? 8 : 0;
  const out = interpolate(frame, [82, 104], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const urlIn = spring({ frame: frame - 24, fps, config: { damping: 16 }, durationInFrames: 20 });

  return (
    <AbsoluteFill style={{ opacity: out }}>
      <Backdrop accent={C.lime} glow="rgba(163,230,53,0.16)" />
      <AbsoluteFill style={{ alignItems: 'center', paddingTop: 150 }}>
        <PixelTitle size={104} color={C.lime}>{T.cta.title}</PixelTitle>
        <Body size={34} color={C.ink} weight={500} style={{ marginTop: 24 }}>{T.cta.tagline}</Body>

        <div style={{ display: 'flex', gap: 18, marginTop: 44 }}>
          {HEROES.map((hero, i) => {
            const s = spring({ frame: frame - 8 - i * 4, fps, config: { damping: 14 }, durationInFrames: 20 });
            return (
              <div key={hero.id} style={{ opacity: s, transform: 'translateY(' + (1 - s) * 22 + 'px)' }}>
                <HeroSprite hero={hero.id} frame={frame + i * 5} scale={3} />
              </div>
            );
          })}
        </div>

        <div style={{ marginTop: 40, transform: 'scale(' + pulse + ')' }}>
          <PixelButton size={30} press={press}>{T.cta.button}</PixelButton>
        </div>

        <div
          style={{
            marginTop: 30,
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            border: '3px dashed ' + C.cyan,
            padding: '14px 22px',
            opacity: urlIn,
            transform: 'translateY(' + (1 - urlIn) * 16 + 'px)',
          }}
        >
          <span style={{ fontFamily: FONT.mono, fontSize: 26, color: C.ink }}>{LANDING_URL}</span>
          <span style={{ fontFamily: FONT.pixel, fontSize: 12, color: C.cyan, letterSpacing: 2 }}>{T.cta.urlLabel}</span>
        </div>

        <div style={{ marginTop: 22, fontFamily: FONT.pixel, fontSize: 13, color: C.muted, letterSpacing: 3 }}>{T.cta.small}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
