from threading import Event
import unittest
from reranker import Candidate, ndcg_at_k, rerank_with_fallback, stage_one, scorer

ROWS = [Candidate("rival","other",("support",),1,1,"secret"),
        Candidate("faq","acme",("support",),1,2,"Printer schedule"),
        Candidate("approval","acme",("support",),2,3,"VP sign-off"),
        Candidate("policy","acme",("support",),3,1,"SKU-409 refund 30d")]


def rank(fn, **kw):
    return rerank_with_fallback("SKU-409 refund",ROWS+[ROWS[-1]],tenant_id="acme",
                                caller_acl_tags=["support"],scorer_fn=fn,**kw)


class RerankTests(unittest.TestCase):
    def test_access_and_duplicates(self):
        seen = []
        def score(q,rows):
            seen.extend(c.doc_id for c in rows)
            return [.95 if k=="policy" else .5 for k in seen]
        result = rank(score)
        self.assertEqual(seen,["faq","policy","approval"])
        self.assertEqual(result.blocked_acl_count,1)
        self.assertEqual(result.items[0].doc_id,"policy")
        self.assertFalse(result.degraded_fallback)

    def test_deadline(self):
        release, done = Event(), Event()
        def slow(q,rows):
            rows.clear()
            release.wait(2)
            done.set()
            return []
        try:
            result = rank(slow,rerank_timeout_ms=20)
            self.assertFalse(done.is_set())
            self.assertTrue(result.degraded_fallback)
            self.assertEqual([c.doc_id for c in result.items],["faq","policy","approval"])
        finally:
            release.set()

    def test_abstain_and_invalid_scores(self):
        self.assertTrue(rank(lambda q,rows:[.1]*len(rows)).abstained)
        self.assertTrue(rank(lambda q,rows:[]).degraded_fallback)

    def test_grades(self):
        self.assertGreater(ndcg_at_k([3,1,0,0],2),ndcg_at_k([0,0,1,3],2))

    def test_mixed_language(self):
        docs = stage_one("paisa wapas","acme",["staff"])
        self.assertIn(1,scorer({})("paisa wapas",docs))
