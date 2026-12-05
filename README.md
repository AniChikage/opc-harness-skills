# OPC Harness Skills

Ten free agent skills for building and launching small websites with Codex or Claude Code. Start with a working resource directory, portfolio, storefront, or discussion board. Each website skill includes editable HTML, CSS, JavaScript, and a local preview.

[opc-harness.com](https://opc-harness.com) · [中文说明](README.zh-CN.md)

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
| [Website deployment](skills/opc-deploy/) | Catch a preview that returns HTTP 200 with the wrong page or stylesheet. Run `node examples/print-shop/replay.mjs` from the skill folder. |
| [Merchant policy review](skills/opc-legal-compliance/) | Compare published pages with confirmed merchant terms. Run `python3 scripts/review.py` from the skill folder to generate a Markdown report. |

To install another skill, replace `opc-atlas` in the command above with its directory name. For manual installation, copy the whole skill folder into your project’s `.agents/skills/` (Codex) or `.claude/skills/` (Claude Code). Each folder includes a bilingual quick start.

## License

OPC Harness code and documentation are [MIT licensed](LICENSE). The bundled Inter font uses the [SIL Open Font License](skills/opc-atlas/template/fonts/OFL.txt).
