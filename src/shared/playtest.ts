export type PlaytestState = {
  signedIn: boolean;
  saved: boolean;
};

export type PlaytestResponse = PlaytestState | { error: string };
