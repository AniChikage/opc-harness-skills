# OPC Harness Skills

10 个可用于 Codex 和 Claude Code 的免费 Skill。8 个网站模板都带有可编辑的 HTML、CSS、JavaScript 和本地预览工具。另外两个 Skill 可以检查部署后的页面和资源，以及商店公开政策与实际承诺是否一致。

[opc-harness.com](https://opc-harness.com) · [English](README.md)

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
| [网站部署](skills/opc-deploy/) | 运行 `node examples/print-shop/replay.mjs`，识别返回 HTTP 200 却展示了错误页面或样式的预览。 |
| [商店政策核对](skills/opc-legal-compliance/) | 运行 `python3 scripts/review.py --lang zh`，生成示例商店的价格、续订、退款与联系方式核对报告。 |

安装其他 Skill 时，把安装命令里的 `opc-atlas` 换成对应目录名即可。手动安装时，将整个 Skill 目录放入项目的 `.agents/skills/`（Codex）或 `.claude/skills/`（Claude Code）。每个 Skill 都附有中英文快速上手说明。

## 许可证

代码和文档采用 [MIT 许可证](LICENSE)。模板附带的 Inter 字体采用 [SIL Open Font License](skills/opc-atlas/template/fonts/OFL.txt)。
