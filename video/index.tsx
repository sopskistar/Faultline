import React from 'react';
import { AbsoluteFill, Composition, Img, OffthreadVideo, Sequence, interpolate, registerRoot, staticFile, useCurrentFrame } from 'remotion';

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

const shots = [
  { from: 5, until: 12, src: 'case.mp4', label: 'One shared mystery. Five official records.' },
  { from: 12, until: 24, src: 'assignments.mp4', label: 'Two real investigators receive different records.' },
  { from: 24, until: 36, src: 'collaboration.mp4', label: 'Share evidence. Compare records. Discuss on Reddit.' },
  { from: 36, until: 44, src: 'verdict.mp4', label: 'Lock a verdict and cite the supporting evidence.' },
  { from: 44, until: 52, src: 'reveal.mp4', label: 'Practice case reconstruction and score.' },
];

function Demo() {
  return <AbsoluteFill style={{ background: ink }}>
    <Sequence name="Opening" durationInFrames={150}><BrandTitle /></Sequence>
    {shots.map((shot) => <Sequence key={shot.src} name={shot.src} from={shot.from * 30} durationInFrames={(shot.until - shot.from) * 30}>
      <AbsoluteFill style={{ padding: '40px 92px 148px', background: ink }}>
        <OffthreadVideo src={staticFile(`footage/${shot.src}`)} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
        <div style={{ position: 'absolute', bottom: 48, left: 92, right: 92, textAlign: 'center', color: paper, font: `600 38px ${sans}` }}>{shot.label}</div>
      </AbsoluteFill>
    </Sequence>)}
    <Sequence name="Closing" from={1560} durationInFrames={165}><BrandTitle end /></Sequence>
  </AbsoluteFill>;
}

function Root() {
  return <>
    <Composition id="FaultlineOpening" component={BrandTitle} durationInFrames={150} fps={30} width={1920} height={1080} />
    <Composition id="FaultlineClosing" component={BrandTitle} defaultProps={{ end: true }} durationInFrames={165} fps={30} width={1920} height={1080} />
    <Composition id="FaultlineDemo" component={Demo} durationInFrames={1725} fps={30} width={1920} height={1080} />
  </>;
}
registerRoot(Root);
