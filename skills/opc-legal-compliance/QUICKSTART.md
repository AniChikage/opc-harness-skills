# Privacy & refunds / 隐私与退款政策

## Get your first result / 解压后直接试用

Draft or update your Terms, Privacy and Refund pages from [payment-review policy templates / 过审条款模板](references/policy-templates.md), then run `python3 scripts/review.py` (Windows: `py -3 scripts/review.py`). 在解压后的目录运行，添加 `--lang zh` 即可获得中文报告。

Open `merchant-review/merchant-review.md` and `merchant-review/policy-copy.md`. 对照[完成的商户核对单](examples/finished/merchant-review.md)，示例应有 16 项匹配。

## Use your own pages / 换成自己的网页

Replace the URL and filename below with your page and its saved HTML. Repeat `--prepare URL HTML` for more pages. 用自己的网址和本地 HTML 替换两个参数，工具会生成专属清单和段落、链接、报价索引。

```sh
python3 scripts/review.py --prepare "https://your-shop.example/checkout/" "checkout.html" --lang zh --out "my input"
```

Enter confirmed records in `my input/brief.json`, then run the following. 填好清单并确认后运行下面这条命令。

```sh
python3 scripts/review.py "my input/brief.json" --lang zh --out "my review"
```

[Walk through the example / 中文操作与换自己的数据](references/first-run.md)

## Use with your agent / 交给你的 Agent

Keep the entire folder together. You can use the standalone tool in the unzipped directory. For your agent, open [the installer](https://opc-harness.com/skills/legal-compliance/install.md) to preserve local edits on a repeat install.

> Use opc-legal-compliance to compare the policies we confirmed with our checkout and public pages. Keep our current contact form or email, draft our wording and list open decisions.

> 用 opc-legal-compliance 核对商家确认的政策与结账、公开页面，沿用现有客服表单或邮箱，输出对客摘录和仍待决定的事项。

Product page: https://opc-harness.com/skills/legal-compliance/
