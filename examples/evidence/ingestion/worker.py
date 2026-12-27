"""Trusted PDF fixtures only. Run native parsers in a resource-limited container in production."""
import csv
import hashlib
import io
import json
from pathlib import Path
import sqlite3
import subprocess
import sys
import time
import zipfile
import yaml

CONFIG = yaml.safe_load(Path(__file__).with_name("ingestion.config.yaml").read_text())
LIMIT = CONFIG["limits"]
OCR = CONFIG["ocr"]


def recognize(page):
    scale = min(2, 2400 / max(page.rect.width, page.rect.height))
    import pymupdf
    image = page.get_pixmap(matrix=pymupdf.Matrix(scale, scale)).tobytes("png")
    data = subprocess.run(["tesseract", "stdin", "stdout", "tsv"], input=image,
                          capture_output=True, check=True, timeout=10).stdout.decode()
    words = [r for r in csv.DictReader(io.StringIO(data), delimiter="\t")
             if r["text"].strip() and float(r["conf"]) >= 0]
    return (" ".join(r["text"] for r in words),
            sum(float(r["conf"]) for r in words) / (100 * max(1, len(words))))


def parse(raw):
    import pymupdf
    with pymupdf.open(stream=raw, filetype="pdf") as pdf:
        if pdf.needs_pass:
            raise ValueError("encrypted")
        if not 0 < len(pdf) <= LIMIT["max_pages"]:
            raise ValueError("page limit")
        pages = []
        for page in pdf:
            text, confidence = page.get_text(sort=True).strip(), None
            if len(text) < OCR["min_text_chars_per_page"]:
                if not OCR["fallback_enabled"]:
                    raise ValueError("missing digital text")
                text, confidence = recognize(page)
                if not text or confidence < OCR["confidence_review_threshold"]:
                    raise ValueError(f"review page {page.number + 1}")
            pages.append((text, confidence))
        return pages


def extract(raw):
    if len(raw) > LIMIT["max_file_mb"] * 1024**2:
        raise ValueError("size limit")
    if raw.startswith(b"PK"):
        with zipfile.ZipFile(io.BytesIO(raw)) as archive:
            for item in archive.infolist():
                if item.file_size > LIMIT["max_decompressed_ratio"] * item.compress_size:
                    raise ValueError("archive ratio")
        raise ValueError("ZIP unsupported")
    if not raw.startswith(b"%PDF-"):
        raise ValueError("expected application/pdf")
    for attempt in range(CONFIG["dlq"]["max_retries"] + 1):
        try:
            result = subprocess.run([sys.executable, __file__], input=raw,
                                    capture_output=True, timeout=LIMIT["parser_timeout_sec"])
            if result.returncode == 75:
                raise TimeoutError("OCR unavailable")
            if result.returncode:
                raise ValueError(result.stderr.decode(errors="replace").strip()[:100])
            return json.loads(result.stdout)
        except (subprocess.TimeoutExpired, TimeoutError):
            if attempt == CONFIG["dlq"]["max_retries"]:
                raise TimeoutError("retry budget exhausted") from None
            time.sleep(CONFIG["dlq"]["backoff_base_sec"] * 2**attempt)


def connect(path=":memory:"):
    db = sqlite3.connect(path)
    db.executescript("""
    CREATE TABLE IF NOT EXISTS cache(tenant, digest, parser, pages,
      PRIMARY KEY(tenant,digest,parser));
    CREATE TABLE IF NOT EXISTS documents(tenant, doc, version, deleted, records,
      PRIMARY KEY(tenant,doc));
    CREATE TABLE IF NOT EXISTS dlq(tenant, doc, version, digest, reason);
    """)
    return db


def ingest(db, tenant, doc, version, raw, tags=(), parser="pdf-v1"):
    """Use monotonic source versions including ACL changes. None means delete."""
    deleted = raw is None
    digest = hashlib.sha256(raw or b"").hexdigest()
    key = tenant, digest, parser
    records = []
    if not deleted:
        if not tags:
            raise ValueError("ACL required")
        row = db.execute("SELECT pages FROM cache WHERE tenant=? AND digest=? AND parser=?", key).fetchone()
        try:
            pages = json.loads(row[0]) if row else extract(raw)
        except (ValueError, TimeoutError, zipfile.BadZipFile) as error:
            with db:
                db.execute("INSERT INTO dlq VALUES(?,?,?,?,?)", (tenant, doc, version, digest, str(error)))
            return "quarantine"
        for number, (text, confidence) in enumerate(pages, 1):
            for start in range(0, len(text), 512):
                part = text[start:start+512]
                records.append(dict(tenant_id=tenant, doc_id=doc, version=version,
                                    page_no=number, offsets=[start, start+len(part)],
                                    content_sha256=digest, parser_version=parser,
                                    acl_tags=tags, ocr_confidence=confidence, text=part))
    with db:
        # Atomic compare-and-set after slow parsing. A delete wins an equal version.
        changed = db.execute("""
          INSERT INTO documents VALUES(?,?,?,?,?)
          ON CONFLICT(tenant,doc) DO UPDATE SET version=excluded.version,
            deleted=excluded.deleted, records=excluded.records
          WHERE excluded.version > documents.version OR
            (excluded.version = documents.version AND excluded.deleted > documents.deleted)
        """, (tenant, doc, version, deleted, json.dumps(records))).rowcount
        if not changed:
            return "ignored"
        if not deleted and not row:
            db.execute("INSERT OR IGNORE INTO cache VALUES(?,?,?,?)", (*key, json.dumps(pages)))
    return "deleted" if deleted else "published"


if __name__ == "__main__":
    try:
        print(json.dumps(parse(sys.stdin.buffer.read())))
    except (subprocess.SubprocessError, OSError):
        sys.exit(75)
    except ValueError as error:
        sys.exit(str(error))
    except Exception:
        sys.exit("corrupt PDF")
