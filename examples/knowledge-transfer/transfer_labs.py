"""Small, deterministic, local-only learning transfer exercises.

Run with python -m unittest discover -s examples/knowledge-transfer -v.
These are independent teaching fixtures, not production implementations.
"""
from math import exp, isfinite, sqrt

def dot(a, b):
    if not a or len(a) != len(b) or not all(isfinite(x) for x in (*a, *b)):
        raise ValueError("equal nonempty finite vectors required")
    return sum(x*y for x,y in zip(a,b))

def classification_metrics(tp, fp, fn):
    if any(type(x) is not int or x < 0 for x in (tp, fp, fn)):
        raise ValueError("nonnegative integer counts required")
    p = tp/(tp+fp) if tp+fp else 0.0
    r = tp/(tp+fn) if tp+fn else 0.0
    return p,r,2*p*r/(p+r) if p+r else 0.0

def causal_attention(q, keys, values, position):
    if not keys or len(keys)!=len(values) or type(position) is not int or not 0<=position<len(keys):
        raise ValueError("invalid sequence or position")
    scores=[dot(q,k)/sqrt(len(q)) for k in keys[:position+1]]
    if not all(isfinite(v) for v in values):
        raise ValueError("finite values required")
    m=max(scores)
    weights=[exp(x-m) for x in scores]
    z=sum(weights)
    return sum(w*v/z for w,v in zip(weights,values[:position+1]))

def retrieve(terms, docs, tenant, k):
    if type(k) is not int or k<=0 or not tenant:
        raise ValueError("positive k and trusted tenant required")
    q=set(terms.lower().split())
    ranked=[]
    for doc in docs:
        if doc["tenant"]!=tenant:
            continue
        score=len(q & set(doc["text"].lower().split()))
        if score:
            ranked.append((score,doc["id"]))
    return [i for _,i in sorted(ranked,key=lambda x:(-x[0],x[1]))[:k]]

def accept_payment(store, key, amount):
    # Single-threaded in-memory fixture only. Production requires atomic storage,
    # identity/payload binding and provider reconciliation.
    if not key or type(amount) is not int or amount<=0:
        raise ValueError("invalid intent")
    if key in store and store[key]!=amount:
        raise ValueError("conflicting intent")
    new=key not in store
    store[key]=amount
    return new

def release_gate(expected_sha, observed_sha, checks):
    required={"quality","security","rollback"}
    return bool(expected_sha and expected_sha==observed_sha and required<=checks.keys()
                and all(checks[k] is True for k in required))
