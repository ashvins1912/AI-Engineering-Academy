"""Read-only retrieval with request-bound permissions. JSON form of YAML 1.2."""
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass
import hashlib
import json
import math
from pathlib import Path
import re
from threading import BoundedSemaphore
import time

_POOL = ThreadPoolExecutor(4)
_SLOTS = BoundedSemaphore(4)


@dataclass(frozen=True)
class HopRecord:
    hop_id: str
    round_num: int
    query: str
    query_hash: str
    tenant_id: str
    doc_ids: tuple
    facets_covered: tuple
    max_relevance: float
    elapsed_ms: float
    versions: tuple
    tool: str


@dataclass(frozen=True)
class AdaptiveRunResult:
    status: str
    stop_reason: str
    rounds_used: int
    coverage: float
    covered_facets: tuple
    missing_facets: tuple
    hops: tuple


def load_config():
    return json.loads(Path(__file__).with_name("adaptive_rag.config.yaml").read_text())


def _call(fn, deadline, *args):
    if time.monotonic() >= deadline or not _SLOTS.acquire(blocking=False):
        raise TimeoutError
    try:
        job = _POOL.submit(fn, *args)
    except RuntimeError:
        _SLOTS.release()
        raise
    job.add_done_callback(lambda _: _SLOTS.release())
    return job.result(timeout=max(0, deadline-time.monotonic()))


def run_adaptive_retrieval(question, *, required_facets, tenant_id, caller_acl_tags,
                           retriever_fn, rewriter_fn=None, max_retrieval_hops=2,
                           coverage_threshold=.60, relevance_grade_threshold=.55,
                           total_budget_ms=1200, stop_on_no_result=True,
                           deduplicate_query_hashes=True, max_subqueries_per_hop=2,
                           max_tool_calls=3, hop_timeout_ms=400, max_context_tokens=8192,
                           router_confidence_min=.8, complexity_threshold=.65,
                           complexity_router_enabled=True, simple_query_mode="single_shot_hybrid",
                           count=lambda text: len(text.split())):
    if not tenant_id.strip() or isinstance(caller_acl_tags,str):
        raise ValueError("verified server identity required")
    acl = tuple(sorted({tag for tag in caller_acl_tags if tag.strip()}))
    facets = tuple(dict.fromkeys(f.strip() for f in required_facets if f.strip()))
    if not acl or not facets:
        raise ValueError("nonempty ACL and facets required")
    budgets = (max_subqueries_per_hop,max_tool_calls,hop_timeout_ms,total_budget_ms,max_context_tokens)
    if (not 1 <= max_retrieval_hops <= 3 or any(type(b) is not int or b<1 for b in budgets)
            or any(not 0 <= x <= 1 for x in (coverage_threshold,relevance_grade_threshold,
                                            router_confidence_min,complexity_threshold))
            or not deduplicate_query_hashes or simple_query_mode != "single_shot_hybrid"):
        raise ValueError("invalid adaptive limits")
    deadline = time.monotonic()+total_budget_ms/1000
    seen, covered, hops, versions, calls, used = set(),set(),[],{},0,0

    def finish(reason):
        missing = tuple(f for f in facets if f not in covered)
        status = "answered" if reason=="coverage_met" else "partial_abstain" if covered else "abstained"
        return AdaptiveRunResult(status,reason,max((h.round_num for h in hops),default=0),
                                 round(len(covered)/len(facets),4),tuple(sorted(covered)),missing,tuple(hops))

    confidence = .95 if question.strip() and any(f.lower() in question.lower() for f in facets) else .35
    if confidence < router_confidence_min:
        return finish("clarify")
    simple = complexity_router_enabled and len(facets)==1 and .25 < complexity_threshold
    pending = [question if simple or len(facets)==1 else f"policy {facets[0]}"]
    for turn in range(1, (1 if simple else max_retrieval_hops)+1):
        start = time.monotonic()
        hop_end = min(start+hop_timeout_ms/1000,deadline)
        try:
            if turn>1:
                missing = tuple(f for f in facets if f not in covered)
                rewrite = (_call(rewriter_fn,hop_end,question,missing,turn-1) if rewriter_fn
                           else [f"official policy {f}" for f in missing])
                pending = [rewrite] if isinstance(rewrite,str) else rewrite
            if not isinstance(pending,(tuple,list)) or not pending or len(pending)>max_subqueries_per_hop:
                return finish("subquery_limit")
            any_scoped = False
            for query in pending:
                if (not isinstance(query,str) or not query.strip() or len(query)>1024 or
                        re.search(r"tenant_id|acl_tags|ignore.*instructions|tool_call|[{}<>]",query,re.I)):
                    return finish("blocked_tool_args")
                normalized = " ".join(query.casefold().split())
                digest = hashlib.sha256(json.dumps([tenant_id,acl,normalized]).encode()).hexdigest()
                if digest in seen:
                    return finish("duplicate_query_guard")
                if calls>=max_tool_calls:
                    return finish("tool_limit")
                seen.add(digest)
                calls+=1
                before = time.monotonic()
                docs = _call(retriever_fn,hop_end,query,tenant_id,acl)
                ids, tags, found, best = [],[],set(),0.
                for doc in docs:
                    if time.monotonic()>=hop_end:
                        raise TimeoutError
                    permissions = doc.get("acl_tags",())
                    if (doc.get("tenant_id")!=tenant_id or not isinstance(permissions,(list,tuple))
                            or not set(acl).intersection(permissions) or doc.get("deleted")
                            or not doc.get("doc_id") or not doc.get("version")):
                        continue
                    any_scoped = True
                    score = float(doc.get("score",0))
                    if not math.isfinite(score) or not 0<=score<=1:
                        continue
                    best = max(best,score)
                    span = doc.get("text","")
                    if score<relevance_grade_threshold or not span.strip():
                        continue
                    gained = set(doc.get("facets",())).intersection(facets)
                    if not gained:
                        continue
                    cost = count(span)
                    if used+cost>max_context_tokens:
                        return finish("context_limit")
                    key, version = doc["doc_id"],doc["version"]
                    if versions.setdefault(key,version)!=version:
                        return finish("version_conflict")
                    used+=cost
                    ids.append(key)
                    tags.append(version)
                    found.update(gained)
                if time.monotonic()>=hop_end:
                    raise TimeoutError
                covered.update(found)
                hops.append(HopRecord(f"hop-{turn}-{calls}",turn,query,digest,tenant_id,
                            tuple(ids),tuple(sorted(found)),best,round((time.monotonic()-before)*1000,2),
                            tuple(tags),getattr(retriever_fn,"__name__","retriever")))
                if len(covered)==len(facets) and len(covered)/len(facets)>=coverage_threshold:
                    return finish("coverage_met")
            if not any_scoped and stop_on_no_result:
                return finish("no_result")
        except TimeoutError:
            return finish("budget_exhausted" if time.monotonic()>=deadline else "hop_timeout")
    return finish("max_hops_reached")


def policy_tool(query,tenant,groups):
    facet = "exception" if "exception" in query.lower() else "date"
    return [dict(doc_id="policy",version="v2",tenant_id=tenant,acl_tags=["support"],
                 facets=[facet],score=.91,text="Final sale excluded" if facet=="exception" else "Effective 1 May")]


def demo():
    cfg = load_config()
    if cfg["version"]!=1 or cfg["component"]!="adaptive_rag_controller" or not all(
            cfg["security_and_provenance"][k] is True for k in
            ("bind_acl_server_side","preserve_hop_provenance","block_prompt_injection_tool_args")):
        raise ValueError("unsupported trust policy")
    gates = cfg["adequacy_and_crag"].copy()
    phrase = gates.pop("abstention_phrase")
    result = run_adaptive_retrieval("Policy effective date and exception?", required_facets=["date","exception"],
        tenant_id="acme",caller_acl_tags=["support"],retriever_fn=policy_tool,
        **cfg["routing"],**cfg["budgets"],**gates)
    print(result)
    if result.status!="answered":
        print(phrase)


if __name__=="__main__":
    demo()
