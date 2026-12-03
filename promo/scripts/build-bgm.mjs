// Builds public/audio/bgm.wav from a real track (public/audio/bgm-source.m4a)
// using Chrome's audio decoder, since this machine has no ffmpeg.
// Trims/pads to 60s with a 1s fade-in and 2.5s fade-out, 44.1kHz stereo, 16-bit.
import { chromium } from 'playwright';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const SRC = path.join(ROOT, 'public/audio/bgm-source.m4a');
const OUT = path.join(ROOT, 'public/audio/bgm.wav');
const SECONDS = 60;
const OFFSET = 0;

try {
  await stat(SRC);
} catch {
  console.log('no bgm-source.m4a — keeping the synthesized bed');
  process.exit(0);
}

const b64 = (await readFile(SRC)).toString('base64');
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const ctx = await browser.newContext({ acceptDownloads: true });
const page = await ctx.newPage();
await page.goto('data:text/html,<body></body>');

const downloadPromise = page.waitForEvent('download', { timeout: 120000 });
await page.evaluate(
  async ({ b64, seconds, offset }) => {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const decodeCtx = new OfflineAudioContext(2, 44100, 44100);
    const decoded = await decodeCtx.decodeAudioData(bytes.buffer);

    const rate = 44100;
    const frames = Math.round(seconds * rate);
    const render = new OfflineAudioContext(2, frames, rate);
    const src = render.createBufferSource();
    src.buffer = decoded;
    const gain = render.createGain();
    gain.gain.setValueAtTime(0, 0);
    gain.gain.linearRampToValueAtTime(1, 1);
    gain.gain.setValueAtTime(1, seconds - 2.5);
    gain.gain.linearRampToValueAtTime(0, seconds);
    src.connect(gain).connect(render.destination);
    src.start(0, offset, seconds);
    const out = await render.startRendering();

    const l = out.getChannelData(0);
    const r = out.numberOfChannels > 1 ? out.getChannelData(1) : l;
    let peak = 0;
    for (let i = 0; i < l.length; i++) peak = Math.max(peak, Math.abs(l[i]), Math.abs(r[i]));
    const norm = peak > 0 ? 0.89 / peak : 1;
    const buffer = new ArrayBuffer(44 + frames * 4);
    const view = new DataView(buffer);
    const ascii = (o, s) => { for (let i = 0; i < s.length; i++) view.setUint8(o + i, s.charCodeAt(i)); };
    ascii(0, 'RIFF');
    view.setUint32(4, 36 + frames * 4, true);
    ascii(8, 'WAVEfmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 2, true);
    view.setUint32(24, rate, true);
    view.setUint32(28, rate * 4, true);
    view.setUint16(32, 4, true);
    view.setUint16(34, 16, true);
    ascii(36, 'data');
    view.setUint32(40, frames * 4, true);
    let o = 44;
    for (let i = 0; i < frames; i++) {
      const a = Math.max(-1, Math.min(1, l[i] * norm));
      const b = Math.max(-1, Math.min(1, r[i] * norm));
      view.setInt16(o, a < 0 ? a * 0x8000 : a * 0x7fff, true);
      view.setInt16(o + 2, b < 0 ? b * 0x8000 : b * 0x7fff, true);
      o += 4;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([buffer], { type: 'audio/wav' }));
    a.download = 'bgm.wav';
    document.body.appendChild(a);
    a.click();
  },
  { b64, seconds: SECONDS, offset: OFFSET },
);

const download = await downloadPromise;
await download.saveAs(OUT);
await browser.close();

const info = await stat(OUT);
console.log('bgm.wav from track: ' + Math.round(info.size / 1024) + ' KB, ' + SECONDS + 's');
