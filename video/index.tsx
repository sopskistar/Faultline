import React from 'react';
import { AbsoluteFill, Audio, Composition, Img, OffthreadVideo, Sequence, interpolate, registerRoot, staticFile, useCurrentFrame } from 'remotion';
import shots from './demo-scenes.json';

const paper = '#eee8db';
const ink = '#171a1c';
const brass = '#e7c793';
const serif = 'Georgia, serif';
const sans = 'Arial, sans-serif';

function BrandTitle({ end = false }: { end?: boolean }) {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 18], [0, 1], { extrapolateRight: 'clamp' });
  const shift = interpolate(frame, [0, 21], [20, 0], { extrapolateRight: 'clamp' });
  return <AbsoluteFill style={{ background: ink, color: paper, overflow: 'hidden' }}>
    <Img src={staticFile('case-art/museum-cover.webp')} style={{ position: 'absolute', inset: '0 0 0 auto', width: 1190, height: '100%', objectFit: 'cover', opacity: 0.48 }} />
    <AbsoluteFill style={{ background: 'linear-gradient(90deg, #171a1c 15%, #171a1c 47%, rgba(23,26,28,0) 86%)' }} />
    <div style={{ position: 'absolute', inset: '148px 104px auto', width: 1030, opacity, transform: `translateY(${shift}px)` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24, font: `600 34px ${sans}`, color: brass }}>
        <Img src={staticFile('brand/faultline-mark-dark.svg')} width={66} height={66} />
        Faultline
      </div>
      <div style={{ marginTop: 80, font: `112px/1.01 ${serif}`, letterSpacing: '-3px' }}>
        {end ? 'Everyone has a piece of the truth.' : 'Five fragments. One lie.'}
      </div>
      <div style={{ marginTop: 40, maxWidth: 860, font: `38px/1.3 ${sans}` }}>
        {end ? 'Nobody has the whole story.' : 'A daily collaborative mystery on Reddit.'}
      </div>
    </div>
  </AbsoluteFill>;
}

const fps = 30;
const duration = shots.reduce((sum, shot) => sum + shot.seconds, 0) * fps;

function DemoScene({ shot, index }: { shot: typeof shots[number]; index: number }) {
  const frame = useCurrentFrame();
  const shift = interpolate(frame, [0, 20], [12, 0], { extrapolateRight: 'clamp' });
  const zoom = interpolate(frame, [0, shot.seconds * fps], [1, 1.035]);
  const dual = shot.shots.length === 2;
  const words = shot.voice.split(' ');
  const split = Math.ceil(words.length / 2);
  const caption = words.length < 18 ? shot.voice : (frame < shot.seconds * fps / 2 ? words.slice(0, split) : words.slice(split)).join(' ');
  return <AbsoluteFill style={{ background: ink, color: paper, overflow: 'hidden', padding: '61px 94px 150px', fontFamily: sans }}>
    <Audio src={staticFile(`audio/${index}.wav`)} />
    <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 32, color: brass, fontSize: 25 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontWeight: 700 }}><Img src={staticFile('brand/faultline-mark-dark.svg')} width={40} height={40} /> FAULTLINE</div>
      <span>{shot.source}</span>
    </header>
    <h1 style={{ margin: index === 0 ? '25px 0 8px' : '25px 0 30px', font: `66px/1.08 ${serif}`, transform: index === 0 ? undefined : `translateY(${shift}px)` }}>{shot.title}</h1>
    {index === 0 && <p style={{ margin: '0 0 28px', fontSize: 36, color: brass }}>Different clues. One lie. Solve it together.</p>}
    {shot.shots.length ? <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flex: 1, gap: 42, minHeight: 0, overflow: 'hidden' }}>
      {shot.shots.map((file) => <div key={file} style={{ width: dual ? '48%' : '88%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', transform: `scale(${zoom})` }}>
        {file.endsWith('.mp4') ? <OffthreadVideo muted src={staticFile(`footage/${file}`)} style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: 14 }} />
          : <Img src={staticFile(`captures/${file}.png`)} style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: 14 }} />}
      </div>)}
    </div> : <div style={{ flex: 1, display: 'grid', alignContent: 'center', justifyItems: 'center', gap: 30 }}>
      <Img src={staticFile('brand/faultline-mark-dark.svg')} width={145} height={145} />
      <div style={{ font: `68px ${serif}` }}>Five fragments. One lie.</div>
      <div style={{ color: brass, fontSize: 35 }}>reddit.com/r/faultline_game_dev/comments/1ybo9x1/</div>
    </div>}
    {shot.confirmation && <p style={{ color: brass, fontSize: 26, margin: '24px 0 0', lineHeight: 1.25 }}>
      {shot.confirmation}
    </p>}
    <div style={{ position: 'absolute', bottom: 39, left: 104, right: 104, textAlign: 'center', fontSize: 38, lineHeight: 1.23, fontWeight: 600, borderTop: '1px solid #7d6b4e', paddingTop: 21 }}>
      {caption}
    </div>
  </AbsoluteFill>;
}

function Demo() {
  let start = 0;
  return <AbsoluteFill style={{ background: ink }}>
    <Audio src={staticFile('audio/noir-bed.wav')} volume={0.35} />
    {shots.map((shot, index) => {
      const from = start;
      start += shot.seconds * fps;
      return <Sequence key={shot.title} name={shot.title} from={from} durationInFrames={shot.seconds * fps}>
        <DemoScene shot={shot} index={index} />
      </Sequence>;
    })}
  </AbsoluteFill>;
}

function Root() {
  return <>
    <Composition id="FaultlineOpening" component={BrandTitle} durationInFrames={150} fps={30} width={1920} height={1080} />
    <Composition id="FaultlineClosing" component={BrandTitle} defaultProps={{ end: true }} durationInFrames={165} fps={30} width={1920} height={1080} />
    <Composition id="FaultlineDemo" component={Demo} durationInFrames={duration} fps={30} width={1920} height={1080} />
  </>;
}
registerRoot(Root);
