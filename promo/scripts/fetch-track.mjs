// Downloads the free-use beat referenced by the operator, then trims/normalises it
// into public/audio/bgm.wav with the browser's decoder (no ffmpeg on this machine).
import { writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

const VIDEO = process.env.BGM_VIDEO || 'r46CP12HJVI';
const ROOT = path.resolve(import.meta.dirname, '..');

const page = await fetch('https://www.youtube.com/watch?v=' + VIDEO, {
  headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
}).then((r) => r.text());

const tag = page.indexOf('"itag":140');
if (tag < 0) throw new Error('itag 140 not found in watch page');
const objStart = page.lastIndexOf('{', tag);
const chunk = page.slice(tag, tag + 4000);
const urlMatch = /"url":"([^"]+)"/.exec(chunk);
if (!urlMatch) throw new Error('no plain url for itag 140 (cipher only)');
const url = JSON.parse('"' + urlMatch[1] + '"');
console.log('audio url host', new URL(url).host);

const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } });
if (!res.ok) throw new Error('download failed ' + res.status);
const buf = Buffer.from(await res.arrayBuffer());
console.log('downloaded', buf.length, 'bytes');
await mkdir(path.join(ROOT, 'public/audio'), { recursive: true });
await writeFile(path.join(ROOT, 'public/audio/bgm-source.m4a'), buf);
console.log('wrote public/audio/bgm-source.m4a');
