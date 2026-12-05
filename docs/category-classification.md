# Category Classification

What the code does not tell you about expense categories. Code lives in `worker/category/`,
`worker/routes/categories.ts`, `worker/do/GlobalConfig.ts`, `src/domain/categories.ts`, and the
`scripts/*-categories.ts` scripts.

## Why It Is Browser-Only

Every classification request spends Workers AI budget, so only a person using the web app may call
`POST /api/categories/classify`. Protection is layered:

1. **Edge: Cloudflare Precursor.** This is dashboard configuration on the production zone, not code.
   Precursor scores browser sessions into the `cf_clearance` cookie, and a Precursor Rule applies
   **Maximize Security** to `/api/categories/classify` (the rest of the zone stays on **Minimize
   Friction**). Unverified requests get a Cloudflare challenge and never reach the Worker. The zone
   is on the Pro plan, so the Worker cannot read bot scores itself (`request.cf.botManagement`
   requires Enterprise). Precursor does not run locally.
2. **Worker:** `requireSameOrigin` plus `requireSessionAuth`, before any rate limit or AI call.
3. **Rate limits:** per IP (IPv6 bucketed by /64, since one subscriber usually controls a /64; 60/min
   leaves room for a group on shared Wi-Fi) and then per account.

Therefore the route is excluded from OpenAPI, the Node client, and the CLI. Use the live evaluator
below to exercise it from Node.

## Operations

All commands take `--env=local|dev|production`; remote admin calls use `cloudflared access token`
automatically (run `cloudflared access login <url>` first if no cached login).

- Seed or update the taxonomy: `pnpm run categories:populate`. It updates in place to keep IDs.
- Remove categories no longer seeded: `pnpm run categories:cleanup` (supports `--dry-run`). It
  refuses to run until every seed category exists, so always populate first, then clean up. It stops
  at the first failed deletion; rerunning is safe.
- Repair a document the schema rejects: `pnpm run categories:fix` (supports `--dry-run`), then
  populate and clean up.
- Before deploying a new environment, create its `PUBLISHED_GLOBAL_CONFIG` KV namespace with
  `pnpm exec wrangler kv namespace create PUBLISHED_GLOBAL_CONFIG --env <env>` and put the ID in
  `wrangler.jsonc`.

## Testing

- Worker tests fake the `AI` binding; they never call Workers AI.
- Live suggestions in the normal dev server need `SEISAN_REMOTE_BINDINGS=1 pnpm run dev` (billed to
  the logged-in account).
- Live end-to-end evaluation against isolated local state:

  ```sh
  CATEGORY_EXPERIMENT_STATE=.wrangler/category-experiments/run-1 \
    pnpm run dev --config vite.category-experiment.config.ts --host 127.0.0.1 --port 5174
  pnpm run categories:evaluate
  ```

  Use `--skip-seed --show-all` to rerun against already-seeded state.
