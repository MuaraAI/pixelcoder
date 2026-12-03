import React from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { C, LANDING_URL, LANG, SITE_BADGE } from '../config';
import { FONT } from './fonts';
import { Body, Kicker, PixelTitle } from './Panel';

const FRAME_W = 1216;
const CHROME_H = 48;
const IMG_H = ((FRAME_W - 8) * 9) / 16;

/**
 * A real screenshot of the deployed site inside browser chrome, next to a short
 * explanation. Showing the live UI beats any recreated mock: nothing to fake,
 * nothing to drift out of sync with the product.
 */
export const SiteShot: React.FC<{
  file: string;
  path: string;
  kicker: string;
  title: string;
  bullets: string[];
  accent?: string;
}> = ({ file, path, kicker, title, bullets, accent = C.cyan }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 20, mass: 0.7 } });
  const shift = interpolate(enter, [0, 1], [70, 0]);
  const zoom = interpolate(frame, [0, durationInFrames], [1, 1.07], { extrapolateRight: 'clamp' });
  const drift = interpolate(frame, [0, durationInFrames], [0, -14], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <div
        style={{
          position: 'absolute',
          left: 64,
          top: 0,
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          opacity: enter,
          transform: 'translateX(' + shift + 'px)',
        }}
      >
        <div
          style={{
            width: FRAME_W,
            background: C.code,
            border: '4px solid ' + C.border,
            boxShadow: '14px 14px 0 ' + C.shadow,
          }}
        >
          <div
            style={{
              height: CHROME_H,
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '0 18px',
              background: C.panel,
              borderBottom: '3px solid ' + C.border,
            }}
          >
            {[C.crimson, C.gold, C.lime].map((dot) => (
              <div key={dot} style={{ width: 14, height: 14, background: dot, borderRadius: 99 }} />
            ))}
            <div
              style={{
                flex: 1,
                height: 30,
                display: 'flex',
                alignItems: 'center',
                padding: '0 14px',
                background: C.code,
                border: '2px solid ' + C.border,
                fontFamily: FONT.mono,
                fontSize: 17,
                color: C.muted,
                letterSpacing: 0.3,
              }}
            >
              <span style={{ color: C.lime, marginRight: 10 }}>{'//'}</span>
              <span style={{ color: C.ink }}>{LANDING_URL}</span>
              <span>{path}</span>
            </div>
            <div
              style={{
                fontFamily: FONT.pixel,
                fontSize: 12,
                letterSpacing: 1,
                color: C.crimson,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <div
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 99,
                  background: C.crimson,
                  opacity: 0.5 + 0.5 * Math.sin(frame / 7),
                }}
              />
              LIVE
            </div>
          </div>

          <div style={{ width: FRAME_W - 8, height: IMG_H, overflow: 'hidden' }}>
            <Img
              src={staticFile(file)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transform: 'scale(' + zoom + ') translateY(' + drift + 'px)',
              }}
            />
          </div>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 1344,
          top: 0,
          height: '100%',
          width: 512,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 22,
        }}
      >
        <div
          style={{
            fontFamily: FONT.pixel,
            fontSize: 13,
            letterSpacing: 1,
            color: C.gold,
            border: '3px solid ' + C.gold,
            background: C.slot,
            padding: '8px 12px',
            alignSelf: 'flex-start',
          }}
        >
          {SITE_BADGE[LANG]} · {LANDING_URL.toUpperCase()}
        </div>
        <Kicker color={accent}>{kicker}</Kicker>
        <PixelTitle size={44} style={{ lineHeight: 1.2 }}>
          {title}
        </PixelTitle>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 6 }}>
          {bullets.map((line, i) => {
            const s = spring({
              frame: frame - 8 - i * 7,
              fps,
              config: { damping: 16, mass: 0.6 },
              durationInFrames: 18,
            });
            return (
              <div
                key={line}
                style={{
                  display: 'flex',
                  gap: 14,
                  alignItems: 'flex-start',
                  opacity: Math.min(1, s * 1.4),
                  transform: 'translateX(' + (1 - s) * 34 + 'px)',
                }}
              >
                <div style={{ width: 12, height: 12, marginTop: 11, background: accent }} />
                <Body size={25} color={C.ink} style={{ opacity: 0.92 }}>
                  {line}
                </Body>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
