# Faultline · Devpost submission copy

**Project name** — Faultline
**Tagline** — Five fragments. One lie. Find the faultline.
**Short pitch** — A daily Reddit detective game where different players start with different pieces of evidence. Share clues in the community, build a private theory, and find the one official record that lies.

**Current playable build** — Faultline 0.1.8 is installed in the existing public r/faultline_game_dev subreddit. The updated Lantern practice case includes original location art, visually distinct authorized evidence artifacts, an interactive five-position board, and a navigable reconstruction timeline. The gallery images were captured from the actual 0.1.8 client in Chromium with local game-service fixtures; they are not authenticated Reddit-session screenshots. The two-account hosted sharing result below is a separate tester-confirmed observation.

## Inspiration

In most daily puzzles, everyone starts with the same information. In Reddit discussions, someone usually notices a detail the rest of the thread missed. Faultline turns that exchange into the game itself.

## What it does

Each day brings a fictional incident told through five official records. One contains a lie. Two investigators can start with different private records, so sharing changes what the rest of the community can read. Investigators compare clues on their personal boards, discuss theories in the original Reddit thread, and independently lock a verdict supported by evidence. The midnight UTC reconstruction explains the lie and scores each verdict. Scheduled Archive Releases keep quieter cases solvable. The practice case runs the complete loop in one sitting.

## How we built it

The game runs inside a Reddit Interactive Post using Devvit Web, React, TypeScript, Vite, Hono, and Zod. Devvit supplies Reddit identity, post context, scheduled reconciliation, and installation-scoped Redis. The server authorizes evidence, keeps boards and verdicts private, and computes scores from case-authored proof sets.

## Challenges we ran into

An asynchronous game must work for a crowd and for one person arriving at a quiet hour. The archive fills gaps without misattributing automated releases. The verdict flow also has to survive retries and enforce the same deadline for every investigator. Redis transactions protect unique shares, immutable verdicts, and the daily post reservation.

## Accomplishments we’re proud of

Two signed-in Reddit accounts on separate devices kept different private records after refreshing the same hosted post. Both shared their record, and each could read the other’s share. An earlier hosted check established ordinary non-moderator access. Reddit’s scheduled task opened the December 5 case at 00:00:03 UTC, and installation upgrades retained the active case mapping. The practice loop was exercised in Chromium through evidence sharing, comparison, lock, reconstruction and 100/100 scoring. Local and hosted evidence are recorded separately. [Verification](https://github.com/sopskistar/one-lie/blob/main/docs/VERIFICATION.md)

## What we learned

An interesting private clue creates a reason to talk. Clear attribution and actionable verdict guidance let a new investigator understand where evidence came from and what they still need to decide.

## What’s next

Expand the authored mystery calendar and build out more original record illustrations. Run longer community playtests to learn when archive releases best support conversation across time zones.

**Built with** — Reddit Devvit Web, Interactive Posts, Reddit native comments, Devvit Redis and Scheduler, React, TypeScript, Hono, Zod, Vite, Playwright. The video uses Remotion and FFmpeg.

**Development disclosure** — AI assistance supported implementation, editorial work, and narration. Browser fixture identities in the video are displayed as local test identities.

## Links to paste

| Item | Link |
|---|---|
| Reddit app listing | https://developers.reddit.com/apps/faultline-game |
| Public subreddit | https://www.reddit.com/r/faultline_game_dev/ |
| Playable practice demo post | https://www.reddit.com/r/faultline_game_dev/comments/1ybo9x1/ |
| December 8 daily | https://www.reddit.com/r/faultline_game_dev/comments/1yfilzm/ |
| Latest daily navigation | https://www.reddit.com/r/faultline_game_dev/new/ |
| Historical daily | https://www.reddit.com/r/faultline_game_dev/comments/1ybw7a2/ |
| Verified hosted collaboration | https://www.reddit.com/r/faultline_game_dev/comments/1yftjre/faultline_collaboration_test_the_lantern_at/ |
| Public source repository | https://github.com/sopskistar/one-lie |
| Optional public demo URL | Paste the public URL after uploading `Faultline-Official-Hackathon-Demo.mp4` to an allowed video host. |

## Final checklist

- Open Devpost with the entrant account, review eligibility and disclosure prompts, and use the fields shown by the signed-in form. The sign-in gate prevented inspection of the actual entrant form.
- Submit the English description, unique Devvit app link, subreddit, and playable post. The detailed README is in the app root. Add GitHub if the form offers a repository field.
- Add the official demo if desired. Devpost asks for under one minute and a publicly visible YouTube, Vimeo, Facebook Video, or Youku URL. Do the ordinary-account practice check and keep the game freely accessible through December 16 at 6 p.m. PST.
- Attach the logo, thumbnail and gameplay screenshots where offered. Use the judge guide to lead reviewers into practice. Target Best Daily Game. Special awards have separate eligibility rules.
- Submit by **Tuesday, December 8, 2026 at 6 p.m. PST / 9 p.m. EST / December 9 at 02:00 UTC**. [Official rules](https://redditgameofday2026.devpost.com/rules) · [Submission form](https://redditgameofday2026.devpost.com/submissions/new)
