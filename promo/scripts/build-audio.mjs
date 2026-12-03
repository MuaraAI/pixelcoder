// Generates every audio asset the composition references:
//   public/audio/bgm.wav          (60s dark-fantasy cue)
//   public/audio/sfx/*.wav        (synthesized arcade blips)
// Run: npm run audio
import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { AUDIO, SFX } from '../src/config.ts';
import { BGM_SECONDS, buildBgm } from './bgm.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');

const RATE = 44100;

const buf = (seconds) => new Float32Array(Math.max(1, Math.round(seconds * RATE)));

const env = (i, n, attack = 0.006, release = 0.08) => {
  const t = i / RATE;
  const total = n / RATE;
  const a = Math.min(1, t / attack);
  const r = Math.min(1, (total - t) / release);
  return Math.max(0, Math.min(a, r));
};

const wave = (kind, phase) => {
  const p = phase % 1;
  if (kind === 'sine') return Math.sin(p * Math.PI * 2);
  if (kind === 'saw') return p * 2 - 1;
  if (kind === 'tri') return 1 - 4 * Math.abs(p - 0.5);
  return p < 0.5 ? 1 : -1; // square
};

const tone = (out, start, dur, f0, f1, kind, gain) => {
  const s = Math.round(start * RATE);
  const n = Math.round(dur * RATE);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const k = i / n;
    const f = f0 + (f1 - f0) * k;
    phase += f / RATE;
    const idx = s + i;
    if (idx >= out.length) break;
    out[idx] += wave(kind, phase) * gain * env(i, n, 0.004, dur * 0.5);
  }
};

const noise = (out, start, dur, gain, toneDown = 0.5) => {
  const s = Math.round(start * RATE);
  const n = Math.round(dur * RATE);
  let prev = 0;
  for (let i = 0; i < n; i++) {
    const idx = s + i;
    if (idx >= out.length) break;
    const raw = Math.random() * 2 - 1;
    prev = prev * toneDown + raw * (1 - toneDown);
    out[idx] += prev * gain * env(i, n, 0.002, dur * 0.6);
  }
};

const arp = (out, start, notes, step, kind, gain) => {
  notes.forEach((f, i) => tone(out, start + i * step, step * 1.6, f, f, kind, gain));
};

const wav = (samples) => {
  const n = samples.length;
  const data = Buffer.alloc(44 + n * 2);
  data.write('RIFF', 0);
  data.writeUInt32LE(36 + n * 2, 4);
  data.write('WAVE', 8);
  data.write('fmt ', 12);
  data.writeUInt32LE(16, 16);
  data.writeUInt16LE(1, 20);
  data.writeUInt16LE(1, 22);
  data.writeUInt32LE(RATE, 24);
  data.writeUInt32LE(RATE * 2, 28);
  data.writeUInt16LE(2, 32);
  data.writeUInt16LE(16, 34);
  data.write('data', 36);
  data.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) {
    const v = Math.max(-1, Math.min(1, samples[i]));
    data.writeInt16LE(Math.round(v * 32000), 44 + i * 2);
  }
  return data;
};

const SFX_BUILDERS = {
  'sfx-impact.wav': (o) => {
    tone(o, 0, 0.22, 140, 45, 'square', 0.55);
    noise(o, 0, 0.08, 0.3, 0.25);
  },
  'sfx-glitch.wav': (o) => {
    [0, 0.07, 0.15, 0.21].forEach((t, i) => noise(o, t, 0.045, 0.3, i % 2 ? 0.85 : 0.1));
  },
  'sfx-hit.wav': (o) => {
    noise(o, 0, 0.12, 0.4, 0.55);
    tone(o, 0, 0.1, 220, 90, 'tri', 0.25);
  },
  'sfx-powerup.wav': (o) => arp(o, 0, [523, 659, 784, 1047], 0.055, 'square', 0.28),
  'sfx-type.wav': (o) => noise(o, 0, 0.028, 0.22, 0.15),
  'sfx-slash.wav': (o) => {
    noise(o, 0, 0.16, 0.35, 0.35);
    tone(o, 0, 0.14, 900, 180, 'saw', 0.18);
  },
  'sfx-step.wav': (o) => tone(o, 0, 0.055, 190, 150, 'square', 0.2),
  'sfx-blink.wav': (o) => tone(o, 0, 0.08, 1046, 1046, 'sine', 0.3),
  'sfx-crit.wav': (o) => {
    arp(o, 0, [660, 990, 1320], 0.045, 'square', 0.3);
    noise(o, 0, 0.06, 0.25, 0.3);
  },
  'sfx-monster.wav': (o) => tone(o, 0, 0.36, 165, 68, 'saw', 0.32),
  'sfx-coin.wav': (o) => arp(o, 0, [988, 1319], 0.07, 'square', 0.28),
  'sfx-countdown.wav': (o) => arp(o, 0, [440, 440, 880], 0.1, 'square', 0.3),
  'sfx-shield.wav': (o) => {
    tone(o, 0, 0.32, 300, 720, 'sine', 0.3);
    tone(o, 0, 0.32, 450, 1080, 'tri', 0.12);
  },
  'sfx-victory.wav': (o) => arp(o, 0, [523, 659, 784, 1047, 1319], 0.085, 'square', 0.3),
  'sfx-whoosh.wav': (o) => {
    noise(o, 0, 0.26, 0.22, 0.85);
    tone(o, 0.02, 0.24, 900, 240, 'saw', 0.07);
  },
};

const mkdirp = async (p) => {
  if (!existsSync(p)) await mkdir(p, { recursive: true });
};

const main = async () => {
  const sfxDir = path.join(ROOT, 'public/audio/sfx');
  await mkdirp(sfxDir);

  const wanted = new Set(SFX.map((s) => s.file));
  for (const file of wanted) {
    const build = SFX_BUILDERS[file];
    if (!build) {
      console.warn('no synth for ' + file + ' — skipped');
      continue;
    }
    const out = buf(0.5);
    build(out);
    await writeFile(path.join(sfxDir, file), wav(out));
    console.log('sfx  ' + file);
  }

  const bgm = path.join(ROOT, 'public', AUDIO.bgm);
  // A real track (public/audio/bgm-source.m4a) wins: scripts/build-bgm.mjs turns it
  // into bgm.wav through Chrome's decoder, so re-synthesizing here would clobber it.
  if (existsSync(path.join(ROOT, 'public/audio/bgm-source.m4a'))) {
    console.log('bgm  ' + AUDIO.bgm + ' from bgm-source.m4a (scripts/build-bgm.mjs) — synth skipped');
    return;
  }
  await writeFile(bgm, wav(buildBgm()));
  console.log('bgm  ' + AUDIO.bgm + ' (' + BGM_SECONDS + 's)');
};

await main();
