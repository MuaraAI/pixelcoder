import fs from 'node:fs';
import path from 'node:path';

const root = 'C:/Users/fakeg/Documents/Projects/pixelcoder';
const syllabusPath = path.join(root, 'src/data/syllabus.js');
const raw = fs.readFileSync(syllabusPath, 'utf8');
const startIdx = raw.indexOf('{');
const endIdx = raw.lastIndexOf('}');
const tracks = JSON.parse(raw.slice(startIdx, endIdx + 1));

let enriched = 0;
for (const track of Object.values(tracks)) {
  for (const stage of track.stages) {
    const rawHint = String(stage.hint || '');
    const splitMarker = '\nContoh pola:\n';
    if (rawHint.includes(splitMarker)) {
      const [expPart, codePart] = rawHint.split(splitMarker);
      stage.hintExplanation = expPart.replace(/^Penjelasan:\s*/i, '').trim();
      stage.hintCode = codePart.trim();
    } else {
      stage.hintExplanation = rawHint.replace(/^Penjelasan:\s*/i, '').trim();
      stage.hintCode = String(stage.solution || '').trim();
      stage.hint = `Penjelasan: ${stage.hintExplanation}\nContoh pola:\n${stage.hintCode}`;
    }
    enriched += 1;
  }
}

fs.writeFileSync(
  syllabusPath,
  `export const SYLLABUS_TRACKS = ${JSON.stringify(tracks, null, 2)};\n`,
  'utf8'
);
console.log(`Enriched ${enriched}/45 stages in syllabus.js with structured hintExplanation + hintCode.`);
