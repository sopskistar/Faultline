# Progress

## Gameplay checkpoint — 2026-12-03

**Phase 0 exit gate VERIFIED.** The owner saved a check-in in a signed-in Reddit Interactive Post, refreshed the same post, and reopened the playtest. The app returned “Your check-in is saved.” This established authenticated server context and persistent Redis on Reddit. [Evidence](VERIFICATION.md)

**Completed.** Built the typed case engine, private production pack with The Empty Frame and 14 more cases, and a public practice mystery. Added persistent private evidence assignment, actual unique shares, evidence inspection and comparison, personal boards, native discussion navigation, drafts and locked verdicts, objective scoring, and a reconstruction. Added practice sandboxing, a versioned UTC calendar, moderator reconciliation, ranks, streaks, and an archive. Developed the Living Dossier interface, verified the output at seven widths, and prepared the judge guide, Devpost draft, and video assets.

**Actual verification.** TypeScript, strict lint, 14 local automated tests, the production case validation and browser bundle inspection passed. A Playwright browser run completed the practice flow against local service fixtures. The authenticated Devvit CLI installed the gameplay playtest and hosted logs confirmed creation of the collaboration and practice posts. Runtime dependencies reported zero advisories. Five entries remain in the CLI dependency path. [Verification](VERIFICATION.md) · [Security](SECURITY.md)

**Current phase.** Phases 1–5 have working implementation and local verification. Their signed-in, multi-account and scheduler acceptance checks carry into Phase 6. Stable private upload and install succeeded through 0.1.2. The stable onboarding created the first live daily post, which both the next upgrade and a scheduled reconciliation retained. Genuine footage and a public judge venue remain prerequisites to sign-off.

**Known limitations.** All local gameplay captures use the public practice case and fixture storage. Actual two-account behavior and the complete live daily closing/reveal cycle are outstanding. Reddit's API reports the development subreddit is private with two members. Phase 0 captures and the signed-in check-in do not establish those gameplay behaviors. Native flair and Journeys are deferred.

**Decisions.** Production cases stay in the owner-local ignored pack, the workshop footage concerns the public practice case, and a calendar locks each release to a specific version. A late first activation compresses its release window before midnight UTC. See [decisions](DECISIONS.md).

**Latest relevant Git baseline.** `0a36345` records the source and deployment evidence for the hosted 0.1.2 game. `ee90edf` is the source checkpoint for stable version 0.1.1. `f1dea39` recorded the hosted technical baseline and approved brand. Use `git log -1 --format='%h %s'` to identify the checked-out gameplay and verification snapshot.

**Next steps.** Confirm a public judge venue, receive the independent-account results and genuine footage, observe the next hosted daily boundary, and complete the video and judge-access sign-off.

**Owner actions.** Choose a public judge subreddit with fewer than 200 members or make the development subreddit public. Play the same [collaboration test](https://www.reddit.com/r/faultline_game_dev/comments/1ybo9wx/) with a consenting second Reddit account. Confirm distinct persistent evidence, one cross-account share, and native discussion. Record short clips if possible. Complete the [practice case](https://www.reddit.com/r/faultline_game_dev/comments/1ybo9x1/) through its reveal. Retain the private pack and the owner-local master brief before moving workspaces.

## Phase 0 checkpoint — 2026-12-02

**Completed.** Inspected the original checkout and tooling. Saved the full 31-section master brief and updated its branding to Faultline. Recorded official rules, competition references, architecture and exit gates. Adapted the official Devvit Web React starter inside the original repository. Implemented a private check-in marker and a moderator recovery menu. Added the approved brand and first original SVG mark. Confirmed the existing Devvit registration before starting a hosted playtest.

**Actual verification.** Devvit independently confirmed the authorized developer account and listed `faultline-game` under that account. The CLI reported Playtest ready for [r/faultline_game_dev](https://www.reddit.com/r/faultline_game_dev/?playtest=faultline-game), version `v0.0.1.1`. Local TypeScript, lint with zero warnings, and build passed. Playwright checked seven widths, keyboard focus, inline overflow, logo decoding, and failure, retry, signed-out and saved states with a mocked API. The runtime dependency audit returned zero advisories. See [verification](VERIFICATION.md).

**Outstanding.** Private evidence assignment, the flagship case, and the remaining gameplay phases follow the verified hosted baseline.

**Known limitations.** The available local captures demonstrate the technical screen with mock responses. Hosted player identity and persistence were subsequently verified by the owner. The development subreddit is for playtesting. Its public judge eligibility is unverified.

**Decisions.** The public repo and local path retain the original name. The privately stored brief contains the provisional flagship solution and is excluded from Git. Devvit identifies the existing app through `devvit.json` and the authenticated account. No initialization command was necessary. See [decisions](DECISIONS.md).

**Latest relevant Git checkpoint.** `44064a0` is the hosted playtest source baseline. GitHub confirmed the push to `main`. The Phase 0 work began at `962ee81`.

**Next steps.** Implement the typed case engine, audit the flagship mystery and verify distinct persistent evidence across two signed-in Reddit users.

**Owner actions.** The owner completed the hosted check-in. An independent tester is needed for the later multi-account checks.
