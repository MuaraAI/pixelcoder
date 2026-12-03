// Dark-fantasy orchestral cue, synthesized from scratch (no audio dependency).
// 60s bed: low drone, detuned choir pad, minor string ostinato, taiko, distant bells
// and risers. Slow 76 BPM so the 60s edit lands on exactly 19 bars.
export const BGM_SECONDS = 60;

const RATE = 44100;
const BPM = 76;
const BEAT = 60 / BPM;
const BAR = 4 * BEAT;
const BARS = Math.round(BGM_SECONDS / BAR);
const TOTAL = Math.round(BGM_SECONDS * RATE);

const add = (out, start, dur, gen) => {
  const s = Math.round(start * RATE);
  const n = Math.round(dur * RATE);
  for (let i = 0; i < n; i++) {
    const idx = s + i;
    if (idx < 0 || idx >= out.length) break;
    out[idx] += gen(i / RATE, i / n);
  }
};

// One-pole low-pass, applied per voice so each layer sits in its own space.
const lp = (buf, cutoff) => {
  const a = 1 - Math.exp((-2 * Math.PI * cutoff) / RATE);
  let y = 0;
  for (let i = 0; i < buf.length; i++) {
    y += a * (buf[i] - y);
    buf[i] = y;
  }
  return buf;
};

const voice = (seconds) => new Float32Array(Math.max(1, Math.round(seconds * RATE)));

const saw = (phase, detune = 0) => {
  const p = (phase * (1 + detune)) % 1;
  return p * 2 - 1;
};

/** Low sustained drone: two detuned sines plus a fifth, slowly breathing. */
const drone = (out) => {
  const buf = voice(BGM_SECONDS);
  const f = 73.42; // D2
  const a = (t) => Math.min(1, t / 6) * Math.min(1, (BGM_SECONDS - t) / 6);
  add(buf, 0, BGM_SECONDS, (t) => {
    const breathe = 1 + Math.sin(t * 0.18) * 0.06;
    return (
      (Math.sin(2 * Math.PI * f * t) * 0.6 +
        Math.sin(2 * Math.PI * f * 1.0015 * t) * 0.4 +
        Math.sin(2 * Math.PI * f * 1.5 * t) * 0.22 +
        Math.sin(2 * Math.PI * f * 2.003 * t) * 0.1) *
      a(t) *
      breathe
    );
  });
  lp(buf, 320);
  for (let i = 0; i < buf.length; i++) out[i] += buf[i] * 0.2;
};

/** Choir-ish pad: three detuned saws per note, soft attack, low-passed. */
const choir = (out) => {
  const buf = voice(BGM_SECONDS);
  const prog = [
    [146.83, 174.61, 220.0], // Dm
    [116.54, 146.83, 174.61], // Bb
    [98.0, 116.54, 146.83], // Gm
    [110.0, 138.59, 164.81], // A (major third = tension)
  ];
  for (let bar = 0; bar < BARS; bar++) {
    const chord = prog[bar % prog.length];
    const t0 = bar * BAR;
    const swell = 0.1 + 0.06 * Math.sin((bar / BARS) * Math.PI);
    chord.forEach((f, i) => {
      const gain = (swell - i * 0.015) * (bar < 2 ? 0.5 : 1);
      add(buf, t0, BAR * 1.05, (t, k) => {
        const vib = 1 + Math.sin(t * 2 * Math.PI * 4.2 + i) * 0.004;
        const env = Math.min(1, t / 0.9) * Math.min(1, (1 - k) / 0.35);
        let s = 0;
        for (let d = -1; d <= 1; d++) s += saw(f * vib * t * (1 + d * 0.0028), 0);
        return (s / 3) * env * gain;
      });
    });
  }
  lp(buf, 1100);
  for (let i = 0; i < buf.length; i++) out[i] += buf[i];
};

/** Dark string ostinato on eighths, entering at bar 4, building to the end. */
const ostinato = (out) => {
  const buf = voice(BGM_SECONDS);
  const roots = [146.83, 116.54, 98.0, 110.0];
  for (let bar = 4; bar < BARS; bar++) {
    const root = roots[bar % roots.length];
    const lift = Math.min(1, (bar - 4) / 8);
    for (let i = 0; i < 8; i++) {
      const note = i === 6 ? root * 2 : root * (i % 4 === 3 ? 1.5 : 1);
      const t = bar * BAR + (i * BEAT) / 2;
      add(buf, t, BEAT * 0.42, (tt, k) => {
        const env = Math.min(1, tt / 0.008) * Math.pow(1 - k, 1.6);
        return (saw(note * tt) * 0.7 + saw(note * tt * 2.002) * 0.3) * env * (0.5 + lift * 0.5);
      });
    }
  }
  lp(buf, 2200);
  for (let i = 0; i < buf.length; i++) out[i] += buf[i] * 0.075;
};

/** Taiko: pitched thump plus a short noise slap. */
const taiko = (out) => {
  for (let bar = 6; bar < BARS - 2; bar++) {
    const hits = bar % 4 === 3 ? [0, 1.5, 2.5, 3.25] : [0, 2, 3.5];
    for (const b of hits) {
      const t = bar * BAR + b * BEAT;
      add(out, t, 0.55, (tt) => {
        const f = 108 * Math.exp(-tt * 11) + 42;
        return Math.sin(2 * Math.PI * f * tt) * Math.exp(-tt * 5.5) * 0.5;
      });
      add(out, t, 0.12, (tt) => (Math.random() * 2 - 1) * Math.exp(-tt * 42) * 0.14);
    }
  }
};

/** Distant bell melody, FM-synthesized, sparse so the mix stays clear. */
const bells = (out) => {
  const notes = [
    [1, 587.33],
    [3, 440.0],
    [6, 698.46],
    [9, 880.0],
    [11, 587.33],
    [13, 783.99],
    [16, 440.0],
    [18, 587.33],
  ];
  for (const [bar, f] of notes) {
    const t = bar * BAR;
    add(out, t, 3.4, (tt) => {
      const idx = 2.4 * Math.exp(-tt * 1.6);
      const mod = Math.sin(2 * Math.PI * f * 3.01 * tt) * idx;
      return Math.sin(2 * Math.PI * f * tt + mod) * Math.exp(-tt * 1.5) * 0.09;
    });
  }
};

/** Filtered-noise riser into the two section changes. */
const risers = (out) => {
  for (const bar of [8, 16]) {
    const dur = 2.6;
    const start = bar * BAR - dur;
    let y = 0;
    add(out, start, dur, (t, k) => {
      const cutoff = 300 + k * k * 5200;
      const a = 1 - Math.exp((-2 * Math.PI * cutoff) / RATE);
      y += a * ((Math.random() * 2 - 1) - y);
      return y * Math.pow(k, 1.8) * 0.4;
    });
  }
};

/** Low brass impact on the downbeat of each act. */
const impacts = (out) => {
  for (const bar of [0, 9, 16]) {
    const t = bar * BAR;
    const buf = voice(2.6);
    add(buf, 0, 2.6, (tt) => {
      const env = Math.min(1, tt / 0.05) * Math.exp(-tt * 1.4);
      return (saw(73.42 * tt) + saw(73.42 * 1.005 * tt) * 0.6 + saw(36.71 * tt) * 0.4) * env * 0.4;
    });
    lp(buf, 520);
    const s = Math.round(t * RATE);
    for (let i = 0; i < buf.length; i++) {
      if (s + i < out.length) out[i + s] += buf[i];
    }
  }
};

export const buildBgm = () => {
  const out = new Float32Array(TOTAL);
  drone(out);
  choir(out);
  ostinato(out);
  taiko(out);
  bells(out);
  risers(out);
  impacts(out);

  // Master: gentle glue, then normalise to -3 dBFS and soft-clip peaks.
  let peak = 0;
  for (let i = 0; i < out.length; i++) {
    out[i] = Math.tanh(out[i] * 1.15);
    peak = Math.max(peak, Math.abs(out[i]));
  }
  const gain = peak > 0 ? 0.72 / peak : 1;

  // Tail fade so the loop never clicks at the cut.
  const fade = 3 * RATE;
  for (let i = 0; i < out.length; i++) {
    const tail = Math.min(1, (out.length - i) / fade);
    out[i] *= gain * tail;
  }
  return out;
};
