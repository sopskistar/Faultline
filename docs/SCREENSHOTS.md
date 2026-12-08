# Phase 6 screenshots

## Final visual pass, local Chromium

The new captures in [`verification/final-visual-local/`](../verification/final-visual-local/) show the actual built practice UI, driven by local service fixtures. They include launch, incident briefing, private evidence, five-position board, two-record comparison with a player-created contradiction, verdict review, reconstruction, score, and 390-pixel phone views. The 79-second browser walkthrough is exported with the submission package as `Faultline-local-gameplay-walkthrough.webm`. These captures do not prove the Reddit-hosted shell or a signed-in player's final score.


Playwright captures are in `/home/sopski/projects/one-lie/verification/phase6-local/`. The local fixture uses public practice records and a controlled daily clock. It does not use an active private solution.

| State | Desktop file | Mobile file |
|---|---|---|
| Inline launch | `launch-1440.png` | `launch-390.png` |
| Onboarding | `onboarding-1440.png` | `onboarding-390.png` |
| Daily overview fixture | `daily-overview-1440.png` | `daily-overview-390.png` |
| Private evidence | `private-evidence-1440.png` | `private-evidence-390.png` |
| Community evidence | `community-board-1440.png` | `community-board-390.png` |
| Personal board | `personal-board-1440.png` | `personal-board-390.png` |
| Comparison | `comparison-1440.png` | `comparison-390.png` |
| Verdict | `verdict-1440.png` | `verdict-390.png` |
| Waiting | `waiting-1440.png` | `waiting-390.png` |
| Practice reveal | `reveal-1440.png` | `reveal-390.png` |
| Investigator profile | `profile-1440.png` | `profile-390.png` |
| Case archive | `archive-1440.png` | `archive-390.png` |
| Join error and retry | `join-error-1440.png` | `join-error-390.png` |

Tablet launch is `/home/sopski/projects/one-lie/verification/phase6-local/launch-768.png`. These Phase 6 captures are local to the workspace. Reproduce them with `npm run build` followed by `FAULTLINE_SCREENSHOTS=verification/phase6-local npm run test:browser`.

## Hosted captures

The signed-in Reddit captures are pending. Signed-out Chromium reached Reddit’s network-security interstitial for the live daily and practice links. Interstitial images are excluded from the UI evidence. Store them in `/home/sopski/projects/one-lie/verification/private/phase6-hosted/` with the same state names and a desktop, tablet or mobile suffix. Capture the Reddit shell for the inline view. Use a practice or finished case for reconstruction imagery. Keep private records and personal board screenshots out of Git and public review material.

## First-player continuation

The updated built UI is in `/home/sopski/projects/one-lie/verification/onboarding-local/`. Use the same filenames and viewport suffixes in the preceding table. Additional states are `practice-briefing-390.png`, `practice-briefing-1440.png`, `contradiction-link-390.png` and `contradiction-link-1440.png`. The onboarding files show the replayable guide, and the verdict files show the review before lock. The local gallery and tutorial capture only the public case or controlled test presentations. The signed-in hosted destination remains `verification/private/phase6-hosted/`.
