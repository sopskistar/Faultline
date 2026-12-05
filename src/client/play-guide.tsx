import { navigateTo } from '@devvit/web/client';
import { useRef } from 'react';
import type { CaseView } from '../shared/case';

export const practicePost = 'https://www.reddit.com/r/faultline_game_dev/comments/1ybo9x1/';

const steps = [
  ['Read the briefing', 'Learn what happened. One of the five official records contains a lie.'],
  ['Open your private record', 'You start with one record. Other players can start with different ones.'],
  ['Share and discover', 'Release yours to the case. Other players’ shares appear on the evidence desk. Scheduled Archive Releases fill in missing records.'],
  ['Compare the evidence', 'Put two records side by side in My board. Check whether their times or details can both be true.'],
  ['File your verdict', 'Pick the lie, explain what happened, and cite two or three records. Check your choices before locking.'],
  ['Watch the reconstruction', 'Return at the reveal time to see what happened. In practice, it opens as soon as you lock.'],
];

export function PlayGuide({ kind }: { kind: CaseView['kind'] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  return <>
    <button type="button" className="case-help" onClick={() => { dialog.current?.showModal(); title.current?.focus(); }}>How to play</button>
    <dialog ref={dialog} className="play-guide" aria-labelledby="play-guide-title" onClick={(event) => {
      if (event.target === event.currentTarget) event.currentTarget.close();
    }}>
      <div className="guide-inner">
        <h2 id="play-guide-title" ref={title} tabIndex={-1}>How to play</h2>
        <ol>{steps.map(([title, copy]) => <li key={title}><strong>{title}</strong><span>{copy}</span></li>)}</ol>
        <div className="actions">
          <button type="button" onClick={() => dialog.current?.close()}>Back to the case</button>
          {kind !== 'practice' && <button className="quiet" type="button" onClick={() => navigateTo(practicePost)}>Try practice</button>}
        </div>
      </div>
    </dialog>
  </>;
}
