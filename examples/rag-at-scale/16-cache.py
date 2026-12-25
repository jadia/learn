"""An exact cache that cannot serve stale or private answers,
and a semantic cache trap.
"""

import hashlib
import json
import math
import re
from collections import Counter

doc_versions = {"fernhill-lease": 1}
cache = {}


def key(question, groups, config):
    """Same question, same access, same settings: same key."""
    parts = [
        " ".join(question.lower().split()),
        sorted(groups),
        config,
    ]
    return hashlib.sha256(
        json.dumps(parts).encode()
    ).hexdigest()[:12]


def ask(question, groups):
    k = key(question, groups, {"model": "m1", "alpha": 0.5})
    hit = cache.get(k)
    if hit and all(
        doc_versions[d] == v
        for d, v in hit["versions"].items()
    ):
        return "HIT   " + hit["answer"]
    note = "STALE " if hit else "MISS  "
    # stands in for the pipeline
    answer = (
        "90 days"
        if doc_versions["fernhill-lease"] > 1
        else "60 days"
    )
    cache[k] = {
        "answer": answer,
        "versions": dict(doc_versions),
    }
    return note + answer


q = "How much notice to leave Fernhill?"
print(ask(q, ["legal"]))
print(ask("how much  notice to leave fernhill?", ["legal"]))
print(ask(q, ["warehouse"]), " <- other group, own entry")
doc_versions["fernhill-lease"] = 2
print(ask(q, ["legal"]), " <- lease changed")


def cosine(a, b):
    """Word-count vectors stand in for embeddings."""
    a, b = (
        Counter(re.findall(r"\w+", t.lower()))
        for t in (a, b)
    )
    dot = sum(a[w] * b[w] for w in a)
    size = math.prod(
        math.sqrt(sum(v * v for v in x.values()))
        for x in (a, b)
    )
    return dot / size


long_q = (
    "please tell me how many days of notice we have to give "
    "in writing to end the lease for the {} warehouse"
)
other_site = cosine(
    long_q.format("Fernhill"), long_q.format("Oakridge")
)
reworded = cosine(q, "What is the Fernhill notice period?")
print(f"\n{other_site:.3f}  other warehouse, other answer")
print(f"{reworded:.3f}  other words, same answer")
