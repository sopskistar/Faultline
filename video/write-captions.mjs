import { readFileSync, writeFileSync } from 'node:fs';

const [timeline, output] = process.argv.slice(2);
const stamp = (seconds) => new Date(seconds * 1000).toISOString().slice(11, 23);
const scenes = JSON.parse(readFileSync(timeline, 'utf8'));
const cues = ['WEBVTT', ''];
let start = 0;
for (const scene of scenes) {
  const words = scene.voice.split(' ');
  const middle = Math.ceil(words.length / 2);
  const phrases = scene.caption ? scene.voice.match(/[^.!?]+[.!?]+/g) ?? [scene.voice]
    : words.length < 18 ? [scene.voice] : [words.slice(0, middle).join(' '), words.slice(middle).join(' ')];
  const step = scene.seconds / phrases.length;
  phrases.forEach((phrase, index) => {
    cues.push(`${stamp(start + index * step)} --> ${stamp(start + (index + 1) * step)}`, phrase.trim(), '');
  });
  start += scene.seconds;
}
writeFileSync(output, cues.join('\n'));
