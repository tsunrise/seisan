# Backend Rules

Rules for `worker/`. Read `docs/architecture.md` first for the code map and state ownership.

## Routes

- Keep `worker/index.ts` thin. Route modules handle HTTP only: parse, apply middleware, normalize
  boundary values, call the owning DO or store, map result unions to HTTP errors.
- Put domain validation and derivation in `worker/project.ts`, focused store/policy classes, or DO
  methods, not in routes.
- Mount paths are public API. Before changing one, check `src/api/`, `scripts/client.ts`, tests, and
  the generated `public/openapi.json`.
- Use `ErrorResponse` from `worker/error.ts` and keep error codes stable. When a DO gains a new error
  string, update the route mapper, tests, and OpenAPI responses in the same change.
- Return `204` with an empty body for no-content mutations.
- Use `context.executionCtx.waitUntil(...)` in routes and `this.ctx.waitUntil(...)` in DOs. Always
  catch and log inside the promise. Never destructure `waitUntil`.
- Pick middleware deliberately: `requireAuth` for normal app routes, `optionalAuth` only for routes
  that may serve public data, `requireSessionAuth` for cookie-only identity routes, and
  `requireSameOriginWhenPresent` before browser state-changing routes.

## Validation And Schemas

- Use zod at trust and serialization boundaries only: request bodies, params, stored JSON, DO RPC
  inputs, external payloads. Use plain TypeScript types for internally built values.
- Public DO methods are trust boundaries too: validate RPC input with `safeParse()` even when the
  route already did.
- One canonical schema per logical shape, exported from its owning domain module. Compose envelopes
  with `extend`/`pick`/`omit`; never maintain look-alike schemas kept in sync by convention. If two
  boundaries really differ, name both precisely and convert explicitly.
- Route-only schemas live with the route; OpenAPI-only envelopes live in `worker/model.ts`.
- Name schemas in PascalCase without a `Schema` suffix and export the inferred type under the same
  name (`export const MoneyMap = ...; export type MoneyMap = z.infer<typeof MoneyMap>;`).
- Normalize emails, project names, and member names immediately at the boundary with the existing
  helpers.
- Do not import `worker/project.ts` (or other Worker modules) from frontend code to share types. It
  pulls in Cloudflare globals and breaks the browser build. Cross-environment sharing needs a
  runtime-neutral module in `shared/`. Existing duplicated shapes are marked `TODO(schema-source)`.

## Code Organization

- Group behavior that owns a binding, cache, policy, or state into a small class (`LimitsKvStore`,
  `LimitsPolicy`) instead of exporting loose helper functions.
- Use `Result<Success, ErrorCode>` from `worker/result.ts` for expected domain outcomes. Do not throw
  for forbidden, not found, conflict, or invalid input.
- No route-local magic numbers: use `worker/constants.ts`, `worker/limits.ts`, or the owning class.
- Secrets, tokens, codes, hashes, and comparisons go through `worker/crypto.ts`. Never use
  `Math.random()` or `===` for secrets. `crypto.randomUUID()` is fine for non-secret IDs.
- Comments only for non-obvious invariants, security reminders, and backfill TODOs.

## Durable Objects

- One class per file in `worker/do/`. Use SQLite storage. Typed `sql.exec<Row>()` with placeholders,
  never string-interpolated values.
- Public DO method shape: check initialization and access, validate input, do minimal SQL, queue side
  effects after success, return a result union. `ProjectStore` access checks go through
  `isAuthorized()`, `getOwnerAccess()`, and `getMemberWriteAccess()`.
- Atomicity: synchronous storage reads and writes with no `await` between them commit as one
  transaction. Keep a mutation's authoritative tail (rows, balances, caches, metadata) in one
  non-async helper, load async config before it, and schedule alarms or other async work after it.
  `transactionSync()` is also fine when it reads more clearly.
- When a `ProjectStore` mutation changes project-list data, call `queueProjectSummarySync()`. Never
  write registry summaries or Cache API entries from routes or inline.
- Treat malformed cached JSON as a miss. Never cache a settlement plan computed from balances that
  fail the safe-integer or zero-sum checks.

### Migrations vs Backfills

- **Every schema change is a SQL migration**: tables, indexes, columns, constraints, and any data
  shape the new code cannot run without. Append a new group to the class's `static migrations`;
  never edit a group that may already have run. Update tests that assert `dbMigrationVersion`.
- Wrangler migrations in `wrangler.jsonc` are only for DO class lifecycle (new classes). They live at
  the top level, not per environment.
- **`backfill()` is only for optional one-time repairs** of derived or cache-like data, where a
  missed run leaves the DO usable. Name it `YYYYMMDD-description`, keep at most one per class, and
  delete the previous one (call site, tests, helpers) before adding another.
- Mark every backfill use and backfill test with exactly
  `TODO: remove this after backfill <backfill_name> is fully done`.

## GlobalConfig

- Register a new key in `worker/globalConfig.ts` (key literal, value type, codec) and keep its
  schema in the owning feature module.
- Add named feature methods on `GlobalConfig` (like `upsertCategory`), not generic `get`/`put`.
- Do not await external side effects between reading and writing a value; run them after the
  mutation.
- Hot paths read through `PublishedGlobalConfigKvStore`; each feature decides fail-open vs
  fail-closed. Update `cleanupWorkerTestState()` if the key persists across tests.

## Auth Invariants

- An invalid or malformed `Authorization: Bearer` header is `401`. Never fall back to the cookie.
- API keys must never manage API keys or sessions: `/api/api-keys*` and `/api/logout` are
  session-only. Login routes are public. `POST /api/categories/classify` is session-only and
  strict same-origin because it spends Workers AI budget (see `docs/category-classification.md`).
- API-key verification reads only `API_KEY_VERIFICATION` KV and must never call a DO. Revocation is
  therefore eventually consistent.
- Do not delete login attempts on failed verification in a way that resets cooldowns.
- Deployed login verifies Turnstile before storing or sending a code. Fixed-code local login
  (`LOCAL_DEV_LOGIN_CODE`) must work only for localhost requests (`isLocalDevLogin()`). The frontend
  decides whether to render Turnstile with `import.meta.env.DEV`, never hostname checks.
- Login is not allowlisted. The blocked-email policy affects new sessions only, not existing
  sessions or API keys.
- Admin routes use Cloudflare Access (localhost bypass), never session or API-key auth.

## OpenAPI

- `public/openapi.json` targets API-key clients. It documents only bearer auth and must never mention
  the session cookie. Admin, login/logout, API-key management, and classification routes are
  excluded.
- Use realistic, consistent examples with the right units: money in integer cents, project and
  category timestamps in Unix ms, session expiry in Unix seconds. The generator rejects missing
  descriptions and examples.
- After route or schema changes, run `pnpm run openapi:generate` (or `openapi:check`).
