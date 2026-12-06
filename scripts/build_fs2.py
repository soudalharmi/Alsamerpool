"""Build index_<name>.html from index_<name>.tpl.html (name: fs2 by default, or the first argument, e.g. fs3), inlining the Al-Control logo SVG with ids on its parts (word, thread, beads, tassel)."""
import os, re, sys
NAME = sys.argv[1] if len(sys.argv) > 1 else "fs2"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s = open(os.path.join(ROOT, "assets/logo-gold.svg")).read().replace("<svg ", '<svg id="alsvg" width="100%" height="100%" ', 1)
els = list(re.finditer(r"<(path|circle|ellipse|rect)\b", s))
names = ["aw", "thr"] + [f"b{i}" for i in range(7)] + ["imam", "tas", "tx0", "tx1", "tx2", "tx3", "tx4", "cap"]
assert len(els) == len(names)
for m, n in reversed(list(zip(els, names))): s = s[:m.end()] + f' id="{n}"' + s[m.end():]
s = s.replace('<ellipse id="imam"', '<g id="tg"><ellipse id="imam"'); i = s.index('id="cap"'); j = s.index(">", i); s = s[:j + 1] + "</g>" + s[j + 1:]
t = open(os.path.join(ROOT, f"index_{NAME}.tpl.html")).read().replace("%%ALSVG%%", s.strip())
open(os.path.join(ROOT, f"index_{NAME}.html"), "w").write(t); print(NAME, "ok")
