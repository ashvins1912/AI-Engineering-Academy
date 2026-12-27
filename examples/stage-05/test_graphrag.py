import unittest
from dataclasses import replace
from graphrag import DOCS, load_config, retrieve


def run(sources=DOCS, **settings):
    return retrieve("Alice","campus",["staff"],load_config()|settings,sources)


class GraphTests(unittest.TestCase):
    def test_path(self):
        path = run()["paths"][1]
        self.assertEqual([e["source"] for e in path],["E1","E2"])
        self.assertEqual(path[-1]["triple"],("Acme","located_in","Bengaluru"))
        for step,row in zip(path,DOCS):
            self.assertEqual(step["span"],(0,len(row.text)))
            self.assertEqual(step["version"],row.version)

    def test_acl_all_surfaces(self):
        result = run()
        for value in ("E3","E4","Mumbai"):
            self.assertNotIn(value,str(result))
        self.assertNotIn("Bengaluru",str(run(DOCS[:1]+DOCS[2:])))
        self.assertFalse(retrieve("Alice","campus",["guest"])["candidates"])

    def test_limits_and_types(self):
        self.assertFalse(run(max_hops=0)["paths"])
        self.assertFalse(run(entity_merge_threshold=.95)["paths"])
        self.assertEqual(len(run(min_edge_confidence=.95)["paths"]),1)
        self.assertEqual(len(run(allowed_relations=["works_for"])["paths"]),1)
        self.assertFalse(run([replace(DOCS[0],text="Alice works for Pune.")])["paths"])
        with self.assertRaises(ValueError):
            run(graph_weight=2)

    def test_cycle_and_communities(self):
        cycle=replace(DOCS[-1],chunk_id="E7",text="Orion partners with Acme.")
        self.assertEqual(len(run(DOCS+(cycle,),max_hops=4)["paths"]),4)
        self.assertEqual(len(run()["communities"]),1)
        self.assertEqual(len(run(community_level=1)["communities"]),2)

    def test_fusion(self):
        self.assertEqual(run(graph_weight=1)["candidates"][0][0],"E1")
        self.assertEqual(run(graph_weight=0)["candidates"][0][0],"E2")
