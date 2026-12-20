#!/usr/bin/env python3
"""
Parallel Whop PDF Downloader & Verbatim Text Extractor.

Reads a JSON manifest of [{"index": 1, "name": "...", "pdfUrl": "https://..."}]
(from stdin or --manifest path), downloads all PDFs concurrently across 12 threads
into skills/ladprofit-34-formats/pdfs/, and extracts full verbatim text into
skills/ladprofit-34-formats/extracted/<NN>-<slug>.md.
"""

from __future__ import annotations

import argparse
import concurrent.futures
import json
import re
import subprocess
import sys
import urllib.request
from pathlib import Path
from typing import Any, Dict, Tuple


def slugify(text: str) -> str:
    s = re.sub(r"[^a-zA-Z0-9]+", "-", text.strip().lower()).strip("-")
    return s or "format"


def extract_pdf_text(pdf_path: Path) -> str:
    # 1. Try PyMuPDF (fitz)
    try:
        import fitz  # type: ignore

        doc = fitz.open(str(pdf_path))
        pages = [f"<!-- page {i + 1} -->\n{page.get_text('text')}" for i, page in enumerate(doc)]
        return "\n\n".join(pages).strip()
    except ImportError:
        pass

    # 2. Try pypdf / PyPDF2
    for mod_name in ("pypdf", "PyPDF2"):
        try:
            mod = __import__(mod_name)
            reader = mod.PdfReader(str(pdf_path))
            pages = [
                f"<!-- page {i + 1} -->\n{(p.extract_text() or '').strip()}"
                for i, p in enumerate(reader.pages)
            ]
            return "\n\n".join(pages).strip()
        except ImportError:
            continue

    # 3. Fallback: poppler pdftotext
    proc = subprocess.run(
        ["pdftotext", "-layout", str(pdf_path), "-"],
        capture_output=True,
        text=True,
    )
    if proc.returncode == 0 and proc.stdout.strip():
        return proc.stdout.strip()

    raise RuntimeError("No PDF extractor available (install pymupdf, pypdf, or poppler pdftotext)")


def process_one(
    item: Dict[str, Any], pdf_dir: Path, md_dir: Path
) -> Tuple[int, str, int, str]:
    idx = int(item.get("index", 0))
    name = str(item.get("name", f"format-{idx}"))
    pdf_url = str(item.get("pdfUrl", "")).strip()
    if not pdf_url:
        return idx, name, 0, "missing pdfUrl"

    slug = slugify(name)
    prefix = f"{idx:02d}-{slug}"
    pdf_path = pdf_dir / f"{prefix}.pdf"
    md_path = md_dir / f"{prefix}.md"

    if pdf_path.exists() and pdf_path.stat().st_size > 1000:
        data = pdf_path.read_bytes()
    else:
        req = urllib.request.Request(
            pdf_url,
            headers={"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)"},
        )
        with urllib.request.urlopen(req, timeout=45) as resp:
            data = resp.read()
        pdf_path.write_bytes(data)

    text = extract_pdf_text(pdf_path)
    md_path.write_text(f"# {idx:02d}. {name}\n\n{text}\n", encoding="utf-8")
    return idx, name, len(data), str(md_path)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--manifest", help="Path to JSON manifest file (default: stdin)")
    parser.add_argument(
        "--out-dir",
        default=str(Path(__file__).resolve().parent),
        help="Output directory for pdfs/ and extracted/",
    )
    parser.add_argument("--workers", type=int, default=12)
    args = parser.parse_args()

    raw = Path(args.manifest).read_text(encoding="utf-8") if args.manifest else sys.stdin.read()
    items = json.loads(raw)
    if not isinstance(items, list):
        raise ValueError("Manifest JSON must be a list of {index, name, pdfUrl}")

    out_dir = Path(args.out_dir)
    pdf_dir = out_dir / "pdfs"
    md_dir = out_dir / "extracted"
    pdf_dir.mkdir(parents=True, exist_ok=True)
    md_dir.mkdir(parents=True, exist_ok=True)

    ok_count = 0
    errors = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as pool:
        futs = [pool.submit(process_one, item, pdf_dir, md_dir) for item in items]
        for fut in concurrent.futures.as_completed(futs):
            try:
                idx, name, size, md_path = fut.result()
                if size > 0:
                    ok_count += 1
                    print(f"[OK] {idx:02d} {name} ({size} bytes) -> {Path(md_path).name}")
                else:
                    errors.append((idx, name, md_path))
            except Exception as exc:
                errors.append((0, "unknown", str(exc)))

    print(f"\nDone: {ok_count}/{len(items)} PDFs downloaded & extracted.")
    if errors:
        print("Errors:", errors)


if __name__ == "__main__":
    main()
