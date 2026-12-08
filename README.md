# Faultline

**Five fragments. One lie. Find the faultline.**

Faultline is a daily detective game inside Reddit Interactive Posts. Five official records describe the same fictional incident, and one contains a false claim. Investigators start with different private clues. The thread becomes a place to trade evidence and test theories, while each investigator files a private verdict.

[Play the two-minute practice](https://www.reddit.com/r/faultline_game_dev/comments/1ybo9x1/) · [Find the latest daily case](https://www.reddit.com/r/faultline_game_dev/new/) · [Devvit listing](https://developers.reddit.com/apps/faultline-game)

![Two actual practice records compared on the interactive investigation board](verification/final-visual-local/contradiction-link-1440.png)

The Lantern practice case now opens over original, non-evidentiary location art. On the board, five case positions show only records the player is authorized to read. A player can select two positions, pin records, mark suspicions, and draw a private contradiction link. The case reveal advances through the authored incident timeline. [See local gameplay captures](docs/SCREENSHOTS.md)

## Play a case

1. Sign in to Reddit and press **Investigate → Begin investigation** to receive your persistent private record.
2. Read it, then choose **Share evidence → Confirm share** when ready. **Evidence** marks your shares, other investigators’ shares, and scheduled Archive Releases separately. Use the native Reddit thread for discussion.
3. Open **My board** to pin clues, mark suspicions, compare records, and save contradiction links privately.
4. In **Verdict**, choose the lie, answer what happened, and cite two or three other records. The form tells you what’s missing. Choose **Review verdict → Lock final verdict** to submit.
5. When the case reveals, choose **Play timeline** or step through it yourself. Your score awards up to 40 points for the lie, 40 for reconstructing the incident, and 20 for an accepted proof set. Open **Profile** for your investigator rank and UTC participation streak, or **Archive** for prior cases.

Practice uses a public sample mystery, accelerated archive assistance, and an immediate reconstruction and score. A practice share stays in your own session. Daily mysteries reveal at midnight UTC as the next case opens. [Historical case](https://www.reddit.com/r/faultline_game_dev/comments/1ybw7a2/) · [Player tutorial](docs/PLAYER_TUTORIAL.md) · [Competition demo source and rebuild](docs/VIDEO_STORYBOARD.md)

## How it works

| Layer | Implementation |
|---|---|
| Game UI | React, TypeScript and Vite, with distinct inline and expanded Devvit entrypoints |
| Platform | Reddit Devvit Web supplies trusted Reddit identity, Interactive Post context, native discussion, and scheduled work |
| Game services | Hono and Zod validate inputs, project eligible evidence, and score authored verdicts deterministically |
| Persistence | Installation-scoped Redis stores issued case versions, player assignments, boards, verdicts, and the UTC calendar. Optimistic transactions keep concurrent updates consistent |
| Daily lifecycle | A scheduled reconciliation opens and reuses one post for the current UTC date. Previous posts remain linked from the archive |

Case definitions and scoring stay server-side. The server filters every record and gates live answers until the reveal. The repository includes the practice definition and game engine. Private daily content stays in a Git-ignored server pack. [Architecture](ARCHITECTURE.md) · [Security and data practices](docs/SECURITY.md)

## Develop and verify

Use Node.js 24.18.0 or newer. From the repository root:

```bash
npm ci
npm test
npm run test:types
npm run lint -- --max-warnings=0
npm run cases:validate
npm run build
npm run cases:client-check
npx playwright install chromium
npm run test:browser
```

Playwright runs the actual built UI with local service fixtures. For Reddit integration, use `npm run login` and `npm run playtest -- r/YOUR_TEST_SUBREDDIT` on a community you moderate. The subreddit menu can issue a practice post or a collaboration rehearsal. The daily calendar requires an authorized case pack. [Operations](docs/OPERATIONS.md) · [Case authoring](docs/CASE_AUTHORING.md) · [Local and hosted verification](docs/VERIFICATION.md)

## Current limits

Sign-in is required to receive evidence and save play. Reddit controls the dimensions of its post and expanded shells. The first rollout has a finite authored calendar. Ranks are displayed in the game. In a fresh hosted test, two Reddit accounts retained different private records across refresh and shared evidence both ways. The submission footage shows the local UI and reports the hosted result separately. [Hosted collaboration post](https://www.reddit.com/r/faultline_game_dev/comments/1yftjre/faultline_collaboration_test_the_lantern_at/) · [Verification](docs/VERIFICATION.md)

Original code is MIT. Adapted starter code retains Reddit's BSD-3-Clause notice. AI assistance supported implementation, editing, and narration. Test identities used in local recordings are labeled. [Starter notice](docs/DEVVIT_STARTER_LICENSE.md) · [Asset credits](docs/ASSET_LICENSES.md)
