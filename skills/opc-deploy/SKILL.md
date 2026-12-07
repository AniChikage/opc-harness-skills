---
name: opc-deploy
description: Launch a web app on Cloudflare Workers/Pages or Vercel. Start with a local noindex preview, prepare basic SEO for the confirmed HTTPS domain, and verify the live pages and assets.
---

# Put a Website Online (Cloudflare or Vercel)

For a first deployment or routing audit, start with the [route and host worksheet](references/first-run.md) and `scripts/check-preview.mjs` to verify an inner route and its assets locally before asking for any cloud login or secrets.

## Plain-language rule for beginners

Never ask a first-time founder to configure dashboards, DNS records, or API secrets up front. First inspect the project, verify the build and inner routes locally on `http://127.0.0.1`, and show the working preview. Only when local checks pass should you pause and explain in plain, jargon-free language the single page to open, button to click, or secret to paste.

Share plain definitions when helpful: **Domain** (site address), **DNS** (records connecting your domain to your host), **Preview** (a private/temporary test URL before updating live visitors), **Secrets** (private API keys stored in `.dev.vars` / `.env.local` locally and in Cloudflare/Vercel encrypted secrets remotely—never committed to Git).

## Choose the host from the actual codebase

Reuse the owner's existing host, account and project when already configured. Otherwise inspect `package.json`, `wrangler.jsonc`/`wrangler.toml`, `next.config.*`, `vercel.json`, and build outputs:

- **[Cloudflare](references/cloudflare.md)** + **[release checklist](references/launch-checklist.md)**: best for static sites AND full-stack Workers + D1/R2/Queues/Durable Objects apps. Also great for zero-cost global static hosting with `custom_domain: true`.
- **[Vercel](references/vercel.md)**: best for Next.js (App Router/SSR/Server Actions), Astro/Vite static or serverless apps, and Git-connected preview branches. Note that Cloudflare-only bindings (D1, R2, Queues, Durable Objects) do not run natively on Vercel without a separate backend or migration.

## Step-by-step agent workflow

1. **Inspect the project & environment first**
   - Detect framework, package manager, build script, output directory (`dist/`, `out/`, `.next/`, `public/`), and backend bindings (database, storage, auth, payments).
   - Ensure `.gitignore` ignores `.dev.vars`, `.env`, `.env.local`, `.wrangler/`, and `.vercel/`.
   - Reuse existing account IDs, database IDs, and project links—never create duplicate databases or overwrite working production config on retries.

2. **Build and verify locally before touching any cloud account**
   - Run the project build (`npm run build` or equivalent) and apply [the default launch SEO](references/basic-seo.md). Serve the static candidate from `scripts/prepare-site.mjs`, or configure the app through its framework APIs and start its normal preview. Both local and hosted previews get `noindex` and omit the public sitemap.
   - Run `node scripts/check-preview.mjs <LOCAL_ORIGIN> <INNER_ROUTE> "<EXPECTED_TEXT>" <CSS_OR_JS_PATH>` to prove an inner route does not silently fall back to the homepage and static assets return real MIME types (`text/css`, `text/javascript`), not `text/html`.
   - Run `node scripts/check-seo.mjs <LOCAL_PAGE_URL>` to verify the preview indexing settings.
   - For Cloudflare Workers, run `npx wrangler deploy --dry-run` to validate bundling and bindings locally.
   - For database-backed apps, test local migrations (`npx wrangler d1 migrations apply DB --local` or Prisma/Drizzle local check) and exercise the core login/API flow.

3. **Confirm the deployment target with the owner**
   - Show the working preview, selected host and environment, and anything the owner needs to connect. Include the relevant payment or data mode. Confirm the HTTPS origin the owner wants to publish before preparing a public candidate.
   - Wait for explicit owner confirmation before running `wrangler deploy`, `vercel deploy`, or `vercel --prod`. Never infer production deployment approval from a request to "build" or "check".

4. **Guide one-time host setup (only what is missing)**
   - **Login**: run `npx wrangler whoami` or `npx vercel whoami`. Only if signed out, guide the owner through `npx wrangler login` or `npx vercel login` in their browser.
   - **Secrets**: upload each missing secret via `npx wrangler secret put <KEY>` or `npx vercel env add <KEY>`—never print secret values in chat or commit them to Git.
   - **Custom domain**:
     - On Cloudflare production domains, configure `"custom_domain": true`, set `"workers_dev": false` and `"preview_urls": false` so duplicate preview hostnames are not indexed, and add a `301` redirect from `www.` to apex (or vice versa).
     - On Vercel, attach the domain in Project Settings, apply the exact DNS records shown, and verify Preview vs Production environment variables separately.

5. **Deploy and verify the live site**
   - Build the approved candidate for its target environment. For a static production build, pass the confirmed origin to `prepare-site.mjs --site-url` and deploy the prepared directory. For a rendered app, use the production metadata and route configuration from [the SEO guide](references/basic-seo.md).
   - Execute the approved deploy command and record the returned deployment/version ID and rollback reference.
   - Re-run `node scripts/check-preview.mjs https://<your-domain> <INNER_ROUTE> "<EXPECTED_TEXT>" <ASSET_PATH>` against the live HTTPS URL.
   - Run `scripts/check-seo.mjs` on the homepage and a representative public inner route. Pass `--site-url` only for production. Confirm redirects and one real user action, including authentication or database access when enabled.

## Non-negotiable safety invariants

- Never deploy to production without explicit owner confirmation of the reviewed candidate build.
- Never point a preview deployment at production databases or live payment keys without explicit authorization.
- Never commit `.dev.vars`, `.env*`, or API keys to Git.
- Never claim a live domain works based solely on a successful CLI upload; always run post-deploy HTTPS readback.

## Done checklist

- [ ] Local build, inner-route check (`check-preview.mjs`), and asset MIME types passed before remote upload.
- [ ] Owner explicitly confirmed the target host, environment, secrets, and domain.
- [ ] Deployment succeeded with version/deployment ID recorded for rollback.
- [ ] Live HTTPS readback confirmed the page and assets, the expected indexing settings, and the core workflow.
