import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';

const scenes = JSON.parse(readFileSync(new URL('./tutorial-scenes.json', import.meta.url)));
const output = resolve(process.argv[2] ?? 'video/exports/tutorial-audio');
mkdirSync(output, { recursive: true });
let clock = 0;
const timestamp = (seconds) => new Date(seconds * 1000).toISOString().slice(11, 23);
const captions = ['WEBVTT', ''];
for (const [index, scene] of scenes.entries()) {
  const text = `${index}.txt`;
  const rough = `${index}-rough.wav`;
  writeFileSync(resolve(output, text), scene.voice);
  const run = (tool, args) => execFileSync(tool, args, { cwd: output, encoding: 'utf8' });
  run('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'lavfi', '-i', `flite=voice=slt:textfile=${basename(text)}`, rough]);
  const duration = Number(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', rough]));
  const tempo = Math.max(1, duration / (scene.seconds - 0.65));
  run('ffmpeg', ['-loglevel', 'error', '-y', '-i', rough, '-af', `highpass=f=80,atempo=${tempo.toFixed(4)},loudnorm=I=-16:TP=-1.5:LRA=7,adelay=180,apad`, '-t', String(scene.seconds), '-ar', '48000', `${index}.wav`]);
  captions.push(`${timestamp(clock)} --> ${timestamp(clock + scene.seconds)}`, scene.voice, '');
  clock += scene.seconds;
}
writeFileSync(resolve(output, 'tutorial.vtt'), captions.join('\n'));
