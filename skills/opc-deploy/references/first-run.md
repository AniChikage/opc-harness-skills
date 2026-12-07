# Take one inner route from a build to a preview

For a first launch, follow [the preview and production SEO guide](basic-seo.md) after identifying the build output. It shows how to prepare a `noindex` preview and add basic SEO when the owner confirms the public origin.

Open the [completed handoff / 路由验收成品](../examples/finished/preview-handoff.html) to see a real mobile screenshot when a pricing URL falls back to the homepage, and the corrected result. Run `node examples/print-shop/replay.mjs` from the downloaded Skill for a Node-only replay of both HTTP checks.

Start the project's preview, then run the included checker from the Skill folder using its actual origin, inner page, one phrase specific to that page, and an asset from its HTML. Node.js 18+ supplies fetch.

```sh
node scripts/check-preview.mjs http://127.0.0.1:4173 /pricing/ "Class passes" /styles.css
```

同一条命令也可以检查已经获准上传的预览地址。若所有内页都被重写到首页，页面可能返回 200，报告会指出缺失的页面文字。若 CSS 路径返回 HTML，报告单列该资源的状态与类型。依赖登录的动态操作另用买家的测试账号核对。


Example request: a small catalogue has a homepage, /pricing/ and an account page. Inventory each route before choosing a host. Trace the account page's data call. A public homepage can work while the database-backed path is unavailable.

| Read from the repository | Decision |
| --- | --- |
| Build output contains only HTML, JS and assets; the primary action runs in the browser | Serve that directory locally from its root. Use its real asset paths and try a direct visit to an inner route. |
| The application needs an API or server rendering | Run the framework preview or local Worker with its test bindings. Check a route that reads the backend. |
| Static frontend calls a separately deployed service | Record the backend URL and intended preview origin. Verify the two communicate before attaching a custom domain. |

A first handoff contains the actual command, build/output location, local URL, inner route and observed action. For the hosted phase add preview URL, deployment ID, environment and previous working release. If CSS returns HTML, inspect the output root and catch-all rewrite. If only deep links fail on refresh, inspect host routing. If a preview uses production data, stop that preview's business test and correct the environment binding. With no hosting account connected, complete the local handoff and name the one remaining host action.
