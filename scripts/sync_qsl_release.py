#!/usr/bin/env python3
"""Publica uma release do PT2VHF QSL Manager no site oficial.

Lê os pacotes baixados da release do GitHub (origem gerada pelo Actions), confere o SHA256SUMS.txt
e atualiza o produto "qsl" do updates.json com versão, tamanho e SHA-256. Os pacotes NÃO vão para o
repositório: o deploy (scripts/fetch_release_assets.cjs) baixa cada um da Release v<versão>, confere com o
updates.json e envia para downloads/qsl-analyzer/ na Hostinger (o download.php serve o arquivo inteiro).

Uso: python3 scripts/sync_qsl_release.py --version 0.2.0 --source /caminho/dos/pacotes [--platforms windows,linux,macos] [--apply]

Só as plataformas indicadas são publicadas: o updates.json tem uma única versão por produto.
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

def packages(version: str) -> list[dict]:
    v = version
    # A partir da 0.5.0 os pacotes usam o nome novo do programa (QSL Manager).
    new = tuple(map(int, v.split("."))) >= (0, 5, 0)
    N, n = ("Manager", "manager") if new else ("Analyzer", "analyzer")
    return [
        {"file": f"PT2VHF-QSL-{N}-{v}-win-x64-setup.exe", "category": "windows-installer", "counterKey": "win-setup-x64",
         "kind": "installer", "platform": "windows-x64", "architecture": "x64", "label": "Windows — Instalador",
         "detail": "Windows 10/11 64 bits (recomendado)", "magic": b"MZ"},
        {"file": f"PT2VHF-QSL-{N}-{v}-win-x64-portable.exe", "category": "windows-portable", "counterKey": "win-portable-x64",
         "kind": "portable", "platform": "windows-x64", "architecture": "x64", "label": "Windows — Portátil",
         "detail": "Windows 10/11 64 bits, sem instalação", "magic": b"MZ"},
        {"file": f"pt2vhf-qsl-{n}_{v}_amd64.deb", "category": "linux-deb", "counterKey": "linux-deb-x64",
         "kind": "deb", "platform": "linux-x64", "architecture": "x64", "label": "Linux — .deb (Debian/Ubuntu)",
         "detail": "Ubuntu 22.04+, Debian 12+, Mint 21+", "magic": b"!<arch>"},
        {"file": f"PT2VHF-QSL-{N}-{v}-linux-x86_64.AppImage", "category": "linux-appimage", "counterKey": "linux-appimage-x64",
         "kind": "appimage", "platform": "linux-x64", "architecture": "x64", "label": "Linux — AppImage",
         "detail": "Qualquer distribuição x64 (torne executável e abra)", "magic": b"\x7fELF"},
        {"file": f"PT2VHF-QSL-{N}-{v}-linux-x64.tar.gz", "category": "linux-targz", "counterKey": "linux-tar-x64",
         "kind": "tar.gz", "platform": "linux-x64", "architecture": "x64", "label": "Linux — .tar.gz",
         "detail": "Outras distribuições x64", "magic": b"\x1f\x8b"},
        {"file": f"PT2VHF-QSL-{N}-{v}-mac-arm64.dmg", "category": "macos", "counterKey": "mac-dmg-arm64",
         "kind": "dmg", "platform": "macos-arm64", "architecture": "arm64", "label": "macOS",
         "detail": "Apple Silicon (M1 ou mais novo), macOS 12+", "magic": None},
        {"file": f"PT2VHF-QSL-{N}-{v}-mac-x64.dmg", "category": "macos", "counterKey": "mac-dmg-x64",
         "kind": "dmg", "platform": "macos-x64", "architecture": "x64", "label": "macOS",
         "detail": "Mac com processador Intel, macOS 12+", "magic": None},
    ]

def read_sums(source: Path) -> dict[str, str]:
    sums = {}
    for line in (source / "SHA256SUMS.txt").read_text(encoding="utf-8").splitlines():
        m = re.fullmatch(r"([a-f0-9]{64})\s+\*?(\S+)", line.strip())
        if m:
            sums[m.group(2)] = m.group(1)
    return sums

def digest(src: Path, name: str, expected: str) -> tuple[int, str]:
    sha = hashlib.sha256()
    with src.open("rb") as handle:
        for block in iter(lambda: handle.read(1024 * 1024), b""):
            sha.update(block)
    if sha.hexdigest() != expected:
        raise SystemExit(f"SHA-256 divergente de SHA256SUMS.txt: {name}")
    return src.stat().st_size, expected

def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--version", required=True)
    parser.add_argument("--source", required=True, type=Path)
    parser.add_argument("--notes", default="")
    parser.add_argument("--platforms", default="windows,linux,macos")
    parser.add_argument("--apply", action="store_true")
    args = parser.parse_args()
    if re.fullmatch(r"\d+\.\d+\.\d+", args.version) is None:
        parser.error("Versão deve ser X.Y.Z")
    catalog = json.loads(CATALOG.read_text(encoding="utf-8"))
    previous = (catalog["products"].get("qsl") or {}).get("version")
    if previous and tuple(map(int, previous.split("."))) > tuple(map(int, args.version.split("."))):
        raise SystemExit(f"Recusando rebaixar de {previous} para {args.version}")
    sums = read_sums(args.source)
    wanted = {p.strip() for p in args.platforms.split(",") if p.strip()}
    items = [i for i in packages(args.version) if i["platform"].split("-")[0] in wanted]
    if not items:
        parser.error("Nenhuma plataforma selecionada")
    for item in items:
        src = args.source / item["file"]
        if not src.is_file() or item["file"] not in sums:
            raise SystemExit(f"Pacote ausente na release: {item['file']}")
        if src.stat().st_size < 20_000_000:
            raise SystemExit(f"Pacote pequeno demais: {item['file']}")
        if item["magic"] and src.open("rb").read(len(item["magic"])) != item["magic"]:
            raise SystemExit(f"Assinatura de arquivo inesperada: {item['file']}")
    if not args.apply:
        print("\n".join(f"{i['file']}  {sums[i['file']]}" for i in items))
        return
    entries = []
    for item in items:
        size, sha = digest(args.source / item["file"], item["file"], sums[item["file"]])
        entries.append({
            "category": item["category"], "counterKey": item["counterKey"], "kind": item["kind"],
            "architecture": item["architecture"], "platform": item["platform"], "label": item["label"],
            "name": item["file"], "url": f"{SITE}/downloads/qsl-analyzer/{item['file']}",
            "size": size, "sha256": sha, "detail": item["detail"],
        })
    today = date.today().isoformat()
    catalog["products"]["qsl"] = {
        "name": "PT2VHF QSL Manager",
        "version": args.version,
        "date": today,
        "page": f"{SITE}/qsl",
        "notes": args.notes,
        "files": entries,
        "updateEndpoint": f"{SITE}/update.php?product=qsl",
    }
    catalog["updated"] = today
    temp = CATALOG.with_name("updates.json.tmp")
    try:
        temp.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        os.replace(temp, CATALOG)
    finally:
        temp.unlink(missing_ok=True)
    print(f"QSL Manager v{args.version} publicado: {len(entries)} pacotes verificados (o deploy os baixa da Release).")

if __name__ == "__main__":
    main()
