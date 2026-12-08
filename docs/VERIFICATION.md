# Verification

Statuses are **VERIFIED** when tested successfully, **IMPLEMENTED** when code exists and testing remains, **BLOCKED** when external access or action is required, **DEFERRED** when intentionally postponed with reason, and **FAILED** when tested unsuccessfully.

| Check | Status | Evidence |
|---|---|---|
| Existing repository | VERIFIED | `git status --short --branch`, `git remote -v`, and `git log -5 --oneline` showed the original `main`, the intended GitHub origin and initial commit `962ee81` |
| GitHub origin and CLI authentication | VERIFIED | Network-enabled `git ls-remote origin HEAD`, `gh repo view`, and `gh auth status` confirmed the public repository, default branch and authenticated account |
| Supported Node.js | VERIFIED | `node -v` returned v24.22.2. [Reddit quickstart](https://developers.reddit.com/docs/quickstart) requires 24.18.0 or newer |
| Devvit registry version | VERIFIED | `npm view devvit version` returned 0.15.6 on 2026-12-02 |
| Official deadline | VERIFIED | December 8 at 18:00 PST. [Devpost dates](https://redditgameofday2026.devpost.com/details/dates) |
| Reddit CLI authentication and existing app association | VERIFIED | `npx devvit whoami` confirmed the owner-authorized account and `npx devvit list apps` returned its existing `faultline-game` registration |
| Devvit development installation | VERIFIED | `npx devvit playtest` reported Playtest ready for [r/faultline_game_dev](https://www.reddit.com/r/faultline_game_dev/?playtest=faultline-game) and version `v0.0.1.1` |
| Hosted post creation and installation storage | VERIFIED | Devvit logs showed the installation trigger completed Redis reservation, post creation and post mapping for [Faultline · Playtest](https://www.reddit.com/r/faultline_game_dev/comments/1yb947r/?playtest=faultline-game) |
| Listing route | VERIFIED | A signed-out HTTP request returned the [Devvit listing shell](https://developers.reddit.com/apps/faultline-game) with a header for the correct slug. Judge access to the game is a later verification item |
| Public source checkpoint | VERIFIED | GitHub accepted the Phase 0 checkpoint `44064a0` on `main`. The full master brief and private content are ignored |
| Faultline app icon export | VERIFIED | FFprobe confirmed PNG at 1024×1024. The rendered image was inspected locally |
| Local build and lint | VERIFIED | `npm run test:types`, `npm run lint -- --max-warnings 0`, and `npm run build` exited successfully. Built client HTML and CommonJS server match `devvit.json`. Published bundle directories contained no source maps |
| Local browser states | VERIFIED | Chromium checked seven viewport widths, keyboard focus, logo load and inline fit. Fixture responses exercised the saved, retry, signed-out and reload states under reduced-motion settings |
| Production dependency audit | VERIFIED | `npm audit --omit=dev` returned zero vulnerabilities after classifying the Devvit CLI as a development dependency |
| Full development dependency audit | FAILED | Full audit reported 15 advisories in the CLI and lint dependency trees, including four high. Reassess tooling updates before release |
| Live signed-in Interactive Post and persistent user marker | VERIFIED | On 2026-12-03 the owner reported opening the hosted [Faultline playtest](https://www.reddit.com/r/faultline_game_dev/comments/1yb947r/?playtest=faultline-game), saving the check-in while signed in, reloading the same Reddit post and reopening it. The app still displayed “Your check-in is saved.” This is an owner-observed test of the actual Reddit browser flow. |

## Local visual evidence

[Phone](../verification/phase-0/inline-390.png) · [Tablet](../verification/phase-0/inline-768.png) · [Desktop](../verification/phase-0/inline-1440.png) · [Expanded retry](../verification/phase-0/expanded-error-390.png) · [Expanded saved](../verification/phase-0/expanded-saved-390.png)

The captured UI is built Faultline client code. Expanded captures used a local fixture for API responses. They establish local presentation and do not establish Reddit or Redis behavior.

## Gameplay build, 2026-12-03

| Check | Status | Evidence |
|---|---|---|
| Case engine and private production pack | VERIFIED | `npm run cases:validate -- --production` accepted 15 production cases and one public practice case. Author-local reasoning notes reviewed each production case. Structural validation is separate from player playtesting |
| Automated gameplay and scheduling | VERIFIED | `npm test` passed 14 tests. They cover malformed content, balancing, concurrent assignment, repeat visits, private evidence, unique sharing, deadline and UTC boundaries, exact scoring proofs, repeat locks, profile eligibility, rank thresholds, interrupted streaks and practice isolation. Redis contention tests used the local transaction fixture |
| Built solution separation | VERIFIED | `npm run cases:client-check -- --production` inspected 11 browser artifacts against all 15 private cases and verified their IDs in the CommonJS server build. The private source pack and reasoning notes are ignored by Git |
| Local practice browser flow | VERIFIED | Playwright verified inline fit and keyboard focus at 320, 360, 390, 430, 768, 1024 and 1440 pixels. Chromium completed archive releases, a practice share, pinning, comparison and linking, draft reload, verdict locking, 100-point fixture reveal, scene navigation and reduced motion. It also verified at least 4.5:1 contrast for the sampled header, record, disabled-label and reveal text pairs. The practice test used actual service logic against a local fixture |
| Local visual review | VERIFIED | Inspected phone, tablet and desktop captures. Fixed a measured 2-pixel inline overflow and repeated the test. [Phone](../verification/game/launch-390.png) · [Tablet](../verification/game/launch-768.png) · [Desktop](../verification/game/launch-1440.png) · [Comparison](../verification/game/comparison-1440.png) |
| Gameplay Devvit playtest installation | VERIFIED | Devvit reported installed playtest v0.0.1.24 and subsequent v0.0.1.30. Hosted upgrade logs created [collaboration](https://www.reddit.com/r/faultline_game_dev/comments/1ybo9wx/?playtest=faultline-game) and [practice](https://www.reddit.com/r/faultline_game_dev/comments/1ybo9x1/?playtest=faultline-game) posts |
| Hosted scheduler entrypoint | VERIFIED | On 2026-12-03 at 15:15 UTC, the stable hosted app logged scheduled reconciliation as open with the original daily post ID `t3_1ybw7a2`. This verifies the recurring job and same-day post reuse. A UTC rollover and long-running recovery require hosted observation |
| Hosted two-account collaboration and practice reconstruction | BLOCKED | Requires a consenting independent user and a signed-in browser check. Owner has the hosted links and steps |
| Development advisory mitigation | VERIFIED | Reduced 15 reported development package entries to five using compatible lint, Git and WebSocket versions. Production audit returned zero. [Exposure and rationale](SECURITY.md) |
| Native flair and Journeys | DEFERRED | Built-in ranks cover the progression milestone. Native flair needs moderator consent. Journeys and its analytics are outside the hackathon-critical path |
| Submission video | BLOCKED | The storyboard, editable Remotion timeline and captions are ready. Genuine hosted product footage is required for the final MP4 |
| Stable development install | VERIFIED | `devvit upload --version 0.1.1` and `devvit install r/faultline_game_dev faultline-game@0.1.1` succeeded. `devvit list installs` confirmed the exact version after stopping the previous local playtest watchers. Private upload and explicit install of 0.1.2 also succeeded |
| First hosted daily post | VERIFIED | The stable installation reconciled the active calendar to [The Empty Frame](https://www.reddit.com/r/faultline_game_dev/comments/1ybw7a2/). The 0.1.2 upgrade retained the same post ID. A subsequent UTC rollover and verdict reveal still require observation |
| Public judge venue | BLOCKED | The Reddit API identified `r/faultline_game_dev` as private with two members. Owner authorization is needed to change its visibility or use a separate public subreddit. The Devvit Admin Helper app is installed |
| Clean public archive build | VERIFIED | Extracted `git archive` of gameplay commit `ee90edf` to a clean directory. With the existing dependency install, validation reported one practice case and no private cases. TypeScript, build and browser bundle inspection passed |
| Design tooling | VERIFIED | Hallmark initially flagged disabled controls and score formatting. After correction it reported zero floor failures. Impeccable reported zero source-scan findings and identified its static-only coverage. Manual Chromium screenshot review covers viewport fit and composition |
| Branded demo title clips | VERIFIED | Remotion rendered 5.0-second opening and 5.5-second closing. FFprobe confirmed H.264, 1920×1080 and 30 fps on both clips. FFmpeg decoded them successfully and representative frames were visually inspected. The rendered title clips contain no gameplay |

The production pack backup is the owner-local, Git-ignored archive `private/faultline-case-pack-2026-12-03.tar.gz`. The archive test passed and the file is readable and writable only by the owner account.

## Phase 6 checkpoint — 2026-12-04 UTC

| Check | Status | Actual evidence and remaining check |
|---|---|---|
| Hosted daily rollover | VERIFIED | Devvit platform logs show the scheduler reconciling `t3_1ybw7a2` at Dec 3 23:45:03 UTC, `t3_1yc9gra` at Dec 4 00:00:04 UTC and reusing the new ID at 00:15:14 UTC and subsequent intervals. The implementation closes verdict eligibility at 00:00:00 UTC. The log stream demonstrates a new mapping and repeated reuse. |
| Previous daily reveal and historical scores | BLOCKED | A signed-in Reddit participant must open the historical post, view its reconstruction and check its archive link and any score earned there. The hosted scheduler log does not show a player viewing a score. |
| Concurrent recovery and scheduled content | VERIFIED | Local tests now cover competing daily reservations, recovery when Reddit may have created a post without a confirmed response, future-only edition changes, and explicit authorization and invalid-move boundaries. Redis contention used a transaction fixture. |
| Multiplayer rehearsal and hosted practice | BLOCKED | Still awaiting genuine two-account observations and signed-in hosted practice reveal. [Browser steps](TWO_ACCOUNT_TEST.md) |
| Fifteen private production mysteries | VERIFIED | All 15 received individual adversarial desk reviews using the ground truth, competing explanations, each fragment alone and exact supporting proof. Five new editions strengthen timeline precision, identity, inference or contradiction wording. The validator checks 20 private editions across 15 case IDs and one public sample. An issued edition can still have a wording ambiguity and remains fixed for fair scoring. The revised edition is reserved for a future slot. The owner-local reasoning record and archive are in `private/`. Player difficulty has not been measured with independent participants. |
| Local screenshots | VERIFIED | Chromium captured the playable built UI using public practice content and controlled fixtures. Manually inspected phone launch, inspected evidence, desktop comparison, phone reconstruction and desktop waiting. [Exact paths and remaining hosted captures](SCREENSHOTS.md) |
| Production answers and credential history | VERIFIED | The client inspection checked 11 build artifacts against 20 private editions and confirmed server presence. The initial history scan across six reachable commits checked 111 story literals selected from transcripts and solutions, and returned no matches. A recognizable-token pattern scan returned zero. These are bounded checks, including local refs visible at the time. |
| Dependency audit | VERIFIED | Runtime dependency audit returned zero. Full audit returned one high and four low entries in the local CLI chain. [Advisories and exposure](SECURITY.md) |
| Public venue type and count | VERIFIED | The December 4 07:04:34 UTC hosted 0.1.3 upgrade read the subreddit as public with two members. An ordinary signed-in player still needs to verify playable judge access. [Exact access links](JUDGE_ACCESS.md) |
| Stable 0.1.3 installation | VERIFIED | Uploaded from `c412e08` and installed in place. The December 4 07:04:34 UTC upgrade retained the current daily post `t3_1yc9gra`. The Devvit listing responded over HTTPS. |
| Final demo | BLOCKED | Owner authorization and genuine hosted gameplay footage still required. Existing opening and closing clips are preserved. |

Signed-out Chromium hit Reddit’s network-security interstitial on the daily and practice post URLs. That result does not verify interactive access. The owner or an independent tester can complete the browser checks from a regular Reddit session.

## December 5 continuation

- **VERIFIED, owner-attested hosted assignment.** The owner confirmed that the two recordings used distinct signed-in Reddit accounts, including at least one ordinary non-moderator, on the same Lantern collaboration post, https://www.reddit.com/r/faultline_game_dev/comments/1yd31p6/. The reported PC view showed Record A, Caretaker’s morning memo, and the mobile view showed Record B, Window three sensor strip. Raw recordings were outside the workspace at recovery. The confirmation establishes ordinary-user access to that 0.1.3 collaboration post and different starting records. Assignment persistence, cross-account mutations and signed-in 0.1.4 UI review require separate evidence.
- **VERIFIED, additional hosted rollover.** The scheduler logged the December 4 post at 23:45:03 UTC, the December 5 interactive post `t3_1yd3bvu` at 00:00:03 UTC and its reuse at 00:15:03 UTC. The same log reports moderator creation of collaboration post `t3_1yd31p6` at 23:46:34 UTC.
- **BLOCKED, remaining signed-in checks.** Signed-in use of the upgraded interface, refresh and pre-share privacy, both share directions, unique counts, private board persistence and isolation, native Reddit discussion, independent locks, hosted practice reveal and December 3 reveal/archive are covered by [the participant protocol](TWO_ACCOUNT_TEST.md).

- **VERIFIED, local first-player flow.** All 20 gameplay tests passed. TypeScript, strict lint, production validation and build, and the client content scan passed. Chromium exercised seven inline widths, guidance open/reopen, keyboard dismissal and focus return, object-level record provenance, board comparison/linking, verdict review/lock, reveal and reduced motion. Rendered 390 and 1440 px layouts were inspected. Hallmark reported zero floor findings. Impeccable’s static pass flagged one inline-start border used for the private-record explainer. Manual review kept it as a brief evidence cue.
- **VERIFIED, Devvit installation.** CLI upload and explicit in-place install succeeded for 0.1.4. The install list independently confirmed `faultline-game@0.1.4` and the Admin Helper.

At 00:27:35 UTC the 0.1.4 upgrade log retained the December 5 post `t3_1yd3bvu` and reported the subreddit public with two members. The four existing post URLs returned HTTP 200. Those link checks do not establish signed-in gameplay. The fresh npm audit added an upstream glob advisory. See [security and applicability](SECURITY.md).

Signed-out Chromium on the 0.1.4 daily encountered Reddit’s network-security interstitial at both 390 px and 1440 px. No hosted UI screenshot was collected from that browser.

- **VERIFIED, player tutorial render.** The separate public-case tutorial has landscape and portrait MP4s. FFprobe measured 64.000 seconds for each. The landscape is 1920×1080 H.264 at 30 fps, and the portrait is 540×960 H.264 at 30 fps. Both contain stereo AAC narration at 48 kHz. The cut documents labeled local interactions and keeps actual verdict choices out of the review shot. [Deliverables](PLAYER_TUTORIAL.md)

## December 8 release verification

- Source recovered at `9817744`; the existing CLI confirmed version 0.1.4. Private upload and in-place install of 0.1.5 succeeded. The upgrade logged `t3_1yfilzm` at 09:16:17 UTC, identical to the 09:00 and 09:15 UTC scheduler reads. Reddit logged a public venue with two members at 09:16:18 UTC. No uninstall or Redis reset was performed.
- The Devvit listing returned HTTP 200. Reddit post requests reached the Reddit endpoint. Anonymous desktop and mobile Chromium encountered Reddit’s automated-request security challenge, which means these HTTP checks establish no interactive access. No attempt was made to bypass it. Real device screenshots and the ordinary-account 0.1.5 practice walkthrough require a signed-in human browser. The reported PC modal width cannot be attributed from the recording description alone. Devvit documents its expanded desktop view as a Reddit-controlled modal and mobile as fullscreen. The local game uses the viewport supplied to it.
- The previous hosted evidence stands. Two independent signed-in accounts, one ordinary, received A and B on the same collaboration post. The December 5 scheduler opened its new case at 00:00:03 UTC. The prior collaboration post is now beyond its private sharing window. Use one new rehearsal when the participants are ready.
- Chromium completed the local Lantern practice flow with late sharing after 80 seconds, four separate Archive Releases, private board and comparison, contradiction link, one-citation validation, saved draft reload, review, immutable lock, a 100/100 score and an immediate reconstruction. Verified inline widths 320–1920 and sampled reconstruction animation at three frames each at 1920, 1440, 1280, 768 and 390, plus reduced motion. Local profile and archive were fixture-driven. Sampled contrast and guide keyboard focus passed.
- TypeScript, strict lint, 20 automated tests, production build and client/server pack validation passed. The private pack contains 15 distinct production mysteries across 21 validated versions including practice and retained editions. The browser pack scan compared private cases against 11 client artifacts. See [security](SECURITY.md) for advisory reachability and the CLI-only fix.

### Fresh hosted two-account acceptance

The tester created one new collaboration test through the ordinary subreddit moderator menu. On two devices with two independent Reddit accounts, both accounts began the investigation, received different private evidence, and retained their respective assignments after refreshing. Both confirmed a share and could read the other account’s evidence. This is genuine tester-confirmed Reddit behavior. The exact unique count, repeated share behavior, board isolation, native comments, independent verdicts, and hosted score have separate acceptance criteria. [Fresh Reddit post](https://www.reddit.com/r/faultline_game_dev/comments/1yftjre/faultline_collaboration_test_the_lantern_at/)

### Cinematic dossier upgrade

The existing installation accepted Faultline 0.1.6 after the final Chromium pass. Confirmed SVG link, skip and replay controls, rendered objective score, and reduced-motion behavior. Nine viewport checks, TypeScript, strict lint, production build, and production client-pack scan passed. The app uses the same Redis structures and authored cases. [Design record](../DESIGN.md)

Authenticated Devvit logs independently corroborate creation of the fresh collaboration post `t3_1yftjre` at **09:49:42 UTC**. The 0.1.6 upgrade reconciled at **10:16:20 UTC** to the existing December 8 daily post `t3_1yfilzm`. The same log confirmed a public venue with two members, and the installation listing confirmed `v0.1.6`. These logs record the post creation and scheduler state. The two-way share and assignment persistence evidence comes from the signed-in tester’s direct confirmation.

### Final visual release, 0.1.8

The 0.1.7 installation included the prior Impeccable border correction, public Lantern location illustration, five-position investigation board, distinct record artifact icons, dark integrated navigation and incident timeline. Version 0.1.8 added a measured sensor display derived only from the authorized record text, a short case-opening and evidence-reveal motion, and a continuous player-created contradiction bracket. Both versions were uploaded and installed in place. `devvit list installs` independently reports `faultline-game` on `faultline_game_dev (v0.1.8)`. At 07:39:08 local CLI time, the hosted upgrade log reported `status: 'open', postId: 't3_1yfilzm'` and a public venue with two members. The previous daily mapping therefore survived the in-place upgrade. Redis player data was not deleted or migrated.

Local regression passed 20 automated tests, TypeScript, strict lint, production build, case validation (21 versions, 15 private mysteries) and the private-content client scan (12 artifacts). Chromium passed nine widths and the practice share, board, comparison, saved contradiction, draft, review, lock, reconstruction, and score flow against local service fixtures. The new board tile control was exercised. Full-size captures are in [`verification/final-visual-local/`](../verification/final-visual-local/); Playwright also recorded an approximately 80-second local walkthrough for visual QA. The same browser sampled reconstruction motion at 1920, 1440, 1280, 768 and 390 pixels; reduced motion disabled it. These are local results. A signed-in human still needs to inspect the new hosted artwork, board and reconstruction inside Reddit's actual desktop and phone shells. The earlier owner-confirmed two-account sharing results remain valid and were not repeated.
