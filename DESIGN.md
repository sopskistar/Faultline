# The Living Dossier

Faultline should feel like opening a fictional case file. The inline Reddit post gives the incident a clear title, a focused artifact, and one action. Expanded mode gives evidence room to breathe and keeps comparison, discovery and verdict actions directly accessible.

## Visual direction

Use warm paper and ink as the main surfaces. Brass helps distinguish metadata and archive releases. Contradiction red signals a user's suspicion marker or the actual reveal. All states also have text labels. Evidence identifiers and timestamps use tabular or monospace numerals. A strong editorial display face gives the case title character, with a simple and readable face for evidence and controls.

Use the owner's proposed displaced evidence fragment as a logo exploration. Put a rights-cleared original artifact or illustration on the case cover. Preserve evidence transcripts alongside visuals.

## Layout directions

- Lead with the case artifact in the inline card. Put the investigation action inside the fixed-height composition and let Reddit own feed scrolling.
- Treat the expanded board as a set of five labeled evidence positions. Give a chosen artifact enough space for a transcript. Split or stack two records when comparing, keeping both their IDs and source labels visible.
- Present the reconstruction as an ordered sequence of factual events. Make every scene readable without playing motion.

## Research and verification

The installed Creative Studio [Framer reference](https://www.framer.com/marketplace/templates/) calls for accessible public references and original work. Relevant references and observed patterns are recorded below as they are inspected. Browser and real Reddit captures will be recorded in [verification](docs/VERIFICATION.md).

- Framer [Owen Studio](https://www.framer.com/marketplace/templates/owen-studio/) uses oversized editorial type opposite the work itself. A case cover can give the title comparable weight while keeping one visible action.
- Framer [Substance](https://www.framer.com/marketplace/templates/substance/) pairs strong photography with quiet metadata and a single accent. Reserve that accent for meaningful case states and use a static image in Reddit's feed.
- Framer [Photoroll](https://www.framer.com/marketplace/templates/photoroll/) pairs factual image captions with direct previous/next controls. The reconstruction can use that pairing with an optional autoplay control.
- [shadcn Dialog](https://ui.shadcn.com/docs/components/base/dialog) demonstrates deliberate confirmation and focus behavior. Reserve a dialog for irreversible verdict locking when it benefits from protected focus.
- [21st.dev](https://21st.dev/community/components), [beUI](https://beui.dev/) and [Motion](https://motionin.design/) were inspected as component and motion references. The baseline adds no component-library or motion dependency.

The Phase 0 cover is a typeset playtest card. Branding assets, evidence illustrations and full gameplay layouts are subsequent deliverables.

## Faultline identity

The approved brand is **Faultline**. The primary tagline is **Everyone has a piece of the truth. Nobody has the whole story.** The secondary tagline is **Five fragments. One lie. Find the faultline.**

The Phase 0 logo explores four assembled pieces of paper. A jagged negative-space seam crosses the mark and one fragment carries contradiction red. A staggered line of document edges and a broken-rule wordmark are options for later refinement. The cover uses the assembled mark because it is readable at favicon size and puts fractured evidence at the centre of the identity. The mark is a brand symbol. Evidence cards use state labels during play.

The original SVG mark has ink-on-paper and paper-on-ink variants. The app icon has an editable [SVG](brand/faultline-app-icon.svg) and an inspected [1024-pixel PNG](brand/faultline-app-icon.png). Use the seam and the approved taglines for the repository preview, social preview and video titles. Apply the same type system to actual case screens and video assets as those deliverables are built.

## Implemented game surfaces

The inline dossier prioritizes title, incident summary, status, and one launch action. The museum cover is original decorative art. The expanded dossier puts navigation immediately below the briefing. Evidence uses a numbered record index, high-contrast source labels, authentic extracts, and expandable transcripts. The comparison view stacks documents on mobile and uses aligned columns on desktop. The reveal uses contradiction red and frame-by-frame controls with a reduced-motion equivalent.

The browser critique used the shared Creative Studio workflow. The first rendered desktop practice launch exceeded the 320px viewport by two pixels. A shorter vertical rhythm and bounded teaser resolved the overflow while retaining the full briefing in expanded view. The [verification captures](docs/VERIFICATION.md) show the current practice layout and document the fixture boundary.

## Phase 6 rendered review

At 390 px, the dossier explains the one-lie premise immediately in the briefing. Phone evidence uses a large reading area and strong type hierarchy. Desktop comparison gives both documents equal width and applies monospaced treatment to logs and receipts. Community and archive discoveries now have separate labeled totals. The failure path stays on the briefing with retry available, and share confirmation stays open on failure. The waiting state offers evidence and discussion, and the reveal links its timeline directly to the cited records. The monochrome hierarchy and restrained use of contradiction red keep unrevealed records visually neutral.

Hallmark reported zero floor failures. Impeccable's source scan reported zero findings and explicitly describes the checks it cannot run on source. Manual rendered inspection covered launch, private evidence, comparison, verdict waiting and reconstruction. The largest remaining design uncertainty is the Reddit shell on a phone, especially the inline-to-expanded handoff and the prominence of native comments. [Capture index](docs/SCREENSHOTS.md)
