# Preview and production SEO

The Agent uses the project’s rendered content and published routes. The owner confirms where the app will be deployed and its public HTTPS origin. Until then, prepare a preview.

## Static build

Use the directory containing the final deployable HTML and public assets. For a client-side app with public routes that share one HTML shell, use the framework’s prerendering or server-rendering support for the pages that need their own metadata. From the installed Skill folder, pass the project’s actual paths to the script (Node.js 22+).

```sh
node scripts/prepare-site.mjs /project/dist /project/launch-preview
node scripts/prepare-site.mjs /project/dist /project/launch-public --site-url https://your-site.example
```

Each run produces a new directory. Use that directory as the host’s static asset output. For a remote rebuild, keep the two preparation scripts (`prepare-site.mjs` and `seo.mjs`) together in the project and call them after the normal build. Set the confirmed URL only in the production build.

- Preview output marks HTML `noindex` and drops sitemap references and files. The bundled template preview server sends the same directive over HTTP.
- Public output fills missing titles and descriptions from the page, adds absolute canonical URLs, and creates `sitemap.xml` with a reference in `robots.txt`. It preserves authored metadata and sitemap configuration. Utility pages and pages with authored `noindex` are excluded from the generated sitemap.
- Match the host’s existing URL rules. Pass `--clean-urls` when extensionless URLs are served for `.html` files, including Cloudflare’s default HTML handling. Pass `--trailing-slash always` or `--trailing-slash never` when the host enforces that policy. Keep the same settings in preview and production.

## Server-rendered app

Use the framework’s own metadata, public route inventory, and response headers. Keep the app’s existing build and deployment commands.

1. Use the project’s production-only origin setting or add one named `SITE_URL`. Set it to the owner-confirmed HTTPS origin in Production. A build or request without that confirmed setting uses preview metadata. Leave this setting out of hosted preview environments.
2. In the preview environment, set `X-Robots-Tag: noindex` on HTML responses or add the equivalent robots metadata in the server-rendered document. Keep the sitemap route unavailable and remove sitemap declarations from preview crawl rules. Cloudflare Worker-generated responses need their own headers. Vercel normally adds the preview header at the platform level.
3. In production, fill missing titles and descriptions per route. Compute canonical URLs from the configured origin and the framework’s public routes. Serve a sitemap of those canonical public URLs and a `robots.txt` that points to it. Keep authored exclusions and authentication. On Next.js, use the Metadata API and route handlers for the environment-dependent crawler routes. On a Worker, set metadata in the existing HTML renderer and serve the crawler files from the existing router or asset binding.
4. Build and verify both environments. If a deployed response disagrees with its intended settings, fix the renderer or the host configuration and check the resulting URL again.

[Cloudflare response headers](https://developers.cloudflare.com/workers/static-assets/headers/) · [Vercel response headers](https://vercel.com/docs/headers/response-headers)

## Read the result

Use a directly served URL for the homepage and an inner route in each environment.

```sh
node scripts/check-seo.mjs https://your-preview.example/
node scripts/check-seo.mjs https://your-site.example/ --site-url https://your-site.example
```

For previews, the checker looks for `noindex` and verifies the sitemap is omitted. For a public page, it checks the returned HTML, title, description, canonical, crawl rules, and sitemap membership. Also run `check-preview.mjs` for the page content and a real asset. Actual search indexing is observed separately after publication. Keep access control in place for private content.
