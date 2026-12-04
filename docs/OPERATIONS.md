# Reddit operations

The registered app is `faultline-game`. Use Devvit's playtest command for iteration in `r/faultline_game_dev`. Use an uploaded version and explicit installation for a durable judge build. Public review and publication are outside the hackathon workflow.

Moderator actions include starting or reconciling the daily calendar, creating practice and collaboration posts, and recreating the Phase 0 technical post. Start the calendar only when its ordered, validated production pack is present. The installation's first case opens on activation if more than 20 minutes remain in the UTC day. Its archive releases are compressed proportionally before midnight. A later activation schedules case 1 for the next UTC day. New cases close and reveal at midnight UTC, with one scheduler reconciliation every 15 minutes. An outage can delay creation. Closing and reveal eligibility derive from the server clock, so a delayed scheduler cannot reopen an expired case.

The reconciliation reserves one post per UTC date using Redis. When a pending create has ambiguous outcome, retry reconciliation after the Reddit listing catches up. It looks for the matching post metadata and restores the post mapping without another submission. When a pending create never reached Reddit, the current version intentionally does not retry publication of that slot blindly. The next UTC day can open normally. Before any manual repair, confirm the post's absence and preserve the installation's version mappings.

The case queue is bounded. Archive entries expose only cases that have closed. If the queue runs out, reconciliation reports exhaustion. The moderator action reports calendar health when it has no post to open.

The edition refresh runs during calendar start or reconciliation. It updates future dates for known case IDs to the newest packaged version and leaves today's case and history untouched. Keep every referenced edition in the private server pack.

Use **Create Faultline collaboration test** for a fresh two-person rehearsal. In updated rehearsals, archive evidence C, D and E releases after two, three and four minutes. A and B stay private unless shared for the first 30 minutes. A rehearsal has separate state from daily progression.
