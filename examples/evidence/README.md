# Evidence pipeline

Run from this folder with Python 3.11+ and Tesseract on PATH with English data.
Use disposable, trusted fixtures only.

```sh
python -m pip install -r ingestion/requirements.txt
python -m unittest ingestion.test_worker -v
python retrieval/search.py
python graph/run.py
python -m eval.gate
```

The gate creates a PDF, publishes SQLite chunks, checks a permitted lookup and two denied lookups, routes citations or review and checks deletion. The binary score is a smoke test. Calibrate a release threshold on held-out cases before rollout. Copy evidence.yml to .github/workflows/ to run the example in a fork.

The PDF-only worker rejects ZIPs without extracting them. It averages Tesseract word confidences, holds the entire file for review on weak OCR, and splits extracted Unicode into 512-character spans. Review table and RTL reading order against the rendered page. The RTL test starts with extracted text. Increment source version on ACL, parser or content changes. Also change parser ID when OCR settings change. Immutable cache rows are private to the worker. Purge orphaned data under your retention policy. Keep deletion markers until the replay window and replication lag have passed. SQLite retains them indefinitely. YAML hash, key, TTL and DLQ enablement describe fixed policy. Limits, OCR and retry values are read at runtime.

For production, isolate parser processes with memory and CPU limits, restrict access to the quarantine bucket and DLQ, and synchronize source ACL changes before serving. Apply quarantine.json only to a disposable S3 bucket after reviewing retention. It expires objects and grants no access. chunks.sql is an independent pgvector migration. Populate globally unique chunk IDs and use server-derived tenant and group bindings. Test filtered approximate recall against exact results. Indexes alone do not authorize reads.

Run a downloaded lesson fixture from repository root with `python examples/evidence/run_fixture.py lesson.json`. The config supplies Python literals. Only trusted repository patterns supply executable code.
