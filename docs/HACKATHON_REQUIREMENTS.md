# Hackathon requirements and evidence

Official schedule checked 2026-12-02. Submissions opened November 11, 2026 at noon PST and close December 8, 2026 at 18:00 PST. Winners are scheduled for December 17 at 15:00 PST. Best Daily Game is the target award. [Event](https://redditgameofday2026.devpost.com/) · [Schedule](https://redditgameofday2026.devpost.com/details/dates) · [Rules](https://redditgameofday2026.devpost.com/rules)

| Requirement or criterion | Evidence to collect | Current evidence |
|---|---|---|
| Entrant eligibility and English submission | Owner attestations and final English materials | BLOCKED — owner attestation belongs in the submission |
| Original project or eligible substantial update during event, no prior Reddit hackathon win | Git history, owner confirmation and build records | Initial commit inspected |
| Consistently installable Reddit game built using Devvit Interactive Posts | Hosted test version, genuine post and signed-in regular-user recording | The owner verified the signed-in technical post. A hosted gameplay build created collaboration and practice posts. Regular-user gameplay verification is pending |
| Baseline viability and fit with required platform and challenge | One Reddit post showing the asymmetric daily game | Hosted collaboration post exists. Typed assignment and privacy tests pass locally |
| Delightful UX | First-session success and task completion | Local practice completed under Playwright |
| Polish | Browser captures, accessibility checks, deployed-device QA and real reliability results | Local visual QA inspected phone, tablet and desktop captures. Live gameplay-device audit pending |
| Reddity | Two users share different evidence and discuss on the actual Reddit post | Hosted collaboration test available. Independent account participation pending |
| Daily Content | Versioned case queue and hosted lifecycle/recovery evidence | 15 private daily mysteries structurally validated. Hosted scheduling entrypoint observed |
| English feature description and detailed app-root README | Final text and README reviewed against live behavior | Detailed README and Devpost draft prepared. Live result claims remain gated |
| Unique uploaded listing URL | Working app listing from the actual upload | The `faultline-game` registration, listing shell and stable private upload are verified |
| Demo link, accessible free public subreddit below 200 members and free judge access through judging | Subreddit and post URLs, member count, normal-user access check | The daily flagship and practice posts exist. Reddit reports the development subreddit is private with two members. Public venue and independent access are pending |
| Entrant-owned or licensed code, assets, SDKs, and data | License and provenance inventory, README credits and owner review | MIT, starter notice and original asset inventory recorded |
| Optional public repository | Accessible remote and final submitted commit | Remote configured, push unverified |
| Optional public video | Under 60 seconds, genuine footage, public URL on an allowed host | Editable 57.5-second plan and rendered opening. Genuine host footage and public video remain pending |
| Optional feedback / helper awards | Organizer's respective form and participation rules | DEFERRED — current effort is Best Daily Game |

Devpost recognizes technical assistance subject to ownership and original creative work requirements. Preserve the owner's direction and provenance. The rules section reviewed does not explicitly address tool-specific generative AI treatment. Resolve any remaining material eligibility ambiguity with the organizer before submitting. The separate testing section recommends a public subreddit under 200 members, which is this project's target.

## Reddit implementation references

- [Quickstart](https://developers.reddit.com/docs/quickstart), [games overview](https://developers.reddit.com/docs/introduction/intro-games), [current React starter](https://github.com/reddit/devvit-template-react), [CLI](https://developers.reddit.com/docs/guides/tools/devvit_cli)
- [Web configuration](https://developers.reddit.com/docs/capabilities/devvit-web/devvit_web_configuration), [FAQ and platform limits](https://developers.reddit.com/docs/guides/faq), [scheduler](https://developers.reddit.com/docs/capabilities/server/scheduler), [Redis](https://developers.reddit.com/docs/capabilities/server/redis)
- [Launch guide](https://developers.reddit.com/docs/guides/launch/launch-guide), [Devvit Rules](https://developers.reddit.com/docs/devvit_rules), [Developer Terms](https://redditinc.com/policies/developer-terms)

Use playtest for iteration and upload/install for a durable test build. `devvit publish` requests public review and is outside the authorized competition workflow.

The [Developer Data Protection Addendum](https://redditinc.com/policies/developer-dpa) and [Devvit Rules](https://developers.reddit.com/docs/devvit_rules) require protection and erasure of applicable personal data, including removal of user-identifying data after account deletion. Design deletion and retention support before retaining gameplay profiles. The Phase 0 check-in uses explicit action, a seven-day expiry, and no stored profile or Reddit content. Journeys is optional analytics and remains out of this baseline. [Reddit's Journeys announcement](https://www.reddit.com/r/Devvit/comments/1uq7cxv/release_0137_devvit_journeys_ga_blob_storage/)

The official rules also allow a private demo subreddit with the Devvit Admin Helper app installed. Public access remains the recommended option. See [exact access instructions](JUDGE_ACCESS.md), the [master traceability matrix](REQUIREMENTS_TRACEABILITY.md), and the [judging review](JUDGING_REVIEW.md).

## December 8 preflight

The official submission window closes December 8 at 18:00 PST (21:00 EST, December 9 at 02:00 UTC). Required delivery includes an English project description, unique Devvit listing, subreddit and playable post, and a detailed root README. A public repository and video are optional. For a video, target under one minute, show real operation, and supply a public URL on an approved host. Free judge access must last through the judging period. Public review is separate from the private upload and permanent public-subreddit test installation. The signed-out submission URL redirected to Devpost registration, so private form fields remain for entrant confirmation. [Official rules](https://redditgameofday2026.devpost.com/rules)
