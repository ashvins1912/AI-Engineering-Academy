import unittest
from embedding_spaces import CONFIG, Index, Migration, score, vector


class EmbeddingTests(unittest.TestCase):
    def test_batch(self):
        calls = []
        def encode(batch):
            calls.append(batch)
            return [[3,4,0] for _ in batch]
        index = Index(CONFIG["blue"], encode)
        index.rebuild({"a":"A","b":"B","c":"C"}, 1)
        index.top("q")
        self.assertEqual(calls, [["passage: A","passage: B"],["passage: C"],["query: q"]])
        self.assertEqual(index.rows["a"], [.6,.8,0])
        for bad in ([0,0,0], [1,0], [1,0,float("nan")]):
            with self.assertRaises(ValueError):
                vector(bad, index.spec)

    def test_ranking(self):
        for metric, best in (("dot",1), ("cosine",0), ("L2",0)):
            docs = [[1,0],[3,4]]
            self.assertEqual(max(range(2), key=lambda i: score([1,0],docs[i],metric)), best)

    def test_migration(self):
        m = Migration(CONFIG)
        docs = {"1":"refund policy", "2":"bill"}
        labels = {"money back":"1"}
        m.indexes["blue"].rebuild(docs, 2)
        green = m.indexes["green"]
        green.rebuild(docs, 1)
        self.assertFalse(m.cutover(labels, 10))
        green.rebuild(docs, 2)
        self.assertFalse(m.cutover(labels, 151))
        self.assertFalse(m.cutover({"money back":"2"}, 10))
        self.assertTrue(m.cutover(labels, 80))
        self.assertEqual(m.active, "green")
        m.rollback()
        self.assertEqual(m.active, "blue")
