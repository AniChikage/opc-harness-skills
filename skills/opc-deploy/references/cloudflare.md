# Launch with Cloudflare

Use the project's package manager and locked Wrangler version. If the lockfile already lists Wrangler, restore the project's dependencies first. For a Worker project missing Wrangler, add the dev dependency (npm: `npm install -D wrangler`; pnpm: `pnpm add -D wrangler`). Run `npx wrangler --version` or `pnpm exec wrangler --version` in the project, then use the same launcher for `dev` and `deploy --dry-run`. A local build and dry run can run before account login. [Install Wrangler](https://developers.cloudflare.com/workers/wrangler/install-and-update/)

Check for the existing Wrangler project and account. For a static site, connect its built asset directory. For a Worker-backed site, check the Worker entry and all database, storage and queue bindings. Use separate preview resources when a test would write data. Keep secrets in the target environment.

Use the project's build, run a local Worker preview and check the home page, a direct inner route and any key API. Package the Worker with `wrangler deploy --dry-run`. For an approved preview upload, use the project's preview Worker or an enabled Workers version preview. Do not point preview bindings at production data without the owner's authorization.

After the owner confirms the intended production version, deploy with the existing release command, attach the intended custom domain, and check HTTPS, assets and the main app flow. Store the returned version and confirm the live domain serves it. See the [release checklist](launch-checklist.md) and [Workers static assets documentation](https://developers.cloudflare.com/workers/static-assets/).
