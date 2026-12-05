import React from 'react';
import { AbsoluteFill, Audio, Composition, Img, Sequence, interpolate, registerRoot, staticFile, useCurrentFrame } from 'remotion';
import scenes from './tutorial-scenes.json';

const fps = 30;
const length = scenes.reduce((sum, scene) => sum + scene.seconds, 0) * fps;
const paper = '#eee8db';
const ink = '#171a1c';
const brass = '#e7c793';

function Shot({ scene, portrait }: { scene: (typeof scenes)[number]; portrait: boolean }) {
  const frame = useCurrentFrame();
  const image = scene.shots[Math.min(Math.floor(frame * scene.shots.length / (scene.seconds * fps)), scene.shots.length - 1)];
  const paired = scene.title === 'Start with a different clue.' && image !== 'share-confirm' && !portrait;
  const pictures = paired ? ['private-a', 'private-b'] : image ? [image] : [];
  const phrases = scene.voice.match(/[^.!?]+[.!?]+/g) ?? [scene.voice];
  const caption = phrases[Math.min(Math.floor(frame * phrases.length / (scene.seconds * fps)), phrases.length - 1)].trim();
  const phase = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: 'clamp' });
  return <AbsoluteFill style={{ backgroundColor: ink, color: paper, padding: portrait ? '82px 68px' : '68px 92px', boxSizing: 'border-box', display: 'flex' }}>
    <div style={{ display: 'flex', gap: 18, alignItems: 'center', font: '700 31px Arial', color: brass }}>
      <Img width={52} height={52} src={staticFile('brand/faultline-mark-dark.svg')} />
      <span>Faultline</span>
      <span style={{ marginLeft: 'auto', fontSize: 25, fontWeight: 500 }}>How to play</span>
    </div>
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: portrait ? 'column' : 'row', justifyContent: 'center', alignItems: 'center', gap: portrait ? 44 : 60, opacity: 0.45 + 0.55 * phase }}>
      <div style={{ flex: pictures.length && !portrait ? '0 0 520px' : undefined, maxWidth: pictures.length ? 865 : 1250 }}>
        <h1 style={{ font: `400 ${portrait ? 78 : pictures.length ? 74 : 118}px/1.02 Georgia`, letterSpacing: -2, margin: 0 }}>{scene.title}</h1>
        <p style={{ margin: '30px 0 0', font: `500 ${portrait ? 40 : 37}px/1.22 Arial`, color: brass }}>{scene.caption}</p>
      </div>
      {!!pictures.length && <div style={{ display: 'flex', gap: 18, alignItems: 'center', justifyContent: 'center', flex: 1, minWidth: 0, minHeight: 0, width: portrait ? '100%' : undefined }}>
        {pictures.map((name) => <div key={name} style={{ minWidth: 0, textAlign: 'center', flex: 1 }}>
          <Img src={staticFile(`captures/${name}.png`)} style={{ width: '100%', maxHeight: portrait ? 850 : 590, height: 'auto', objectFit: 'contain', border: '1px solid #867559' }} />
          {paired && <div style={{ font: '600 26px Arial', marginTop: 12 }}>{name === 'private-a' ? 'Practice investigator A' : 'Practice investigator B'}</div>}
        </div>)}
      </div>}
    </div>
    <div style={{ minHeight: 120, paddingTop: 16, borderTop: '1px solid #867559', display: 'flex', flexDirection: 'column', justifyContent: 'end', gap: 12 }}>
      <div style={{ font: '500 24px Arial', color: brass }}>{pictures.length ? 'Local gameplay demonstration · public training case' : 'A daily investigation on Reddit'}</div>
      <div style={{ font: `600 ${portrait ? 34 : 30}px/1.26 Arial`, maxWidth: 1550 }}>{caption}</div>
    </div>
  </AbsoluteFill>;
}

function Tutorial({ portrait = false }) {
  let start = 0;
  return <AbsoluteFill style={{ background: ink }}>
    {scenes.map((scene, index) => {
      const from = start;
      start += scene.seconds * fps;
      return <Sequence key={scene.title} from={from} durationInFrames={scene.seconds * fps} name={scene.title}>
        <Shot scene={scene} portrait={portrait} />
        <Audio src={staticFile(`audio/${index}.wav`)} />
      </Sequence>;
    })}
  </AbsoluteFill>;
}

function Root() {
  return <>
    <Composition id="FaultlineTutorial" component={Tutorial} width={1920} height={1080} fps={fps} durationInFrames={length} />
    <Composition id="FaultlineTutorialPortrait" component={Tutorial} defaultProps={{portrait: true}} width={1080} height={1920} fps={fps} durationInFrames={length} />
  </>;
}

registerRoot(Root);
