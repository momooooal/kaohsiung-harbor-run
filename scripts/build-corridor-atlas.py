"""Package the existing WebGL tour witnesses. Usage: python scripts/build-corridor-atlas.py TOUR_DIR COMMIT"""

import hashlib
import json
import math
from pathlib import Path
import re
import subprocess
import sys

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
DIRECTORY = Path(sys.argv[1]).resolve()
TARGET = ROOT / "docs/corridor-atlas"
COMMIT = subprocess.check_output(["git", "rev-parse", "--verify", sys.argv[2] + "^{commit}"], cwd=ROOT, text=True).strip()
COLUMNS = 4
PER_SHEET = 16


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def check_source(route, tour):
    if (tour["id"], tour["geometry"], tour["actorVersion"]) != (route["id"], route["version"], route["actorVersion"]):
        raise ValueError(f"{route['id']}: route or geometry mismatch")
    if tour["errors"] or any(not tour["runs"][d]["finished"] or tour["runs"][d].get("error") for d in ("forward", "reverse")):
        raise ValueError(f"{route['id']}: incomplete tour")
    for source in ("js/route-preview.js", "js/route-landmarks.js", "js/preview-course.js"):
        data = subprocess.check_output(["git", "show", f"{COMMIT}:{source}"], cwd=ROOT)
        if hashlib.sha256(data.replace(b"\r\n", b"\n")).hexdigest() != tour["sources"][source]:
            raise ValueError(f"{source}: witness does not belong to {COMMIT}")


def make_sheets(prefix, frames):
    sheets = []
    for start in range(0, len(frames), PER_SHEET):
        group = frames[start:start + PER_SHEET]
        with Image.open(DIRECTORY / group[0]["file"]) as image:
            width, height = image.size
        canvas = Image.new("RGB", (width * min(COLUMNS, len(group)), height * math.ceil(len(group) / COLUMNS)))
        for slot, frame in enumerate(group):
            with Image.open(DIRECTORY / frame["file"]) as image:
                if image.size != (width, height):
                    raise ValueError("inconsistent frame sizes")
                canvas.paste(image, (slot % COLUMNS * width, slot // COLUMNS * height))
        name = f"{prefix}-{len(sheets) + 1}.webp"
        canvas.save(TARGET / name, format="WEBP", quality=76, method=4)
        sheets.append(dict(file=name, width=width, height=height))
    return sheets


def build(route, tour):
    by_direction = {}
    for direction, run in tour["runs"].items():
        by_direction[direction] = {row["cell"]: row for row in run["cellImages"]}
        if len(by_direction[direction]) != len(run["cellImages"]):
            raise ValueError("duplicate cell witness")
    for section in route["checks"]:
        cells = [cell for cell in route["cells"] if cell["parent"] == section]
        package = dict(route=route["id"], section=section, geometry=route["version"], actor=route["actorVersion"], commit=COMMIT,
                       columns=COLUMNS, perSheet=PER_SHEET, directions={})
        for direction in ("forward", "reverse"):
            ordered = cells if direction == "forward" else cells[::-1]
            frames, entries = [], []
            stops = tour["runs"][direction]["stops"]
            for cell in ordered:
                a, b = cell["actorM"]
                row = dict(id=cell["id"].split("/")[-1], range=[a, b])
                record = by_direction[direction].get(cell["id"])
                if record:
                    if record["parent"] != section or not a - .015 <= record["d"] <= b + .015:
                        raise ValueError(f"wrong cell for {record['file']}")
                    row.update(frame=len(frames), at=record["d"], third=record["third"])
                    frames.append(record)
                gaps = [[round(max(a, min(s["from"], s["to"])), 3), round(min(b, max(s["from"], s["to"])), 3)]
                        for s in stops if min(b, max(s["from"], s["to"])) - max(a, min(s["from"], s["to"])) > .005]
                if gaps:
                    merged = []
                    for first, last in sorted(gaps):
                        if merged and first <= merged[-1][1]:
                            merged[-1][1] = max(last, merged[-1][1])
                        else:
                            merged.append([first, last])
                    row["gaps"] = merged
                entries.append(row)
            sheets = make_sheets(f"{COMMIT[:7]}-{section}-{direction[0]}", frames)
            package["directions"][direction] = dict(entries=entries, sheets=sheets)
        (TARGET / f"{route['id']}-{section}.json").write_text(json.dumps(package, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


def main():
    routes = read(ROOT / "docs/corridor-ledger.json")["routes"]
    tours = [read(DIRECTORY / (r["id"] + ".json")) for r in routes]
    for route, tour in zip(routes, tours):
        check_source(route, tour)
    TARGET.mkdir(exist_ok=True)
    indexes = [TARGET / f"{r['id']}-{s}.json" for r in routes for s in r["checks"]]
    def packaged_sheets():
        return {sheet["file"] for index in indexes if index.is_file()
                for direction in read(index)["directions"].values() for sheet in direction["sheets"]}
    previous = packaged_sheets()
    for route, tour in zip(routes, tours):
        build(route, tour)
        print(route["id"], {key: len(run["cellImages"]) for key, run in tour["runs"].items()}, flush=True)
    # Retire only files identified by the previous set of section indexes,
    # after all new sections have been written. Unrelated assets are preserved.
    for name in previous - packaged_sheets():
        if re.fullmatch(r"[0-9a-f]{7}-S[0-9]{2}-[fr]-[1-9][0-9]*\.webp", name):
            (TARGET / name).unlink(missing_ok=True)


if __name__ == "__main__":
    main()
