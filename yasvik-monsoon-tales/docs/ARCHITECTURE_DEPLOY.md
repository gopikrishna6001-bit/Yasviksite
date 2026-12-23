# Yasvik deploy architecture

Production code lives on `2026-06-16-wu13`. `main` is unrelated legacy history and must not be deployed.

## Current production path

- Pages project `yasvik` is Direct Upload. It cannot be switched to Git integration.
- Worker `yasvik-app-api` is deployed manually with `npm run deploy:worker`.
- Custom domain `www.yasvik.com` stays on the current Pages project until the owner approves a cutover.

## Git-integrated Pages project

`yasvik-git` is the Git-integrated preview project. Do not reuse `yasvik`. `www.yasvik.com` stays on Direct Upload project `yasvik` until the owner approves cutover.

The committed `wrangler.toml` names `yasvik-git` and includes `pages_build_output_dir`, so Pages treats that file as the deploy config. Dashboard build variables are stored on `yasvik-git`, but this Wrangler file is the source of truth and does not inject them into the build. The Cloudflare Pages build therefore loads the public storefront Supabase URL and anon key from the live `yasvik.pages.dev` bundle when those values are missing. Direct Upload still copies `wrangler.pages.toml`, which keeps project name `yasvik`.

| Setting | Value |
| --- | --- |
| Repository | `gopikrishna6001-bit/Yasviksite` |
| Production branch | `2026-06-16-wu13` |
| Root directory | `yasvik-monsoon-tales` |
| Build command | `npm ci && npm run build` |
| Build output | `dist` |
| Build env | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` |

Test only on `yasvik-git.pages.dev` and its preview URLs. Do not attach `www.yasvik.com` until the owner approves cutover. `media.yasvik.com` hotlink protection allows `www.yasvik.com` and requests with no referrer, and rejects `*.pages.dev` referrers. The storefront sends `referrer` `no-referrer` so preview images can load without changing that zone rule.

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

Pull requests into `2026-06-16-wu13` run `.github/workflows/production-pr-checks.yml`. If GitHub Actions secrets `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are unset, CI reads the same public values from the live `yasvik.pages.dev` browser bundle. Those values must not be printed in logs.
