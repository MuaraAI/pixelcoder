import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Backdrop } from '../components/Backdrop';
import { Body, SceneHeader } from '../components/Panel';
import { C, T, TRACKS } from '../config';
import { FONT } from '../components/fonts';

const NPX = [100, 120, 150, 500];

/** Real stage titles, four per track: three openers plus the boss. */
export const Tracks: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill>
      <Backdrop accent={C.violet} glow="rgba(168,85,247,0.12)" />
      <SceneHeader kicker={T.tracks.kicker} title={T.tracks.title} desc={T.tracks.desc} accent={C.violet} size={46} />

      <div style={{ position: 'absolute', left: 92, right: 92, top: 360, display: 'flex', gap: 26 }}>
        {T.tracks.samples.map((sample, i) => {
          const track = TRACKS.find((t) => t.id === sample.track) ?? TRACKS[0];
          const s = spring({ frame: frame - 8 - i * 10, fps, config: { damping: 16 }, durationInFrames: 24 });
          return (
            <div
              key={sample.track}
              style={{
                flex: 1,
                background: C.panel,
                border: '4px solid ' + track.color,
                boxShadow: '10px 10px 0 ' + C.shadow,
                opacity: s,
                transform: 'translateY(' + interpolate(s, [0, 1], [36, 0]) + 'px)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px', background: 'rgba(255,255,255,0.03)', borderBottom: '3px solid ' + C.border }}>
                <span style={{ fontFamily: FONT.pixel, fontSize: 24, color: track.color, letterSpacing: 1 }}>{track.label}</span>
                <span style={{ fontFamily: FONT.pixel, fontSize: 13, color: C.muted, letterSpacing: 1 }}>15 STAGE</span>
              </div>
              <div style={{ padding: '16px 24px 22px' }}>
                {sample.lines.map((line, row) => {
                  const boss = row === sample.lines.length - 1;
                  const tick = interpolate(frame, [26 + i * 10 + row * 8, 34 + i * 10 + row * 8], [0.25, 1], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  });
                  return (
                    <div key={line} style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: row === 0 ? 0 : 14, opacity: tick }}>
                      <span style={{ fontFamily: FONT.mono, fontSize: 16, color: boss ? C.gold : C.muted, width: 34 }}>
                        {boss ? '15' : String(row + 1).padStart(2, '0')}
                      </span>
                      <span
                        style={{
                          flex: 1,
                          fontFamily: FONT.sans,
                          fontSize: 22,
                          color: boss ? C.gold : C.ink,
                          fontWeight: boss ? 600 : 400,
                        }}
                      >
                        {line}
                      </span>
                      <span style={{ fontFamily: FONT.mono, fontSize: 15, color: C.muted }}>{NPX[row]} XP</span>
                    </div>
                  );
                })}
                {sample.lines.length < 15 ? (
                  <div style={{ marginTop: 14, fontFamily: FONT.mono, fontSize: 15, color: C.muted }}>+ 11 stage lain</div>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      <Body
        size={25}
        color={C.lime}
        weight={500}
        style={{ position: 'absolute', left: 0, right: 0, top: 800, textAlign: 'center', opacity: interpolate(frame, [48, 60], [0, 1], { extrapolateRight: 'clamp' }) }}
      >
        {T.tracks.foot}
      </Body>
    </AbsoluteFill>
  );
};
