import { navigateTo, showLoginPrompt } from '@devvit/web/client';
import { useEffect, useRef, useState } from 'react';
import { CaseExtras } from './case-extras';
import type { CaseView, Evidence, Verdict } from '../shared/case';

type Send = (move: object) => Promise<boolean>;
type Tab = 'Briefing' | 'Evidence' | 'My board' | 'Verdict' | 'Profile' | 'Archive';

function RecordSheet({ record }: { record: Evidence }) {
  return <article className="record-sheet" data-record-kind={record.kind}>
    <p className="record-id">Record {record.id} / {record.kind}</p>
    <h3>{record.title}</h3>
    {record.asset && <img src={record.asset.path} alt={record.asset.alt} />}
    <ul className="record-lines">{record.lines.map((line) => <li key={line}>{line}</li>)}</ul>
    <details><summary>Transcript</summary><p>{record.transcript}</p></details>
  </article>;
}

function sourceLabel(item: CaseView['evidence'][number], view: CaseView) {
  if (item.source === 'private') return 'Your private evidence';
  if (item.source === 'shared') return view.kind === 'practice' ? 'Practice share' : 'Community discovery';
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
    <p className="evidence-tally" aria-live="polite"><span><strong>{view.sharedCount}</strong> shared</span><span><strong>{view.archiveCount}</strong> by the archive</span></p>
    <div className="record-index" aria-label="Case records">
      {view.evidence.map((entry) => <button className="record-tab" type="button" key={entry.id}
        disabled={!entry.record} aria-pressed={entry.id === item?.id}
        onClick={() => { setSelected(entry.id); setSharePreview(false); setCopyState(''); }}>
        <strong>{entry.id}</strong><span>{sourceLabel(entry, view)}</span>
      </button>)}
    </div>
    {record && item ? <>
      <RecordSheet key={record.id} record={record} />
      {board && !view.reveal && <div className="actions">
        <button className="quiet" disabled={busy} aria-pressed={pin} onClick={() => void send({ kind: 'pin', id: record.id, enabled: !pin })}>{pin ? 'Unpin' : 'Pin to my board'}</button>
        <button className="quiet" disabled={busy} aria-pressed={suspect} onClick={() => void send({ kind: 'suspect', id: record.id, enabled: !suspect })}>{suspect ? 'Clear suspicion' : 'Mark suspicious'}</button>
        {item.source === 'private' && record.id === view.assignment &&
          <button disabled={busy} onClick={() => setSharePreview(true)}>Share evidence</button>}
      </div>}
      {sharePreview && item.source === 'private' && <section className="review-panel">
        <h3>Release Record {record.id}?</h3>
        <p>{view.kind === 'practice' ? 'This release will appear in your practice session.' : 'The complete record above will become visible to everyone on this case.'}</p>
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
    <p>Pinned {view.board?.pins.join(', ') || 'None'} · Suspicious {view.board?.suspects.join(', ') || 'None'}</p>
    <div className="compare-select">
      {([{ name: 'First record', value: left, set: setLeft }, { name: 'Second record', value: right, set: setRight }]).map((field) =>
        <label key={field.name}>{field.name}<select value={field.value} onChange={(event) => field.set(event.target.value)}>
          <option value="">Choose a record</option>{records.map((record) => <option key={record.id} value={record.id}>{record.id} · {record.title}</option>)}
        </select></label>)}
    </div>
    <div className="comparison">{first && <RecordSheet record={first} />}{second && second.id !== first?.id && <RecordSheet record={second} />}</div>
    {first && second && first.id !== second.id && !view.reveal && <button className="quiet" disabled={busy}
      onClick={() => void send({ kind: 'link', refs: [first.id, second.id], enabled: !linked })}>
      {linked ? 'Remove contradiction link' : 'Link as possible contradiction'}
    </button>}
    {!!view.board?.links.length && <ul aria-label="Saved contradiction links">{view.board.links.map(([a, b]) => <li key={a + b}>Record {a} and record {b}</li>)}</ul>}
  </>;
}

const emptyVerdict: Verdict = { lie: '', answers: {}, support: [] };

function VerdictForm({ view, send, busy, now, inspect }: { view: CaseView; send: Send; busy: boolean; now: number; inspect: () => void }) {
  const [draft, setDraft] = useState(view.draft ?? emptyVerdict);
  const [review, setReview] = useState(false);
  const [savedDraft, setSavedDraft] = useState<Verdict | undefined>(view.draft);
  const draftSaved = savedDraft === draft;
  const available = view.evidence.filter((entry) => entry.record);
  const ready = !!draft.lie && draft.support.length >= 2 && view.questions.every((question) => draft.answers[question.id]);
  if (view.locked) return <section className="review-panel"><h2>Verdict on file</h2>
    <p>{view.reveal ? 'Your verdict is locked. The reconstruction is open.' : `Your verdict is locked. Reveal in ${timeLeft(view.closesAt - now)}.`}</p>
    <div className="actions"><button className="quiet" onClick={inspect}>Review evidence</button>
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
      {available.filter(({ id }) => id !== draft.lie).map(({ id, record }) => <label className="choice" key={id}><input type="checkbox"
        checked={draft.support.includes(id)} disabled={!draft.support.includes(id) && draft.support.length >= 3}
        onChange={(event) => setDraft({ ...draft, support: event.target.checked ? [...draft.support, id] : draft.support.filter((other) => other !== id) })}
      />{id} · {record?.title}</label>)}
    </fieldset>
    {draftSaved && <p role="status">Draft saved. You can return to it on any device.</p>}
    {!review ? <div className="actions">
      <button className="quiet" disabled={busy} onClick={() => void send({ kind: 'draft', verdict: draft }).then((saved) => { if (saved) setSavedDraft(draft); })}>Save draft</button>
      <button disabled={busy || !ready} onClick={() => setReview(true)}>Review verdict</button>
    </div> : <section className="review-panel"><h3>Lock this verdict?</h3>
      <p>You selected Record {draft.lie} and cited {draft.support.join(', ')}. A locked verdict is final.</p>
      <ul>{view.questions.map((question) => <li key={question.id}>{question.options.find((option) => option.id === draft.answers[question.id])?.text}</li>)}</ul>
      <div className="actions"><button disabled={busy} onClick={() => void send({ kind: 'lock', verdict: draft, confirmed: true })}>Lock final verdict</button>
        <button className="quiet" onClick={() => setReview(false)}>Edit verdict</button></div>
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
    </div>
    {reveal.score && <section aria-label="Your verdict score">
      <p><strong>{reveal.score.total} / 100</strong></p>
      <ul className="score-detail"><li>Lie {reveal.score.lie}</li>
        <li>Reconstruction {reveal.score.reconstruction}</li><li>Support {reveal.score.support}</li></ul>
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
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    panel.current?.focus({ preventScroll: true });
  }, [tab, showReveal]);
  function open(next: Tab, record = '') {
    moveFocus.current = next !== tab || !!(view.reveal && showReveal);
    setFocusedRecord(record);
    setShowReveal(!view.reveal);
    setTab(next);
  }
  const remaining = view.nextArchiveAt ? Math.max(0, Math.ceil((view.nextArchiveAt - now) / 1000)) : undefined;
  const assigned = !!view.assignment;
  return <main className="investigation">
    <header className="case-header">
      <div className="brand-line"><img src="/brand/faultline-mark-dark.svg" width="28" height="28" alt="" /><span>Faultline</span></div>
      <p className="record-id">{view.kind === 'daily' ? `Daily case ${String(view.number).padStart(2, '0')}` : view.kind === 'practice' ? 'Practice case' : 'Collaboration test'}</p>
      <h1>{view.brief.title}</h1>
      <p>{view.kind === 'practice' ? 'The truth is revealed as soon as you lock your practice verdict.' :
        `Reveal ${new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(view.closesAt)}`}</p>
    </header>
    <nav className="section-nav" aria-label="Investigation">
      {(['Briefing', 'Evidence', 'My board', 'Verdict', 'Profile', 'Archive'] as const).map((name) =>
        <button className="quiet" key={name} aria-current={tab === name && !(view.reveal && showReveal) ? 'page' : undefined} disabled={!assigned && (name === 'My board' || name === 'Verdict')}
          onClick={() => open(name)}>{name}</button>)}
      {view.reveal && <button className="quiet" aria-current={showReveal ? 'page' : undefined} onClick={() => { moveFocus.current = !showReveal; setShowReveal(true); }}>Reveal</button>}
    </nav>
    <section className="case-body" ref={panel} tabIndex={-1} aria-label="Investigation panel">
      {error && <p role="alert">{error}</p>}
      {(assigned || view.kind !== 'practice') && remaining !== undefined && !view.reveal &&
        <p className="archive-note">Next archive release in {remaining < 90 ? `${remaining}s` : `${Math.ceil(remaining / 60)} min`}</p>}
      {view.reveal && showReveal ? <><Reveal reveal={view.reveal} inspect={(id) => open('Evidence', id)} />{view.kind === 'daily' && <aside className="archive-note">
        <p>New cases open at midnight UTC. Next daily reset in {timeLeft(86_400_000 - now % 86_400_000)}.</p>
        <button className="quiet" onClick={() => open('Archive')}>Browse the case archive</button>
      </aside>}</> : tab === 'Briefing' ? <>
        <h2>Incident briefing</h2><p className="lede">{view.brief.intro}</p>
        <p className="brief-identity">Five official records. Exactly one contains a lie.</p>
        <ul>{view.brief.facts.map((fact) => <li key={fact}>{fact}</li>)}</ul>
        {!assigned && !view.reveal && <>
          <ol className="first-steps"><li>Receive one private record.</li><li>Share and compare evidence.</li><li>Find the lie and file your verdict.</li></ol>
          {view.signedIn ? <button disabled={busy} onClick={() => void join().then((joined) => { if (joined) open('Evidence'); })}>Begin investigation</button>
            : <button type="button" onClick={() => showLoginPrompt()}>Sign in to receive evidence</button>}
        </>}
        {assigned && <button onClick={() => open('Evidence', view.assignment)}>Inspect Record {view.assignment}</button>}
        {view.kind !== 'practice' && <button className="quiet secondary" onClick={() => navigateTo(view.discussion)}>Reddit discussion</button>}
      </> : tab === 'Evidence' ? <EvidenceBoard key={focusedRecord} view={view} send={send} busy={busy} initialRecord={focusedRecord} /> :
        tab === 'My board' ? <PersonalBoard view={view} send={send} busy={busy} /> : tab === 'Verdict' ? <VerdictForm view={view} send={send} busy={busy} now={now} inspect={() => open('Evidence')} /> : <CaseExtras key={tab} panel={tab} signedIn={view.signedIn} />}
    </section>
  </main>;
}
