#!/usr/bin/env python3
"""Promote byte-verified Prop Tool installers into the official site catalog.

Usage: sync_prop_manifest.py --version X.Y.Z --source DIR [--apply]
DIR holds the two EXEs downloaded from the GitHub Release vX.Y.Z. Only updates.json is written: the
installers are NOT committed. The deploy (scripts/fetch_release_assets.cjs) downloads them from the same
release, checks size and SHA-256 against updates.json and uploads them to downloads/prop-tool/ on Hostinger.
"""
from __future__ import annotations
import argparse
import hashlib
import json
import os
import re
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = "https://www.pt2vhf.com"
CATALOG = ROOT / "updates.json"
MIN_SIZE = 50_000_000
MAX_SIZE = 700_000_000

def validate_package(directory: Path, version: str, suffix: str) -> tuple[str, int, str]:
    name = f"PT2VHF-Prop-Tool-{version}-x64-{suffix}.exe"
    path = directory / name
    if path.is_symlink() or not path.is_file():
        raise ValueError(f"Missing installer {name}")
    size = path.stat().st_size
    if not MIN_SIZE <= size <= MAX_SIZE:
        raise ValueError(f"Invalid installer size {name}")
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        if handle.read(2) != b"MZ":
            raise ValueError(f"Not a Windows executable: {name}")
        handle.seek(0)
        for buffer in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(buffer)
    return name, size, digest.hexdigest()

def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--version", required=True)
    parser.add_argument("--source", required=True, type=Path)
    parser.add_argument("--apply", action="store_true")
    args = parser.parse_args()
    version = args.version
    if re.fullmatch(r"\d+\.\d+\.\d+", version) is None:
        parser.error("Version must match X.Y.Z")
    catalog = json.loads(CATALOG.read_text(encoding="utf-8"))
    if catalog.get("schema") != 1:
        raise SystemExit("Invalid catalog schema")
    prop = catalog["products"]["prop"]
    previous = prop.get("version")
    if previous and tuple(map(int, previous.split("."))) > tuple(map(int, version.split("."))):
        raise SystemExit(f"Refusing downgrade from {previous} to {version}")
    directory = args.source.resolve(strict=True)
    entries = []
    for category, kind, suffix in (
        ("windows-installer", "installer", "setup"),
        ("windows-portable", "portable", "portable"),
    ):
        name, size, sha = validate_package(directory, version, suffix)
        entries.append({
            "category": category,
            "counterKey": "win-setup-x64" if kind == "installer" else "win-portable-x64",
            "kind": kind, "architecture": "x64", "platform": "windows-x64",
            "name": name, "url": f"{SITE}/downloads/prop-tool/{name}",
            "size": size, "sha256": sha, "detail": "Windows 10/11 x64",
        })
    prop.update({
        "version": version,
        "developmentVersion": version,
        "date": date.today().isoformat(),
        "notes": "Atualizador OTA servido por pt2vhf.com; instalador e portatil Windows validados.",
        "files": entries,
        "releaseStatus": "Instaladores validados e servidos pelo site oficial.",
        "updateEndpoint": f"{SITE}/update.php?product=prop&platform=windows-x64",
    })
    catalog["updated"] = date.today().isoformat()
    if not args.apply:
        print(json.dumps(entries, ensure_ascii=False, indent=2))
        return
    temp = CATALOG.with_name("updates.json.tmp")
    try:
        temp.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        os.replace(temp, CATALOG)
    finally:
        temp.unlink(missing_ok=True)
    print(f"Promoted Prop Tool v{version}: two byte-verified installers (deploy fetches them from the release).")

if __name__ == "__main__":
    main()
