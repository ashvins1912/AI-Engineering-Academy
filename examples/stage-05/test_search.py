import json
from pathlib import Path
import unittest
import hybrid_retrieval as r
from vector_indexes import compare


class EvidenceTests(unittest.TestCase):
    def test_ann(self):
        narrow = compare("acme", ["staff"])
        self.assertEqual(narrow["ivf"][1], .5)
        self.assertEqual(compare("acme", ["staff"], nprobe=2)["ivf"][1], 1)
        self.assertEqual(compare("acme", ["staff"], efSearch=1)["graph"][1], 0)
        for ids, _ in compare("acme", ["staff"], deleted={"b"}).values():
            self.assertTrue(set(ids) <= {"a","c","d"})
        self.assertFalse(compare("other", ["guest"]))

    def test_routes(self):
        for text, route in [("money back","expand"), ("INV-8841-XZ","exact"),
                            ("refund and delivery","multi"), ("refund within thirty days","hybrid"),
                            ("INV-9999 refund","abstain"), ("...","abstain")]:
            selected, hits = r.search(text, "acme", ["staff"])
            self.assertEqual(selected, route)
            self.assertTrue(all(h[0] in {"policy","returns","invoice"} for h in hits))
        self.assertEqual(r.search("refund", "acme", ["guest"])[1], [])

    def test_rrf(self):
        _, hits = r.search("refund within thirty days", "acme", ["staff"])
        self.assertEqual(hits[0], ("policy", round(2/61,6), 1))
        self.assertGreater(r.bm25(["x"], {"a":["x"], "b":["y"]})["a"], 0)
        self.assertEqual(r.search("refund", "acme", ["staff"], r.DEFAULT | {"rerank_tau":1})[1][0][0],"policy")

    def test_config_parity(self):
        for name, code in [("retrieval",r)]:
            self.assertEqual(json.loads(Path(__file__).with_name(name+".config.json").read_text()),code.DEFAULT)
