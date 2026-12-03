import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { C } from '../config';
import { FONT } from './fonts';

export const PixelPanel: React.FC<{
  children?: React.ReactNode;
  style?: React.CSSProperties;
  accent?: string;
  padded?: boolean;
}> = ({ children, style, accent = C.border, padded = true }) => (
  <div
    style={{
      background: C.panel,
      border: '4px solid ' + accent,
      boxShadow: '10px 10px 0 ' + C.shadow,
      padding: padded ? 28 : 0,
      ...style,
    }}
  >
    {children}
  </div>
);

export const Kicker: React.FC<{ children: React.ReactNode; color?: string; style?: React.CSSProperties }> = ({
  children,
  color = C.lime,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - 2, fps, config: { damping: 14, mass: 0.5 }, durationInFrames: 16 });
  return (
    <div
      style={{
        fontFamily: FONT.pixel,
        fontSize: 20,
        letterSpacing: 2,
        color,
        textTransform: 'uppercase',
        opacity: Math.min(1, s * 1.5),
        transform: 'translateX(' + (1 - s) * -26 + 'px)',
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const PixelTitle: React.FC<{
  children: React.ReactNode;
  size?: number;
  color?: string;
  outline?: string;
  style?: React.CSSProperties;
}> = ({ children, size = 64, color = C.ink, outline = C.shadow, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 13, mass: 0.6 }, durationInFrames: 20 });
  return (
    <div
      style={{
        fontFamily: FONT.pixel,
        fontSize: size,
        lineHeight: 1.15,
        color,
        letterSpacing: 1,
        textShadow:
          '4px 0 0 ' + outline + ', -4px 0 0 ' + outline + ', 0 4px 0 ' + outline + ', 0 -4px 0 ' + outline +
          ', 6px 6px 0 ' + outline,
        opacity: Math.min(1, s * 1.6),
        transform: 'translateY(' + (1 - s) * 26 + 'px) scale(' + (0.94 + s * 0.06) + ')',
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const PixelButton: React.FC<{
  children: React.ReactNode;
  bg?: string;
  color?: string;
  size?: number;
  press?: number;
  style?: React.CSSProperties;
}> = ({ children, bg = C.lime, color = C.bg, size = 26, press = 0, style }) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 14,
      background: bg,
      color,
      fontFamily: FONT.pixel,
      fontSize: size,
      letterSpacing: 1,
      padding: '22px 34px',
      border: '4px solid ' + C.shadow,
      boxShadow: '0 ' + (8 - press) + 'px 0 ' + C.shadow,
      transform: 'translateY(' + press + 'px)',
      ...style,
    }}
  >
    {children}
  </div>
);

/** Shared scene header: kicker, pixel title, one supporting line. */
export const SceneHeader: React.FC<{
  kicker: string;
  title: string;
  desc?: string;
  accent?: string;
  size?: number;
}> = ({ kicker, title, desc, accent = C.lime, size = 52 }) => (
  <div style={{ padding: '50px 64px 0', maxWidth: 1600 }}>
    <Kicker color={accent}>{kicker}</Kicker>
    <PixelTitle size={size} style={{ marginTop: 12 }}>
      {title}
    </PixelTitle>
    {desc ? (
      <Body size={26} style={{ marginTop: 16, maxWidth: 1220 }}>
        {desc}
      </Body>
    ) : null}
  </div>
);

export const Body: React.FC<{
  children: React.ReactNode;
  size?: number;
  color?: string;
  weight?: number;
  style?: React.CSSProperties;
}> = ({ children, size = 28, color = C.muted, weight = 400, style }) => (
  <div style={{ fontFamily: FONT.sans, fontSize: size, color, fontWeight: weight, lineHeight: 1.4, ...style }}>
    {children}
  </div>
);
