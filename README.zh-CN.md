# OPC Harness Skills

10 个免费 Agent Skills。用常用的 Codex、Claude Code、Pi 等 Agent，把已经能跑的 Web 应用发到公网。刚起步也可以从 8 个可编辑的网站模板里选一个。[安装器支持的 Agent](https://github.com/vercel-labs/skills/blob/main/docs/agents.md)

[opc-harness.com](https://opc-harness.com) · [English](README.md)

## 让现有应用上线

```sh
npx skills add AniChikage/opc-harness-skills --skill opc-deploy
```

在项目目录打开你平时用的 Agent。

> 用 opc-deploy 帮我把这个应用上线。先跑通本地预览，再跟我确认托管平台和正式域名。

Agent 会检查项目和本地预览，带你部署到 Cloudflare 或 Vercel，再验收公网地址。预览默认带 `noindex`。确认正式 HTTPS 域名后，流程会补齐页面标题、描述、规范网址、抓取规则和面向公开页面的站点地图。[首次上线指南](skills/opc-deploy/references/first-run.md)

## 先试试 Atlas

```sh
npx skills add AniChikage/opc-harness-skills --skill opc-atlas
```

在你的项目里打开 Codex 或 Claude Code，输入：

> 用 opc-atlas 帮我做一份本地版画工作室目录。保留分类筛选和收藏功能，启动本地预览，让我试着收藏一家工作室。

也可以直接运行模板。需要 Node.js 22 或更高版本。

```sh
git clone https://github.com/AniChikage/opc-harness-skills.git
cd opc-harness-skills/skills/opc-atlas
node scripts/site.mjs check
node scripts/site.mjs preview
```

打开终端输出的本地网址，收藏一个条目，刷新页面后勾选收藏筛选项，就能看到刚刚保存的条目。[在线体验 Atlas](https://opc-harness.com/templates/atlas/)

[![Atlas 资源目录的分类、搜索和收藏筛选界面](assets/atlas-preview.png)](https://opc-harness.com/templates/atlas/)

## 选择 Skill

| 网站模板 | 可以用它做什么 | 在线体验 |
| --- | --- | --- |
| [Atlas](skills/opc-atlas/) | 搜索资源、按分类筛选、保存收藏清单 | [打开 Atlas](https://opc-harness.com/templates/atlas/) |
| [Petal](skills/opc-petal/) | 整理零散想法，生成并下载 Markdown 项目简报 | [打开 Petal](https://opc-harness.com/templates/petal/) |
| [Journey](skills/opc-journey/) | 按类别浏览作品集，打开项目详情 | [打开 Journey](https://opc-harness.com/templates/journey/) |
| [Letterline](skills/opc-letterline/) | 从一篇编辑手记出发，起草项目简报 | [打开 Letterline](https://opc-harness.com/templates/letterline/) |
| [Marketday](skills/opc-marketday/) | 挑选商品规格，导出购物清单 | [打开 Marketday](https://opc-harness.com/templates/marketday/) |
| [Gridline](skills/opc-gridline/) | 编辑表格记录，把当前视图导出为 CSV | [打开 Gridline](https://opc-harness.com/templates/gridline/) |
| [Gauge](skills/opc-gauge/) | 勾选发布检查项，查看就绪度图表 | [打开 Gauge](https://opc-harness.com/templates/gauge/) |
| [Campfire](skills/opc-campfire/) | 在浏览器里发起讨论、回复并导出对话 | [打开 Campfire](https://opc-harness.com/templates/campfire/) |

| 上线工具 | 在对应 Skill 目录中运行示例 |
| --- | --- |
| [网站部署](skills/opc-deploy/) | 生成预览和正式产物，配置基础 SEO，再检查实际页面和静态资源。 |
| [商店政策核对](skills/opc-legal-compliance/) | 运行 `python3 scripts/review.py --lang zh`，生成示例商店的价格、续订、退款与联系方式核对报告。 |

安装其他 Skill 时，把安装命令里的 `opc-atlas` 换成对应目录名即可。手动安装时，将整个 Skill 目录放入项目的 `.agents/skills/`（Codex）或 `.claude/skills/`（Claude Code）。每个 Skill 都附有中英文快速上手说明。

## 许可证

代码和文档采用 [MIT 许可证](LICENSE)。模板附带的 Inter 字体采用 [SIL Open Font License](skills/opc-atlas/template/fonts/OFL.txt)。
