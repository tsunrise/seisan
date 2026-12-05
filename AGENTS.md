# AGENTS.md

Guidance for coding agents working in this repository.

## Project Overview

Seisan is a Cloudflare Worker application with a React frontend for managing group expenses. The Worker serves API routes under `/api/*`; the React single-page app handles non-API routes.

Core areas:

- `worker/`: Hono Worker app, auth, route modules, domain helpers, and Durable Objects.
- `src/`: React UI built with hooks, React Router, and Material UI.
- `scripts/client.ts` and `scripts/client-cli.ts`: Node CLI API client.
- `test/*.test.ts`: Worker-runtime Vitest tests.
- `docs/`: durable implementation guidance for agents.

## Docs

Docs hold only what code cannot tell you: design rationale, do/don't rules, operational steps, and a high-level map. Read code for mechanics. Read the relevant doc before changing an area, and update it in the same change when a rule, decision, or procedure it states changes. Do not add docs that restate code.

| Doc                               | Read For                                                                                                         |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `docs/architecture.md`            | Code map and state ownership. Start here.                                                                        |
| `docs/backend.md`                 | Rules for `worker/`: routes, zod schemas, Durable Objects, migrations vs backfills, GlobalConfig, auth, OpenAPI. |
| `docs/frontend.md`                | Rules for `src/`: module boundaries, API client, timeline scroll, classification cost, calculator, SEO.          |
| `docs/ui-style-guide.md`          | Visual design intent and anti-patterns for any visible UI change.                                                |
| `docs/category-classification.md` | Why classification is browser-only (Precursor edge config), operations runbook, and live testing.                |
| `docs/development.md`             | Browser verification, local config, CLI against deployed environments, and the clean live-probe workflow.        |
| `docs/privacy.md`                 | Map from each public privacy-policy claim to the code behind it, and release steps.                              |

## Privacy Change Rule

Before changing implementation that can affect personal-information collection, use, disclosure, visibility, storage, retention, security processing, or rights handling, read `docs/privacy.md`. Update its claim map in the same change. When public behavior or a public claim changes, also update `privacy_policy.md` and regenerate `public/privacy_policy.html`.

Negative privacy assertions require broad evidence. For example, “no analytics SDKs” must be supported by a repo-wide dependency, source, built-output, and runtime network audit rather than a single code citation.

## Commands

Use `pnpm`. Commands are in `package.json`. See `docs/development.md` for the workflow to run a clean local Seisan dev server while restoring the user's original Wrangler state afterward.

For small changes, run the narrowest relevant typecheck plus tests that cover the changed behavior. Before broader handoff, prefer:

```sh
pnpm run format:check
pnpm run typecheck
pnpm run lint
pnpm test
pnpm run build
```
