# OPC Harness Skills

Ten free Agent Skills for building and launching small web apps with Codex, Claude Code, Pi, and other agents supported by the [Skills installer](https://github.com/vercel-labs/skills/blob/main/docs/agents.md). Start with your existing app or an editable website template.

[opc-harness.com](https://opc-harness.com) · [中文说明](README.zh-CN.md)

## Get your app online

```sh
npx skills add AniChikage/opc-harness-skills --skill opc-deploy
```

Open the project in your agent to start the launch.

> Use opc-deploy to get this app online. Show me the local preview first, then help me confirm the hosting target and public domain.

The Skill covers local checks, Cloudflare or Vercel deployment, and a check of the live site. Previews use `noindex`. After you confirm the production HTTPS origin, it prepares page titles, descriptions, canonical URLs, crawl rules, and a sitemap for public pages. The [first launch guide](skills/opc-deploy/references/first-run.md) includes a runnable example.

## Try Atlas

```sh
npx skills add AniChikage/opc-harness-skills --skill opc-atlas
```

Open your project in your coding agent and ask:

> Use opc-atlas to make a directory of our local print studios. Keep the category filters and saved list. Show me the running site and let me try saving a studio.

To explore the same template directly with Node.js 22 or newer:

```sh
git clone https://github.com/AniChikage/opc-harness-skills.git
cd opc-harness-skills/skills/opc-atlas
node scripts/site.mjs check
node scripts/site.mjs preview
```

Open the local URL printed in the terminal. Save a resource, reload, then turn on the saved-items filter. The shortlist stays in your browser. [Try the Atlas demo](https://opc-harness.com/templates/atlas/)

[![Atlas resource directory with category filters, search and a saved list](assets/atlas-preview.png)](https://opc-harness.com/templates/atlas/)

## Choose a skill

| Website skill | What you can try | Live demo |
| --- | --- | --- |
| [Atlas](skills/opc-atlas/) | Search a resource directory and save a shortlist. | [Open Atlas](https://opc-harness.com/templates/atlas/) |
| [Petal](skills/opc-petal/) | Turn a rough idea into a brief and download it as Markdown. | [Open Petal](https://opc-harness.com/templates/petal/) |
| [Journey](skills/opc-journey/) | Filter portfolio projects by discipline and open project details. | [Open Journey](https://opc-harness.com/templates/journey/) |
| [Letterline](skills/opc-letterline/) | Choose an editorial note and use it to start a project brief. | [Open Letterline](https://opc-harness.com/templates/letterline/) |
| [Marketday](skills/opc-marketday/) | Pick product variations and export a shopping list. | [Open Marketday](https://opc-harness.com/templates/marketday/) |
| [Gridline](skills/opc-gridline/) | Edit collection records and export the current view as CSV. | [Open Gridline](https://opc-harness.com/templates/gridline/) |
| [Gauge](skills/opc-gauge/) | Tick off release tasks and watch the readiness chart change. | [Open Gauge](https://opc-harness.com/templates/gauge/) |
| [Campfire](skills/opc-campfire/) | Start a local discussion thread, add replies, and export the conversation. | [Open Campfire](https://opc-harness.com/templates/campfire/) |

| Launch skill | Try the included example |
| --- | --- |
| [Website deployment](skills/opc-deploy/) | Prepare a preview, publish with basic SEO, and check the live pages and assets. |
| [Merchant policy review](skills/opc-legal-compliance/) | Compare published pages with confirmed merchant terms. Run `python3 scripts/review.py` from the skill folder to generate a Markdown report. |

To install another skill, replace `opc-atlas` in the command above with its directory name. For manual installation, copy the whole skill folder into your project’s `.agents/skills/` (Codex) or `.claude/skills/` (Claude Code). Each folder includes a bilingual quick start.

## License

OPC Harness code and documentation are [MIT licensed](LICENSE). The bundled Inter font uses the [SIL Open Font License](skills/opc-atlas/template/fonts/OFL.txt).
