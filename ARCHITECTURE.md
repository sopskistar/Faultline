# Architecture

Devvit Web serves React and TypeScript views inside Reddit Interactive Posts. The server uses the official SDK and installation-scoped Redis. The client requests explicit view models from server routes. Trusted Devvit request context provides Reddit identity, installation and post association. Anonymous users can preview public state.

## Phase 0 contract

Use the official React starter architecture. Verify that an authenticated click in a Reddit post reaches the server and changes a Redis value scoped to the post and player. A fresh view must read back that value. The baseline stores one idempotent marker for seven days and gives no game credit.

## Gameplay design

Case definitions, solution keys, scoring, Redis services, and scheduling belong under the server entry. The shared TypeScript surface contains public response contracts. Evidence responses are projected from the player's assignment, unique community shares, and elapsed archive milestones. Solutions appear only after a server time gate. The public practice case is a separate content record.

Use a UTC daily calendar and persist each case instance's immutable content ID and version with its post association. Assignment and independent player mutations use the supported Redis transaction contract. Test contention, retries, and deadline behavior against that contract. Plan post creation recovery around a persisted pending attempt plus Reddit reconciliation. Redis and Reddit post submission are separate operations, so ambiguous post outcomes need deliberate recovery. A single scheduled reconciliation task handles the daily calendar.

Production content will enter the server build from an ignored owner-controlled content pack. Public asset bundles may include case-cover art and spoiler-safe visual resources. Hidden artifact contents need access-controlled delivery.

Native comments are the discussion layer. Default to previewing a copyable evidence reference and navigating to the post. Optional native flair and Journeys remain subordinate to the daily game.
