# Development

Use `pnpm`. Commands are in `package.json`.

## Browser Verification

Verify in a browser when changing visible layout, responsive behavior, scrolling, or user flows, not
for every small cleanup.

- Use the in-app Browser plugin (`[@Browser](plugin://browser@openai-bundled)`) rather than
  standalone Playwright.
- Take screenshots and inspect them visually. Do not rely only on DOM geometry or computed styles.
- For timeline pagination or scroll changes, check initial latest-record position, loading older
  records without jumps, detail navigation and back, and mobile CTA clearance.

## Local Configuration

- Copy `.dev.vars.example` to `.dev.vars`; never commit it.
- The local environment in `wrangler.jsonc` sets `LOCAL_DEV_LOGIN_CODE` to `123456` for localhost
  login. Login still validates email domains through Cloudflare DNS over HTTPS, so local dev needs
  outbound access to `cloudflare-dns.com`.

## CLI Against Deployed Environments

`pnpm run api -- <command>` targets localhost by default; `--env=dev` and `--env=production` target
the deployed sites. Dev and remote admin requests fetch a Cloudflare Access token per concrete
request URL (different paths can belong to different Access applications). If `cloudflared` has no
cached login for that application, run `cloudflared access login <request-url>` first.

## Local Dev Server For Live API Probes

Use this when a task needs a fresh local Worker state (reproductions, verification, probing). Never
probe production.

1. Record `git rev-parse HEAD`, the current time, and `git status --short`.
2. If `.wrangler/state` exists, move it to a unique `.wrangler/state-backup-<YYYYMMDD-HHMMSS>` and
   note the path. Never delete the user's state.
3. Start `pnpm run dev` from the repo root and keep its session ID. Wait for
   `http://localhost:5173/api/ping` to return `200`.
4. Call only `localhost:5173` or `127.0.0.1:5173`. Capture method, endpoint, status, and relevant
   bodies.
5. **Always clean up, even on failure:** stop that exact dev session, move away the generated
   `.wrangler/state`, restore the backup to `.wrangler/state`, and check `git status --short`. If
   cleanup fails, report the backup path and current state path.
