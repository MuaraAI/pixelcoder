import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Backdrop } from '../components/Backdrop';
import { HeroSprite, MonsterSprite } from '../components/Character';
import { Body, Kicker } from '../components/Panel';
import { C, T } from '../config';
import { FONT } from '../components/fonts';

/** Brand beat: name, one promise, and the real catalog totals. No narration. */
export const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const letters = T.hook.title.split('');
  const glitch = frame > 56 && frame < 66;
  const noteIn = spring({ frame: frame - 78, fps, config: { damping: 16 }, durationInFrames: 22 });

  return (
    <AbsoluteFill>
      <Backdrop accent={C.lime} glow="rgba(163,230,53,0.14)" />
      <AbsoluteFill style={{ alignItems: 'center', paddingTop: 150 }}>
        <Kicker color={C.cyan} style={{ opacity: interpolate(frame, [0, 12], [0, 1], { extrapolateRight: 'clamp' }) }}>
          {T.hook.kicker}
        </Kicker>
        <div style={{ position: 'relative', marginTop: 26 }}>
          {glitch ? (
            <>
              <div style={{ position: 'absolute', left: -10, top: 4, opacity: 0.7, color: C.crimson, fontFamily: FONT.pixel, fontSize: 118 }}>
                {T.hook.title}
              </div>
              <div style={{ position: 'absolute', left: 10, top: -4, opacity: 0.7, color: C.cyan, fontFamily: FONT.pixel, fontSize: 118 }}>
                {T.hook.title}
              </div>
            </>
          ) : null}
          <div style={{ display: 'flex' }}>
            {letters.map((ch, i) => {
              const s = spring({ frame: frame - i * 2.5, fps, config: { damping: 12, mass: 0.5 } });
              return (
                <span
                  key={i}
                  style={{
                    fontFamily: FONT.pixel,
                    fontSize: 118,
                    color: C.lime,
                    lineHeight: 1,
                    opacity: s,
                    transform: 'translateY(' + interpolate(s, [0, 1], [34, 0]) + 'px)',
                    textShadow:
                      '6px 0 0 ' + C.shadow + ', -6px 0 0 ' + C.shadow + ', 0 6px 0 ' + C.shadow +
                      ', 0 -6px 0 ' + C.shadow + ', 10px 10px 0 ' + C.shadow,
                  }}
                >
                  {ch}
                </span>
              );
            })}
          </div>
        </div>
        <Body size={38} color={C.ink} weight={500} style={{ marginTop: 26 }}>
          {T.hook.tagline}
        </Body>

        <div style={{ display: 'flex', gap: 20, marginTop: 54 }}>
          {T.hook.stats.map((stat, i) => {
            const s = spring({ frame: frame - 30 - i * 4, fps, config: { damping: 14 }, durationInFrames: 22 });
            return (
              <div
                key={stat.l}
                style={{
                  width: 196,
                  padding: '20px 8px 18px',
                  background: C.panel,
                  border: '4px solid ' + C.border,
                  boxShadow: '8px 8px 0 ' + C.shadow,
                  textAlign: 'center',
                  opacity: s,
                  transform: 'translateY(' + interpolate(s, [0, 1], [28, 0]) + 'px)',
                }}
              >
                <div style={{ fontFamily: FONT.pixel, fontSize: 52, color: C.lime, lineHeight: 1 }}>{stat.v}</div>
                <div style={{ fontFamily: FONT.pixel, fontSize: 13, color: C.muted, letterSpacing: 2, marginTop: 12 }}>
                  {stat.l}
                </div>
              </div>
            );
          })}
        </div>

        <Body size={24} color={C.gold} weight={500} style={{ marginTop: 40, opacity: noteIn, transform: 'translateY(' + (1 - noteIn) * 14 + 'px)' }}>
          {T.hook.note}
        </Body>
      </AbsoluteFill>

      <div style={{ position: 'absolute', right: 120, bottom: 190, display: 'flex', alignItems: 'flex-end', gap: 40, opacity: interpolate(frame, [40, 58], [0, 1], { extrapolateRight: 'clamp' }) }}>
        <HeroSprite hero="hero_coder" frame={frame} scale={6} attacking={glitch} />
        <div style={{ transform: 'translateY(' + Math.sin(frame / 10) * 4 + 'px)' }}>
          <MonsterSprite monster="slime_bug" frame={frame + 6} scale={5} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
