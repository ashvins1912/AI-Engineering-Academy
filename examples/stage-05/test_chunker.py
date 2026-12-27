import unittest
from chunker import (chunk, chunk_fixed_chars, chunk_parent_child, chunk_recursive,
                     chunk_semantic, expand, load_config)

META = dict(doc_id="policy", version="v1", tenant_id="a", acl_tags=("staff", "finance"))


class ChunkTests(unittest.TestCase):
    def test_identity(self):
        for change in (dict(acl_tags=[]), dict(tenant_id=" "), dict(acl_tags="admin"),
                       dict(chunk_size=10, overlap=10)):
            with self.assertRaises(ValueError):
                chunk_fixed_chars("abc", **(META | change))
        a, = chunk_fixed_chars("abc", **META)
        for change in (dict(tenant_id="b"), dict(version="v2")):
            b, = chunk_fixed_chars("abc", **(META | change))
            self.assertNotEqual(a.chunk_id, b.chunk_id)
        self.assertEqual(len(a.content_sha256), 64)

    def test_structures(self):
        text = "  Intro\n## Fees\n### Refunds\n| Tier | Days |\n| --- | --- |\n| Pro | 30 |\n\n~~~py\n# comment\n~~~\n  नियम लागू।  "
        parents, children = chunk_parent_child(text, **META)
        self.assertEqual(sum(c.is_atomic for c in children), 2)
        self.assertEqual(children[0].text, "  Intro\n")
        self.assertEqual(children[-1].heading_path, "Fees > Refunds")
        for c in children:
            self.assertEqual(c.text, text[c.char_start:c.char_end])
            self.assertEqual(c.text.split(), text.split()[c.token_start:c.token_end])
            self.assertEqual(c.acl_tags, ("finance", "staff"))
            self.assertEqual(expand(c, parents, "a", ["staff"]).chunk_id, c.parent_id)
            for tenant, groups in [("b", ["staff"]), ("a", ["admin"])]:
                with self.assertRaises(PermissionError):
                    expand(c, parents, tenant, groups)
        for tables, code in [(True, False), (False, True)]:
            _, pieces = chunk_parent_child(text, keep_tables_atomic=tables,
                                          keep_code_blocks_atomic=code, **META)
            atomic, = [p for p in pieces if p.is_atomic]
            self.assertEqual(atomic.text.startswith("|"), tables)

    def test_budgets(self):
        text = "one two three four five six seven eight nine"
        p, c = chunk_parent_child(text, parent_max_tokens=5, child_target_tokens=3,
                                  child_overlap_tokens=1, **META)
        self.assertEqual([len(x.text.split()) for x in p], [5, 4])
        self.assertEqual(c[1].token_start, 2)
        with self.assertRaises(ValueError):
            chunk_parent_child("| one two three four |", parent_max_tokens=4,
                               child_target_tokens=3, child_overlap_tokens=1, **META)
        with self.assertRaises(ValueError):
            chunk_fixed_chars("x"*10001, **META)

    def test_recursive(self):
        text = "First sentence. Second topic has multiple words."
        parts = chunk_recursive(text, target_tokens=4, overlap_tokens=1, **META)
        self.assertEqual(parts[0].text, "First sentence. ")
        self.assertEqual(parts[1].token_start, 1)
        self.assertEqual(parts[-1].char_end, len(text))
        self.assertTrue(all(p.token_end-p.token_start <= 4 for p in parts))

    def test_semantic(self):
        text = "Refund period.  Need approval.\nKubernetes autoscaling."
        for percentile in (None, 90):
            a, b = chunk_semantic(text, lambda _: [[1,0],[.95,.05],[0,1]],
                                  breakpoint_percentile=percentile, similarity_threshold=.7, **META)
            self.assertEqual(a.text+b.text, text)
            self.assertEqual(b.char_start, text.index("Kubernetes"))
        for vectors in ([[1]], [[1],[1,2],[2]], [[1],[0],[2]]):
            with self.assertRaises(ValueError):
                chunk_semantic(text, lambda _: vectors, **META)

    def test_config(self):
        cfg = load_config()
        for mode in ("fixed", "parent_child", "semantic", "recursive", "contextual"):
            cfg["strategy_default"] = mode
            rows = chunk("# Policy\n## Fees\nRefund policy.", cfg, embed_fn=lambda xs: [[1] for _ in xs], **META)
            self.assertTrue(rows)
            if mode == "contextual":
                self.assertIn("Policy > Fees", rows[-1].contextual_text)
                self.assertFalse(rows[-1].text.startswith("[Doc"))
