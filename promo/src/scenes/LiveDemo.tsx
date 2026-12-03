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
import { Backdrop } from '../components/Backdrop';
import { Kicker, PixelTitle } from '../components/Panel';
import { C, LANDING_URL, T } from '../config';
import { FONT } from '../components/fonts';
import { CLIP } from '../clipTiming';

/** Real gameplay captured from the deployed site, framed as a browser window. */
const LEAD = 6;

const WIN_W = 1420;
const CHROME_H = 46;
const VIDEO_H = (WIN_W * 9) / 16;

export const LiveDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 16, mass: 0.7 } });
  const startFrame = Math.max(0, CLIP.battleFrame - LEAD);
  const shot = Math.min(CLIP.totalFrames - 1, startFrame + frame);
  const attackFrame = Math.max(1, CLIP.attackFrame - startFrame);
  const burst = interpolate(frame, [attackFrame, attackFrame + 5, attackFrame + 34], [0, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const recAlpha = 0.45 + 0.55 * Math.abs(Math.sin(frame / 9));

  return (
    <AbsoluteFill>
      <Backdrop accent={C.lime} glow="rgba(163,230,53,0.10)" gridSpeed={0.35} />
      <AbsoluteFill style={{ padding: '54px 64px 40px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <div>
            <Kicker color={C.lime}>{T.live.no}</Kicker>
            <PixelTitle size={46} style={{ marginTop: 10 }}>
              {T.live.title}
            </PixelTitle>
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              border: '3px solid ' + C.crimson,
              background: 'rgba(244,63,94,0.12)',
              padding: '8px 14px',
              fontFamily: FONT.pixel,
              fontSize: 14,
              color: C.crimson,
              letterSpacing: 2,
            }}
          >
            <span style={{ width: 10, height: 10, background: C.crimson, opacity: recAlpha }} />
            LIVE
          </div>
        </div>

        <div
          style={{
            marginTop: 22,
            width: WIN_W,
            alignSelf: 'center',
            border: '4px solid ' + C.border,
            background: C.code,
            boxShadow: '14px 14px 0 #05080F',
            transform: 'translateY(' + (1 - enter) * 40 + 'px) scale(' + (0.97 + enter * 0.03) + ')',
            opacity: enter,
          }}
        >
          <div
            style={{
              height: CHROME_H,
              background: C.slot,
              borderBottom: '3px solid ' + C.border,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '0 14px',
            }}
          >
            {[C.crimson, C.gold, C.lime].map((dot) => (
              <span key={dot} style={{ width: 12, height: 12, borderRadius: 6, background: dot }} />
            ))}
            <div
              style={{
                flex: 1,
                marginLeft: 10,
                background: C.code,
                border: '2px solid ' + C.border,
                padding: '4px 12px',
                fontFamily: FONT.mono,
                fontSize: 15,
                color: C.muted,
                display: 'flex',
                gap: 8,
              }}
            >
              <span style={{ color: C.lime }}>https://</span>
              <span style={{ color: C.ink }}>{LANDING_URL}</span>
              <span style={{ color: C.cyan }}>/play</span>
            </div>
            <span style={{ fontFamily: FONT.pixel, fontSize: 11, color: C.muted, letterSpacing: 1 }}>
              {T.live.badge}
            </span>
          </div>

          <div style={{ position: 'relative', width: WIN_W, height: VIDEO_H, overflow: 'hidden' }}>
            <Img
              src={staticFile('clips/frames/' + String(shot).padStart(4, '0') + '.jpg')}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'radial-gradient(circle at 62% 55%, rgba(163,230,53,0.35), transparent 55%)',
                opacity: burst,
                mixBlendMode: 'screen',
              }}
            />
            <div
              style={{
                position: 'absolute',
                right: 40,
                bottom: 30,
                fontFamily: FONT.pixel,
                fontSize: 34,
                color: C.lime,
                textShadow: '4px 4px 0 #05080F',
                opacity: burst,
                transform: 'scale(' + (0.8 + burst * 0.35) + ')',
              }}
            >
              {T.live.crit}
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
