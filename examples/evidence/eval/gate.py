"""From examples/evidence run python -m eval.gate."""
from graph.run import route
from ingestion.worker import connect, ingest
from ingestion.fixture import pdf
from retrieval.search import search


def release_allowed(score, leaks):
    return 88 <= score <= 100 and leaks == 0


if __name__ == "__main__":
    db = connect()
    ingest(db, "a", "doc", 1, pdf(), ["staff"])
    hits = search(db, "a", ["staff"], "invoice")
    leaks = search(db, "a", ["guest"], "invoice") + search(db, "b", ["staff"], "invoice")
    ingest(db, "a", "doc", 2, None)
    leaks += search(db, "a", ["staff"], "invoice")
    score = 100 if route(hits, 3) == "cite" and route([], 3) == "review" else 0
    if not release_allowed(score, len(leaks)):
        raise SystemExit("Evidence gate failed")
    print("Evidence gate passed")
