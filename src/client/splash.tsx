import { requestExpandedMode } from '@devvit/web/client';
import { createRoot } from 'react-dom/client';
import './styles.css';

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <main className="dossier cover">
      <div className="cover-inner">
        <div className="wordmark">
          <img src="/brand/faultline-mark.svg" width="48" height="48" alt="" />
          <h1>Faultline</h1>
        </div>
        <p className="premise">Everyone has a piece of the truth. Nobody has the whole story.</p>
        <button onClick={(event) => requestExpandedMode(event.nativeEvent, 'game')}>
          Open playtest
        </button>
      </div>
    </main>,
  );
}
