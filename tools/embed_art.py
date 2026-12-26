import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
svg = (ROOT / "assets" / "card-art.svg").read_text(encoding="utf-8").strip()
index = ROOT / "index.html"
html = index.read_text(encoding="utf-8")
pattern = re.compile(r"(<!-- ART:START -->).*?(<!-- ART:END -->)", re.S)
if not pattern.search(html):
    raise SystemExit("找不到 ART 標記")
indented = "\n".join("            " + line for line in svg.splitlines())
html = pattern.sub(lambda m: m.group(1) + "\n" + indented + "\n            " + m.group(2), html, count=1)
index.write_text(html, encoding="utf-8")
print("embedded", len(svg), "chars into", index)
