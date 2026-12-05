# Cloudflare Launch & Fallback Checklist

Use this reference when taking a beginner from a local project folder to a verified live HTTPS website on Cloudflare Workers, or when deploying via Vercel or portable static hosting.

## 1. Starter `wrangler.jsonc` for a Custom-Domain Production Site

```jsonc
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "my-product-site",
  "main": "src/worker.mjs",
  "compatibility_date": "2026-11-01",
  "workers_dev": false,
  "preview_urls": false,
  "routes": [
    { "pattern": "your-site.example", "custom_domain": true },
    { "pattern": "www.your-site.example", "custom_domain": true }
  ],
  "assets": {
    "directory": "./dist",
    "binding": "ASSETS",
    "html_handling": "auto-trailing-slash"
  },
  "d1_databases": [
    {
      "binding": "DB",
      "database_name": "my-product-db",
      "database_id": "REPLACE_WITH_ID_FROM_WRANGLER_D1_CREATE",
      "migrations_dir": "migrations"
    }
  ]
}
```

Notes:
- For an **initial preview** before you attach a custom domain, keep `workers_dev: true` and emit `<meta name="robots" content="noindex">` on all HTML pages so Google does not index your staging URL.
- For an **indexable production site**, set `workers_dev: false` and `preview_urls: false`, attach the confirmed custom domain via `routes` (`"custom_domain": true`), and remove `noindex` from public pages.
- Add a lightweight `www` redirect at the top of your Worker `fetch` handler so every visitor and crawler lands on one canonical host:

```javascript
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === 'www.your-site.example') {
      return Response.redirect(`https://your-site.example${url.pathname}${url.search}`, 301);
    }
    // ... API routes ...
    return env.ASSETS.fetch(request);
  },
};
```

## 2. Step-by-Step Cloudflare Onboarding Commands

Run each step only when needed, and stop immediately if authentication or a prerequisite is missing:

1. **Check Wrangler authentication**:
   ```sh
   npx wrangler whoami
   ```
   If not signed in, run:
   ```sh
   npx wrangler login
   ```
   Guide the user: *"Approve access in the Cloudflare browser window that just opened, then tell me when it says you are logged in."*

2. **Create and migrate D1 database (only if the app uses SQL/D1)**:
   ```sh
   # Create once — copy the returned database_id into wrangler.jsonc
   npx wrangler d1 create my-product-db

   # Test migrations locally first
   npx wrangler d1 migrations apply my-product-db --local

   # Apply to production after owner confirms deploy
   npx wrangler d1 migrations apply my-product-db --remote
   ```

3. **Keep local secrets in `.dev.vars` (git-ignored) and push production secrets via Wrangler**:
   ```text
   # .dev.vars (local only — NEVER commit)
   AUTH_SECRET=replace-with-64-hex-characters
   ```
   Generate a strong random `AUTH_SECRET` (32–256 chars) locally without printing it into logs, then upload each production secret securely:
   ```sh
   npx wrangler secret put AUTH_SECRET
   ```
   Check which secret names exist on Cloudflare (lists names only, never values):
   ```sh
   npx wrangler secret list
   ```

4. **Packaging dry run before deploying**:
   ```sh
   npx wrangler deploy --dry-run
   ```

5. **Deploy after explicit owner confirmation**:
   ```sh
   npx wrangler deploy
   ```

## 3. Custom Domain & DNS Checklist for Beginners

- **Domain bought on Cloudflare Registrar**: DNS is already managed by Cloudflare. Adding `{ "pattern": "your-site.example", "custom_domain": true }` in `wrangler.jsonc` and deploying automatically creates the DNS record and provisions free HTTPS/SSL.
- **Domain bought elsewhere (Namecheap, Porkbun, GoDaddy, etc.)**:
  1. In Cloudflare Dashboard -> **Add a domain** -> enter `your-site.example` -> choose the **Free** plan.
  2. Cloudflare displays two nameservers (for example `alice.ns.cloudflare.com` and `bob.ns.cloudflare.com`).
  3. Open your domain registrar's **Nameservers** setting, switch to **Custom DNS**, and paste those two Cloudflare nameservers.
  4. Wait for Cloudflare to show status **Active** (usually 5–30 minutes), then run `npx wrangler deploy`.
- **SSL/TLS mode**: Ensure Cloudflare SSL/TLS encryption mode is **Full** or **Full (strict)** (never **Flexible**, which causes redirect loops).

## 4. Mandatory Live Readback Checks After Deploy

Never declare victory merely because `wrangler deploy` printed a URL. Run live readback checks against `https://your-site.example`:

1. **Homepage and primary pages return HTTP 200**:
   ```sh
   curl -sSI https://your-site.example/
   ```
2. **`www` redirects cleanly with 301**:
   ```sh
   curl -sSI https://www.your-site.example/
   ```
   Expect `HTTP/2 301` and `location: https://your-site.example/`.
3. **Linked CSS, JS, favicon, and OG image return HTTP 200** (no missing hashed asset paths or 404s).
4. **`robots.txt` and `sitemap.xml` reflect the live origin** (and previews instead return `noindex` without a public sitemap).
5. **Health endpoint (if backend exists)** returns `200` and confirms expected bindings without exposing secret values.
6. Verify an inner page and its stylesheet with the checker in this Skill. Replace the sample paths and expected headline with those of your site.

   ```sh
   node scripts/check-preview.mjs https://your-site.example /about/ "About the studio" /assets/site.css
   ```

## Vercel and other static hosts

Use [the Vercel guide](vercel.md) to create a preview, check the inner route, and promote the reviewed version to production. If the upload response is interrupted, look for the deployment in your provider dashboard before retrying.

For a static host, build into a fresh output directory using the project's own build command. A website Skill in this repository can serve its `template/` directory directly. Check the published hostname, page paths and asset types after upload.
