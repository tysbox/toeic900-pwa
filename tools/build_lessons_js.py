#!/usr/bin/env python3
"""One-touch lesson bundler.

Drop new lesson JSON files into data/ (day_061.json, day_062.json, ...)
and run this script — it automatically:
  1. discovers every data/day_*.json file (no catalog editing needed),
  2. regenerates data/catalog.json entries for any new files,
  3. rebuilds the preset bundle data/lessons.js,
  4. refreshes the sw.js precache list (CORE_ASSETS).

Usage (from the repository root):
    python3 tools/build_lessons_js.py

In GitHub Actions this runs automatically on every push touching data/.
"""
import glob
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(ROOT, "data")
SW_PATH = os.path.join(ROOT, "sw.js")


def discover_lessons():
    """Return [(filename, pack), ...] sorted by day, from data/day_*.json."""
    found = []
    for path in sorted(glob.glob(os.path.join(DATA_DIR, "day_*.json"))):
        fname = os.path.basename(path)
        with open(path, encoding="utf-8") as f:
            pack = json.load(f)
        found.append((fname, pack))
    found.sort(key=lambda x: float(x[1]["day"]))
    return found


def sync_catalog(found):
    """Add catalog entries for files not yet listed; keep existing metadata."""
    cat_path = os.path.join(DATA_DIR, "catalog.json")
    with open(cat_path, encoding="utf-8") as f:
        catalog = json.load(f)
    known = {item["file"]: item for item in catalog.get("lessons", [])}
    lessons = []
    for fname, pack in found:
        if fname in known:
            lessons.append(known[fname])
        else:
            lessons.append({
                "day": pack.get("day"),
                "level": pack.get("level"),
                "stageLabel": pack.get("stageLabel", ""),
                "partFocus": pack.get("partFocus", ""),
                "title": pack.get("title", ""),
                "file": fname,
            })
    catalog["lessons"] = lessons
    with open(cat_path, "w", encoding="utf-8") as f:
        json.dump(catalog, f, ensure_ascii=False, indent=2)
        f.write("\n")
    return catalog


def write_bundle(found):
    packs = [pack for _, pack in found]
    out = "// Auto-generated preset bundle: all lessons from data/*.json (see data/catalog.json).\n"
    out += "// Regenerate with: python3 tools/build_lessons_js.py\n"
    out += "window.TOEIC_PRESET_LESSONS = " + json.dumps(packs, ensure_ascii=False) + ";\n"
    with open(os.path.join(DATA_DIR, "lessons.js"), "w", encoding="utf-8") as f:
        f.write(out)
    return len(out.encode("utf-8"))


def bump_cache_name(sw):
    """Bump toeic900-pwa-vN so installed PWAs pick up the new precache."""
    def _bump(m):
        return f"{m.group(1)}v{int(m.group(2)) + 1}{m.group(3)}"
    return re.sub(r"(const CACHE_NAME = 'toeic900-pwa-)v(\d+)(';)", _bump, sw, count=1)


def sync_sw(found):
    """Refresh CORE_ASSETS in sw.js so new lessons are precached offline."""
    with open(SW_PATH, encoding="utf-8") as f:
        sw = f.read()
    assets = ["./", "./index.html", "./manifest.json", "./icon.svg",
              "./data/lessons.js", "./data/catalog.json"]
    assets += ["./data/" + fname for fname, _ in found]
    block = "const CORE_ASSETS = [\n" + "".join(f"  '{a}',\n" for a in assets) + "];"
    new_sw, n = re.subn(r"const CORE_ASSETS = \[.*?\];", block, sw, count=1, flags=re.S)
    if n:
        new_sw = bump_cache_name(new_sw)
        with open(SW_PATH, "w", encoding="utf-8") as f:
            f.write(new_sw)
    return len(assets)


def main():
    found = discover_lessons()
    sync_catalog(found)
    size = write_bundle(found)
    n_assets = sync_sw(found)
    print(f"lessons: {len(found)} bundle bytes: {size} sw assets: {n_assets}")


if __name__ == "__main__":
    main()
