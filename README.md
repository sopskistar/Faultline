# Faultline

**Everyone has a piece of the truth. Nobody has the whole story.**

Faultline is a daily collaborative mystery game in development for Reddit Interactive Posts. Five fictional records describe the same incident. Every investigator starts with one private record, and one official record contains a lie. Reddit investigators share clues, compare contradictions, and independently submit a verdict.

## Developer playtest

This checkout currently provides a technical check-in post for verifying Reddit identity and storage. Gameplay availability and evidence are tracked in the project records.

1. Use Node.js 24.18.0 or newer. The project uses 24.22.2 locally.
2. Run `npm ci`, then `npm run login`. Approve the Reddit authorization in the browser on the machine running the CLI. Keep authorization codes and tokens private.
3. Run `npm exec -- devvit whoami` to verify the signed-in account.
4. Run `npm run playtest -- r/YOUR_TEST_SUBREDDIT`. Use a public subreddit that the account moderates with fewer than 200 members. Omitting the subreddit lets Devvit select or create a test subreddit.
5. In the subreddit's moderator app menu, choose **Create Faultline playtest post**. In the post choose **Open playtest**, save the check-in, and reopen the same post. The check-in should still be saved.

Run `npm run test:types`, `npm run lint`, and `npm run build` for local validation. Reddit sign-in, post creation, and Redis need a hosted playtest.

The technical playtest stores one private check-in marker per Reddit user and post in installation-scoped Redis for seven days. It is created only when **Save check-in** is pressed. Support and test feedback can be reported on the [issue tracker](https://github.com/sopskistar/one-lie/issues), with private account or authorization details omitted.

- [Product overview](PRODUCT.md)
- [Progress](docs/PROGRESS.md)
- [Verification](docs/VERIFICATION.md)
- [Architecture](ARCHITECTURE.md)

Faultline's source is MIT licensed. The adapted Devvit React starter files preserve the [Reddit BSD-3-Clause notice](docs/DEVVIT_STARTER_LICENSE.md).

**Five fragments. One lie. Find the faultline.** The Devvit application identifier is `faultline-game`.
