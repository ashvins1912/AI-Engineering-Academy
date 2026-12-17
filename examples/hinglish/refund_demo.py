"""Run with Python 3.10+. All examples are fictional and local."""
from math import exp, sqrt

VOCAB = {"paise": 1, "kab": 2, "lautenge": 3, "refund": 4, "return": 5}
# Toy vectors use two hand-labelled axes: money back and item return.
TABLE = [(0, 0), (1, 0), (0, 0), (1, 0), (1, 0), (0, 1)]
# (shop, passage id, indexed topic, passage text)
PAGES = [
    ("B", "B1", "refund", "Refund takes 2 days."),
    ("A", "A1", "return", "Return the product within 7 days."),
    ("A", "A2", "refund", "Refund takes 5 working days after approval."),
]


def tokenize(text):
    return [VOCAB.get(word, 0) for word in text.lower().rstrip("?").split()]


def encode(ids):
    return tuple(sum(TABLE[i][axis] for i in ids) for axis in (0, 1))


def dot(x, y):
    return sum(a * b for a, b in zip(x, y, strict=True))


def cosine(x, y):
    scale = sqrt(dot(x, x) * dot(y, y))
    return dot(x, y) / scale if scale else 0.0


def lookup(question, shop, pages=PAGES):
    # In a service, derive shop from trusted session data.
    query = encode(tokenize(question))
    candidates = [(cosine(query, encode(tokenize(topic))), ref, text)
                  for owner, ref, topic, text in pages if owner == shop]
    best = max(candidates, default=None)
    if not best or best[0] <= 0:
        return "No matching passage"
    _, ref, text = best
    return f"[{ref}] {text}"


def attend(query, keys, values):
    scores = [dot(query, key) / sqrt(len(query)) for key in keys]
    peak = max(scores)
    masses = [exp(score - peak) for score in scores]
    weights = [m / sum(masses) for m in masses]
    return weights, dot(weights, values)


if __name__ == "__main__":
    question = "Paise kab lautenge?"
    ids = tokenize(question)
    print(ids, encode(ids))
    print(lookup(question, "A"))
    print(lookup(question, "A", PAGES[:2]))
    weights, output = attend([1], [[1], [0]], [8, 4])
    print([round(w, 3) for w in weights], round(output, 3))
