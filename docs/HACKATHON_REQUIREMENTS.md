# Hackathon requirements and evidence

Official schedule checked 2026-12-02. Submissions opened November 11, 2026 at noon PST and close December 8, 2026 at 18:00 PST. Winners are scheduled for December 17 at 15:00 PST. Best Daily Game is the target award. [Event](https://redditgameofday2026.devpost.com/) · [Schedule](https://redditgameofday2026.devpost.com/details/dates) · [Rules](https://redditgameofday2026.devpost.com/rules)

| Requirement or criterion | Evidence to collect | Current evidence |
|---|---|---|
| Entrant eligibility and English submission | Owner attestations and final English materials | BLOCKED — owner attestation belongs in the submission |
| Original project or eligible substantial update during event, no prior Reddit hackathon win | Git history, owner confirmation and build records | Initial commit inspected |
| Consistently installable Reddit game built using Devvit Interactive Posts | Hosted test version, genuine post and signed-in regular-user recording | The hosted technical build created a real test post. Signed-in browser proof and game implementation are pending |
| Baseline viability and fit with required platform and challenge | One Reddit post showing the asymmetric daily game | Design only |
| Delightful UX | First-session success and task completion | Planned |
| Polish | Browser captures, accessibility checks, deployed-device QA and real reliability results | Planned |
| Reddity | Two users share different evidence and discuss on the actual Reddit post | Planned |
| Daily Content | Versioned case queue and hosted lifecycle/recovery evidence | Planned |
| English feature description and detailed app-root README | Final text and README reviewed against live behavior | Planned |
| Unique uploaded listing URL | Working app listing from the actual upload | The `faultline-game` registration and Devvit playtest version are verified. Public listing accessibility requires verification |
| Demo link, accessible free public subreddit below 200 members and free judge access through judging | Subreddit and post URLs, member count, normal-user access check | Technical post created in r/faultline_game_dev. Public judge access and gameplay demo are pending |
| Entrant-owned or licensed code, assets, SDKs, and data | License and provenance inventory, README credits and owner review | MIT root license present, asset inventory pending |
| Optional public repository | Accessible remote and final submitted commit | Remote configured, push unverified |
| Optional public video | Under 60 seconds, genuine footage, public URL on an allowed host | Planned |
| Optional feedback / helper awards | Organizer's respective form and participation rules | DEFERRED — current effort is Best Daily Game |

Devpost recognizes technical assistance subject to ownership and original creative work requirements. Preserve the owner's direction and provenance. The rules section reviewed does not explicitly address tool-specific generative AI treatment. Resolve any remaining material eligibility ambiguity with the organizer before submitting. The separate testing section recommends a public subreddit under 200 members, which is this project's target.

## Reddit implementation references

- [Quickstart](https://developers.reddit.com/docs/quickstart), [games overview](https://developers.reddit.com/docs/introduction/intro-games), [current React starter](https://github.com/reddit/devvit-template-react), [CLI](https://developers.reddit.com/docs/guides/tools/devvit_cli)
- [Web configuration](https://developers.reddit.com/docs/capabilities/devvit-web/devvit_web_configuration), [FAQ and platform limits](https://developers.reddit.com/docs/guides/faq), [scheduler](https://developers.reddit.com/docs/capabilities/server/scheduler), [Redis](https://developers.reddit.com/docs/capabilities/server/redis)
- [Launch guide](https://developers.reddit.com/docs/guides/launch/launch-guide), [Devvit Rules](https://developers.reddit.com/docs/devvit_rules), [Developer Terms](https://redditinc.com/policies/developer-terms)

Use playtest for iteration and upload/install for a durable test build. `devvit publish` requests public review and is outside the authorized competition workflow.

The [Developer Data Protection Addendum](https://redditinc.com/policies/developer-dpa) and [Devvit Rules](https://developers.reddit.com/docs/devvit_rules) require protection and erasure of applicable personal data, including removal of user-identifying data after account deletion. Design deletion and retention support before retaining gameplay profiles. The Phase 0 check-in uses explicit action, a seven-day expiry, and no stored profile or Reddit content. Journeys is optional analytics and remains out of this baseline. [Reddit's Journeys announcement](https://www.reddit.com/r/Devvit/comments/1uq7cxv/release_0137_devvit_journeys_ga_blob_storage/)
