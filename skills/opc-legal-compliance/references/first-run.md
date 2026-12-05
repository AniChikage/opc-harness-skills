# Prepare a merchant review / 生成商户核对稿

From the unzipped `opc-legal-compliance` directory, run with standard Python 3. On Windows use `py -3` if needed.

```sh
python3 scripts/review.py --out "my merchant review"
```

Open `merchant-review.md` for findings with page addresses, and `policy-copy.md` for the merchant-confirmed wording. The fictional two-offer store produces 16 matches. [Finished review](../examples/finished/merchant-review.md) · [Finished policy excerpts](../examples/finished/policy-copy.md)

**直接用自己的网页创建清单。** 每个 `--prepare` 接一个公开 URL 和一个本地 HTML，可重复添加多页。命令生成 `brief.json` 和 `page-inventory.txt`，已有清单会保留。初始行全部待确认，工具不会把网页原文自动当成商家决策。

```sh
python3 scripts/review.py --prepare "https://atlas.example/checkout/" "examples/pages/checkout.html" --name "我的商户" --lang zh --out "my input"
python3 scripts/review.py "my input/brief.json" --out "my review"
```

把确认后的对客原文写进 `wording`，用 `checks` 指定哪些页面应该这样写。其他语言的表述可放在 `expect`，旧表述可放在 `reject`。客服渠道填在 `support.target`。从清点结果把需要验证的导航加入 `links`。 填写实际证据、日期，确认对应行再复跑。For your own shop, substitute your public URL and local snapshot in the first command. Repeat `--prepare URL HTML` for each additional page. Edit the generated brief, then use the second command to review it.

**先列出条款段落。** 运行 `python3 scripts/review.py --inspect "examples/pages/checkout.html" --lang zh`，再把参数换成自己的 HTML。工具会列出可见段落和 JSON-LD 报价编号及金额，直接复制对应的页键或 ID 即可。用 `--lang zh` 可生成中文报告，也可以在 JSON 中填写 `"language": "zh"`。

Inspect saved HTML before building your brief. The same `--inspect` command accepts multiple quoted filenames and lists the actual anchors, wording and JSON-LD IDs. Use the displayed page key in the brief, or choose your own key and keep it consistent.

## Bring a real offer

- `pages` connects a short key, a public page URL and its UTF-8 HTML file. File paths resolve beside the JSON. For a JavaScript checkout, copy the rendered `<html>` from the browser's Elements panel. Use a test checkout and remove personal order data before saving.
- Give every distinct offer or operational practice its own `topic`. Enter the wording the merchant actually confirmed and the places it appears. `checkout#kit-refund` checks the element with that HTML ID. A bare page key checks the whole visible page. An optional `expect` can describe different wording in a locale, and `reject` identifies a known conflicting phrase. The comparisons cover the supplied phrases and anchors.
- Use `support.target` for the real public contact link, such as a mailto address **or a public support form URL**. List the pages where it should appear. In `links`, specify actual policy destinations and fragments. Ensure these links also work live while signed out.
- The report regenerates its two named files in the chosen output directory. Exit 1 means at least one page issue remains. Exit 3 means only merchant decisions remain. Both statuses write the review and confirmed wording. Exit 2 identifies an input problem. Exit 0 means all declared checks matched. 已核对到的客服表单或邮箱会直接进入对客稿。 Live inbox delivery, payment-provider review and jurisdiction-specific advice remain separate.

**Rehearse a repair.** In a working copy replace `pages/checkout.html` with `previous-checkout.html`. Check the two findings, correct the refund wording and link to the terms anchor, and rerun. To try an undecided policy, set that statement's `confirmed` to false. Its draft wording drops out until the merchant supplies a decision.
