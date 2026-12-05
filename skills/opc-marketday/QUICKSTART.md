# Marketday · Quick start / 快速上手

Open your coding agent in your own project and send it this request. Substitute your brand and one real content item.
> Use opc-marketday for my project. Show the original running locally, apply my brand and content in a working copy, and show me the result of “Explore the collection”.

在你自己的项目中打开编程助手，把品牌和一条实际内容发给它。可以直接复制下面这句。

> 用 opc-marketday 帮我做一份可以继续修改的网站。先在本地打开原版，再把我的品牌和内容放进副本，带我操作一遍 “Explore the collection”，用中文说明结果。

**Local preview / 本地预览** · From the unzipped Skill folder / 在解压后的 Skill 目录内运行：

```sh
node scripts/site.mjs check
node scripts/site.mjs preview
```

Open the printed URL / 打开命令输出的本地网址。

**Use your own project / 建立自己的可编辑项目**

Run these commands from the Skill folder. Replace the destination with a new directory in your workspace. Its parent must exist. 在 Skill 目录中运行，把目标换成你平时存放网站项目的位置。已有目录会保留。

```sh
node scripts/site.mjs create "$HOME/my-shop"
cd "$HOME/my-shop"
node .opc-local/site.mjs check
node .opc-local/site.mjs preview
```

Edit this copy and keep it with your own project. 修改副本里的页面和素材，以后可从副本直接预览。

**Example** · Choose an item from the sample inventory. Change one option or quantity and follow it through the shopping flow. Record where an actual order would require a backend.

**Output / 模板产出** · A shopping list with chosen variations

Edits and troubleshooting / 修改位置和排查见 [SKILL.md](SKILL.md) 与 [design-dna.md](design-dna.md)。
