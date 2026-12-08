export type Evidence = {
  id: string;
  title: string;
  kind: string;
  lines: string[];
  transcript: string;
  asset?: { path: string; alt: string } | undefined;
};

export type CaseBrief = {
  id: string;
  version: number;
  title: string;
  intro: string;
  facts: string[];
  difficulty: 'standard' | 'challenging';
  minutes: number;
  theme: string;
  prompt: string;
};

export type VerdictQuestion = {
  id: string;
  text: string;
  options: { id: string; text: string }[];
};

export type Verdict = {
  lie: string;
  answers: Record<string, string>;
  support: string[];
};

export type Board = {
  pins: string[];
  suspects: string[];
  links: [string, string][];
};

export type Score = { lie: number; reconstruction: number; support: number; total: number };

export type CaseView = {
  brief: CaseBrief;
  kind: 'daily' | 'practice' | 'test';
  number: number;
  closesAt: number;
  now: number;
  signedIn: boolean;
  assignment?: string;
  sharedByYou?: boolean;
  evidence: { id: string; source: 'private' | 'shared' | 'archive' | 'locked'; record?: Evidence }[];
  sharedCount: number;
  archiveCount: number;
  nextArchiveAt?: number;
  questions: VerdictQuestion[];
  board?: Board;
  draft?: Verdict;
  locked?: boolean;
  discussion: string;
  reveal?: {
    lie: string;
    claim: string;
    explanation: string;
    scenes: { at: string; title: string; text: string; refs: string[] }[];
    score?: Score;
    answers?: { question: string; selected: string; correct: string; matched: boolean }[];
    support?: { selected: string[]; accepted: string[][] };
    aggregate?: { verdicts: number; solved: number };
  };
};

export type Profile = {
  points: number;
  completed: number;
  solved: number;
  current: number;
  longest: number;
  discoveries: number;
  rank: string;
};
