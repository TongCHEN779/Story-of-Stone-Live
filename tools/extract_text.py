#!/usr/bin/env python3
"""从古典文库的标注文本里抽出《红楼梦》各回干净原文（去掉俞校、脂评等【…】批注与“注：”行），
写成 public/text/chNNN.json。

用法: python3 tools/extract_text.py [源目录] [起回] [止回]
源目录默认 ../Classical-Chinese/src/hongloumeng（也可设环境变量 HLM_SRC）。
"""
import json, os, re, sys

here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(here)
src = sys.argv[1] if len(sys.argv) > 1 else os.environ.get(
    "HLM_SRC", os.path.join(root, "..", "Classical-Chinese", "src", "hongloumeng"))
lo = int(sys.argv[2]) if len(sys.argv) > 2 else 1
hi = int(sys.argv[3]) if len(sys.argv) > 3 else 18
out = os.path.join(root, "public", "text")
os.makedirs(out, exist_ok=True)

titles = {}
for n in range(lo, hi + 1):
    path = os.path.join(src, f"{n:03d}", "01.txt")
    lines = open(path, encoding="utf-8").read().split("\n")
    title = re.sub(r"^#\s*", "", lines[0]).strip()
    blocks = []
    for l in lines[1:]:
        if l.startswith("原：") or l.startswith("诗："):
            s = re.sub(r"【[^】]*】", "", l[2:]).strip()
            if not s:
                continue
            if l.startswith("诗："):
                blocks.append({"t": "v", "s": s.replace("/", "\n")})
            else:
                blocks.append({"t": "p", "s": s})
    titles[n] = title
    with open(os.path.join(out, f"ch{n:03d}.json"), "w", encoding="utf-8") as f:
        json.dump({"ch": n, "title": title, "blocks": blocks}, f, ensure_ascii=False)
    print(n, title, len(blocks), "blocks")

with open(os.path.join(out, "index.json"), "w", encoding="utf-8") as f:
    json.dump(titles, f, ensure_ascii=False, indent=1)
