import type { Board, CaseView, Verdict } from '../../shared/case.ts';
import type { CaseDefinition } from '../cases/schema.ts';
import { releasePlan, scoreVerdict, validVerdict, type CaseInstance } from '../cases/engine.ts';
import { atomic } from '../storage/transactions.ts';
import { playerKey, postKey, readPlayer, type Player, type Store } from './players.ts';

type Community = { shared: string[]; verdicts: number; solved: number };
type Position = { postId: string; definition: CaseDefinition; instance: CaseInstance };
export type Move =
  | { kind: 'share' }
  | { kind: 'pin' | 'suspect'; id: string; enabled: boolean }
  | { kind: 'link'; refs: [string, string]; enabled: boolean }
  | { kind: 'draft' | 'lock'; verdict: Verdict };

const communityKey = (postId: string) => `${postKey(postId)}:community`;

async function readCommunity(store: Store, postId: string): Promise<Community> {
  const raw = await store.get(communityKey(postId));
  return raw ? JSON.parse(raw) : { shared: [], verdicts: 0, solved: 0 };
}

function confirmedReveal(instance: CaseInstance, player: Player | undefined, now: number) {
  return instance.kind === 'practice' ? !!player?.verdict : now >= instance.closesAt;
}

function projectEvidence(position: Position, player: Player | undefined, community: Community, now: number) {
  const { definition, instance } = position;
  const releasedAt = releasePlan(instance, player?.joinedAt);
  const revealed = confirmedReveal(instance, player, now);
  return definition.evidence.map((record, index): CaseView['evidence'][number] => {
    const availableAt = releasedAt[index];
    if (community.shared.includes(record.id) || (player?.practiceShared && player.assignment === record.id)) return { id: record.id, source: 'shared', record };
    if (instance.kind === 'practice' && !revealed && player?.assignment === record.id) return { id: record.id, source: 'private', record };
    if (revealed || (availableAt !== undefined && now >= availableAt)) return { id: record.id, source: 'archive', record };
    if (player?.assignment === record.id) return { id: record.id, source: 'private', record };
    return { id: record.id, source: 'locked' };
  });
}

export async function getView(store: Store, position: Position, userId: string | undefined, now: number): Promise<CaseView> {
  const { postId, definition, instance } = position;
  const [player, community] = await Promise.all([
    userId ? readPlayer(store, postId, userId) : undefined,
    readCommunity(store, postId),
  ]);
  const evidence = projectEvidence(position, player, community, now);
  const view: CaseView = {
    brief: definition.brief,
    kind: instance.kind,
    number: instance.number,
    closesAt: instance.closesAt,
    now,
    signedIn: !!userId,
    evidence,
    sharedCount: instance.kind === 'practice' ? Number(!!player?.practiceShared) : community.shared.length,
    archiveCount: evidence.filter((item) => item.source === 'archive').length,
    questions: definition.questions,
    discussion: `https://www.reddit.com/comments/${postId.slice(3)}/`,
  };
  const plan = releasePlan(instance, player?.joinedAt);
  const nextArchiveAt = Math.min(...plan.filter((at, index) => at > now && evidence[index]?.source === 'locked'));
  if (Number.isFinite(nextArchiveAt)) view.nextArchiveAt = nextArchiveAt;
  if (player) {
    view.assignment = player.assignment;
    view.sharedByYou = !!(player.discovery || player.practiceShared);
    view.board = player.board;
    view.locked = !!player.verdict;
    if (player.draft) view.draft = player.draft;
  }
  if (confirmedReveal(instance, player, now)) {
    const { solution } = definition;
    view.reveal = { lie: solution.lie, claim: solution.claim, explanation: solution.explanation, scenes: solution.scenes };
    if (player?.verdict && player.score) {
      view.reveal.score = player.score;
      view.reveal.answers = definition.questions.map(({ id, text, options }) => ({
        question: text,
        selected: options.find((option) => option.id === player.verdict?.answers[id])?.text ?? '',
        correct: options.find((option) => option.id === solution.answers[id])?.text ?? '',
        matched: player.verdict?.answers[id] === solution.answers[id],
      }));
      view.reveal.support = { selected: player.verdict.support, accepted: solution.support };
    }
    if (instance.kind !== 'practice') view.reveal.aggregate = { verdicts: community.verdicts, solved: community.solved };
  }
  return view;
}

function updateBoard(board: Board, move: Extract<Move, { enabled: boolean }>) {
  if (move.kind === 'link') {
    const [left, right] = move.refs[0] < move.refs[1] ? move.refs : [move.refs[1], move.refs[0]];
    const matches = board.links.some(([a, b]) => a === left && b === right);
    if (move.enabled && !matches) board.links.push([left, right]);
    if (!move.enabled && matches) board.links = board.links.filter(([a, b]) => a !== left || b !== right);
    return;
  }
  const field = move.kind === 'pin' ? 'pins' : 'suspects';
  if (move.enabled && !board[field].includes(move.id)) board[field].push(move.id);
  if (!move.enabled) board[field] = board[field].filter((id) => id !== move.id);
}

export async function applyMove(store: Store, position: Position, userId: string, move: Move, now: () => number) {
  const { postId, definition, instance } = position;
  const userKey = playerKey(userId);
  const sharedKey = communityKey(postId);
  const touchesCommunity = (move.kind === 'share' && instance.kind !== 'practice') || (move.kind === 'lock' && instance.kind !== 'practice');
  return atomic<string | undefined>(store, touchesCommunity ? [userKey, sharedKey] : [userKey], async () => {
    const [player, community] = await Promise.all([readPlayer(store, postId, userId), readCommunity(store, postId)]);
    const at = now();
    if (!player) return { value: 'Start the investigation first.' };
    if (move.kind === 'lock' && player.verdict) {
      const previous = player.verdict;
      const same = previous.lie === move.verdict.lie
        && [...previous.support].sort().join() === [...move.verdict.support].sort().join()
        && definition.questions.every(({ id }) => previous.answers[id] === move.verdict.answers[id]);
      return { value: same ? undefined : 'This verdict is already locked.' };
    }
    if (confirmedReveal(instance, player, at)) return { value: 'This case has closed.' };

    const evidence = projectEvidence(position, player, community, at);
    const available = new Set(evidence.filter((item) => item.record).map((item) => item.id));
    if (move.kind === 'share') {
      if (community.shared.includes(player.assignment) || player.practiceShared) return { value: undefined };
      if (evidence.find((item) => item.id === player.assignment)?.source === 'archive') return { value: 'The archive already released this record.' };
      if (instance.kind === 'practice') {
        player.practiceShared = true;
      } else {
        community.shared.push(player.assignment);
        player.discovery = true;
      }
    } else if (move.kind === 'draft' || move.kind === 'lock') {
      const verdict = move.verdict;
      const draftIsSafe = (!verdict.lie || available.has(verdict.lie))
        && verdict.support.every((id) => available.has(id))
        && Object.entries(verdict.answers).every(([key, value]) => definition.questions.some(
          (question) => question.id === key && question.options.some((option) => option.id === value),
        ));
      if (player.verdict) return { value: 'This verdict is already locked.' };
      if (!draftIsSafe || (move.kind === 'lock' && !validVerdict(definition, verdict, available))) {
        return { value: 'Use available evidence and fill in every verdict field before locking.' };
      }
      player.draft = verdict;
      if (move.kind === 'lock') {
        player.verdict = verdict;
        player.score = scoreVerdict(definition, verdict);
        if (instance.kind !== 'practice') {
          community.verdicts++;
          if (player.score.lie === 40 && player.score.reconstruction === 40) community.solved++;
        }
      }
    } else if ('enabled' in move) {
      const ids = move.kind === 'link' ? move.refs : [move.id];
      if (new Set(ids).size !== ids.length || ids.some((id) => !available.has(id))) return { value: 'Choose distinct, available evidence.' };
      updateBoard(player.board, move);
    }
    if (instance.kind !== 'practice' && now() >= instance.closesAt) return { value: 'This case has closed.' };
    return {
      value: undefined,
      async write(tx) {
        await tx.hSet(userKey, { [postId]: JSON.stringify(player) });
        if (touchesCommunity) await tx.set(sharedKey, JSON.stringify(community));
      },
    };
  });
}
