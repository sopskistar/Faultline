# Devpost draft

**Faultline**
*Everyone has a piece of the truth. Nobody has the whole story.*

## Inspiration

Most daily puzzle games give everyone the same puzzle. Reddit communities are good at sharing different pieces of information, questioning assumptions, and building a story together. Faultline turns that behavior into the puzzle itself.

## What it does

Each daily mystery has five fictional records. One contains a materially false claim. Every player receives one persistent private record, then shares, compares, and discusses evidence in the real Reddit thread. Players independently lock a verdict and support it with evidence. The timed reconstruction explains exactly what happened and updates personal progression. Archive releases ensure a lone investigator can eventually see the complete evidence. An accelerated practice case provides the full loop in one sitting.

## How we built it

Faultline uses React, TypeScript, Vite, Hono, and the official Devvit Web SDK. Devvit provides Reddit identity, scheduling, and Redis. Case definitions and scoring run on the server. The client receives only evidence that it is eligible to show. The app never calls a live language model to decide whether an answer is correct.

## Challenges

The initial Vite build accepted source-relative paths for HTML entries, but the Devvit CLI validated them against its output directory. Using the official starter's output-relative names resolved both checks. Sharing and verdict submissions also needed retries that preserve one discovery and one verdict per eligible action. Low-population play needed a separate, clearly attributed archive mechanism.

## Accomplishments

The owner verified the signed-in Reddit persistence baseline. Devvit installed and verified the stable development build. The hosted daily flagship, collaboration test and practice posts exist. The private production queue passes structural validation. Tests exercise the case schema, assignment contention, privacy, evidence sharing, objective scoring, retries and practice isolation.

## What we learned

The heart of the design is making an initial discrepancy interesting while leaving the individual player with a reason to compare records. Server-authored release and reveal timing supports asynchronous participation without turning the latest comments into an answer key.

## What's next

Obtain independent regular-user evidence, verify the judge installation and public access, and complete the real-footage demo video. Native flair and Journeys are optional follow-up work.

## Submission checklist

| Asset | Status |
|---|---|
| Unique app link | [Faultline on Devvit](https://developers.reddit.com/apps/faultline-game) |
| Public source | [Existing GitHub repository](https://github.com/sopskistar/one-lie) |
| Reddit development venue | [Development subreddit](https://www.reddit.com/r/faultline_game_dev/?playtest=faultline-game) |
| Training | [Hosted practice post](https://www.reddit.com/r/faultline_game_dev/comments/1ybo9x1/?playtest=faultline-game) |
| Hosted daily flagship | [The Empty Frame](https://www.reddit.com/r/faultline_game_dev/comments/1ybw7a2/) |
| Public judge venue under 200 members | Hosted Reddit metadata confirmed public with two members on December 4. Await a regular-user gameplay check |
| Demo video | [Storyboard and real-footage shot list](VIDEO_STORYBOARD.md). Final footage and render pending |
| Final submission | Owner action before the official deadline |

Technologies include Reddit Devvit Web, Redis, React, TypeScript, Hono, Vite, Zod, Playwright, Remotion, and FFmpeg.

The current links, moderation steps and rules-described private option are in [Judge access](JUDGE_ACCESS.md). Release gates and individual acceptance requirements are in the [traceability matrix](REQUIREMENTS_TRACEABILITY.md). The complete video requires explicit owner authorization after hosted UI review.

The independent player-facing tutorial uses clearly labeled local gameplay and has its own [source and instructions](PLAYER_TUTORIAL.md). The [Start Here draft](START_HERE_DRAFT.md) awaits moderator approval. The competition demo remains separately gated and its opening and closing were kept.
