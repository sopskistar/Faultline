import { navigateTo } from '@devvit/web/client';
import { useEffect, useState } from 'react';
import type { Profile } from '../shared/case';

type ArchiveEntry = { date: string; title: string; postId: string };

export function AnimatedNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches ? value : 0);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const start = performance.now();
    let request = requestAnimationFrame(function tick(now) {
      const progress = preference.matches ? 1 : Math.min(1, (now - start) / 520);
      setDisplay(Math.round(value * (1 - (1 - progress) ** 3)));
      if (progress < 1) request = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(request);
  }, [value]);
  return <><span className="screen-reader-text">{value}</span><span aria-hidden="true">{display}</span></>;
}

export function CaseExtras({ panel, signedIn }: { panel: 'Profile' | 'Archive'; signedIn: boolean }) {
  const [state, setState] = useState<Profile | ArchiveEntry[]>();
  const [error, setError] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearError, setClearError] = useState('');
  const [clearing, setClearing] = useState(false);
  useEffect(() => {
    if (panel === 'Profile' && !signedIn) return;
    const controller = new AbortController();
    const endpoint = panel === 'Profile' ? '/api/case/profile' : '/api/archive';
    void fetch(endpoint, { signal: controller.signal }).then(async (response) => {
      if (!response.ok) throw Error('Unavailable');
      const data: { profile?: Profile; cases?: ArchiveEntry[] } = await response.json();
      setState(data.profile ?? data.cases);
    }).catch(() => {
      if (!controller.signal.aborted) setError('Reddit could not load this panel. Reopen it to try again.');
    });
    return () => controller.abort();
  }, [panel, signedIn]);

  if (error) return <p role="alert">{error}</p>;
  if (panel === 'Profile' && !signedIn) return <p>Sign in to view your investigator profile.</p>;
  if (!state) return <p role="status">Opening {panel.toLowerCase()}…</p>;
  if (Array.isArray(state)) return <><h2>Case archive</h2>
    {state.length ? <ul>{state.map((entry) => <li key={entry.postId}>
      <button className="quiet" onClick={() => navigateTo(`https://www.reddit.com/comments/${entry.postId.slice(3)}/`)}>{entry.title}</button> {entry.date}
    </li>)}</ul> : <p>Completed daily cases will appear here after their reveals.</p>}</>;
  async function clearProfile() {
    setClearing(true);
    setClearError('');
    try {
      const response = await fetch('/api/case/clear-profile', {
        method: 'POST', headers: { 'X-Faultline-Confirm': 'clear' }, signal: AbortSignal.timeout(12000),
      });
      if (!response.ok) {
        const result: { error?: string } = await response.json();
        throw Error(result.error ?? 'Profile could not be cleared.');
      }
      window.location.reload();
    } catch (failure) {
      setClearError(failure instanceof Error ? failure.message : 'Profile could not be cleared.');
      setClearing(false);
    }
  }
  return <><h2 className="profile-rank">{state.rank}</h2><dl className="profile-stats">
    {([
      ['Lifetime points', state.points], ['Cases completed', state.completed], ['Cases solved', state.solved],
      ['Current streak', state.current], ['Longest streak', state.longest], ['Evidence discoveries', state.discoveries],
    ] as const).map(([label, value]) => <div key={label}><dt>{label}</dt><dd><AnimatedNumber value={value} /></dd></div>)}
  </dl><p>Any valid daily verdict counts toward your streak. Practice and collaboration tests are separate.</p>
    {confirmClear ? <section className="review-panel"><h3>Delete investigation history?</h3>
      <p>Your assignments, investigation boards, verdicts and profile history will be erased in this community.</p>
      {clearError && <p role="alert">{clearError}</p>}
      <div className="actions"><button disabled={clearing} onClick={() => void clearProfile()}>Delete my history</button>
        <button className="quiet" disabled={clearing} onClick={() => setConfirmClear(false)}>Cancel</button></div>
    </section> : <button className="quiet" onClick={() => setConfirmClear(true)}>Manage my data</button>}
  </>;
}
