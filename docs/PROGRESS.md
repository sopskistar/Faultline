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

## Phase 6 checkpoint — 2026-12-04 UTC

**Current phase.** Phase 6 is active. Preparation for Phase 7 is limited to access and documentation while the signed-in acceptance gates are open.

**Completed.** Audited the original 31 sections, reviewed all 15 private mysteries, added five future editions, created an owner-only case pack backup, and improved the collaboration rehearsal, recovery, waiting state, reveal citations and retry behavior. The two-account protocol is ready for a nontechnical volunteer. See [requirements](REQUIREMENTS_TRACEABILITY.md) and [access](JUDGE_ACCESS.md).

**Verified.** Hosted Reddit scheduler logs show the original post at 23:45:03 UTC on December 3, a new daily post at 00:00:04 UTC on December 4, and the same new ID during repeated scheduler runs. Twenty automated local tests passed. See [verification](VERIFICATION.md), [rendered captures](SCREENSHOTS.md), [security](SECURITY.md) and [judging review](JUDGING_REVIEW.md).

**Known limitations.** The hosted scheduler log does not establish player access to the historical reveal or individual scores. Two-account actions, hosted practice and actual Reddit phone/desktop visual QA are still pending. Reddit confirmed the venue is public with two members in the upgrade log. Ordinary-user gameplay remains unverified. Two direct advisories remain in the local CLI path, with zero runtime findings.

**Edition decision.** Keep issued instances and historical scoring pinned. Apply authored improvements only to future calendar entries. The private backup and per-case audit are under `private/` in this workspace. Copy the archive to an owner-controlled private backup location before moving workspaces.

**Baseline.** `12c1b54` is the Phase 6 input revision. Hosted 0.1.2 supplied the December 4 rollover evidence. Code checkpoint `c412e08` was pushed and installed in place as 0.1.3. At 07:04:34 UTC the upgrade reconciled to the existing December 4 post without creating another daily mapping.

**Next steps and owner actions.** Check Mod Mail for the public-status decision if needed. Invite one ordinary tester and run the [two-account test](TWO_ACCOUNT_TEST.md) with a fresh rehearsal post. Approve the tester through Mod Tools only if the community is private when they join. Open the prior daily and Archive while signed in, capture hosted desktop and mobile views privately, and return the actual results. Judge sign-off and a complete video require their separate approvals. Opening and closing clips are preserved.

## Phase 6 first-player continuation — December 5, 2026 UTC

**Recovered checkpoint.** The clean local and upstream starting revision was `aed0a44`. Devvit independently confirmed the existing developer account and installed version 0.1.3. The master brief, private pack and two backup archives, previous captures, official-demo source and opening and closing clips were preserved. The previous work had verified the first rollover and public subreddit status. The current official deadline is December 8 at 6 p.m. Pacific Standard Time, equivalent to December 9 at 3 a.m. WAT.

**Owner evidence.** The owner confirmed the PC and mobile recordings were two distinct accounts, including at least one ordinary non-moderator, on the same 0.1.3 Lantern collaboration post. The two assigned letters were A and B. Source files were not found in the intended private evidence directory. No other multiplayer test is inferred from the recordings.

**Implemented.** Briefing action grouping, replayable guide, progress and next-action rail, record provenance and archive explanation, desktop dossier composition, differentiated record treatments, comparison link indicator and detailed verdict receipt. Kept game state, scoring and Redis writes on the existing paths. Prepared a separate player tutorial edit and Start Here post for owner review.

**Next steps.** Run [the remaining owner and independent tester checks](TWO_ACCOUNT_TEST.md), capture the signed-in improved interface, and keep publishing subject to the separate tutorial-post, competition-demo and submission approvals.

**Hosted and local results.** The December 5 rollover opened at 00:00:03 UTC. Devvit confirmed 0.1.4 on the same installation. The 00:27:35 UTC upgrade kept the same daily post and confirmed public venue status. Twenty automated tests and seven-width Chromium testing passed. [Verification](VERIFICATION.md) · [security](SECURITY.md)

**Released source.** GitHub confirmed the onboarding and tutorial source push at `0ad89ba`. The deployed 0.1.4 program is the client code in this revision. The separate player tutorial passed landscape render verification. Its [handoff](PLAYER_TUTORIAL.md) includes a spoiler-safe review copy and subtitles.

## December 8 release checkpoint

Faultline 0.1.5 is installed in the original public judge venue. Fixed practice archive timing that hid the assigned record’s Share action, made provenance explicit, and surfaced the exact requirements for verdict review. Added personal reconstruction comparisons and closed-case verdict guidance. The same-day case mapping survived the upgrade. Local Chromium completes the practice loop. The final demo and tutorial use genuine local UI with labeled fixtures. See [December 8 verification](VERIFICATION.md), [requirements](REQUIREMENTS_TRACEABILITY.md), [submission copy](SUBMISSION.md), and [judge guide](JUDGE_GUIDE.md).

Hosted end-to-end sign-off requires an ordinary signed-in account and a fresh two-person rehearsal. The existing hosted assignment and scheduler evidence remains valid. The competition package is staged for the entrant to supply the public video link and submit. Tutorial publication remains approval-gated.

**Fresh collaboration acceptance.** Two Reddit accounts on separate devices retained different private records after refresh and shared in both directions on the new collaboration post. Captured and genuine hosted evidence retain separate labels. [Verification](VERIFICATION.md)

**Final UI upgrade.** Devvit accepted 0.1.6 in place. The browser gates passed for nine widths. The final demo’s gameplay remains labeled local, with separate annotations for the genuine hosted assignment persistence and two-way sharing result. The official competition cut and separate tutorials have distinct deliverables.
