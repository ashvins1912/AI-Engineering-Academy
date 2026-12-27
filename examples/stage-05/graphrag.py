"""Offline GraphRAG fixture. Each permitted source asserts one typed fact."""
from collections import deque
from dataclasses import dataclass
import json
import math
from pathlib import Path
import re

TYPES = {"Alice":"person", "Acme":"company", "Bengaluru":"city",
         "Pune":"city", "Orion":"company", "Mumbai":"city"}
SCHEMA = {"works_for":("person","company"), "located_in":("company","city"),
          "partners_with":("company","company")}
# Reviewed alias within this fixture's tenant catalogue.
ALIASES = {"Acme Ltd":("Acme", .94)}
VERBS = {"works for":"works_for","is based in":"located_in","partners with":"partners_with"}


@dataclass(frozen=True)
class Source:
    chunk_id: str
    text: str
    confidence: float
    vector: tuple
    tenant: str = "campus"
    groups: tuple = ("staff",)
    version: str = "v1"


DOCS = (
    Source("E1","Alice works for Acme Ltd.",.98,(.6,.8)),
    Source("E2","Acme is based in Bengaluru.",.91,(1.,0.)),
    Source("E3","Acme is based in Pune.",.99,(1.,0.),groups=("legal",)),
    Source("E4","Acme is based in Mumbai.",1.,(1.,0.),tenant="other"),
    Source("E5","Orion is based in Pune.",.97,(.8,.6)),
    Source("E6","Acme partners with Orion.",.86,(0.,1.))
)


def load_config():
    return json.loads(Path(__file__).with_name("graphrag.config.json").read_text())


def extract(row, cfg):
    match = re.fullmatch(r"(.+?) (works for|is based in|partners with) (.+)\.", row.text)
    if not match or not row.chunk_id or not row.version:
        return None

    def canonical(name):
        if name in TYPES:
            return name
        target, certainty = ALIASES.get(name,(None,0))
        return target if certainty >= cfg["entity_merge_threshold"] else None

    a, rel, b = canonical(match[1]), VERBS[match[2]], canonical(match[3])
    if (rel not in cfg["allowed_relations"] or not cfg["min_edge_confidence"] <= row.confidence <= 1
            or (TYPES.get(a), TYPES.get(b)) != SCHEMA[rel]):
        return None
    return a, rel, b


def communities(edges, level):
    # Simple weak components. Level 1 removes inter-company bridges before grouping.
    graph = {}
    for row, (a, rel, b) in edges:
        if level == 1 and rel == "partners_with":
            continue
        for u,v in ((a,b),(b,a)):
            graph.setdefault(u,[]).append((v,row.chunk_id))
    pending, reports = set(graph), []
    while pending:
        stack, members, refs = [min(pending)], set(), set()
        while stack:
            node = stack.pop()
            if node not in pending:
                continue
            pending.remove(node)
            members.add(node)
            for neighbor, ref in graph[node]:
                refs.add(ref)
                stack.append(neighbor)
        reports.append({"members":sorted(members),"sources":sorted(refs)})
    return reports


def retrieve(seed, tenant, groups, config=None, sources=DOCS, query_vector=(1.,0.)):
    cfg = load_config() if config is None else config
    if (type(cfg["max_hops"]) is not int or not 0 <= cfg["max_hops"] <= 4
            or cfg["community_level"] not in (0,1)
            or not isinstance(cfg["allowed_relations"],list)
            or not set(cfg["allowed_relations"]) <= SCHEMA.keys()
            or any(not 0 <= cfg[k] <= 1 for k in
                   ("entity_merge_threshold","graph_weight","min_edge_confidence"))):
        raise ValueError("invalid graph configuration")
    if tenant != "campus" or isinstance(groups,str) or not groups:
        raise PermissionError("use a trusted campus identity")
    scope = frozenset(groups)

    def permitted(row):
        return row.tenant == tenant and bool(scope.intersection(row.groups))

    edges = []
    for row in sources:
        if permitted(row):
            triple = extract(row,cfg)
            if triple:
                edges.append((row,triple))
    if len({row.chunk_id for row,_ in edges}) != len(edges):
        raise ValueError("ambiguous source ID")

    # Each path is evidence for its individual relations, never for an inferred residence.
    queue, seen, paths, proximity = deque([(seed,[])]), {seed}, [], {}
    while queue:
        node, path = queue.popleft()
        if len(path) >= cfg["max_hops"]:
            continue
        for row, triple in edges:
            a, rel, b = triple
            if a != node or b in seen or not permitted(row):
                continue
            step = dict(triple=triple,source=row.chunk_id,version=row.version,
                        span=(0,len(row.text)),confidence=row.confidence)
            extended = path + [step]
            paths.append(extended)
            proximity[row.chunk_id] = 1/len(extended)
            seen.add(b)
            queue.append((b,extended))

    def fused(row):
        v = row.vector
        denominator = math.hypot(*v)*math.hypot(*query_vector)
        if not denominator or not math.isfinite(denominator):
            raise ValueError("invalid vector")
        cosine = sum(x*y for x,y in zip(v,query_vector,strict=True))/denominator
        weight = cfg["graph_weight"]
        return weight*proximity.get(row.chunk_id,0)+(1-weight)*max(0,cosine)

    scores = [(row.chunk_id,fused(row)) for row,_ in edges]
    return dict(paths=paths, communities=communities(edges,cfg["community_level"]),
                candidates=sorted((x for x in scores if x[1]>0),key=lambda x:(-x[1],x[0])))


if __name__ == "__main__":
    print(json.dumps(retrieve("Alice","campus",["staff"]),indent=2))
