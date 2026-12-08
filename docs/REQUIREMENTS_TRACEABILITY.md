# Requirements traceability

Scope is the owner-local 31-section master brief and the December 4 Phase 6 continuation. **VERIFIED** identifies evidence at its stated scope. **IMPLEMENTED** means the code exists and the remaining acceptance check is listed. **BLOCKED** means outside evidence or authorization is needed. **DEFERRED** applies to disclosed optional or gated work. **FAILED** identifies an observed unsuccessful check. A local fixture never establishes a live Reddit result.

## Gameplay and product acceptance

| Requirement and brief section | Implementation | Status | Automated or local evidence | Actual Reddit evidence, gap and corrective action |
|---|---|---|---|---|
| Daily installable Interactive Posts, public case title, incident summary and launch (§§1, 6, 7, 17A–C) | `devvit.json`, `src/client/splash.tsx`, `src/client/investigation.tsx` | IMPLEMENTED | Browser layout and fixture launch checks | Hosted daily and practice posts exist. Owner confirmed signed-in technical launch. Independent game launch and hosted desktop/mobile screenshots pending |
| Art, current case number, evidence progress and reveal deadline (§§7, 17A) | `splash.tsx`, `styles.css`, `public/case-art` | IMPLEMENTED | Browser cover and layout checks | Museum has original cover art. Other themes still use the branded type-led cover. Capture the real hosted cover before sign-off |
| Exactly one materially false official record, uniquely defensible outcome (§§4–9, 30) | Private case pack, `src/server/cases/schema.ts`, private adversarial notes | IMPLEMENTED | Schema and manual logical audit. Revised cases versioned | Executed cases retain their original edition. Obtain genuine independent reasoning on hosted cases |
| Persistent, asymmetric and balanced first assignments (§§6–7, 11, 15) | `src/server/services/players.ts`, Redis transactions | IMPLEMENTED | Five distinct concurrent initial assignments and no reroll in fixture | Owner proved hosted Redis on technical check-in. Two signed-in game accounts must demonstrate distinct letters and persistence |
| Private evidence access, cross-user isolation, public case metadata (§§7, 16) | `services/game.ts`, `routes/cases.ts`, trusted Devvit context | IMPLEMENTED | Tests cover anonymous view, unavailable records and isolated user board | Test both accounts before and after sharing. Never record another user’s board in public artifacts |
| Evidence inspection, large readable records, accessible transcripts and supported formats (§§7, 9, 17D) | `RecordSheet`, case schema, artifact CSS | IMPLEMENTED | Browser comparison and transcription views inspected. Schema requires transcripts | Most production records are textual facsimiles, including captions for photo items. Hosted visual and device review pending |
| Community evidence release, shared origin, counts, duplicate handling (§§6–7, 10, 17E) | `applyMove`, evidence projection, `EvidenceBoard` | IMPLEMENTED | Concurrent repeated share and uniqueness tested | Two users must observe the other’s release and stable count |
| Transparent Archive Release and low-population route (§§6, 10, 17E) | `releasePlan`, `projectEvidence`, `nextArchiveAt` | IMPLEMENTED | Daily timing, solo full release, accelerated practice and rehearsal tests | Observe a hosted solo case and check shared and archive origin labels |
| Private board, pins and suspicion toggles (§§6–7, 17F) | `Player.board`, `updateBoard`, `PersonalBoard` | IMPLEMENTED | Local persistence and isolated profile fixtures | Verify board remains private after both players reopen |
| Side-by-side or stacked comparison and contradiction links (§§7, 17F, 19) | `PersonalBoard`, comparison CSS | IMPLEMENTED | Desktop and mobile fixture captures, pin and link test | Compare two actual shared records in Reddit |
| Structured evidence references and native discussion (§§7, 11, 17G) | `EvidenceBoard` reference copy/fallback and `navigateTo`, reveal links | IMPLEMENTED | Browser UI inspection and local evidence link checks | Confirm actual Reddit post/comments destination and copy fallback in at least one signed-in browser |
| Compliant manual comment sharing (§§7, 11) | Copyable reference plus native Reddit navigation | IMPLEMENTED | Manual workflow inspection | Users enter and submit their own comments. Optional consented reference comment during playtest |
| Structured verdict with lie, reconstruction and reference choices (§§6–7, 17H) | `VerdictForm`, `move-schema.ts`, `validVerdict` | IMPLEMENTED | Invalid actions, forged fields, duplicate supporting refs, draft and correct verdict locally tested | Both testers independently submit valid verdicts |
| Lock confirmation, waiting state, immutable result and deadline (§§7, 17H–I) | `VerdictForm`, `applyMove`, deadline and transaction checks | IMPLEMENTED | At-deadline rejection, same-lock idempotency, changed-lock rejection and fixture waiting | Refresh both hosted verdicts. Verify lock and absence of edit controls |
| Objective 40/40/20 scoring and accepted proof sets (§§7, 9, 12) | `scoreVerdict`, case definitions | IMPLEMENTED | Correct, incorrect, partial and indiscriminate proof cases | Confirm known practice score and true daily results after reveal |
| Timed, factual animated reconstruction with record citations (§§6–7, 17J, 18) | `Reveal`, CSS motion, server-gated solution | IMPLEMENTED | Browser reconstruction, reduced motion and explicit scene checks | Hosted practice walkthrough and prior completed daily reveal are pending. Active case solutions excluded from public captures |
| Aggregate results, post-reveal next case and return cue (§§7, 12, 17J) | `getView`, reveal aggregate, archive, UTC return copy | IMPLEMENTED | Aggregate remains hidden before closure and identical across repeat reads in fixture | Current return cue identifies midnight UTC. No personalized reminder. Confirm player results on historical post |
| Personal scores, streaks, ranks and discoverer statistics (§§6, 12, 17K) | `services/profiles.ts`, `CaseExtras` | IMPLEMENTED | Thresholds, incorrect verdict, gaps, practice exclusion and date tests | Verify real hosted profile and practice separation with a signed-in tester |
| Case archive and historical score persistence (§§7, 13, 17L) | `daily.ts`, `daily-posts.ts`, archive API, retained editions | IMPLEMENTED | Historical pinning, mapping repair and current/archive filters tested locally | UTC rollover reused the previous case until midnight. Open prior post and Archive in signed-in Reddit and verify historical results where present |
| Single-player practice, immediate reconstruction, no rankings impact (§§6, 10, 17M) | Public practice definition, rehearsal/practice state, profiles filter | IMPLEMENTED | Full local browser fixture and two-person practice isolation tests | Hosted practice post exists. Complete live practice from join through 100/100 and verify profile unchanged |
| Moderator-only creation and reconciliation (§§13, 17N) | `index.ts` menu handlers, `moderation.ts` | IMPLEMENTED | Trusted-context helper tests missing user, wrong subreddit and access without post grant | Privileged technical bootstrap verified. Independent tester checks normal menu has no moderator actions |
| UTC scheduling, scheduler ownership and post reuse (§13) | `devvit.json` cron, `daily.ts`, `daily-posts.ts` | VERIFIED | Tests for delayed slot selection, concurrency, duplicate runs and ambiguous-submit recovery | UTC timestamped log switched IDs at 00:00:04 and continued reusing the new one. Check previous verdict/reveal UI with owner |
| Future edits, reinstallation and content history (§§9, 13, 15) | `catalog.ts`, `refreshFutureVersions`, versioned post mappings | IMPLEMENTED | Test preserves past and current dates and updates only higher future versions | Version 0.1.3 retained the current daily mapping during upgrade. Verify the revised editions as their future UTC dates open. Keep prior editions |
| Scheduling failure and exhausted queue (§§13, 20) | `reconcileDailyPost`, calendar exhaustion status | IMPLEMENTED | Simulated ambiguous submission and recovery without doubling posts | Deliberately leaves ambiguous reservation pending when listing cannot establish whether Reddit accepted it. Moderator re-runs reconciliation |
| Rank flair and Journeys (§11) | No permission or optional integration implemented | DEFERRED | None | In-app ranks implemented. Native flair/Journeys need platform scope and moderator consent |
| Keyboard, focus, contrast, reduced motion, semantic controls (§§7, 18–19, 21–22) | `styles.css`, semantic form/nav, focus handling | IMPLEMENTED | Local Chromium keyboard, sampled contrast and transition checks | Hosted device and assistive technology review remain pending |
| Responsive layout and inline scrolling (§§7, 17, 19, 22) | Cover layouts and breakpoint CSS | IMPLEMENTED | Chromium at 320, 360, 390, 430, 768, 1024, 1440. Desktop/mobile/tablet proof is local | Host shell/device captures require owner browser |
| Empty, error, retry and consistent busy states (§§17, 19–20) | `game.tsx`, `CaseExtras`, toast and API handlers | IMPLEMENTED | Fixture network failures and retries, guarded transitions after failed saves | External errors observed only if genuine tester encounters them |
| Spoiler protection, authoritative writes and client limitations (§§7, 9, 14–16, 21) | Server-only catalog, bounded actions, no-store responses, Git ignores and bundle scanner | VERIFIED | Local production/client checks and history scan, authoritative view tests | Live signed-in test still needed for arbitrary gameplay states. No active answer requested from production |
| Hosted visual screenshots for each enumerated screen (§§17, 19, 21–22) | `verification/phase6-local/`, local Chromium harness | BLOCKED | Local screen variants recorded independently of Reddit | Signed-out Chromium encountered Reddit network security. Owner and tester must capture authenticated screens. Keep active evidence and boards private |

## Full brief and delivery coverage

| Master brief section | Implementation and evidence | Status | Remaining action or gap |
|---|---|---|---|
| 1 Mission and hosting | React/Hono Devvit game, actual app and posted cases | IMPLEMENTED | Close real access and game verification |
| 2 Continuity and retained scope | `AGENTS.md`, owner-local master, `PRODUCT.md`, `DESIGN.md`, `ARCHITECTURE.md`, phase plan, progress, decisions, verification, requirements and research | VERIFIED | Update phase records with each accepted external artifact |
| 3 Official eligibility and prizes | `HACKATHON_REQUIREMENTS.md`, `JUDGE_ACCESS.md`, official rules reviewed December 4 | IMPLEMENTED | Private helper is an express rule alternative. Hosted metadata reports public with two members. Ordinary-user gameplay remains pending |
| 4 Competitive research and category differentiation | `COMPETITIVE_RESEARCH.md`; asymmetric mechanic and reasoning, no popularity vote | IMPLEMENTED | Test strategic usefulness of collaboration with independent people |
| 5 Product vision | `PRODUCT.md`, premise, investigation, daily replay | IMPLEMENTED | Validate first-session enjoyment and perceived value of next case |
| 6 Non-negotiables | Detailed rows above, daily and practice source, native posts | IMPLEMENTED | Co-player acceptance |
| 7 Daily play loop | Detailed rows above, two-account checklist | IMPLEMENTED | Browser walkthrough of a true full daily cycle |
| 8 Flagship | Owner-local canonical case, archived post and private notes | IMPLEMENTED | Owner checks completed reconstruction and proof in Reddit |
| 9 Authoring and case content | 15 private mysteries, transcripts, optional assets, schema, validation, adversarial review and version backup | IMPLEMENTED | Local structural and reasoning checks cover 15. Independent solve feedback and improvements to breadth of illustrated artifacts remain |
| 10 Sparse-play and practice | Server release schedule and instant practice reveal | IMPLEMENTED | Solo hosted verification |
| 11 Reddit-native integration | Devvit Web, native Reddit links and manual comment, contest app listing | IMPLEMENTED | Independently verify user-visible game shell and discussion. Flair/Journeys deferred |
| 12 Scoring and progression | Profile state, UTC streaks, 40/40/20 | IMPLEMENTED | Hosted rank/streak and score check |
| 13 Daily lifecycle | Hosted log switch and reuse, isolation tests, future version guard | VERIFIED | Previous reveal UI and player historical score remain a separate owner check |
| 14 Architecture | `ARCHITECTURE.md`, Devvit configuration, tests, no external LLM | VERIFIED | Update description after final hosted installation |
| 15 Redis | Installation post/user keys, optimistic transactions and UTC index | IMPLEMENTED | Verify multi-user persistence on real Reddit |
| 16 Security and spoiler protection | `SECURITY.md`, bundle/history checks, audits | IMPLEMENTED | Track CLI advisory chain and real pre-release behavior |
| 17 A–N screens | Detailed rows above. Local cover, briefing, evidence, board, verdict, lock, reveal, profile and archive | IMPLEMENTED | Hosted screenshot set and moderation verification |
| 18 Creative direction | Existing Living Dossier, project-owned marks, original museum cover, typography and motion | IMPLEMENTED | Not every daily has bespoke photography. Review owner’s actual phone/desktop screenshots |
| 19 Accessibility and responsiveness | Local browser scans and checks | IMPLEMENTED | Host and assistive technology review |
| 20 Reliability and empty states | API boundaries, bounded retries and explicit status copy | IMPLEMENTED | Observe public judge traffic and live errors |
| 21 Unit, integration, security and real testing | `tests/`, check scripts, `VERIFICATION.md` | IMPLEMENTED | Genuine multi-account checks and practice completed on Reddit |
| 22 Frontend visual QA | `DESIGN.md`, captured local screenshots and tooling | IMPLEMENTED | Hosted owner review, no unsupported claims |
| 23 Phases and exit gates | `IMPLEMENTATION_PLAN.md`, `PROGRESS.md` | IMPLEMENTED | Phase 6 stays open for external gates |
| 24 Deadline-aware execution | Official dates, owner checklists, documented fallbacks | IMPLEMENTED | Public venue confirmed. Verify actual judge gameplay before submission |
| 25 Video | Editable storyboard, script, shot list, Remotion timeline, previously rendered title clips | DEFERRED | Complete edit/render/upload gated by explicit owner authorization and genuine captures |
| 26 Positioning | `SUBMISSION.md`, `JUDGING_REVIEW.md` | IMPLEMENTED | Update claims only from confirmed hosted checks |
| 27 README and guides | `README.md`, `JUDGE_GUIDE.md`, `JUDGE_ACCESS.md`, `TWO_ACCOUNT_TEST.md`, security/operations | VERIFIED | Refresh current daily link and replace judge-access pending text when verified |
| 28 Git hygiene | Existing repository and app, gitignore, spoiler scan, owner-local backup | VERIFIED | Keep private case sources and hosted raw screenshots out of Git |
| 29 Submission package | Listing, subreddit and posts, repo, documentation, clips and asset ledger | BLOCKED | Judge visibility, hosted player proof and owner-authorized completed video |
| 30 Final acceptance | Detailed gameplay rows, real and local evidence separated | BLOCKED | Open hosted product gates above forbid submission-ready status |
| 31 Final reporting | `PROGRESS.md`, `VERIFICATION.md`, decision record and checkpoint report | IMPLEMENTED | Deliver Phase 6 checkpoint with evidence paths, versions and remaining owner actions |

## First-player continuation

| Requirement | Implementation | Status | Evidence and remaining check |
|---|---|---|---|
| Skippable briefing and replayable guidance (§17B) | `src/client/play-guide.tsx`, contextual rail in `investigation.tsx` | VERIFIED | Local Chromium opens, dismisses and reopens the guide by name and tests focus restoration. Independent hosted comprehension remains to be checked. |
| Evidence source, comparison and verdict review (§17D–I) | Styled record sources, private-board guidance and review receipt | VERIFIED | Local private, shared, comparison, linked, verdict and waiting states are captured. Owner confirmed distinct initial A/B assignments on the same hosted post using two accounts. At least one account was an ordinary non-moderator. The remaining collaboration flow and signed-in 0.1.4 UI review are outstanding. |
| Tutorial and Reddit onboarding | `video/tutorial.tsx`, `docs/START_HERE_DRAFT.md` | IMPLEMENTED | Separate player guide capture and draft. Moderator approval required for publishing. |

## December 8 release verification delta

| Master sections | Classification | Evidence or remaining dependency |
|---|---|---|
| 6–7, 10, 17B–J | Implemented and verified locally | Returning practice share, clear provenance, two-citation guidance, focusable review, immutable final lock, instant timeline and personal score. Ordinary-account acceptance still requires signed-in Reddit play. |
| 8–9, 12–15 | Implemented and verified locally with hosted lifecycle evidence | Fifteen private mysteries and twenty-one case versions validated. Hosted December 5 rollover and December 8 active post verified. The in-place upgrade retained the December 8 post. Independent historical-score capture is outstanding. |
| 11, 21–22 | Implemented but not fully verified | Hosted A/B assignment and ordinary-account access were previously verified. Signed-in bidirectional share, board isolation, native comments, device QA and independent locks await two real participants. Optional native flair and Journeys remain deferred. |
| 16 | Implemented and verified locally with residual advisory | Client pack scan and transaction tests passed. Scoped CLI `tmp` override clears two direct advisories. One underlying `glob` advisory remains in the SDK dependency graph. |
| 23–24, 27–28 | Implemented | Same app, subreddit and Git history. Updated README, player guide, latest-case links and rules preflight. |
| 25–26, 29 | Implemented locally | 58-second competition edit, source, captions, thumbnail, current gameplay captures, and public-safe submission copy. Public video link and Devpost submission require entrant action. |
| 30–31 | Blocked by external participation and authorization | See the December 8 records. Signed-in end-to-end proof and final Devpost submission are separate from the completed build and assets. |

Fresh hosted collaboration supersedes the open assignment-persistence and cross-account sharing checks above. The tester confirms distinct assignments survived refresh and both accounts saw each other’s share. Other signed-in checks remain independently tracked. [Verification](VERIFICATION.md)
