"""Costruisce il sito del vocabolario.

Legge tutte le schede (schede/<id>/letterale.md e corretta.md) e cartelle.md,
le inserisce in sito/pagina.html insieme a sito/stile.css e sito/app.js,
e scrive _site/index.html: un'unica pagina che contiene tutto.

Uso:  python3 build.py
Su GitHub lo esegue da solo il workflow .github/workflows/pubblica.yml
a ogni modifica dell'archivio, poi pubblica _site/ su GitHub Pages.
"""
from __future__ import annotations

import json
import os
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "_site"


def front_matter(text: str) -> dict[str, str]:
    m = re.match(r"^---\r?\n(.*?)\r?\n---[ \t]*(?:\r?\n|$)", text, re.S)
    meta: dict[str, str] = {}
    if m:
        for line in m.group(1).splitlines():
            if ":" in line:
                k, v = line.split(":", 1)
                meta[k.strip()] = v.strip()
    return meta


def as_list(v: str) -> list[str]:
    v = v.strip()
    if v.startswith("[") and v.endswith("]"):
        return [x.strip() for x in v[1:-1].split(",") if x.strip()]
    return [v] if v else []


def data_block(rel: str, text: str) -> str:
    safe = re.sub(r"</script", r"<\\/script", text, flags=re.I)
    attr = rel.replace("&", "&amp;").replace('"', "&quot;")
    return f'<script type="text/markdown" data-file="{attr}">\n{safe}</script>'


def main() -> int:
    avvisi: list[str] = []
    blocchi: list[str] = []
    visti: dict[tuple[str, str], str] = {}
    collegate: dict[str, list[str]] = {}

    schede = ROOT / "schede"
    files = sorted(schede.glob("*/*.md")) + sorted(schede.glob("*.md")) if schede.is_dir() else []
    for f in files:
        rel = f.relative_to(ROOT).as_posix()
        text = f.read_text(encoding="utf-8").replace("\r\n", "\n")
        meta = front_matter(text)
        sid = meta.get("id", "")
        if not sid:
            avvisi.append(f"{rel}: manca «id» nell'intestazione, la scheda non compare nel sito")
            continue
        ver = meta.get("versione", "corretta")
        if (sid, ver) in visti:
            avvisi.append(f"{rel}: id «{sid}» ({ver}) è già usato da {visti[(sid, ver)]}")
        visti[(sid, ver)] = rel
        if f.parent != schede and f.parent.name != sid:
            avvisi.append(f"{rel}: la cartella si chiama «{f.parent.name}» ma l'id è «{sid}»")
        if ver == "corretta" or sid not in collegate:
            collegate[sid] = as_list(meta.get("collegate", ""))
        blocchi.append(data_block(rel, text))

    ids = {sid for sid, _ in visti}
    for sid, links in collegate.items():
        for l in links:
            if l not in ids:
                avvisi.append(f"{sid}: «collegate» cita «{l}», che non esiste")

    cartelle = ROOT / "cartelle.md"
    if cartelle.exists():
        blocchi.append(data_block("cartelle.md", cartelle.read_text(encoding="utf-8").replace("\r\n", "\n")))

    info = {
        "time": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "repo": os.environ.get("GITHUB_REPOSITORY", ""),
        "branch": os.environ.get("GITHUB_REF_NAME", "") or "main",
        "sha": os.environ.get("GITHUB_SHA", "")[:7],
    }
    info_block = '<script id="build-info" type="application/json">' + json.dumps(info, ensure_ascii=False).replace("</", "<\\/") + "</script>"

    sito = ROOT / "sito"
    page = (sito / "pagina.html").read_text(encoding="utf-8")
    for segnaposto in ("/*STILE*/", "/*APP*/", "<!--BUILD-->", "<!--SCHEDE-->"):
        if page.count(segnaposto) != 1:
            print(f"Errore: segnaposto {segnaposto} non trovato (o ripetuto) in sito/pagina.html", file=sys.stderr)
            return 1
    page = page.replace("/*STILE*/", (sito / "stile.css").read_text(encoding="utf-8"))
    page = page.replace("/*APP*/", (sito / "app.js").read_text(encoding="utf-8").replace("</script", "<\\/script"))
    page = page.replace("<!--BUILD-->", info_block)
    prima, dopo = page.split("<!--SCHEDE-->")
    page = prima + "\n".join(blocchi) + dopo

    OUT.mkdir(exist_ok=True)
    (OUT / "index.html").write_text(page, encoding="utf-8")
    (OUT / ".nojekyll").write_text("", encoding="utf-8")

    print(f"_site/index.html creato: {len(ids)} argomenti, {len(visti)} file di schede")
    for a in avvisi:
        print("  attenzione:", a)
    return 0


if __name__ == "__main__":
    sys.exit(main())
