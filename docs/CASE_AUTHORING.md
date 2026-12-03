# Case authoring

Production documents live in `src/server/cases/generated/` and are ignored by Git. The owner-local `private/` directory includes authoring source and reasoning audits. Preserve both locations when making an owner-controlled backup. Public reviewers can run the standalone practice case from `src/server/cases/public/`.

Each case uses five labeled records and a versioned public brief. Use one materially false claim, reliable cross-evidence contradictions, exact chronological reconstruction, and objective answer options. Evidence types are rendered by the common case client with record extracts and accessible transcripts.

Use opaque or neutral option identifiers. Never encode correctness into visible option identifiers. Make facts explicit enough that the intended solution survives attempts to replace the lie with a different record. Inspect each starting fragment in isolation and require meaningful comparison for a complete answer. Define exact two- or three-record proof sets. Drafts can be incomplete and locked verdicts cannot.

Run `npm run cases:validate` on every edit. Run `npm run cases:validate -- --production` before the production build. The latter requires fourteen private production versions. Keep version files for posts already issued. A calendar snapshots its case versions when initialized.
