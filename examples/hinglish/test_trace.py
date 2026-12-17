import unittest
from refund_demo import PAGES, attend, encode, lookup, tokenize


class TraceTests(unittest.TestCase):
    def test_ids_and_pooling(self):
        ids = tokenize("Paise kab lautenge?")
        self.assertEqual(ids, [1, 2, 3])
        self.assertEqual(encode(ids), (2, 0))

    def test_scope_and_evidence(self):
        self.assertEqual(lookup("Paise kab lautenge?", "A"),
                         "[A2] Refund takes 5 working days after approval.")
        self.assertEqual(lookup("return", "A"),
                         "[A1] Return the product within 7 days.")

    def test_missing_evidence(self):
        for question, shop in [("refund", "A"), ("refund", "C"), ("unknown", "B")]:
            self.assertEqual(lookup(question, shop, PAGES[:2]), "No matching passage")

    def test_attention(self):
        weights, result = attend([1], [[1], [0]], [8, 4])
        self.assertAlmostEqual(sum(weights), 1)
        self.assertAlmostEqual(result, 6.924234315)
        self.assertEqual(attend([1], [[1000], [1000]], [8, 4])[1], 6)
