# UI Style Guide

The design intent behind Seisan's interface. Read it before changing visible frontend surfaces. The
implementation source of truth is `src/theme.ts` (palette, fonts, MUI defaults),
`src/components/styles.ts`, and `src/project/timeline/`.

## Design Read

Seisan is a product UI for repeated group-expense work. It should feel like a calm ledger: warm
paper, editorial hierarchy, thin dividers, restrained blue selection, no decorative marketing
composition.

- `DESIGN_VARIANCE 5`: ordered but not generic, with subtle asymmetry in rails and panels.
- `MOTION_INTENSITY 3`: mostly static; quiet hover, focus, and state transitions only.
- `VISUAL_DENSITY 5`: information-rich for daily use, still readable.

The public `/` calculator uses the same system at `DESIGN_VARIANCE 6`: an asymmetric intro beside
the working calculator on desktop, one column on mobile. It is the one approved route for concise
landing-page sections below the tool, still with the same palette, one blue accent, thin rules,
compact radii, and flat divider-separated rows instead of cards. Settlement results must not repeat
its marketing content.

## Visual System

- Backgrounds read as paper, not app chrome (`ledgerColors.paper`, `paperSoft`).
- Dividers are thin and low contrast (`ledgerColors.line`). Use them between sections, panels, and
  timeline days, not between every event or every member in a list.
- Blue is reserved for selection, focus, current-member emphasis, and active navigation.
- Shadows absent or extremely soft; prefer spacing and dividers over elevation.
- Corners 4–8px. No large rounded cards or pill-shaped primary surfaces.
- No gradients, glow, glass, blobs, or hero sections in app routes.

## Typography

- Inter, Source Serif 4, and Source Code Pro are self-hosted via Fontsource and lead their stacks on
  every OS so glyphs and weights match everywhere. Never commit or serve Apple font binaries; San
  Francisco is only a historical reference.
- Serif only for major titles (project names, record detail titles). Sans for UI. Mono for rail and
  date metadata.
- Tabular numbers for money, record IDs, and balances.
- Muted but readable secondary text. Never placeholder-as-label.

## Layout

- Mobile: one active panel; the fixed post CTA must never cover the latest record.
- Tablet: timeline plus right panel. Wide desktop: left rail, center timeline, right panel. Desktop
  is a multi-pane layout, never a stretched mobile view.
- Panels should feel like one product: same surface, dividers, title hierarchy, spacing rhythm.
- No nested cards. Use full-width bands, dividers, and unframed groups unless the content is a
  repeated item, modal, or real framed tool.
- Settings follow a warm interpretation of an iOS settings list: full-width rows, restrained leading
  icons, thin grouped dividers, chevrons.

## Timeline

The project timeline is the primary visual language: oldest-to-newest, grouped by local day, with a
sticky day label, one continuous thin rail with category/type markers, and a content column.

- Date labels are compact numeric `MMDD` over `YYYY`, sticky below the header, pushed off by the
  next day's label at the boundary.
- Records are flat ledger rows, not chat bubbles. No same-day dividers; only a faint separator at day
  boundaries.
- Marker icons align optically with the first title line.
- Only the row content is clickable, never the empty lane.
- The rail is one continuous parent line, not per-row segments.
- Selected rows: pale blue background, subtle blue left border, desktop connector toward the detail
  panel.
- Minor events (deleted, legacy revert) are one quiet row with a small hollow node, lighter than a
  record, no dividers between consecutive ones, record numbers aligned with full rows.

## Dates, Money, Copy

- Lists and timeline use relative time; detail panels use exact timestamps for auditability.
- Balance lists and money tables use spacing and alignment, not dividers between members.
- Copy is plain and functional.

## Forms

Record composers read as sentences built from warm linked bands: related fields in a low-contrast
band, faint vertical rules joining repeated clauses, and verbs/connectors (`paid`, `and`, `for`) in
secondary text. Reuse `src/components/LinkedBlockForm.tsx` for new record types.

- Desktop may keep sentence fields on one or two rows; mobile stacks them with visible labels and
  bridge words.
- Settlement is a payment-plan display, not transfer form controls; outgoing and incoming payments
  must stay visually distinct.
- Split controls, previews, and validation stay quiet but readable.

## Interaction

Every interactive row or control needs a subtle hover that does not look like a new card, a visible
blue focus state, accessible labels for icon-only controls, and stable dimensions so states never
shift layout. Motion is limited to simple color, border, opacity, and small transform transitions.

## Anti-Patterns

- Marketing sections inside app routes (except `/`).
- Gradient, blob, glass, or heavy-shadow decoration.
- New accent colors competing with the selection blue.
- Pill cards for primary surfaces; cards inside cards.
- Dividers on every timeline item, especially between minor events.
- Hand-rolled formatting of money, dates, titles, or member names.
- A clickable empty timeline lane.
- A new UI framework, icon set, animation library, or font-loading strategy for a local change.

## Visual QA

For visible changes, check wide desktop, tablet, and mobile, plus scroll states when the timeline is
touched: mid-day, day-boundary label handoff, older-record prepend, and back-from-detail
restoration. Look for overlapping text, wrapped CTA labels, date labels colliding with the header,
and misaligned record-number columns.
