# Faultline

**Everyone has a piece of the truth. Nobody has the whole story.**

Faultline is a daily collaborative mystery for Reddit Interactive Posts. Five official records describe the same fictional incident. You start with one private record. Exactly one official record contains a false claim.

**Five fragments. One lie. Find the faultline.**

## How to play

1. Open a Faultline post in Reddit and choose **Investigate**. Sign in to receive a persistent, private evidence assignment.
2. Inspect your record and choose whether to share it. Unique shares appear on the community board. Labeled **Archive releases** make the remaining records available over time.
3. Pin records and compare them on **My board**. Mark suspicions and save possible contradiction links. Use the copyable record reference to discuss a clue in the native Reddit thread.
4. Name the false record, choose a reconstruction, and cite two or three records. Review and explicitly lock your verdict. A correct lie and reconstruction are worth 40 points each. An exact accepted proof set is worth 20 points.
5. Return at the reveal for the reconstruction, score, and community results. A valid locked daily verdict counts toward a UTC participation streak. Private progress appears in **Profile**.

The practice case releases a new record every 15 seconds and reveals the solution when you lock a verdict. It is a separate session with no daily progress or community ranking.

## Reddit links

- [Devvit app listing](https://developers.reddit.com/apps/faultline-game)
- [Development subreddit](https://www.reddit.com/r/faultline_game_dev/?playtest=faultline-game)
- [Hosted technical playtest](https://www.reddit.com/r/faultline_game_dev/comments/1yb947r/?playtest=faultline-game)
- [Hosted collaboration test](https://www.reddit.com/r/faultline_game_dev/comments/1ybo9wx/?playtest=faultline-game)
- [First hosted daily case](https://www.reddit.com/r/faultline_game_dev/comments/1ybw7a2/)
- [Hosted practice case](https://www.reddit.com/r/faultline_game_dev/comments/1ybo9x1/?playtest=faultline-game)

These links point into the private development venue. See the [judge guide](docs/JUDGE_GUIDE.md) for submission link status.

## Develop and install

Use Node.js 24.18.0 or newer. The local baseline uses 24.22.2.

```bash
npm ci
npm test
npm run test:types
npm run lint -- --max-warnings 0
npm run cases:validate
npm run build
npm run cases:client-check
```

For Chromium checks, install Playwright's Chromium if it is not already available, then run `npm run test:browser`. The browser test serves the actual built UI with local service fixtures. Reddit integration needs a hosted playtest.

For an authorized developer account, run `npm run login` and `npm exec -- devvit whoami`. Start `npm run playtest -- r/YOUR_TEST_SUBREDDIT` on a subreddit you moderate. The subreddit app menu can create a practice case or an isolated collaboration test. The daily calendar starts via its moderator action and needs the authorized private case pack. See [operations](docs/OPERATIONS.md) for supported upload and installation workflows.

See the [exact current Reddit links and access instructions](docs/JUDGE_ACCESS.md).

## Architecture and disclosure

React, TypeScript and Vite build the browser entrypoints. The Hono server runs on Devvit with installation-scoped Redis, Reddit identity and post context, and one scheduled reconciliation. Cases open at midnight UTC. The archive and reveal timing use that same server clock. Empty communities receive all daily evidence before filing closes.

Unreleased production content lives in the owner-local, Git-ignored case pack. The public repository includes the complete game engine and one intentionally public practice mystery. To build with the private pack, place the versions under `src/server/cases/generated/`, run `npm run cases:validate -- --production`, build, then run `npm run cases:client-check -- --production`. See [case authoring](docs/CASE_AUTHORING.md) and [architecture](ARCHITECTURE.md).

Faultline stores minimal Reddit identity and investigation data in the installation. Profile management supports erasure. Report issues without account or authorization details through the [GitHub issue tracker](https://github.com/sopskistar/one-lie/issues). See [data practices and limitations](docs/SECURITY.md) and [verification](docs/VERIFICATION.md).

Original project code uses MIT. Adapted starter files retain the [Reddit BSD-3-Clause notice](docs/DEVVIT_STARTER_LICENSE.md). See [asset credits](docs/ASSET_LICENSES.md).

New investigators can open **How to play** inside a case. The [player tutorial edit and storyboard](docs/PLAYER_TUTORIAL.md) cover the same flow using the public practice mystery.
