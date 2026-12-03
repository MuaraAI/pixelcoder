export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

export const rand = (seed: number) => {
  const x = Math.sin(seed * 91.7 + 47.3) * 43758.5453;
  return x - Math.floor(x);
};

/** Typewriter slice: how many characters of `text` are visible at `elapsed` frames. */
export const typed = (text: string, elapsed: number, charsPerFrame = 1.2) =>
  text.slice(0, Math.max(0, Math.min(text.length, Math.floor(elapsed * charsPerFrame))));

export const caret = (elapsed: number) => (Math.floor(elapsed / 8) % 2 === 0 ? 1 : 0);
