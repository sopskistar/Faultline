import type { CaseView } from '../shared/case';

export async function requestCase(action: 'state' | 'join' | 'move', input?: object, signal?: AbortSignal) {
  const timeout = AbortSignal.timeout(12000);
  const response = await fetch(`/api/case/${action}`, {
    method: action === 'state' ? 'GET' : 'POST',
    ...(input ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) } : {}),
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
  if (!response.headers.get('Content-Type')?.includes('json')) throw Error('Reddit could not load this case. Try again.');
  const result: { state?: CaseView | null; error?: string } = await response.json();
  if (!response.ok || result.state === undefined) throw Error(result.error ?? 'Reddit could not load this case. Try again.');
  return result.state;
}
