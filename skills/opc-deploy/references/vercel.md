# Launch with Vercel

For a Git-connected project, open the deployment created by the selected branch. For terminal deployment, check `vercel --version` or use `npx vercel --version` on demand. Keep that launcher for subsequent commands, for example `npx vercel whoami` and, when the owner chooses to connect their account, `npx vercel login`. Link the intended team and project before uploading a preview. [Vercel CLI](https://vercel.com/docs/cli)

1. Inspect the repository. For a Vercel-supported framework keep its preset. For a static export identify the actual output containing index.html and the public assets. A Cloudflare-only backend requires an explicit plan before moving it.
2. Use the owner's Vercel project or import the repository into their selected team. Check the project root, package manager, build command and output directory. Set required secrets in the correct environment using the dashboard or CLI.
3. Create a Preview deployment from the feature branch or run `vercel deploy` in the linked project. Open the returned preview URL. Check a direct inner route, asset delivery and the application workflow. Note any Deployment Protection applied to the preview.
4. With production approval, use the project's Production deployment flow. If Production variables differ, build with those settings and test that deployment; identify the exact deployment attached to the domain. Set the custom domain in Project Settings and use the DNS records Vercel shows for that domain.
5. Check the final HTTPS URL and the visible result. Record the previous deployment for rollback. A CLI upload or a successful local build alone does not establish that the custom domain works.

[Vercel deployment environments](https://vercel.com/docs/deployments/environments) / [Vercel CLI deploy](https://vercel.com/docs/cli/deploy) / [Custom domains](https://vercel.com/docs/domains/working-with-domains/add-domain)
