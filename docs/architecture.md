# Architecture

A map for finding the code you need. For mechanics, read the code.

## Code Map

| Path                     | What lives there                                                                                                                                    |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `worker/index.ts`        | Worker entry. Exports Durable Object classes and hands HTTP requests to `worker/app.ts`.                                                            |
| `worker/app.ts`          | Hono app. Mounts every route module; the place to see the whole `/api` surface.                                                                     |
| `worker/routes/`         | One module per route group: HTTP parsing, middleware, binding calls, error mapping.                                                                 |
| `worker/do/`             | Durable Objects, one class per file, with SQL migrations under `migrations/`.                                                                       |
| `worker/auth.ts`         | Auth middleware (`requireAuth`, `optionalAuth`, `requireSessionAuth`, same-origin, admin access).                                                   |
| `worker/project.ts`      | Canonical project/member/record zod schemas and domain helpers.                                                                                     |
| `worker/model.ts`        | OpenAPI-only envelopes, tags, and security definitions.                                                                                             |
| `worker/category/`       | Category document codec and the clef-flash classifier.                                                                                              |
| `worker/globalConfig.ts` | GlobalConfig key registry, value codecs, and published-KV readers.                                                                                  |
| `shared/`                | Runtime-neutral code used by Worker and browser (settlement engine, icon-name contract).                                                            |
| `src/`                   | React SPA, organized by feature (`project/`, `calculator/`, `account/`, `admin/`, `pages/`) with shared `api/`, `domain/`, `components/`, `hooks/`. |
| `scripts/`               | Node CLI client (`client.ts`, `client-cli.ts`), OpenAPI generation, category seed/repair/eval scripts.                                              |
| `test/`                  | Worker-runtime Vitest tests; `workerTestHelpers.ts` holds shared setup.                                                                             |
| `wrangler.jsonc`         | Bindings, environments, rate limits, and Wrangler-level DO migrations.                                                                              |

## State Ownership

Each piece of state has one authoritative owner. Routes call the owner; they do not write derived
copies themselves.

| Owner                              | Owns                                                                                           |
| ---------------------------------- | ---------------------------------------------------------------------------------------------- |
| `ProjectStore` (DO, per project)   | Project metadata, members, ACL, records, balances, settlement-plan cache.                      |
| `ProjectsRegistry` (DO)            | Public project ID → ProjectStore ID, per-email membership index, project-list summaries.       |
| `UserAPIKeysStore` (DO, per email) | API-key metadata. Publishes verifier projections to `API_KEY_VERIFICATION` KV.                 |
| `LoginAttemptStore` (DO)           | Login-code attempts, cooldowns, failed-attempt counts.                                         |
| `GlobalConfig` (DO, singleton)     | Platform-wide config (`categories`, `blocked_emails`). Publishes to `PUBLISHED_GLOBAL_CONFIG`. |
| `LimitsStore` (DO)                 | Admin writes of limits documents to `CONFIGS` KV.                                              |

KV namespaces (`API_KEY_VERIFICATION`, `PUBLISHED_GLOBAL_CONFIG`, `PROJECT_REGISTRY_CACHE`,
`CONFIGS`, `REVOKED_TOKENS`) are eventually consistent projections or caches for hot paths.
