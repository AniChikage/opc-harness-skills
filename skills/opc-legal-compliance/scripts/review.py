"""Compare the merchant's decisions with saved storefront HTML and prepare a review packet."""
import sys
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit

sys.dont_write_bytecode = True
from page_snapshot import FINDINGS_ZH, compare, display, load_inputs, location, records, required_text, save_outputs


def has_link(page, base, target):
    expected = urlsplit(target)
    for href in page.links:
        actual = urlsplit(urljoin(base, href))
        if expected.scheme == "mailto":
            if actual.scheme == "mailto" and unquote(actual.path).casefold() == unquote(expected.path).casefold():
                return True
        elif (actual.scheme.lower(), actual.netloc.lower(), actual.path or "/", actual.query, unquote(actual.fragment)) == (
                expected.scheme.lower(), expected.netloc.lower(), expected.path or "/", expected.query, unquote(expected.fragment)):
            return True
    return False


def run():
    brief, pages, output, zh = load_inputs(__doc__, Path(__file__).resolve().parents[1] / "examples/merchant.json", "merchant-review", "merchant")
    merchant = required_text(brief, "merchant")
    rows = []
    decisions = []
    copy = [f"# {merchant} · " + ("对客文案草稿" if zh else "Proposed storefront wording"), "", ("商家记录日期 " if zh else "Merchant record dated ") + brief["asOf"], ""]
    for rule in records(brief.get("statements"), "statements"):
        label = required_text(rule, "topic")
        if not isinstance(rule.get("confirmed"), bool):
            raise ValueError(f"Set confirmed to true or false for {label}.")
        if not rule["confirmed"] or not isinstance(rule.get("wording"), str) or not rule["wording"].strip():
            decisions.append(label)
            rows.append((label, "商家记录" if zh else "Merchant record", "Needs merchant decision", "等待商家确认具体措辞" if zh else "Supply confirmed wording before using it."))
            continue
        wording = rule["wording"].strip()
        copy.extend([f"## {display(label)}", "", wording, ""])
        for check in records(rule.get("checks"), f"checks for {label}"):
            expected = required_text(check, "expect") if "expect" in check else wording
            url, status, actual = compare(pages, required_text(check, "at"), expected, check.get("reject", []))
            evidence = actual if status == "Match" else (f"预期：{expected} / 观察：{actual or '（无）'}" if zh else f"Expected: {expected} / Observed: {actual or '(none)'}")
            rows.append((label, url, status, evidence))

    contact = brief.get("support")
    if not isinstance(contact, dict):
        raise ValueError("Supply support.target (mailto: or a help URL) and support.pages.")
    if not contact.get("target"):
        label = "客服入口" if zh else "Support contact"
        decisions.append(label)
        rows.append((label, "商家记录" if zh else "Merchant record", "Needs merchant decision",
                     "填写客服表单或邮箱" if zh else "Choose the existing contact form or mailbox."))
    else:
        target = required_text(contact, "target")
        dest = urlsplit(target)
        if not ((dest.scheme == "mailto" and "@" in dest.path and not dest.netloc) or
                (dest.scheme in ("http", "https") and dest.hostname and not dest.username and not dest.password)):
            raise ValueError("support.target must be a mailto: address or an absolute public support URL.")
        contact_pages = contact.get("pages")
        if not isinstance(contact_pages, list) or not contact_pages:
            raise ValueError("List the page keys to check in support.pages.")
        contact_matches = True
        for key in contact_pages:
            if key not in pages:
                raise ValueError(f"Unknown support page {key!r}.")
            base, page = pages[key]
            found = has_link(page, base, target)
            contact_matches = contact_matches and found
            rows.append(("客服链接" if zh else "Support link", base, "Match" if found else "Contact link missing", target))
        if contact_matches:
            label = "联系客服" if zh else "Contact support"
            contact_text = unquote(dest.path) if dest.scheme == "mailto" else target
            copy += ["## " + label, "", f"[{contact_text}]({target})", ""]

    for nav in brief.get("links", []):
        key = required_text(nav, "from")
        if key not in pages:
            raise ValueError(f"Unknown source page {key!r}.")
        destination = required_text(nav, "to")
        base, page = pages[key]
        target, text = location(pages, destination)
        status = "Match"
        if text is None:
            status = "Destination anchor missing or duplicated"
        elif not has_link(page, base, target):
            status = "Policy link missing"
        rows.append(("公开页面导航" if zh else "Public navigation", base, status, target))

    mismatches = sum(row[2] not in ("Match", "Needs merchant decision") for row in rows)
    matched = len(rows) - mismatches - len(decisions)
    totals = (f"{matched} 项匹配，{mismatches} 处页面问题，{len(decisions)} 项待商家决定。" if zh
              else f"{matched} matched; {mismatches} page issues; {len(decisions)} merchant decisions.")
    report = [f"# {merchant} · " + ("商户核对记录" if zh else "Merchant review"), "",
              ("快照日期 " if zh else "Snapshot date ") + brief["asOf"], "", totals, "",
              "| 项目 | 位置 | 核对结果 | 证据 |" if zh else "| Item | Surface | Finding | Evidence |", "| --- | --- | --- | --- |"]
    for label, url, status, evidence in rows:
        result = FINDINGS_ZH.get(status, status) if zh else status
        report.append("| " + " | ".join(map(display, [label, url, result, evidence])) + " |")
    report += ["", "## 仍需外部验证" if zh else "## Remaining external checks", "",
               "退出登录后打开网页并实际测试客服渠道，记录送达结果。支付平台的决定与当地法律判断需另外确认。" if zh else
               "Open the pages signed out and exercise the support channel. Live delivery, provider approval and jurisdiction-specific legal review remain unverified."]
    if decisions:
        report += ["", "## 待商家决定" if zh else "## Merchant decisions", ""] + ["- " + display(label) for label in decisions]
    save_outputs(output, {"merchant-review.md": "\n".join(report), "policy-copy.md": "\n".join(copy)}, zh)
    print(totals)
    if mismatches:
        return 1
    return 3 if decisions else 0


if __name__ == "__main__":
    try:
        sys.exit(run())
    except (OSError, ValueError, KeyError, TypeError, AttributeError) as error:
        print("Check the brief or snapshot:", error, file=sys.stderr)
        sys.exit(2)
