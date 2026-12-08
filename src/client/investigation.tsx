import { navigateTo, showLoginPrompt } from '@devvit/web/client';
import { useEffect, useRef, useState } from 'react';
import { PlayGuide, practicePost } from './play-guide';
import { AnimatedNumber, CaseExtras } from './case-extras';
import type { CaseView, Evidence, Verdict } from '../shared/case';

type Send = (move: object) => Promise<boolean>;
type Tab = 'Briefing' | 'Evidence' | 'My board' | 'Verdict' | 'Profile' | 'Archive';

function ArtifactGlyph({ kind }: { kind: string }) {
  const type = /log|sensor|access/i.test(kind) ? 'signal' : /photo|image/i.test(kind) ? 'image' : /receipt|card|schedule/i.test(kind) ? 'file' : 'statement';
  return <svg className="artifact-glyph" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
    {type === 'signal' ? <><path d="M5 34h38M7 8v26M9 24h7l4-10 5 16 4-12 4 6h8"/><circle cx="25" cy="30" r="2"/></> :
      type === 'image' ? <><rect x="5" y="7" width="38" height="34" rx="1"/><circle cx="32" cy="17" r="3"/><path d="m8 35 11-13 8 8 6-5 8 9"/></> :
      type === 'file' ? <><path d="M10 4h20l8 8v32H10zM30 4v9h8M16 21h16M16 28h16M16 35h11"/></> :
      <><path d="M9 5h30v38H9zM15 14h17M15 20h17M15 26h13M15 33h10"/><path d="m31 34 7 7"/></>}
  </svg>;
}

function SensorReadout({ record }: { record: Evidence }) {
  const peak = record.lines.find((line) => /peak airspeed/i.test(line))?.match(/([\d.]+)\s*m\/s/i)?.[1];
  const threshold = record.lines.find((line) => /removal threshold/i.test(line))?.match(/([\d.]+)\s*m\/s/i)?.[1];
  if (!peak || !threshold || !(Number(threshold) > 0)) return null;
  const ratio = Math.min(1, Number(peak) / Number(threshold));
  return <figure className="sensor-readout" aria-label={`Recorded peak ${peak} meters per second; removal threshold ${threshold} meters per second`}>
    <figcaption>Window three / measured airspeed</figcaption>
    <div className="sensor-scale"><div className="sensor-actual" style={{ transform: `scaleX(${ratio})` }} /><span className="sensor-threshold" /></div>
    <div className="sensor-values"><span>Peak {peak} m/s</span><span>Threshold {threshold} m/s</span></div>
  </figure>;
}

function RecordSheet({ record }: { record: Evidence }) {
  return <article className="record-sheet" data-record-kind={record.kind}>
    <div className="artifact-head"><ArtifactGlyph kind={record.kind}/><div><p className="record-id">Record {record.id} / {record.kind}</p>
    <h3>{record.title}</h3></div></div>
    {record.asset && <img src={record.asset.path} alt={record.asset.alt} />}
    <SensorReadout record={record}/>
    <ul className="record-lines">{record.lines.map((line) => <li key={line}>{line}</li>)}</ul>
    <details><summary>Transcript</summary><p>{record.transcript}</p></details>
  </article>;
}

function sourceLabel(item: CaseView['evidence'][number], view: CaseView) {
  if (item.source === 'private') return 'Your private evidence';
  if (item.source === 'shared') {
    if (view.kind === 'practice') return 'Your practice share';
    return item.id === view.assignment && view.sharedByYou ? 'Shared by you' : 'Shared by another investigator';
  }
  if (item.source === 'archive') return 'Archive release';
  return 'Undiscovered';
}

function EvidenceBoard({ view, send, busy, initialRecord }: { view: CaseView; send: Send; busy: boolean; initialRecord: string }) {
  const [selected, setSelected] = useState(initialRecord || view.assignment || '');
  const [sharePreview, setSharePreview] = useState(false);
  const [copyState, setCopyState] = useState('');
  const item = view.evidence.find((entry) => entry.id === selected && entry.record)
    ?? view.evidence.find((entry) => entry.record);
  const record = item?.record;
  const board = view.board;
  const pin = record && !!board?.pins.includes(record.id);
  const suspect = record && !!board?.suspects.includes(record.id);
  const reference = record ? `Faultline / ${view.brief.title} / Record ${record.id}: ${record.title}` : '';

  async function copyReference() {
    try {
      await navigator.clipboard.writeText(reference);
      setCopyState('Evidence reference copied.');
    } catch {
      setCopyState('Select and copy the evidence reference below.');
    }
  }

  return <>
    <h2>Evidence desk</h2>
    {!view.reveal && item?.source === 'private' && <p className="desk-note">{view.kind === 'practice'
      ? 'This is your private practice record. Try sharing it. The archive opens the other records for solo play.'
      : 'Only you can read this record until it becomes public. Other investigators may have the detail you’re missing.'}</p>}
    {view.kind !== 'practice' && item?.id === view.assignment && item?.source === 'archive' && <p className="desk-note">The archive already made your assigned record public. Everyone on this case can read it.</p>}
    <p className="evidence-tally" aria-live="polite"><span><strong>{view.sharedCount}</strong> {view.kind === 'practice' ? 'practice share' : 'shared by investigators'}</span><span><strong>{view.archiveCount}</strong> by the archive</span></p>
    <div className="record-index" aria-label="Case records">
      {view.evidence.map((entry) => <button className="record-tab" type="button" key={entry.id} data-source={entry.source}
        disabled={!entry.record} aria-pressed={entry.id === item?.id}
        onClick={() => { setSelected(entry.id); setSharePreview(false); setCopyState(''); }}>
        <strong>{entry.id}</strong><span key={entry.source}>{sourceLabel(entry, view)}</span>
      </button>)}
    </div>
    {record && item ? <>
      <RecordSheet key={record.id} record={record} />
      {board && !view.reveal && <div className="actions">
        <button className="quiet pin-action" disabled={busy} aria-pressed={pin} onClick={() => void send({ kind: 'pin', id: record.id, enabled: !pin })}>{pin ? 'Unpin' : 'Pin to my board'}</button>
        <button className="quiet" disabled={busy} aria-pressed={suspect} onClick={() => void send({ kind: 'suspect', id: record.id, enabled: !suspect })}>{suspect ? 'Clear suspicion' : 'Mark suspicious'}</button>
        {item.source === 'private' && record.id === view.assignment &&
          <button disabled={busy} onClick={() => setSharePreview(true)}>Share evidence</button>}
      </div>}
      {sharePreview && item.source === 'private' && <section className="review-panel">
        <h3>Release Record {record.id}?</h3>
        <p>{view.kind === 'practice' ? 'This release stays in your solo practice session.' : 'The complete record above will become visible to everyone on this case.'}</p>
        <div className="actions"><button disabled={busy} onClick={() => void send({ kind: 'share' }).then((saved) => { if (saved) setSharePreview(false); })}>Confirm share</button>
          <button className="quiet" onClick={() => setSharePreview(false)}>Cancel</button></div>
      </section>}
      {item.source !== 'private' && view.kind !== 'practice' && <section className="discussion-actions">
        <p>{view.brief.prompt}</p>
        <label>Evidence reference <input readOnly value={reference} onFocus={(event) => event.target.select()} /></label>
        <div className="actions"><button className="quiet" onClick={() => void copyReference()}>Copy reference</button>
          <button className="quiet" onClick={() => navigateTo(view.discussion)}>Open Reddit discussion</button></div>
        <p role="status">{copyState}</p>
      </section>}
    </> : <p>The archive and investigator shares will appear here as records are discovered.</p>}
  </>;
}

function PersonalBoard({ view, send, busy }: { view: CaseView; send: Send; busy: boolean }) {
  const records = view.evidence.flatMap((entry) => entry.record ? [entry.record] : []);
  const [left, setLeft] = useState(view.board?.pins[0] ?? view.assignment ?? '');
  const [right, setRight] = useState(view.board?.pins[1] ?? '');
  const first = records.find((record) => record.id === left);
  const second = records.find((record) => record.id === right);
  const linked = !!view.board?.links.some((pair) => pair.includes(left) && pair.includes(right));
  return <>
    <h2>My investigation board</h2>
    <p>Choose two records to check details side by side. Your pins, suspicions and links are private.</p>
    <div className="artifact-wall" aria-label="Evidence positions">
      {view.evidence.map((entry) => {
        const record = entry.record;
        const pinned = !!view.board?.pins.includes(entry.id);
        const suspicious = !!view.board?.suspects.includes(entry.id);
        return <button type="button" className="artifact-position" key={entry.id} disabled={!record}
          data-pinned={pinned || undefined} data-suspect={suspicious || undefined} data-selected={entry.id === left ? 'first' : entry.id === right ? 'second' : undefined}
          aria-pressed={entry.id === left || entry.id === right}
          onClick={() => { if (entry.id === left) setLeft(''); else if (!left) setLeft(entry.id); else setRight(entry.id); }}>
          <span className="artifact-position-top"><span>Record {entry.id}</span>{record && <ArtifactGlyph kind={record.kind}/>}</span>
          <strong>{record?.title ?? 'Not discovered'}</strong>
          <span>{record ? `${entry.source === 'private' ? 'Private' : entry.source === 'shared' ? 'Investigator share' : 'Archive release'}${pinned ? ' / Pinned' : ''}${suspicious ? ' / Suspicious' : ''}` : 'Awaiting discovery'}</span>
        </button>;
      })}
    </div>
    <p className="board-hint">Select a record on the board, then a second to compare. You can also use the menus below.</p>
    <div className="compare-select">
      {([{ name: 'First record', value: left, set: setLeft }, { name: 'Second record', value: right, set: setRight }]).map((field) =>
        <label key={field.name}>{field.name}<select value={field.value} onChange={(event) => field.set(event.target.value)}>
          <option value="">Choose a record</option>{records.map((record) => <option key={record.id} value={record.id}>{record.id} · {record.title}</option>)}
        </select></label>)}
    </div>
    <div className="comparison" data-linked={linked || undefined}>
      {first && <RecordSheet key={first.id} record={first} />}
      {second && second.id !== first?.id && <RecordSheet key={second.id} record={second} />}
      {linked && <svg className="contradiction-path" viewBox="0 0 100 16" preserveAspectRatio="none" aria-hidden="true">
        <path d="M2 2v10h96V2" vectorEffect="non-scaling-stroke" />
      </svg>}
    </div>
    {first && second && first.id !== second.id && !view.reveal && <button className="quiet" disabled={busy}
      onClick={() => void send({ kind: 'link', refs: [first.id, second.id], enabled: !linked })}>
      {linked ? 'Remove contradiction link' : 'Link as possible contradiction'}
    </button>}
    {!!view.board?.links.length && <ul aria-label="Saved contradiction links">{view.board.links.map(([a, b]) => <li key={a + b}>Record {a} and record {b}</li>)}</ul>}
  </>;
}

const emptyVerdict: Verdict = { lie: '', answers: {}, support: [] };

function VerdictForm({ view, send, busy, now, inspect, showReconstruction }: { view: CaseView; send: Send; busy: boolean; now: number; inspect: () => void; showReconstruction: () => void }) {
  const [draft, setDraft] = useState(view.draft ?? emptyVerdict);
  const [review, setReview] = useState(false);
  const [savedDraft, setSavedDraft] = useState<Verdict | undefined>(view.draft);
  const draftSaved = savedDraft === draft;
  const available = view.evidence.filter((entry) => entry.record);
  const reviewTitle = useRef<HTMLHeadingElement>(null);
  const reviewButton = useRef<HTMLButtonElement>(null);
  const missing = [
    !draft.lie && 'Choose the record that contains the lie.',
    view.questions.some(({ id }) => !draft.answers[id]) && 'Answer every question about what happened.',
    draft.support.length === 0 && 'Select at least two supporting records.',
    draft.support.length === 1 && 'Select at least one more supporting record to review your verdict.',
  ].filter(Boolean);
  useEffect(() => {
    if (review) reviewTitle.current?.focus();
  }, [review]);
  if (view.locked || view.reveal) return <section className="review-panel" data-sealed={view.locked || undefined}><h2>{view.locked ? 'Verdict on file' : 'Verdict window closed'}</h2>
    <p>{!view.locked ? 'The reconstruction is open. You can see how the evidence fits together.' :
      view.reveal ? 'Your verdict is locked. The reconstruction is open.' : `Your verdict is locked. Reveal in ${timeLeft(view.closesAt - now)}.`}</p>
    <div className="actions">{view.reveal && <button onClick={showReconstruction}>Watch the reconstruction</button>}
      <button className="quiet" onClick={inspect}>Review evidence</button>
      {view.kind !== 'practice' && <button className="quiet" onClick={() => navigateTo(view.discussion)}>Open Reddit discussion</button>}</div>
  </section>;
  return <>
    <h2>File your verdict</h2>
    <p>Identify the lie for 40 points, reconstruct the incident for 40, and cite supporting evidence for 20.</p>
    <fieldset disabled={busy || review}><legend>Which record contains the lie?</legend>
      {available.map(({ id, record }) => <label className="choice" key={id}><input type="radio" name="lie" value={id} checked={draft.lie === id}
        onChange={() => setDraft({ ...draft, lie: id, support: draft.support.filter((other) => other !== id) })} />{id} · {record?.title}</label>)}
    </fieldset>
    {view.questions.map((question) => <fieldset key={question.id} disabled={busy || review}><legend>{question.text}</legend>
      {question.options.map((option) => <label className="choice" key={option.id}><input type="radio" name={question.id} checked={draft.answers[question.id] === option.id}
        onChange={() => setDraft({ ...draft, answers: { ...draft.answers, [question.id]: option.id } })} />{option.text}</label>)}
    </fieldset>)}
    <fieldset disabled={busy || review}><legend>Which two or three records support your answer?</legend>
      <p aria-live="polite">{draft.support.length} selected · choose 2 or 3, excluding the suspected lie</p>
      {available.filter(({ id }) => id !== draft.lie).map(({ id, record }) => <label className="choice" key={id}><input type="checkbox"
        checked={draft.support.includes(id)} disabled={!draft.support.includes(id) && draft.support.length >= 3}
        onChange={(event) => setDraft({ ...draft, support: event.target.checked ? [...draft.support, id] : draft.support.filter((other) => other !== id) })}
      />{id} · {record?.title}</label>)}
    </fieldset>
    {draftSaved && <p role="status">Draft saved. You can return to it on any device.</p>}
    {!review ? <><p id="verdict-readiness" role="status">{missing.join(' ') || 'Ready to review. You can still edit before locking.'}</p>
    <div className="actions">
      <button className="quiet" disabled={busy} onClick={() => void send({ kind: 'draft', verdict: draft }).then((saved) => { if (saved) setSavedDraft(draft); })}>Save draft</button>
      <button ref={reviewButton} aria-describedby="verdict-readiness" aria-disabled={busy || missing.length > 0} onClick={() => { if (!busy && !missing.length) setReview(true); }}>Review verdict</button>
    </div></> : <section className="review-panel"><h3 tabIndex={-1} ref={reviewTitle}>Lock this verdict?</h3>
      <p>A locked verdict is final. Check the record, your explanation, and the evidence below.</p><dl className="verdict-receipt"><div><dt>The lie</dt><dd>Record {draft.lie} · {available.find(({id}) => id === draft.lie)?.record?.title}</dd></div><div><dt>Your evidence</dt><dd>{available.filter(({id}) => draft.support.includes(id)).map(({id, record}) => `${id} · ${record?.title}`).join(' / ')}</dd></div></dl>
      <ul>{view.questions.map((question) => <li key={question.id}>{question.options.find((option) => option.id === draft.answers[question.id])?.text}</li>)}</ul>
      <div className="actions"><button disabled={busy} onClick={() => void send({ kind: 'lock', verdict: draft, confirmed: true }).then((saved) => {
        if (saved && view.kind === 'practice') showReconstruction();
      })}>Lock final verdict</button>
        <button className="quiet" disabled={busy} onClick={() => { setReview(false); requestAnimationFrame(() => reviewButton.current?.focus()); }}>Edit verdict</button></div>
    </section>}
  </>;
}

function timeLeft(ms: number) {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  if (seconds < 90) return `${seconds}s`;
  const minutes = Math.ceil(seconds / 60);
  return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

function Reveal({ reveal, inspect }: { reveal: NonNullable<CaseView['reveal']>; inspect: (id: string) => void }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const scene = reveal.scenes[index];
  useEffect(() => {
    if (!playing || index >= reveal.scenes.length - 1) return;
    const timer = setTimeout(() => setIndex((value) => value + 1), 2700);
    return () => clearTimeout(timer);
  }, [playing, index, reveal.scenes.length]);

  return <section className="reveal">
    <h2>The reconstruction</h2>
    <p className="contradiction">The lie was in Record {reveal.lie}.</p><p>{reveal.claim}</p><p>{reveal.explanation}</p>
    <ol className="reconstruction-track" aria-label="Incident timeline">
      {reveal.scenes.map((event, position) => <li key={`${event.at}-${position}`} data-current={position === index || undefined} data-complete={position < index || undefined}>
        <button type="button" aria-current={position === index ? 'step' : undefined} onClick={() => { setPlaying(false); setIndex(position); }}>
          <span>{event.at.replace('D0 ', '').replace('D1 ', '')}</span><strong>{event.title}</strong>
        </button>
      </li>)}
    </ol>
    {scene && <article className="timeline-scene" key={scene.at} aria-live={playing ? 'off' : 'polite'}>
      <p className="record-id">{scene.at.replace('D0 ', 'Day 1, ').replace('D1 ', 'Day 2, ')} · {index + 1} of {reveal.scenes.length}</p>
      <h3>{scene.title}</h3><p>{scene.text}</p>{!!scene.refs.length && <div className="scene-evidence" aria-label="Supporting records">
        {scene.refs.map((id) => <button type="button" className="quiet" key={id} onClick={() => inspect(id)}>Record {id}</button>)}
      </div>}
    </article>}
    <div className="actions">
      <button className="quiet" type="button" disabled={index === 0} onClick={() => { setPlaying(false); setIndex(index - 1); }}>Previous</button>
      <button className="quiet" type="button" disabled={index >= reveal.scenes.length - 1} onClick={() => { setPlaying(false); setIndex(index + 1); }}>Next</button>
      <button type="button" onClick={() => {
        if (index >= reveal.scenes.length - 1) { setIndex(0); setPlaying(true); }
        else setPlaying(!playing);
      }}>{index >= reveal.scenes.length - 1 ? 'Replay' : playing ? 'Pause' : 'Play timeline'}</button>
      {index < reveal.scenes.length - 1 && <button className="quiet" type="button" onClick={() => { setPlaying(false); setIndex(reveal.scenes.length - 1); }}>Last scene</button>}
    </div>
    {reveal.score && <section className="score-receipt" aria-label="Your verdict score">
      <h3>Your score</h3><p><strong aria-label={`Score ${reveal.score.total} out of 100`}><AnimatedNumber value={reveal.score.total} /> / 100</strong></p>
      <ul className="score-detail"><li>Lie <AnimatedNumber value={reveal.score.lie} /> / 40</li>
        <li>Reconstruction <AnimatedNumber value={reveal.score.reconstruction} /> / 40</li><li>Support <AnimatedNumber value={reveal.score.support} /> / 20</li></ul>
      <details><summary>Compare with your verdict</summary>
        {reveal.answers?.map(({ question, selected, correct, matched }) => <p key={question}><strong>{question}</strong><br />
          {matched ? 'Correct' : 'Incorrect'} · Your answer: {selected}{!matched && <><br />Correct answer: {correct}</>}</p>)}
        {reveal.support && <p>Your citations: {reveal.support.selected.join(', ')}.<br />Accepted sets: {reveal.support.accepted.map((set) => set.join(' + ')).join(' or ')}.</p>}
      </details>
    </section>}
    {reveal.aggregate && <p>{reveal.aggregate.solved} of {reveal.aggregate.verdicts} investigators solved the case.</p>}
  </section>;
}

export function Investigation({ view, send, join, busy, now, error }: {
  view: CaseView;
  send: Send;
  join: () => Promise<boolean>;
  busy: boolean;
  now: number;
  error: string;
}) {
  const [tab, setTab] = useState<Tab>('Briefing');
  const [showReveal, setShowReveal] = useState(true);
  const [focusedRecord, setFocusedRecord] = useState('');
  const panel = useRef<HTMLElement>(null);
  const moveFocus = useRef(false);
  const revealing = !!view.reveal && showReveal;
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    panel.current?.focus({ preventScroll: true });
  }, [tab, revealing]);
  function showReconstruction() {
    setShowReveal(true);
    requestAnimationFrame(() => panel.current?.focus());
  }
  function open(next: Tab, record = '') {
    moveFocus.current = next !== tab || !!(view.reveal && showReveal);
    setFocusedRecord(record);
    setShowReveal(!view.reveal);
    setTab(next);
  }
  const remaining = view.nextArchiveAt ? Math.max(0, Math.ceil((view.nextArchiveAt - now) / 1000)) : undefined;
  const assigned = !!view.assignment;
  const visibleCount = view.evidence.filter((entry) => entry.record).length;
  const privateRecord = view.evidence.some((entry) => entry.id === view.assignment && entry.source === 'private');
  const stage = view.reveal || view.locked ? 3 : !assigned ? 0 : visibleCount < 3 ? 1 : 2;
  return <main className="investigation">
    <header className={`case-header theme-${view.brief.theme}${view.brief.title === 'The Lantern at Window Three' ? ' theme-lantern' : ''}`}>
      <div className="case-mast"><div className="brand-line"><img src="/brand/faultline-mark-dark.svg" width="28" height="28" alt="" /><span>Faultline</span></div><PlayGuide kind={view.kind} /></div>
      <p className="record-id">{view.kind === 'daily' ? `Daily case ${String(view.number).padStart(2, '0')}` : view.kind === 'practice' ? 'Practice case' : 'Collaboration test'}</p>
      <h1>{view.brief.title}</h1>
      <p>{view.kind === 'practice' ? 'The truth is revealed as soon as you lock your practice verdict.' :
        `Reveal ${new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(view.closesAt)}`}</p>
    </header>
    <nav className="section-nav" aria-label="Investigation">
      {(['Briefing', 'Evidence', 'My board', 'Verdict', 'Profile', 'Archive'] as const).map((name) =>
        <button className="quiet" key={name} aria-current={tab === name && !(view.reveal && showReveal) ? 'page' : undefined} disabled={!assigned && (name === 'My board' || name === 'Verdict')}
          onClick={() => open(name)}>{name}</button>)}
      {view.reveal && <button className="quiet" aria-current={showReveal ? 'page' : undefined} onClick={showReconstruction}>Reveal</button>}
    </nav>
    <div className="case-workspace">
    <aside className="case-trail" aria-label="Investigation progress">
      <ol>{['Brief', 'Gather', 'Decide', 'Reveal'].map((label, index) => <li key={label} data-done={index < stage || undefined}
        aria-current={stage === index ? 'step' : undefined}><span aria-hidden="true">{index < stage ? '✓' : index + 1}</span>{label}</li>)}</ol>
      <p className="trail-count"><strong>{visibleCount} / {view.evidence.length}</strong> records you can read</p>
      {assigned && !view.reveal && !view.locked && <div className="trail-action">
        <p>{privateRecord ? view.kind === 'practice' ? 'Try sharing your own record. The practice archive supplies the rest.' : 'Share your record to give others another clue.' : visibleCount < 3 ? 'Look for a player share or the next Archive Release.' : 'Check for a contradiction and cite records that support your verdict.'}</p>
        {privateRecord && tab !== 'Evidence' && <button className="quiet" onClick={() => open('Evidence', view.assignment)}>Open your record</button>}
        {!privateRecord && visibleCount < 3 && tab !== 'Evidence' && <button className="quiet" onClick={() => open('Evidence')}>Check for evidence</button>}
        {visibleCount >= 3 && tab === 'Evidence' && <button className="quiet" onClick={() => open('My board')}>Compare evidence</button>}
        {visibleCount >= 3 && tab === 'My board' && <button className="quiet" onClick={() => open('Verdict')}>Prepare a verdict</button>}
      </div>}
    </aside>
    <section className="case-body" ref={panel} tabIndex={-1} aria-label="Investigation panel">
      {error && <p role="alert">{error}</p>}
      {(assigned || view.kind !== 'practice') && remaining !== undefined && !view.reveal &&
        <p className="archive-note"><strong>{remaining ? `Next Archive Release in ${timeLeft(remaining * 1000)}.` : 'Checking for the next Archive Release…'}</strong> {view.kind === 'practice' ? 'The archive supplies other records for this solo session.' : 'The archive opens missing records on a schedule.'}</p>}
      {view.reveal && showReveal ? <><Reveal reveal={view.reveal} inspect={(id) => open('Evidence', id)} />{view.kind === 'daily' && <aside className="archive-note">
        <p>New cases open at midnight UTC. Next daily reset in {timeLeft(86_400_000 - now % 86_400_000)}.</p>
        <button className="quiet" onClick={() => open('Archive')}>Browse the case archive</button>
      </aside>}</> : tab === 'Briefing' ? <div className="brief-sheet">
        {view.brief.title === 'The Lantern at Window Three' && <figure className="incident-figure"><img src="/case-art/lantern-pier.webp" alt="Atmospheric illustration of the fictional festival pier before opening"/><figcaption>Location illustration / not an evidence record</figcaption></figure>}
        <h2>Incident briefing</h2><p className="lede">{view.brief.intro}</p>
        <p className="brief-identity">Five official records. Exactly one contains a lie.</p>
        {!assigned && !view.reveal && <>
          {view.signedIn ? <button disabled={busy} onClick={() => void join().then((joined) => { if (joined) open('Evidence'); })}>Begin investigation</button>
            : <button type="button" onClick={() => showLoginPrompt()}>Sign in to receive evidence</button>}
          <ol className="first-steps"><li><strong>Get your record.</strong> Different investigators can start with different clues.</li><li><strong>Trade knowledge.</strong> Share your record and compare it with other discoveries.</li><li><strong>Find the lie.</strong> Cite the records that support what you think happened.</li></ol>
        </>}
        <ul>{view.brief.facts.map((fact) => <li key={fact}>{fact}</li>)}</ul>
        {assigned && <button onClick={() => open('Evidence', view.assignment)}>Inspect Record {view.assignment}</button>}
        {view.kind !== 'practice' && <div className="actions">
          <button className="quiet" onClick={() => navigateTo(view.discussion)}>Reddit discussion</button>
          {!view.reveal && <button className="quiet" onClick={() => navigateTo(practicePost)}>Try the 2-minute practice</button>}
        </div>}
      </div> : tab === 'Evidence' ? <EvidenceBoard key={focusedRecord} view={view} send={send} busy={busy} initialRecord={focusedRecord} /> :
        tab === 'My board' ? <PersonalBoard view={view} send={send} busy={busy} /> : tab === 'Verdict' ? <VerdictForm view={view} send={send} busy={busy} now={now} inspect={() => open('Evidence')} showReconstruction={showReconstruction} /> : <CaseExtras key={tab} panel={tab} signedIn={view.signedIn} />}
    </section>
    </div>
  </main>;
}
