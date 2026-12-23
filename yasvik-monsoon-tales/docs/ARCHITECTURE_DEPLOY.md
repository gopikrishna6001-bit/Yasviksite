# Yasvik deploy architecture

Production code lives on `2026-06-16-wu13`. `main` is unrelated legacy history and must not be deployed.

## Current production path

- Pages project `yasvik` is Direct Upload. It cannot be switched to Git integration.
- Worker `yasvik-app-api` is deployed manually with `npm run deploy:worker`.
- Custom domain `www.yasvik.com` stays on the current Pages project until the owner approves a cutover.

## Proposed Git-integrated Pages project

Create a new Pages project. Do not reuse `yasvik`.

| Setting | Value |
| --- | --- |
| Repository | `gopikrishna6001-bit/Yasviksite` |
| Production branch | `2026-06-16-wu13` |
| Root directory | `yasvik-monsoon-tales` |
| Build command | `npm ci && npm run build` |
| Build output | `dist` |
| Build env | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` |

Test only on the new project's `*.pages.dev` URL. Do not attach `www.yasvik.com` until the owner approves cutover.

### Cutover and rollback

1. Keep Direct Upload project `yasvik` unchanged as rollback.
2. Confirm the new preview matches production for `/`, `/shop/`, feeds, search, and checkout.
3. Owner approves moving `www.yasvik.com` to the new project.
4. If the new project fails, point `www.yasvik.com` back to `yasvik`. The old project remains deployable with `npm run deploy:pages`.

## Worker Git deploys

Connect `yasvik-app-api` to Workers Builds on the same repository and production branch. Deploy command: `npx wrangler deploy --config wrangler.worker.toml` from `yasvik-monsoon-tales`. Preserve existing secrets, vars, bindings, cron `30 2 * * *`, and route `www.yasvik.com/api/*`. Do this only after owner approval. Until then, Worker deploys stay manual.

## Branch hygiene

Do not rename `2026-06-16-wu13` in this change. A later rename to `production` needs a migration plan for Cloudflare production branch, Cursor base branch, docs, and open PRs. Protect or archive `main` so it cannot be deployed by mistake.

## Proposed Bot Fight / WAF rule

Do not apply this until the owner approves.

Allow verified AI crawlers and measurement requests only for:

- `/`
- `/llms.txt`
- `/llms-full.txt`
- `/catalog/*`
- `/api/catalog/*`
- `/store`
- `/shop`
- `/shop/*`

Keep the existing challenge on other paths. Do not disable Bot Fight globally.

## CI

Pull requests into `2026-06-16-wu13` run `.github/workflows/production-pr-checks.yml`. If GitHub Actions secrets `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are unset, CI uses the same public storefront URL and anon key already shipped in the browser bundle. Those values must not be printed in logs.
