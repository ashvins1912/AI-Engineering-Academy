"""Small offline retrieval pipeline. Supply trusted permissions outside the query."""
from collections import Counter, defaultdict
from math import hypot, log1p
import json
import re
import sys

DEFAULT = {
    "rrf_k": 60, "dense_weight": 1, "sparse_weight": 1, "candidate_k": 4,
    "rerank_top_n": 2, "rerank_tau": 0.45, "expansion_count": 1, "multi_query_count": 2,
    "routing": {"identifier": "exact", "short_query": "expand", "compound": "multi", "default": "hybrid"}
}
DOCS = [
    ("policy", "acme", "staff", "POL-17 refund within thirty days"),
    ("returns", "acme", "staff", "money returned after approval"),
    ("invoice", "acme", "staff", "INV-8841-XZ delivery status"),
    ("private", "other", "staff", "POL-17 refund money returned"),
    ("restricted", "acme", "finance", "refund"),
]
CONCEPTS = [{"refund", "returns", "money", "returned"}, {"approval"}, {"delivery", "status"}]


def tokens(text):
    return re.findall(r"[a-z0-9]+(?:-[a-z0-9]+)*", text.lower())


def dense(words):
    # Offline semantic features. Replace with a pinned encoder for real data.
    v = [len(set(words) & group) for group in CONCEPTS]
    return [n/(hypot(*v) or 1) for n in v]


def bm25(query, corpus, k1=1.2, b=.75):
    counts = {key: Counter(row) for key, row in corpus.items()}
    n = len(counts)
    avg = sum(map(len, corpus.values())) / n
    scores = dict.fromkeys(corpus, 0.)
    for term in set(query):
        df = sum(term in row for row in counts.values())
        idf = log1p((n-df+.5)/(df+.5))
        for key, row in counts.items():
            tf = row[term]
            scores[key] += idf*tf*(k1+1)/(tf+k1*(1-b+b*len(corpus[key])/avg))
    return scores


def search(text, tenant, groups, cfg=DEFAULT):
    if not tenant or not groups or isinstance(groups, str):
        raise ValueError("trusted scope required")
    for k in ("candidate_k", "rerank_top_n", "multi_query_count"):
        if type(cfg[k]) is not int or not 1 <= cfg[k] <= 100:
            raise ValueError(k)
    if (not 0 <= cfg["rerank_tau"] <= 1 or cfg["rrf_k"] < 0 or cfg["expansion_count"] < 0
            or min(cfg["dense_weight"], cfg["sparse_weight"]) < 0):
        raise ValueError("invalid scoring configuration")
    corpus = {k:tokens(t) for k,owner,tag,t in DOCS if owner == tenant and tag in groups}
    original = tokens(text)
    if not original or not corpus:
        return "abstain", []
    identifiers = {w for w in original if re.fullmatch(r"[a-z]+-\d+(?:-[a-z0-9]+)*", w)}
    rule = ("identifier" if identifiers else "compound" if "and" in original
            else "short_query" if len(original) <= 2 else "default")
    route = cfg["routing"][rule]
    queries = [original]
    if identifiers:
        # Never relax an explicit identifier, even if another term matches.
        corpus = {k:v for k,v in corpus.items() if identifiers.issubset(v)}
        if not corpus:
            return "abstain", []
    if route == "expand":
        synonyms = [w for w in ["refund", "returns", "money"] if w not in original]
        if set(original) & CONCEPTS[0]:
            queries = [original + synonyms[:cfg["expansion_count"]]]
    elif route == "multi":
        queries = [tokens(t) for t in re.split(r"\band\b", text.lower()) if tokens(t)]
        queries = queries[:cfg["multi_query_count"]]
    elif route not in ("hybrid", "exact"):
        raise ValueError("unknown route")
    fused = defaultdict(float)
    for query in queries:
        q = dense(query)
        cosine = {key:sum(x*y for x,y in zip(q,dense(words))) for key,words in corpus.items()}
        for scores, weight in ((bm25(query,corpus), cfg["sparse_weight"]),
                               (cosine, 0 if route == "exact" else cfg["dense_weight"])):
            ranking = sorted(scores, key=lambda k: (-scores[k], k))
            for rank, key in enumerate(ranking[:cfg["candidate_k"]],1):
                if weight and scores[key] > 0:
                    fused[key] += weight/(cfg["rrf_k"]+rank)
    candidates = sorted(fused, key=lambda k:(-fused[k], k))[:cfg["candidate_k"]]
    # Transparent second stage. Compare query coverage and concept similarity.
    def relevance(key):
        words = corpus[key]
        return max(max(len(set(q) & set(words))/len(set(q)),
                       sum(x*y for x,y in zip(dense(q),dense(words)))) for q in queries)
    ranked = sorted(candidates, key=lambda k: -relevance(k))
    hits = [(k, round(fused[k],6), round(relevance(k),3)) for k in ranked[:cfg["rerank_top_n"]]
            if relevance(k) >= cfg["rerank_tau"]]
    return (route if hits else "abstain"), hits


if __name__ == "__main__":
    config = DEFAULT
    if len(sys.argv) == 2:
        with open(sys.argv[1]) as f:
            config = json.load(f)
    for q in ["INV-8841-XZ", "money back", "refund and delivery", "unrelated"]:
        print(q, search(q, "acme", ["staff"], config))
