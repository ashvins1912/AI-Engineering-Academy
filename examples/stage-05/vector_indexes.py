"""Filtered exact, IVF and single-layer graph baselines on an offline fixture."""
from math import dist
import json
import sys

ROWS = [("a", "acme", "staff", [0., 0.]), ("b", "acme", "staff", [4., 0.]),
        ("c", "acme", "staff", [6., 0.]), ("d", "acme", "staff", [10., 0.]),
        ("private", "other", "staff", [4.9, 0.]), ("hidden", "acme", "legal", [4.9, 0.])]


def compare(tenant, groups, deleted=(), *, top_k=2, nlist=2, nprobe=1, M=2,
            efSearch=3, quantization_bits=8):
    if not tenant or not groups or isinstance(groups, str):
        raise ValueError("trusted tenant and groups required")
    points = {key: v for key, owner, tag, v in ROWS
              if tenant == owner and tag in groups and key not in deleted}
    if not points:
        return {}
    if (not 1 <= nprobe <= nlist <= len(points) or min(M, efSearch, top_k) < 1
            or not 1 <= quantization_bits <= 16):
        raise ValueError("invalid search budget")
    query = [4.9, 0.]

    def rank(keys, center=query, vectors=points):
        return sorted(keys, key=lambda k: (dist(vectors[k], center), k))

    exact = rank(points)[:top_k]
    # Deterministic k-means on unique points with stable tie-breaking.
    ordered = sorted(points.values())
    centers = [ordered[round(i*(len(ordered)-1)/max(1, nlist-1))] for i in range(nlist)]
    for _ in range(8):
        lists = [[] for _ in centers]
        for key, v in points.items():
            nearest = min(range(nlist), key=lambda i: dist(v, centers[i]))
            lists[nearest].append(key)
        centers = [[sum(axis)/len(keys) for axis in zip(*(points[k] for k in keys))]
                   if keys else centers[i] for i, keys in enumerate(lists)]
    probes = sorted(range(nlist), key=lambda i: dist(centers[i], query))[:nprobe]
    ivf = rank([k for i in probes for k in lists[i]])[:top_k]

    # A teaching graph. PostgreSQL below handles actual hierarchical construction.
    links = {k: rank(set(points)-{k}, v)[:M] for k,v in points.items()}
    frontier, seen = {min(points)}, set()
    while frontier and len(seen) < efSearch:
        key = rank(frontier)[0]
        frontier.remove(key)
        seen.add(key)
        frontier.update(set(links[key])-seen)

    # Scalar quantization on this fixture's known [0,10] range.
    scale = (2**quantization_bits - 1)/10
    approx = {k: [round(x*scale)/scale for x in v] for k,v in points.items()}
    results = {"flat": exact, "ivf": ivf, "graph": rank(seen)[:top_k],
               "quantized": rank(points, vectors=approx)[:top_k]}
    return {name: (ids, len(set(ids) & set(exact))/len(exact)) for name,ids in results.items()}


if __name__ == "__main__":
    config = {}
    if len(sys.argv) == 2:
        with open(sys.argv[1]) as file:
            config = json.load(file)
        config = dict(**config["ivf"], **config["graph"], top_k=config["top_k"],
                      quantization_bits=config["quantization_bits"])
    print(compare("acme", ["staff"], **config))
