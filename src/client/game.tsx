import { useEffect, useRef, useState } from 'react';
import type { CaseView } from '../shared/case';
import { requestCase } from './case-api';
import { Investigation } from './investigation';
import { createRoot } from 'react-dom/client';
import type { PlaytestResponse, PlaytestState } from '../shared/playtest';
import './styles.css';

async function requestState(method: 'GET' | 'POST', signal?: AbortSignal): Promise<PlaytestState> {
  const timeout = AbortSignal.timeout(15_000);
  const response = await fetch('/api/playtest', {
    method,
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
  const state: PlaytestResponse = await response.json();
  if ('error' in state) throw new Error(state.error);
  if (!response.ok) throw new Error('The playtest is temporarily unavailable. Try again.');
  return state;
}

export function Playtest() {
  const [state, setState] = useState<PlaytestState>();
  const [error, setError] = useState('');
  const [pending, setPending] = useState(true);

  async function update(method: 'GET' | 'POST') {
    setPending(true);
    setError('');
    try {
      setState(await requestState(method));
    } catch {
      setError('The check-in could not be confirmed. Use Check again to see its latest status.');
    } finally {
      setPending(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    void requestState('GET', signal)
      .then(setState)
      .catch(() => {
        if (!signal.aborted) setError('The playtest is temporarily unavailable. Try again.');
      })
      .finally(() => {
        if (!signal.aborted) setPending(false);
      });
    return () => controller.abort();
  }, []);

  return (
    <main className="dossier">
      <h1>Playtest check-in</h1>
      <p>Save a check-in, then reopen this post to see if it’s still there.</p>
      <p role="status">
        {pending
          ? 'Checking the case file…'
          : state?.saved
            ? 'Your check-in is saved.'
            : state?.signedIn === false
              ? 'Sign in to Reddit to check in.'
              : state?.signedIn
                ? 'Ready for your first check-in.'
                : ''}
      </p>
      {error && <p role="alert">{error}</p>}
      {state?.signedIn && !state.saved && (
        <button type="button" disabled={pending} onClick={() => void update('POST')}>
          Save check-in
        </button>
      )}
      <button className="secondary" type="button" disabled={pending} onClick={() => void update('GET')}>
        Check again
      </button>
    </main>
  );
}

export function Game() {
  const [view, setView] = useState<CaseView | null>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [clock, setClock] = useState(() => Date.now());
  const [offset, setOffset] = useState(0);
  const generation = useRef(0);

  function accept(next: CaseView | null) {
    setView(next);
    if (next) setOffset(next.now - Date.now());
  }

  useEffect(() => {
    const controller = new AbortController();
    function refresh() {
      const revision = generation.current;
      void requestCase('state', undefined, controller.signal).then((next) => {
        if (!controller.signal.aborted && generation.current === revision && revision % 2 === 0) accept(next);
      }).catch(() => {
        if (!controller.signal.aborted) setError('Reddit could not load this case. Try again.');
      });
    }
    refresh();
    const polling = setInterval(() => { if (!document.hidden) refresh(); }, 7000);
    const timer = setInterval(() => setClock(Date.now()), 1000);
    return () => { controller.abort(); clearInterval(polling); clearInterval(timer); };
  }, []);

  async function act(action: 'join' | 'move', input?: object) {
    if (generation.current % 2) return false;
    generation.current++;
    setBusy(true);
    setError('');
    try {
      accept(await requestCase(action, input));
      return true;
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Reddit could not save that change.');
      return false;
    } finally {
      generation.current++;
      setBusy(false);
    }
  }

  if (view === null) return <Playtest />;
  if (!view) return <main className="dossier"><h1>Faultline</h1><p role="status">{error || 'Opening the dossier…'}</p>
    {error && <button onClick={() => void requestCase('state').then(accept).catch(() => setError('Reddit is still unavailable. Try again.'))}>Retry</button>}</main>;
  return <Investigation view={view} send={(input) => act('move', input)} join={() => act('join')} busy={busy} now={clock + offset} error={error} />;
}

const root = document.getElementById('root');
if (root) createRoot(root).render(<Game />);
