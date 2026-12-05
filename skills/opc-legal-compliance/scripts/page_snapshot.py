"""Offline reader for rendered HTML snapshots, vendored in both standalone review kits."""
import argparse
import json
import os
import re
import sys
from datetime import date
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit


def compact(text):
    return " ".join(str(text).split())


class Snapshot(HTMLParser):
    void = set("area base br col embed hr img input link meta param source track wbr".split())
    blocks = set("address article aside blockquote br dd div dl dt figcaption footer form h1 h2 h3 h4 header hr li main nav ol p section table td th tr ul".split())

    def __init__(self, file):
        super().__init__(convert_charrefs=True)
        self.stack = []
        self.text = []
        self.anchors = {}
        self.duplicates = set()
        self.links = []
        self.ld_blocks = []
        self.ld = None
        self.feed(file.read_text(encoding="utf-8-sig"))
        self.close()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        hidden = (bool(self.stack and self.stack[-1][1]) or tag in ("head", "script", "style", "template", "noscript")
                  or "hidden" in attrs or str(attrs.get("aria-hidden", "")).lower() == "true"
                  or bool(re.search(r"(?:display\s*:\s*none|visibility\s*:\s*hidden)\b", attrs.get("style") or "", re.I)))
        anchor = attrs.get("id")
        if anchor and not hidden:
            if anchor in self.anchors:
                self.duplicates.add(anchor)
            self.anchors.setdefault(anchor, [])
        if tag == "a" and attrs.get("href") and not hidden:
            self.links.append(attrs["href"])
        if tag == "script" and str(attrs.get("type", "")).lower().split(";")[0].strip() == "application/ld+json":
            self.ld = []
        if tag in self.blocks and not hidden:
            self.append_text(" ")
        if tag not in self.void:
            self.stack.append((tag, hidden, anchor))

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in self.void:
            self.handle_endtag(tag)

    def handle_endtag(self, tag):
        if tag == "script" and self.ld is not None:
            self.ld_blocks.append("".join(self.ld))
            self.ld = None
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                if tag in self.blocks and not self.stack[-1][1]:
                    self.append_text(" ")
                del self.stack[i:]
                break

    def append_text(self, value):
        self.text.append(value)
        for _, hidden, anchor in self.stack:
            if anchor and not hidden:
                self.anchors[anchor].append(value)

    def handle_data(self, value):
        if self.ld is not None:
            self.ld.append(value)
        if not self.stack or not self.stack[-1][1]:
            self.append_text(value)


def required_text(obj, key):
    value = obj.get(key)
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"Supply a nonempty string for {key}.")
    return value.strip()


def records(value, label):
    if not isinstance(value, list) or not value or not all(isinstance(item, dict) for item in value):
        raise ValueError(f"{label} must contain at least one object.")
    return value


def objects(value):
    if isinstance(value, dict):
        yield value
        for child in value.values():
            yield from objects(child)
    elif isinstance(value, list):
        for child in value:
            yield from objects(child)


def page_inventory(files, bases=()):
    keys = set()
    for i, file in enumerate(files):
        key = file.stem
        suffix = 2
        while key in keys:
            key = f"{file.stem}-{suffix}"
            suffix += 1
        keys.add(key)
        page = Snapshot(file)
        lines = [f"{file}  →  {key}"]
        for anchor, parts in page.anchors.items():
            issue = " [duplicate ID / 重复编号]" if anchor in page.duplicates else ""
            lines.append(f"  {key}#{anchor}  {compact(''.join(parts))[:155]}{issue}")
        if not page.anchors:
            lines.append(f"  {key}  {compact(''.join(page.text))[:210]}")
        for href in dict.fromkeys(page.links):
            lines.append("  Link / 链接  " + (urljoin(bases[i], href) if bases else href))
        for block in page.ld_blocks:
            try:
                data = json.loads(block)
            except ValueError:
                lines.append("  Invalid JSON-LD / 结构化数据格式错误")
                continue
            for obj in objects(data):
                if len(obj) > 1 and obj.get("@id"):
                    summary = {field: obj[field] for field in ("@type", "name", "price", "priceCurrency") if field in obj}
                    lines.append(f"  JSON-LD {obj['@id']}  {json.dumps(summary, ensure_ascii=False)}")
        yield key, page, "\n".join(lines)


def prepare_brief(pairs, output, kind, language, name):
    brief_path = output / "brief.json"
    if brief_path.exists():
        raise ValueError(f"{brief_path} already exists. Choose another --out to keep your edited brief.")
    urls = [pair[0] for pair in pairs]
    for url in urls:
        parts = urlsplit(url)
        if parts.scheme not in ("http", "https") or not parts.hostname or parts.username or parts.password or parts.fragment:
            raise ValueError(f"Use a complete public page URL without a fragment: {url}")
    files = [Path(pair[1]).resolve() for pair in pairs]
    brief = {kind: name or urlsplit(urls[0]).hostname, "asOf": date.today().isoformat(), "language": language, "pages": {}}
    inventory = []
    items = []
    for index, (key, page, details) in enumerate(page_inventory(files, urls)):
        try:
            local = os.path.relpath(files[index], output.resolve())
        except ValueError:
            local = str(files[index])
        brief["pages"][key] = {"url": urls[index], "file": local}
        inventory.append(details)
        anchor = next((a for a, parts in page.anchors.items() if a not in page.duplicates and compact(''.join(parts))), None)
        ref = f"{key}#{anchor}" if anchor else key
        label = f"{key} · " + ("待核实记录" if language == "zh" else "record to verify")
        if kind == "product":
            items.append({"label": label, "confirmed": False, "value": "", "source": ref, "also": []})
        else:
            items.append({"topic": label, "confirmed": False, "wording": "", "checks": [{"at": ref}]})
    if kind == "product":
        brief["facts"] = items
    else:
        brief.update(statements=items, support={"target": None, "pages": list(brief["pages"])}, links=[])
    save_outputs(output, {"brief.json": json.dumps(brief, ensure_ascii=False, indent=2), "page-inventory.txt": "\n\n".join(inventory)}, language == "zh")
    print("填入商家已确认的事实，将对应行 confirmed 改为 true。页键、可见段落、链接和报价编号在 page-inventory.txt。"
          if language == "zh" else "Enter verified wording and set confirmed to true for those rows. Page locations and links are in page-inventory.txt.")


FINDINGS_ZH = {
    "Match": "匹配", "Conflicting phrase": "发现冲突措辞", "Expected wording missing": "未找到预期措辞",
    "Missing or duplicate visible anchor": "可见段落编号缺失或重复", "Invalid JSON-LD": "JSON-LD 格式错误",
    "Structured node missing or ambiguous": "结构化数据节点缺失或重复", "Structured value differs": "结构化字段不一致",
    "Needs merchant decision": "待商家决定", "Contact link missing": "缺少客服链接", "Policy link missing": "缺少政策链接",
    "Destination anchor missing or duplicated": "目标段落编号缺失或重复",
}


def load_inputs(description, example, default_out, kind):
    parser = argparse.ArgumentParser(description=description)
    parser.add_argument("brief", type=Path, nargs="?", default=example, help="JSON brief (default: bundled example)")
    parser.add_argument("--out", type=Path, default=Path(default_out), help="directory for generated files")
    parser.add_argument("--lang", choices=("en", "zh"), help="language of the generated report")
    parser.add_argument("--inspect", nargs="+", type=Path, metavar="HTML", help="list visible anchors and structured IDs in saved pages")
    parser.add_argument("--prepare", action="append", nargs=2, metavar=("URL", "HTML"), help="build an editable brief from real URL/file pairs (repeat for each page)")
    parser.add_argument("--name", help="product or merchant name in the prepared brief")
    args = parser.parse_args()
    if args.prepare:
        prepare_brief(args.prepare, args.out, kind, args.lang or "en", args.name)
        sys.exit(0)
    if args.inspect:
        for _, _, excerpt in page_inventory(args.inspect):
            print(excerpt)
        print("可使用页键、段落或报价编号。链接亦列在上方。" if args.lang == "zh" else "Use a page key, visible anchor or offer ID in the brief.")
        sys.exit(0)
    brief = json.loads(args.brief.read_text(encoding="utf-8-sig"))
    if not isinstance(brief, dict):
        raise ValueError("The brief must be a JSON object.")
    date.fromisoformat(required_text(brief, "asOf"))
    pages = {}
    for key, page in brief["pages"].items():
        if not isinstance(key, str) or not key or "#" in key or not isinstance(page, dict):
            raise ValueError("Give each page a short key without #.")
        url = required_text(page, "url")
        parts = urlsplit(url)
        if parts.scheme not in ("http", "https") or not parts.hostname or parts.username or parts.password or parts.fragment:
            raise ValueError(f"Use an absolute page URL without credentials or fragment for {key}.")
        file = args.brief.parent / required_text(page, "file")
        pages[key] = (url, Snapshot(file))
    fallback = "zh" if re.search(r"[\u3400-\u9fff]", str(brief.get("merchant", brief.get("product", "")))) else "en"
    language = args.lang or brief.get("language", fallback)
    if language not in ("zh", "en"):
        raise ValueError("Choose en or zh for language.")
    return brief, pages, args.out, language == "zh"


def location(pages, ref):
    if not isinstance(ref, str):
        raise ValueError("A location must use a page key or page#anchor.")
    key, _, fragment = ref.partition("#")
    if key not in pages:
        raise ValueError(f"Unknown page {key!r}. Add it to pages in the brief.")
    base, page = pages[key]
    url = base + ("#" + fragment if fragment else "")
    if fragment and (fragment not in page.anchors or fragment in page.duplicates):
        return url, None
    parts = page.anchors[fragment] if fragment else page.text
    return url, compact("".join(parts))


def compare(pages, ref, expected, reject=()):
    url, actual = location(pages, ref)
    if actual is None:
        return url, "Missing or duplicate visible anchor", ""
    if not isinstance(reject, (list, tuple)) or any(not isinstance(v, str) or not v.strip() for v in reject):
        raise ValueError("reject must be a list of nonempty phrases.")
    for stale in reject:
        if compact(stale).casefold() in actual.casefold():
            return url, "Conflicting phrase", compact(stale)
    if compact(expected).casefold() not in actual.casefold():
        return url, "Expected wording missing", actual[:220]
    return url, "Match", compact(expected)


def display(text):
    return compact(text).replace("\\", "\\\\").replace("|", "\\|").replace("<", "&lt;").replace(">", "&gt;")


def save_outputs(directory, outputs, zh=False):
    directory.mkdir(parents=True, exist_ok=True)
    for name, content in outputs.items():
        (directory / name).write_text(content.rstrip() + "\n", encoding="utf-8")
    print("生成文件" if zh else "Files:", ", ".join(str(directory / name) for name in outputs))
