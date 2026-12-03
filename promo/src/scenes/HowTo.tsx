import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Backdrop } from '../components/Backdrop';
import { Body, SceneHeader } from '../components/Panel';
import { C, T } from '../config';
import { FONT } from '../components/fonts';

/** Three concrete steps, straight from the onboarding flow. */
export const HowTo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill>
      <Backdrop accent={C.cyan} glow="rgba(34,211,238,0.12)" />
      <SceneHeader kicker={T.howto.kicker} title={T.howto.title} accent={C.cyan} />

      <div style={{ position: 'absolute', left: 92, right: 92, top: 330, display: 'flex', alignItems: 'stretch', gap: 26 }}>
        {T.howto.steps.map((step, i) => {
          const s = spring({ frame: frame - 10 - i * 12, fps, config: { damping: 15 }, durationInFrames: 24 });
          return (
            <React.Fragment key={step.n}>
              <div
                style={{
                  flex: 1,
                  background: C.panel,
                  border: '4px solid ' + C.border,
                  boxShadow: '10px 10px 0 ' + C.shadow,
                  padding: '30px 30px 34px',
                  opacity: s,
                  transform: 'translateY(' + interpolate(s, [0, 1], [40, 0]) + 'px)',
                }}
              >
                <div style={{ fontFamily: FONT.pixel, fontSize: 40, color: C.cyan, letterSpacing: 2 }}>{step.n}</div>
                <div style={{ fontFamily: FONT.pixel, fontSize: 26, color: C.ink, marginTop: 22, lineHeight: 1.3 }}>
                  {step.t}
                </div>
                <Body size={23} style={{ marginTop: 18 }}>
                  {step.d}
                </Body>
              </div>
              {i < T.howto.steps.length - 1 ? (
                <div style={{ alignSelf: 'center', fontFamily: FONT.pixel, fontSize: 40, color: C.lime }}>&gt;</div>
              ) : null}
            </React.Fragment>
          );
        })}
      </div>

      <Body
        size={26}
        color={C.gold}
        weight={500}
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 760,
          textAlign: 'center',
          opacity: interpolate(frame, [40, 52], [0, 1], { extrapolateRight: 'clamp' }),
        }}
      >
        {T.howto.foot}
      </Body>
    </AbsoluteFill>
  );
};
