#!/usr/bin/env python3
"""Oflayn ro'yxat: saytdagi barcha fayllar (sahifalar, JS, CSS, rasmlar, ovozlar) — ilova ularni orqa fonda
telefonga yuklab qo'yadi va internet bo'lmasa ham ishlaydi. Deploy (GitHub Actions) paytida avtomatik yaratiladi:
  python3 tools/offline-list.py  ->  offline-list.json
'heavy' — katta 3D modellar: faqat tez internetda (4G/Wi-Fi) yuklanadi."""
import hashlib, json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKIP_DIRS = {".git", ".github", "play-market", "tools", "lib/mediapipe", "lib/face-api", "ms-kitob",
             "oq-img", "ms-img"}  # ishlatilganda keshlanadi (kitob betlari — 25 MB)
HEAVY_DIRS = ("games/models/",)
SKIP_EXT = {".sql", ".md", ".txt", ".yml", ".yaml", ".py", ".sh", ".map"}
SKIP_FILES = {"CNAME", "sitemap.xml", "offline-list.json", "config.example.js", "README.md", "README_UZ.md"}

files = []
for d, dirs, fs in os.walk(ROOT):
    rel = os.path.relpath(d, ROOT).replace(os.sep, "/")
    rel = "" if rel == "." else rel
    dirs[:] = [x for x in dirs if (rel + "/" + x).lstrip("/") not in SKIP_DIRS and x not in SKIP_DIRS]
    for f in fs:
        p = (rel + "/" + f).lstrip("/")
        if f in SKIP_FILES or os.path.splitext(f)[1].lower() in SKIP_EXT or "LICENSE" in f or f.startswith("."):
            continue
        files.append(p)
files.sort()
fileset = set(files)

# Sahifa va skriptlarda yozilgan versiyali manzillar (masalan, games/arxitektor3d.js?v=7)
ver = set()
pat = re.compile(r"""([\w\-./]+\.(?:js|css|png|jpe?g|svg|webp|gif|mp3|ogg|wav|json|glb|gltf|woff2?))\?v=([\w.\-]+)""")
for p in files:
    if not p.endswith((".html", ".js", ".css", ".json", ".webmanifest")):
        continue
    try:
        txt = open(os.path.join(ROOT, p), encoding="utf-8", errors="ignore").read()
    except OSError:
        continue
    base = os.path.dirname(p)
    for path, v in pat.findall(txt):
        path = path.lstrip("./") if path.startswith("./") else path
        cands = [path] if p.endswith(".html") or path in fileset else []
        cands += [os.path.normpath(os.path.join(base, path)).replace(os.sep, "/")]
        for c in cands:
            if c in fileset:
                ver.add(c + "?v=" + v)
                break

core, heavy = [], []
verset = {x.split("?")[0] for x in ver}
for p in [x for x in files if x not in verset] + sorted(ver):   # bitta fayl ikki marta yuklanmaydi
    (heavy if p.startswith(HEAVY_DIRS) else core).append(p)
h = hashlib.sha1()
for p in files:
    h.update(p.encode()); h.update(open(os.path.join(ROOT, p), "rb").read())
h.update("|".join(sorted(ver)).encode())
json.dump({"v": h.hexdigest()[:12], "core": core, "heavy": heavy}, open(os.path.join(ROOT, "offline-list.json"), "w"), ensure_ascii=False, separators=(",", ":"))
print(f"offline-list.json: {len(core)} core, {len(heavy)} heavy")
