import io
import json
import tempfile
import unittest
from unittest.mock import patch
import zipfile

from ingestion import worker
from ingestion.fixture import pdf


class Tests(unittest.TestCase):
    def setUp(self):
        self.db = worker.connect()
        self.addCleanup(self.db.close)

    def send(self, data, version=1, doc="invoice", tenant="a", parser="pdf-v1"):
        return worker.ingest(self.db, tenant, doc, version, data, ["staff"], parser)

    def test_manifest(self):
        raw = pdf(digital=8, scan=2)
        self.assertEqual(self.send(raw), "published")
        records = json.loads(self.db.execute("SELECT records FROM documents").fetchone()[0])
        digital = [r["page_no"] for r in records if r["ocr_confidence"] is None]
        ocr = [r["page_no"] for r in records if r["ocr_confidence"] is not None]
        self.assertEqual(10, len(digital) + len(ocr))
        self.assertEqual(set(range(1, 11)) - set(digital + ocr), set())
        self.assertEqual(ocr, [9, 10])

    def test_real_ocr_and_cache(self):
        raw = pdf(scan=True)
        self.assertEqual(self.send(raw), "published")
        records = json.loads(self.db.execute("SELECT records FROM documents").fetchone()[0])
        self.assertEqual([r["page_no"] for r in records], [1, 2])
        self.assertIn("1234", records[1]["text"])
        self.assertGreaterEqual(records[1]["ocr_confidence"], .75)
        with patch("ingestion.worker.extract", side_effect=ValueError("cache miss")):
            self.assertEqual(self.send(raw), "ignored")
            self.assertEqual(self.send(raw, doc="copy"), "published")
            self.assertEqual(self.send(raw, tenant="b"), "quarantine")
            self.assertEqual(self.send(raw, parser="v2"), "quarantine")

    def test_quarantine(self):
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as archive:
            archive.writestr("tiny", b"a" * 4096)
        for raw in (buf.getvalue(), pdf(password=True), b"%PDF-broken", b"bad"):
            self.assertEqual(self.send(raw), "quarantine")
        with patch.dict(worker.LIMIT, max_file_mb=0):
            self.assertEqual(self.send(pdf()), "quarantine")
        with patch.dict(worker.LIMIT, max_pages=1), patch("ingestion.worker.extract", worker.parse):
            self.assertEqual(self.send(pdf(scan=True)), "quarantine")
        reasons = [r[0] for r in self.db.execute("SELECT reason FROM dlq")]
        self.assertEqual(reasons[:2], ["archive ratio", "encrypted"])
        self.assertEqual(reasons[-2:], ["size limit", "page limit"])
        self.assertEqual(self.db.execute("SELECT count(*) FROM documents").fetchone()[0], 0)

    def test_low_confidence(self):
        with patch("ingestion.worker.recognize", return_value=("uncertain", .74)):
            with self.assertRaisesRegex(ValueError, "review page 2"):
                worker.parse(pdf(scan=True))

    def test_timeout(self):
        with patch("ingestion.worker.subprocess.run", side_effect=worker.subprocess.TimeoutExpired("pdf", 30)), \
             patch("ingestion.worker.time.sleep") as sleep:
            self.assertEqual(self.send(pdf()), "quarantine")
            self.assertEqual([call.args[0] for call in sleep.call_args_list], [2, 4, 8])

    def test_interleaved_delete(self):
        with tempfile.TemporaryDirectory() as directory:
            first = worker.connect(directory + "/test.db")
            second = worker.connect(directory + "/test.db")
            def during_parse(raw):
                worker.ingest(second, "a", "id", 2, None)
                return [("stale", None)]
            with patch("ingestion.worker.extract", during_parse):
                for version in (1, 2):
                    self.assertEqual(worker.ingest(first, "a", "id", version, b"data", ["x"]), "ignored")
            self.assertEqual(first.execute("SELECT deleted, records FROM documents").fetchone(), (1, "[]"))
            first.close()
            second.close()

    def test_rtl_columns(self):
        # Preserve extracted Unicode and offsets. Layout order requires human review.
        text = "المبلغ\t123\n" * 80
        with patch("ingestion.worker.extract", return_value=[(text, None)]):
            self.send(b"fixture")
        chunks = json.loads(self.db.execute("SELECT records FROM documents").fetchone()[0])
        self.assertEqual("".join(c["text"] for c in chunks), text)
        for c in chunks:
            self.assertEqual(text[slice(*c["offsets"])], c["text"])
