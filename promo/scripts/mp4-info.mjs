import { readFile } from 'node:fs/promises';
const buf = await readFile('out/pixelcoder-promo.mp4');
const i = buf.indexOf(Buffer.from('mvhd'));
const ts = buf.readUInt32BE(i + 16);
const dur = buf.readUInt32BE(i + 20);
console.log('size', buf.length, 'timescale', ts, 'duration', (dur / ts).toFixed(2) + 's');
