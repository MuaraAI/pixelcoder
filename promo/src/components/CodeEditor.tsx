import React from 'react';
import { C } from '../config';
import { FONT } from './fonts';
import { clamp } from './utils';

const KEYWORDS = new Set([
  'def', 'return', 'if', 'else', 'elif', 'for', 'while', 'in', 'print', 'int', 'str', 'True', 'False',
  'void', 'std', 'cout', 'include', 'using', 'namespace', 'auto', 'const', 'let', 'function', 'console',
  'log', 'length', 'new', 'class', 'public', 'private',
]);

const tokenize = (line: string): { text: string; color: string }[] => {
  const out: { text: string; color: string }[] = [];
  const re = /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|#[^\n]*|\/\/[^\n]*|\b\d+\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line)) !== null) {
    if (m.index > last) out.push({ text: line.slice(last, m.index), color: C.muted });
    const tok = m[0];
    let color: string = C.ink;
    if (tok.startsWith('"') || tok.startsWith("'")) color = C.lime;
    else if (tok.startsWith('#') || tok.startsWith('//')) color = '#64748B';
    else if (/^\d+$/.test(tok)) color = C.gold;
    else if (KEYWORDS.has(tok)) color = C.cyan;
    out.push({ text: tok, color });
    last = m.index + tok.length;
  }
  if (last < line.length) out.push({ text: line.slice(last), color: C.muted });
  return out;
};

type Props = {
  lines: string[];
  progress: number;
  accent?: string;
  title?: string;
  width?: number;
  fontSize?: number;
  height?: number;
  showCaret?: boolean;
};

export const CodeEditor: React.FC<Props> = ({
  lines,
  progress,
  accent = C.cyan,
  title = 'main.py',
  width = 860,
  fontSize = 26,
  height,
  showCaret = true,
}) => {
  const total = lines.reduce((a, l) => a + l.length + 1, 0);
  const visible = Math.floor(clamp(progress) * total);
  let consumed = 0;

  return (
    <div
      style={{
        width,
        height,
        background: C.code,
        border: '4px solid ' + accent,
        boxShadow: '12px 12px 0 ' + C.shadow,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '12px 16px',
          borderBottom: '3px solid ' + C.border,
          background: C.slot,
        }}
      >
        <div style={{ width: 14, height: 14, background: C.crimson }} />
        <div style={{ width: 14, height: 14, background: C.gold }} />
        <div style={{ width: 14, height: 14, background: C.lime }} />
        <div
          style={{
            marginLeft: 14,
            fontFamily: FONT.mono,
            fontSize: 20,
            color: C.muted,
            letterSpacing: 1,
          }}
        >
          {title}
        </div>
      </div>
      <div style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {lines.map((line, i) => {
          const room = Math.max(0, Math.min(line.length, visible - consumed));
          consumed += line.length + 1;
          const shown = line.slice(0, room);
          const isTypingLine = room < line.length;
          return (
            <div key={i} style={{ display: 'flex', gap: 16, alignItems: 'baseline' }}>
              <div
                style={{
                  fontFamily: FONT.mono,
                  fontSize: fontSize - 6,
                  color: '#475569',
                  width: 24,
                  textAlign: 'right',
                }}
              >
                {i + 1}
              </div>
              <div style={{ fontFamily: FONT.mono, fontSize, whiteSpace: 'pre', display: 'flex' }}>
                {tokenize(shown).map((t, j) => (
                  <span key={j} style={{ color: t.color }}>
                    {t.text}
                  </span>
                ))}
                {isTypingLine && showCaret ? (
                  <span style={{ background: accent, width: fontSize * 0.55, height: fontSize, display: 'inline-block' }} />
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
