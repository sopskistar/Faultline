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

## First-player visual review

The owner found the hosted flow too document-heavy and hard to start. The desktop rail gives the desk a stronger visual reading order. On phone the same four steps wrap and the briefing action comes immediately after the premise. Record sources use distinct top treatments and text. Logs retain monospaced rows, statements use editorial type, receipts have dotted rules, and photographs with approved images use a contact-sheet border. A saved contradiction puts a restrained red rule below the comparison. The dossier entrance motion respects reduced motion.

Review used the installed Creative Studio guidance, Hallmark, Impeccable, UI UX Pro Max, Premium UI Design, Brand Identity Studio, Frontend Motion Design, Frontend Visual QA and Design System. On the first 390 px render, the guide’s heading was cut off because focus landed on the bottom button. The guide now focuses its heading and keeps the six actions keyboard accessible. The phone briefing’s main action also moved ahead of the reference facts. The brand mark, colors and established typography are retained. The Framer publishing gallery and the archival photo focus example provided design references. [Framer templates](https://www.framer.com/marketplace/templates/) · [Motion references](https://motionin.design/)

Return of the Obra Dinn’s notebook is a useful reference for evidence that can be revisited as a theory changes. Faultline expresses that with two live records and a saved, private contradiction link. [Return of the Obra Dinn](https://store.steampowered.com/app/653530/Return_of_the_Obra_Dinn/)

## December 8 cinematic dossier pass

Bureau 81’s *The Operator* informed the emphasis on a dark case shell, readable forensic documents, and clearly marked evidence. The comparison action takes a functional cue from *Sherlock Holmes Chapter One*. Faultline keeps its cream documents, editorial headlines, and original assets inside Reddit’s layout. [The Operator screenshots](https://store.steampowered.com/app/1771980/The_Operator/) · [Sherlock Holmes gameplay](https://www.youtube.com/watch?v=arY6Y_xnJdI)

The header frames the opening and uses the existing museum photograph where that case theme applies. The briefing and verdict receipt enter quickly without blocking interaction. Confirmed pins and evidence provenance use muted green. A crimson SVG path appears only when a saved comparison link exists. Score counters animate toward server-confirmed values while assistive technology receives the final numbers. Reduced motion disables these transitions. The expanded layout uses up to 80rem where the host grants it. Reddit controls the desktop modal’s outer dimensions.
