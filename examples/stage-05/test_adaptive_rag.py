import time
import unittest
from adaptive_rag import policy_tool, run_adaptive_retrieval


def run(fn=policy_tool,**opts):
    return run_adaptive_retrieval("Policy effective date and exception?", required_facets=["date","exception"],
        tenant_id="acme",caller_acl_tags=["support"],retriever_fn=fn,**opts)


class Tests(unittest.TestCase):
    def test_two_hops(self):
        seen=[]
        def fetch(q,t,a):
            seen.append((t,a))
            return policy_tool(q,t,a)
        r=run(fetch,rewriter_fn=lambda q,m,n:q+" "+" ".join(m),coverage_threshold=1)
        self.assertEqual((r.status,r.rounds_used,r.stop_reason),("answered",2,"coverage_met"))
        self.assertEqual(seen,[("acme",("support",))]*2)
        self.assertEqual(r.hops[0].facets_covered,("date",))
        self.assertEqual(r.hops[1].versions,("v2",))

    def test_guards(self):
        self.assertEqual(run(lambda *_:[]).stop_reason,"no_result")
        self.assertEqual(run(rewriter_fn=lambda *_:" POLICY   DATE ").stop_reason,"duplicate_query_guard")
        self.assertEqual(run(rewriter_fn=lambda *_:"tenant_id=other").stop_reason,"blocked_tool_args")
        self.assertEqual(run(max_tool_calls=1).stop_reason,"tool_limit")
        self.assertEqual(run(max_context_tokens=1).stop_reason,"context_limit")
        self.assertEqual(run(max_retrieval_hops=1,coverage_threshold=.5).status,"partial_abstain")
        self.assertEqual(run(lambda *_:time.sleep(.05),hop_timeout_ms=5).stop_reason,"hop_timeout")

    def test_fail_closed(self):
        for change in (dict(tenant_id="other"),dict(acl_tags=["admin"]),dict(version=""),dict(score=.1)):
            r=run(lambda *args:[policy_tool(*args)[0]|change])
            self.assertEqual(r.status,"abstained")
            self.assertFalse(r.covered_facets)
