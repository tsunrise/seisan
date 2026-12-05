# Frontend Rules

Rules for `src/`. Read `docs/ui-style-guide.md` before changing anything visible.

## Structure

- React hooks, React Router, Material UI. Prefer MUI components and MUI icons; do not add another UI
  framework or icon set.
- Organize by feature folder (route entry, components, hooks, pure helpers together). Only code used
  by several features goes in `src/api/`, `src/domain/`, `src/components/`, `src/hooks/`.
- Keep pure logic in `.ts` modules next to the components that use it so it is unit-testable. Keep
  effects in hooks, not in rendering components.
- `src/App.tsx` holds top-level routes only; project panel routes come from `src/project/paths.ts`.

## Rules

- All browser API calls go through `src/api/` with relative `/api/*` URLs. Components use
  `import * as api from "../api"`; pure modules import only `src/api/types.ts`.
- Load server data with `useLoadable` (or a hook built on it), not hand-written fetch effects, unless
  the screen needs editable draft state.
- Build project URLs with `projectPaths`, not string templates.
- Format money, timestamps, record titles, and member names only through `src/domain/` helpers and
  the shared components (`formatCents`, `recordTitle`, `MemberNameWithRepresentation`, ...).
- `shared/icon-names.ts` is the backend/frontend icon contract; `NamedIcon` is the only name-to-MUI
  mapping.
- Use `ConfirmDialog` for destructive confirmations.
- Do not add in-app text explaining how the UI works unless it is real product copy.

## Timeline Scroll

- Scroll restoration, sticky offsets, iOS safe-area, and mobile CTA clearance live only in
  `src/project/timeline/timelineScroll.ts` and `useTimelineScroll.ts`. Do not duplicate them in
  components.
- The mobile CTA carries `data-project-mobile-action`, which `timelineScroll.ts` uses to keep the
  latest record clear of it (especially on iPhone Safari). Change both together.
- Prepending older records must preserve the visible scroll position.

## Category Classification Cost

Every classification spends Workers AI budget, so `useExpenseCategoryClassification` minimizes
requests without ever delaying a post: per-tab cache, debounce plus minimum interval, no overlapping
automatic requests, and immediate classification on blur/submit. Superseded requests are not aborted
(already paid for); their results are cached. Keep these properties when changing it.

- Never post while the latest text is unresolved, and submission must check the exact text snapshot
  so a stale category cannot attach.
- A manual category choice wins for the rest of that composer session.
- Failures, timeouts, Cloudflare challenges, and low scores fall back to `Others`.

## Public Calculator

- It must never call the API to calculate or persist a draft (privacy claim). Persistence is
  `localStorage` only via `src/calculator/calculatorStorage.ts`.
- Member IDs are persisted local integers so rounding and settlement tie-breaks stay stable across
  refreshes.
- Unknown or old draft versions reset to blank rather than migrate. Storage failures must not block
  in-memory calculation.

## SEO And Routing

- Canonical URLs are `Link` headers in `public/_headers`, one exact-path rule per indexable page. Do
  not put `<link rel="canonical">` or `og:url` in `index.html`: every SPA route serves that file, so
  a static value would mark every page as a duplicate of `/`. The rules use absolute production URLs
  on purpose so self-hosted copies consolidate signals to the official site.
- When adding a page to `public/sitemap.xml`, add its canonical header rule. Keep authenticated,
  admin, and project URLs out of the sitemap.
- `/project/*` and `*.workers.dev` are `noindex` via `public/_headers`.
- Root-only structured data is attached by the calculator page and removed on unmount. Do not add FAQ
  rich-result markup.
- Set titles with `useDocumentTitle`.

## Account And API Docs

- The API-key secret shown at creation is one-time UI state; discard it when the dialog closes.
- `/api-docs` (Scalar) is documentation only: keep test requests, credential persistence, API
  client, agent, developer tools, and telemetry disabled.
- Public project views must not show account actions without a resolved session identity.
