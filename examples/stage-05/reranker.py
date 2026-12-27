"""Local reranking. Run python reranker.py or add --model for a cached CrossEncoder."""
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass, replace
import json
import math
from pathlib import Path
import sys
from threading import BoundedSemaphore

_POOL = ThreadPoolExecutor(max_workers=2)
_SLOTS = BoundedSemaphore(2)


@dataclass(frozen=True)
class Candidate:
    doc_id: str
    tenant_id: str
    acl_tags: tuple[str, ...]
    dense_rank: int | None
    bm25_rank: int | None
    text: str
    rrf_score: float = 0.
    rerank_score: float | None = None


@dataclass(frozen=True)
class RerankResult:
    items: list[Candidate]
    abstained: bool
    degraded_fallback: bool
    fallback_reason: str | None
    blocked_acl_count: int


def compute_rrf_scores(candidates, *, rrf_k=60):
    if rrf_k <= 0:
        raise ValueError("positive rrf_k required")
    rows = []
    for c in candidates:
        ranks = [r for r in (c.dense_rank,c.bm25_rank) if r is not None]
        if any(type(r) is not int or r < 1 for r in ranks):
            raise ValueError("one-based ranks required")
        if ranks:
            rows.append(replace(c, rrf_score=sum(1/(rrf_k+r) for r in ranks), rerank_score=None))
    return sorted(rows, key=lambda c: (-c.rrf_score,c.doc_id))


def rerank_with_fallback(query, candidates, *, tenant_id, caller_acl_tags, scorer_fn,
                         candidate_pool=50, final_top_n=5, min_rerank_score=.65,
                         rerank_timeout_ms=120, rrf_k=60):
    if not tenant_id.strip() or isinstance(caller_acl_tags,str):
        raise ValueError("trusted scope required")
    if not (1 <= final_top_n <= candidate_pool and 0 <= min_rerank_score <= 1 and rerank_timeout_ms>0):
        raise ValueError("invalid rerank limits")
    groups = {g for g in caller_acl_tags if g.strip()}
    allowed = [c for c in candidates if c.tenant_id == tenant_id and
               not isinstance(c.acl_tags,str) and groups.intersection(c.acl_tags)]
    blocked = len(candidates)-len(allowed)
    fused, seen = [], set()
    for c in compute_rrf_scores(allowed,rrf_k=rrf_k):
        if c.doc_id not in seen:
            seen.add(c.doc_id)
            fused.append(c)
        if len(fused) == candidate_pool:
            break
    if not fused:
        return RerankResult([],True,False,"no_authorized_candidates",blocked)

    def fallback(reason):
        return RerankResult(fused[:final_top_n],False,True,reason,blocked)

    if not _SLOTS.acquire(blocking=False):
        return fallback("busy")
    try:
        # Give the scorer a copy. A timed out task must not mutate the fallback list.
        future = _POOL.submit(scorer_fn,query,list(fused))
    except RuntimeError:
        _SLOTS.release()
        return fallback("unavailable")
    future.add_done_callback(lambda _: _SLOTS.release())
    try:
        scores = future.result(timeout=rerank_timeout_ms/1000)
        if len(scores)!=len(fused) or not all(0<=float(s)<=1 for s in scores):
            return fallback("invalid_scores")
        ranked = [replace(c,rerank_score=float(s)) for c,s in zip(fused,scores)
                  if float(s)>=min_rerank_score]
    except TimeoutError:
        future.cancel()
        return fallback("timeout")
    except Exception as exc:
        return fallback(type(exc).__name__)
    ranked.sort(key=lambda c:-c.rerank_score)
    return RerankResult(ranked[:final_top_n],not ranked,False,
                        None if ranked else "below_min_rerank_score",blocked)


def ndcg_at_k(relevance_grades, k=5):
    def dcg(grades):
        return sum((2**grade-1)/math.log2(i+2) for i,grade in enumerate(grades[:k]))
    ideal = dcg(sorted(relevance_grades,reverse=True))
    return dcg(relevance_grades)/ideal if ideal else 0.


def stage_one(query, tenant, groups):
    from hybrid_retrieval import DOCS, tokens, dense, bm25
    docs = {k:t for k,owner,tag,t in DOCS if owner==tenant and tag in groups}
    if not docs:
        return []
    words = tokens(query.lower().replace("paisa wapas","refund"))
    lexical = bm25(words,{k:tokens(t) for k,t in docs.items()})
    semantic = {k:sum(a*b for a,b in zip(dense(words),dense(tokens(t)))) for k,t in docs.items()}
    def ranks(scores):
        return {k:i for i,k in enumerate(sorted(scores,key=scores.get,reverse=True),1) if scores[k]>0}
    dr, sr = ranks(semantic), ranks(lexical)
    return [Candidate(k,owner,(tag,),dr.get(k),sr.get(k),text)
            for k,owner,tag,text in DOCS if k in docs and owner==tenant and tag in groups]


def scorer(settings, use_model=False):
    if not use_model:
        def offline(q,items):
            words = set(q.lower().replace("paisa wapas","refund").split())
            return [len(words & set(c.text.lower().split()))/max(1,len(words)) for c in items]
        return offline
    from sentence_transformers import CrossEncoder
    from torch.nn import Sigmoid
    model = CrossEncoder(settings["model_id"],max_length=settings["max_sequence_length"],
                         local_files_only=True,trust_remote_code=False)
    return lambda q,items: model.predict([(q,c.text) for c in items],
        batch_size=settings["batch_size"],activation_fn=Sigmoid()).reshape(-1).tolist()


if __name__ == "__main__":
    cfg = json.loads(Path(__file__).with_name("reranker.config.yaml").read_text())
    f, r, limits = cfg["fusion_rrf"], cfg["reranker"], cfg["resilience"]
    if (not f["enabled"] or limits["max_retries"] or limits["fallback_mode"]!="rrf_fail_open"
            or min(r["batch_size"],r["max_sequence_length"])<1):
        raise ValueError("unsupported lab settings")
    q = "paisa wapas"
    print(rerank_with_fallback(q,stage_one(q,"acme",["staff"]),tenant_id="acme",
          caller_acl_tags=["staff"],scorer_fn=scorer(r,"--model" in sys.argv),
          candidate_pool=f["stage1_candidate_pool"],rrf_k=f["rrf_k"],
          final_top_n=r["final_top_n"],min_rerank_score=r["min_rerank_score"],
          rerank_timeout_ms=limits["rerank_timeout_ms"]))
