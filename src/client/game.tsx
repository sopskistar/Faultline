import { useEffect, useState } from 'react';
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

const root = document.getElementById('root');
if (root) createRoot(root).render(<Playtest />);
