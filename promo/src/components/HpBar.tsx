import React from 'react';
import { C } from '../config';
import { FONT } from './fonts';

export const HpBar: React.FC<{
  label: string;
  pct: number;
  color: string;
  align?: 'left' | 'right';
  width?: number;
}> = ({ label, pct, color, align = 'left', width = 560 }) => {
  const value = Math.max(0, Math.min(100, pct));
  return (
    <div style={{ width, display: 'flex', flexDirection: 'column', gap: 10, alignItems: align === 'right' ? 'flex-end' : 'flex-start' }}>
      <div
        style={{
          fontFamily: FONT.pixel,
          fontSize: 18,
          color: C.ink,
          letterSpacing: 1,
          textShadow: '2px 2px 0 ' + C.shadow,
        }}
      >
        {label}
      </div>
      <div
        style={{
          width: '100%',
          height: 30,
          background: C.code,
          border: '4px solid ' + C.border,
          boxShadow: '4px 4px 0 ' + C.shadow,
          display: 'flex',
          justifyContent: align === 'right' ? 'flex-end' : 'flex-start',
        }}
      >
        <div style={{ width: value + '%', height: '100%', background: color }} />
      </div>
      <div style={{ fontFamily: FONT.mono, fontSize: 20, color: C.muted }}>
        {Math.round(value)} / 100
      </div>
    </div>
  );
};
