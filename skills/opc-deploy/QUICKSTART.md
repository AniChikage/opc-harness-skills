# Website deployment / 网站上线

## Get your first result / 解压后直接试用

Open [Preview handoff / 部署预览验收单](examples/finished/preview-handoff.html) in your browser. Run `node examples/print-shop/replay.mjs` in the unzipped folder.

Check the pricing route and its stylesheet before and after a routing fix. 两项请求起初都返回 200，报告里的页面文字和资源类型能解释为什么买家仍看到首页。

[Walk through the example / 中文操作与换自己的数据](references/first-run.md)

## Project tools / 项目联调工具

Use the site’s package manager. 先用 `scripts/check-preview.mjs` 检查自己的内页和资源。静态站可用 `scripts/prepare-site.mjs` 生成预览或正式产物，再用 `scripts/check-seo.mjs` 回读。预览默认 `noindex`，正式站使用确认过的 HTTPS 域名。[Preview and SEO / 预览与基础 SEO](references/basic-seo.md)

- Cloudflare · Restore the project’s Wrangler dependency or add `npm install -D wrangler` for an npm project. Check `npx wrangler --version`. 见 `references/cloudflare.md`。
- Vercel · Git-connected preview or, for terminal deployment, `npx vercel --version`. 见 `references/vercel.md`。


## Use with your agent / 交给你的 Agent

Install the Skill into the project for your usual coding agent.

```sh
npx skills add AniChikage/opc-harness-skills --skill opc-deploy
```

> Use opc-deploy to recommend Vercel or Cloudflare for my project, show me a preview and check the public URL after I approve.

> 用 opc-deploy 看看我的项目适合 Vercel 还是 Cloudflare，先给我预览，确认后再发布并验证网址。

Product page: https://opc-harness.com/skills/deploy/
