# Launch with Vercel

For a Git-connected project, open the deployment created by the selected branch. For terminal deployment, check `vercel --version` or use `npx vercel --version` on demand. Keep that launcher for subsequent commands, for example `npx vercel whoami` and, when the owner chooses to connect their account, `npx vercel login`. Link the intended team and project before uploading a preview. [Vercel CLI](https://vercel.com/docs/cli)

1. Inspect the repository. For a Vercel-supported framework keep its preset. For a static export identify the actual output containing index.html and the public assets. A Cloudflare-only backend requires an explicit plan before moving it.
2. Use the owner's Vercel project or import the repository into their selected team. Check the project root, package manager, build command and output directory. Set required secrets in the correct environment using the dashboard or CLI.
3. Follow [the preview and production SEO guide](basic-seo.md). For a static project, use the prepared directory as the Output Directory and match `cleanUrls` and `trailingSlash` to the project configuration. For a framework project, keep the existing build. Create an approved Preview deployment and check the inner route, assets, application workflow and `noindex`.
4. With approval and a confirmed domain, use the project's Production deployment flow. Build with the production settings and prepare SEO for that domain. Set the custom domain in Project Settings and use the DNS records Vercel shows for it.
5. Check the final HTTPS URL, page and assets, and the public SEO readback. Record the deployed and previous versions for rollback.

[Vercel deployment environments](https://vercel.com/docs/deployments/environments) / [Vercel CLI deploy](https://vercel.com/docs/cli/deploy) / [Custom domains](https://vercel.com/docs/domains/working-with-domains/add-domain)
