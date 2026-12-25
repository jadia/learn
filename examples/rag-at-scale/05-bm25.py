"""BM25 in about 15 lines, scored over a tiny corpus.
"""

import math
import re

DOCS = {
    "fernhill": (
        "Fernhill warehouse lease clause 7.3 the notice "
        "period is 90 days"
    ),
    "oakridge": (
        "Oakridge warehouse lease clause 7.3 the notice "
        "period is 30 days"
    ),
    "forklift": (
        "error E-4417 means the hydraulic pressure is "
        "low stop the forklift"
    ),
    "handbook": "employees who resign give one month notice",
}
K1, B = 1.2, 0.75


def tokens(text):
    # keeps 7.3 and e-4417 whole
    return re.findall(
        r"[a-z0-9]+(?:[.-][a-z0-9]+)*", text.lower()
    )


corpus = {name: tokens(text) for name, text in DOCS.items()}
avgdl = sum(map(len, corpus.values())) / len(corpus)


def idf(term):
    # documents that hold the term
    n = sum(term in doc for doc in corpus.values())
    return math.log(1 + (len(corpus) - n + 0.5) / (n + 0.5))


def bm25(query, doc):
    total = 0.0
    for term in tokens(query):
        tf = doc.count(term)
        if tf == 0:
            continue
        length = 1 - B + B * len(doc) / avgdl
        total += (
            idf(term) * tf * (K1 + 1) / (tf + K1 * length)
        )
    return total


for term in ("notice", "warehouse", "fernhill"):
    print(f"idf({term}) = {idf(term):.2f}")

for query in (
    "Fernhill notice period",
    "E-4417",
    "terminate the contract",
):
    ranked = sorted(
        corpus,
        key=lambda name: bm25(query, corpus[name]),
        reverse=True,
    )
    print(f"\n{query}")
    for name in ranked[:3]:
        print(f"  {bm25(query, corpus[name]):.2f}  {name}")
