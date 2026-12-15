import unittest
from transfer_labs import dot, classification_metrics, causal_attention, retrieve, accept_payment, release_gate
class TransferTests(unittest.TestCase):
    def test_dot(self):
        self.assertEqual(dot([2,3],[60,100]),420)
        for a,b in [([],[]),([1],[1,2]),([float("nan")],[1])]:
            with self.assertRaises(ValueError): dot(a,b)
    def test_metrics(self):
        for actual, expected in zip(classification_metrics(8,2,2),(.8,.8,.8)):
            self.assertAlmostEqual(actual,expected)
        self.assertEqual(classification_metrics(0,0,0),(0,0,0))
        with self.assertRaises(ValueError): classification_metrics(-1,0,0)
    def test_attention(self):
        self.assertAlmostEqual(causal_attention([1],[[1],[2]],[10,20],1),17.3105857863)
        self.assertEqual(causal_attention([1],[[1],[999]],[10,999],0),10)
        with self.assertRaises(ValueError): causal_attention([1],[[1]],[10],-1)
    def test_retrieval(self):
        docs=[{"tenant":"B","id":"secret","text":"refund refund"},{"tenant":"A","id":"a","text":"refund"}]
        self.assertEqual(retrieve("refund",docs,"A",2),["a"])
        self.assertEqual(retrieve("unknown",docs,"A",2),[])
        with self.assertRaises(ValueError): retrieve("refund",docs,"A",0)
    def test_intent(self):
        store={}
        self.assertTrue(accept_payment(store,"p",500))
        self.assertFalse(accept_payment(store,"p",500))
        self.assertEqual(sum(store.values()),500)
        with self.assertRaises(ValueError): accept_payment(store,"p",600)
    def test_release(self):
        ok={"quality":True,"security":True,"rollback":True}
        self.assertTrue(release_gate("a","a",ok))
        self.assertFalse(release_gate("a","b",ok))
        self.assertFalse(release_gate("a","a",{"quality":True}))
        self.assertFalse(release_gate("a","a",{**ok,"security":False}))
if __name__=="__main__": unittest.main()
