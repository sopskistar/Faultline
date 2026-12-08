import { requestExpandedMode } from '@devvit/web/client';
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { CaseView } from '../shared/case';
import { requestCase } from './case-api';
import './styles.css';

export function Splash() {
  const [view, setView] = useState<CaseView | null>();
  useEffect(() => {
    const abort = new AbortController();
    void requestCase('state', undefined, abort.signal).then(setView).catch(() => {
      if (!abort.signal.aborted) setView(null);
    });
    return () => abort.abort();
  }, []);

  const hours = view ? Math.ceil((view.closesAt - view.now) / 3_600_000) : 0;
  const deadline = view && !view.reveal && view.closesAt
    ? hours > 1 ? ` · Reveals in ${hours}h` : ' · Reveals within the hour'
    : '';
  return <main className={view ? `case-cover theme-${view.brief.theme}${view.brief.title === 'The Lantern at Window Three' ? ' theme-lantern' : ''}` : 'dossier cover'}>
    <div className={view ? 'case-cover-copy' : 'cover-inner'}>
      <div className="wordmark">
        <img src={view ? '/brand/faultline-mark-dark.svg' : '/brand/faultline-mark.svg'} width="48" height="48" alt="" />
        {view ? <span>Faultline</span> : <h1>Faultline</h1>}
      </div>
      {view ? <>
        <h1>{view.brief.title}</h1>
        <p>{view.reveal ? 'The verdict is in. Open the dossier to see what happened.' : view.brief.intro}</p>
        <p className="cover-status">{view.kind === 'daily' ? `Case ${view.number} · ${view.sharedCount} of 5 shared` : view.kind === 'practice' ? 'Practice · 2 minutes' : 'Collaboration test'}{deadline}</p>
      </> : <p className="premise">Everyone has a piece of the truth. Nobody has the whole story.</p>}
      <button onClick={(event) => requestExpandedMode(event.nativeEvent, 'game')}>
        {view ? (view.reveal ? 'View reconstruction' : 'Investigate') : view === null ? 'Open playtest' : 'Open dossier'}
      </button>
    </div>
  </main>;
}

const root = document.getElementById('root');
if (root) createRoot(root).render(<Splash />);
