"""Batch encoding and reversible in-memory migration. Run with Python 3.11+."""
from copy import deepcopy
import json
import math
from pathlib import Path
import re

CONFIG = json.loads(Path(__file__).with_name("embeddings.config.json").read_text())


def encoder(spec):
    if spec["model_id"] == "academy/offline-topics":
        # A transparent vocabulary fixture. Each revision has its own coordinate order.
        vocab = {"v1": ["refund", "delivery", "bill"],
                 "v2": ["bill", "delivery", "refund", "warranty"]}[spec["revision"]]

        def encode(batch):
            return [[text.lower().replace("money back", "refund").split().count(w)
                     for w in vocab] for text in batch]
        return encode
    if not re.fullmatch("[0-9a-f]{40}", spec["revision"]):
        raise ValueError("pin a reviewed model commit")
    from sentence_transformers import SentenceTransformer
    model = SentenceTransformer(spec["model_id"], revision=spec["revision"],
                                trust_remote_code=False, local_files_only=True)
    return lambda batch: model.encode(batch, convert_to_numpy=True).tolist()


def vector(values, spec):
    if len(values) != spec["dimensions"]:
        raise ValueError("dimension mismatch")
    norm = math.hypot(*values)
    if not math.isfinite(norm) or norm == 0:
        raise ValueError("zero or nonfinite embedding")
    return [x / norm for x in values] if spec["normalize"] else values


def score(a, b, metric):
    dot = sum(x*y for x, y in zip(a, b, strict=True))
    if metric == "dot":
        return dot
    if metric == "cosine":
        return dot / (math.hypot(*a) * math.hypot(*b))
    if metric == "L2":
        return -math.dist(a, b)  # use larger-is-better for all rankings
    raise ValueError("unknown metric")


class Index:
    def __init__(self, spec, encode=None):
        self.spec = deepcopy(spec)
        self.encode = encode or encoder(spec)
        self.rows = {}
        self.watermark = -1

    def batch(self, texts, role):
        size = self.spec["batch_size"]
        if size < 1:
            raise ValueError("positive batch size required")
        prefix = self.spec[role + "_prefix"]
        for i in range(0, len(texts), size):
            batch = [prefix + text for text in texts[i:i+size]]
            for _, values in zip(batch, self.encode(batch), strict=True):
                yield vector(values, self.spec)

    def rebuild(self, docs, watermark):
        if watermark <= self.watermark:
            raise ValueError("stale snapshot")
        # Replace the entire snapshot so deleted IDs disappear too.
        rows = dict(zip(docs, self.batch(list(docs.values()), "document"), strict=True))
        self.rows, self.watermark = rows, watermark

    def top(self, text):
        query, = self.batch([text], "query")
        return max(self.rows, key=lambda k: score(query, self.rows[k], self.spec["metric"]))


class Migration:
    def __init__(self, config):
        self.policy = config["migration"]
        self.active, self.candidate = self.policy["active"], self.policy["candidate"]
        if self.active == self.candidate:
            raise ValueError("separate indexes required")
        self.indexes = {k: Index(config[k]) for k in (self.active, self.candidate)}
        self.previous = None

    def cutover(self, labels, p95_ms):
        p = self.policy
        old, new = self.indexes[self.active], self.indexes[self.candidate]
        if (not labels or not p["shadow"] or not p["retain_previous"] or self.previous
                or not p["require_watermark_match"] or old.watermark != new.watermark
                or not old.rows or old.rows.keys() != new.rows.keys()
                or not 0 <= p95_ms <= p["max_p95_ms"]):
            return False
        passed = regressions = 0
        for text, expected in labels.items():
            before, after = old.top(text), new.top(text)
            passed += after == expected
            regressions += before == expected and after != expected
        if passed/len(labels) < p["min_top1_accuracy"] or regressions > p["max_regressions"]:
            return False
        self.previous, self.active = self.active, self.candidate
        return True

    def rollback(self):
        if self.previous is None or self.indexes[self.previous].watermark != self.indexes[self.active].watermark:
            raise ValueError("no synchronized rollback target")
        self.active, self.previous = self.previous, None


if __name__ == "__main__":
    migration = Migration(CONFIG)
    for index in migration.indexes.values():
        index.rebuild({"a": "refund policy", "b": "delivery", "c": "bill"}, 42)
    assert migration.cutover({"money back": "a", "delivery": "b"}, p95_ms=80)
    print("Serving", migration.active)
    migration.rollback()
    print("Restored", migration.active)
