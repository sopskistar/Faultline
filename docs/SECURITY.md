# Security and data practices

## Gameplay boundaries

Devvit supplies the authenticated user and post ID. Gameplay routes read the case mapping from installation-scoped Redis. A request can submit a bounded action for the current post. User identifiers, case versions and server timestamps are outside the action payload. Moderation endpoints check the caller's post-management permission. Client requests get private, no-store responses.

The server projects only an assigned record, genuine community shares and eligible archive releases. The complete solution is sent after the server deadline, or after that player locks the separate practice verdict. Daily verdict and score persistence use watched Redis transactions. Local transaction tests verify conflict, retry and privacy logic using a purpose-built fixture. Live concurrent testing is tracked separately.

The private pack and reasoning notes are ignored by Git. Vite imports the complete private pack only from the server catalog. Local validation verifies its count and integrity. Both build outputs omit source maps. The bundle inspection checks the server has the pack and the client lacks its answers. The browser has no direct access to the Redis keys.

## Data and deletion

Faultline retains Reddit IDs as installation-local lookup keys for player history. Its stored content is private assignments, structured board references, draft and locked verdicts, points, and discovery status. It stores no chat history, passwords, email, free-form theories, or externally tracked analytics. There is one structured player hash per site user, plus nonidentifying community totals. Rate-limit keys expire automatically.

Profile management can erase a signed-in user's history. Clearing history during an entered active daily case becomes available after its deadline to prevent duplicate aggregate credit. For deleted Reddit accounts, contact the maintainer through the subreddit moderator team. Deletion operations must verify the request, remove the associated player hash in each installation, and avoid publishing the account ID. Phase 0 check-in markers expire in seven days.

## Development-tool advisories

On December 3, the original report was reproduced with **15 affected package entries** (four high, nine moderate, two low). Several entries were parent-package paths for the same underlying issue.

| Underlying finding | Relevant attack surface | Mitigation |
|---|---|---|
| CLI Git implementation, `isomorphic-git` (high) | A developer who uses the CLI template initialization path on hostile repository content could encounter denial of service or unsafe local checkout writes. The application server and browser do no cloning. | Scoped the CLI to compatible `1.38.8`. Kept the official Devvit 0.15.6 version. |
| CLI `ws` (high) | A hostile WebSocket peer could exhaust a development client's memory through the affected version. The deployed case routes have no direct WebSocket dependency. | Scoped the CLI to `8.23.0`. The hosted playtest upload and log stream worked with the replacement. |
| Lint tooling `minimatch` (moderate) | Untrusted glob patterns or unusual inputs passed into the local tooling could hang or produce inaccurate escaping. Faultline lints fixed, repository-owned source paths. | Upgraded ESLint to `10.16.0` and typescript-eslint to `8.74.0`. Lint with zero warnings passed. |
| `tmp@0.0.33` through the Devvit CLI's `inquirer → external-editor` | The editor helper can be exposed to unsafe temp-file/directory input. The documented paths require control over editor/temp-file settings or caller-supplied names. Faultline's normal playtest and upload commands never invoke the Inquirer external-editor prompt. | Retained the official CLI's pinned line. The available audit suggestion replaces Devvit with a different major, and a forced `tmp` 0.0-to-0.2 substitution crosses the wrapper's declared range. Treat untrusted dev shells and editor settings as outside this workflow. |

Final audit after the compatible fixes showed **one high and four low development entries**. The high entry is the underlying `tmp` finding. The low entries are its parent dependency paths. `npm audit --omit=dev` returned **zero**. The Devvit CLI is a development dependency and does not enter either application bundle. [Git advisory](https://github.com/advisories/GHSA-pvh8-4vwp-j58p) · [WebSocket advisory](https://github.com/advisories/GHSA-37g9-w4hg-h9qr) · [Temporary-file advisory](https://github.com/advisories/GHSA-ph9p-34f9-6g65)

### December 4 recheck

Devvit and its CLI are both `0.15.6`. The locked path is `@devvit/cli → inquirer@9.1.4 → external-editor@3.1.0 → tmp@0.0.33`. The npm audit reports a high entry on `tmp` and four low parent entries.

| Advisory | Affected and fixed versions | Preconditions and effect |
|---|---|---|
| [GHSA-52f5-9888-hmc6](https://github.com/advisories/GHSA-52f5-9888-hmc6) | Affects `tmp <=0.2.3`. Patched in `0.2.4`. | Low. A local caller using the affected temporary-file API with a symlink-backed, attacker-controlled directory can write outside the expected temporary directory, within the developer account's permissions. |
| [GHSA-ph9p-34f9-6g65](https://github.com/advisories/GHSA-ph9p-34f9-6g65) | Affects `tmp <0.2.6`. Patched in `0.2.6`. | High. Requires attacker influence over the temporary path parameters passed by the caller. File or directory creation can escape the expected location, within the developer account's permissions. |

`external-editor@3.1.0` declares the `0.0.x` line. npm proposes changing Devvit to a different major. Keep the verified official CLI line until a supported patched chain lands. Use controlled local shells and inputs for CLI prompts and avoid untrusted editor or temporary-directory settings. Neither the application browser nor the server uses the CLI editor path. On December 4, `npm audit --omit=dev` reported zero advisories. The client build scan and reachable-Git-history checks are recorded in [verification](VERIFICATION.md).

## First-player continuation

The guide, progress rail and verdict review use the existing authorized case projection. They add no persistence, analytics, identity fields, tokens, third-party requests or client-side solution data. The practice link points to the existing public training post. Case APIs, identity enforcement and Redis writes are outside the UI change. Tutorial assets use public practice content and stay outside app bundles.

December 5 npm advisory refresh reported 21 moderate production package entries from one newly reported upstream `glob` issue, [GHSA-c6wh-w8c3-cv3g](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g). The locked route is Devvit SDK → `@devvit/protos` → `twirp-ts@2.5.0` → `dot-object@2.1.5` → `glob@7.2.3`. The advisory requires both an absolute ignore rule and a filesystem root or working directory containing literal braces. Faultline does not call glob, and the inspected `dot-object` CLI invokes glob without an ignore option. No path from player input to these conditions was identified. The public UI and server bundle contain no glob CLI markers. The fixed `14.0.6` release is outside the wrapper’s declared `^7.1.6` range. Track a compatible Devvit update and retain the working official SDK.

The complete December 5 audit counted 30 package entries (1 high, 27 moderate, 2 low) across the three underlying advisories. Twenty-one moderate entries were present with development dependencies omitted. Those totals overlap and reflect parent-package propagation. The developer-only temporary-file assessment above still applies.

## December 8 dependency review

- **Glob GHSA-c6wh-w8c3-cv3g / CVE-2026-144291.** npm matches `glob@7.2.3` via `twirp-ts@2.5.0 → dot-object@2.1.5 → glob`. Both Devvit CLI and the SDK dependency graph inherit `twirp-ts`. The advisory lists through 14.0.5 and fixes in 14.0.6. It concerns absolute ignore rules with brace-containing `root` or `cwd` paths. The advisory’s reported reproduction was against 14.0.4. Faultline’s build runs from a fixed path and no player input supplies filesystem roots, ignore patterns, or glob invocations. The 7.x dependency exposes the callback API used by dot-object. A 14.x override changes that contract. Devvit 0.15.7 still lists the same CLI twirp-ts and inquirer versions. The finding remains open upstream. [Advisory](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g)
- **tmp GHSA-52f5-9888-hmc6 and GHSA-ph9p-34f9-6g65.** The former covers `<=0.2.3` and requires control of a symlinked directory option. The latter covers `<0.2.6` and requires unsanitized filename prefix or postfix input. Both reached `tmp@0.0.33` through Devvit CLI’s `inquirer@9.1.4 → external-editor@3.1.0`. A scoped override selects `tmp@0.2.7`. The editor’s normal temporary file creation and cleanup passed a smoke test. This is a local tooling dependency. [Directory advisory](https://github.com/advisories/GHSA-52f5-9888-hmc6) · [Prefix and postfix advisory](https://github.com/advisories/GHSA-ph9p-34f9-6g65)
- npm audit reports inherited package entries separately. Production-only reachability must be established from the actual bundle and call paths, independently of npm’s transitive counts. The client scan compares content against the private pack and verifies that private material exists only in the server build. The app accepts case actions through validated JSON, derives identity and post scope from Devvit, and reads no player-provided paths.

After the scoped `tmp` change the registry audit reported 27 full-tree and 21 production-tree package entries, all moderate and all attributable to the single direct `glob` advisory. The two `tmp` advisories dropped out. The 0.1.5 deployment preceded the local CLI-only override. Its runtime is unaffected by that dependency.

The visual amendment uses CSS, SVG, browser timing, and the existing authorized case snapshot. It introduces no runtime packages or content-bearing client assets.
