"""Join two ranked lists: a weighted sum, and reciprocal rank
fusion (RRF).
"""

# Scores for one question: "How much notice do we give to
# leave Fernhill?"
VECTOR = {
    "handbook-resign": 0.82,
    "fernhill-7.3": 0.80,
    "oakridge-7.3": 0.79,
    "fernhill-parking": 0.41,
}
BM25 = {
    "fernhill-7.3": 7.4,
    "fernhill-parking": 4.9,
    "handbook-resign": 2.1,
}


def min_max(scores):
    """Stretch scores to 0..1 so the two lists can be added."""
    lo, hi = min(scores.values()), max(scores.values())
    return {
        d: (s - lo) / (hi - lo) for d, s in scores.items()
    }


def weighted(alpha):
    v, b = min_max(VECTOR), min_max(BM25)
    return {
        d: alpha * v.get(d, 0) + (1 - alpha) * b.get(d, 0)
        for d in v.keys() | b.keys()
    }


def rrf(k=60):
    fused = {}
    for scores in (VECTOR, BM25):
        for rank, doc in enumerate(
            sorted(scores, key=scores.get, reverse=True),
            start=1,
        ):
            fused[doc] = fused.get(doc, 0) + 1 / (k + rank)
    return fused


def show(name, scores):
    order = sorted(scores, key=lambda d: (-scores[d], d))
    print(f"\n{name}")
    for doc in order[:3]:
        print(f"  {scores[doc]:.3f}  {doc}")


naive = {
    d: 0.5 * VECTOR.get(d, 0) + 0.5 * BM25.get(d, 0)
    for d in VECTOR
}
show("raw scores added", naive)
for alpha in (1.0, 0.7, 0.3, 0.0):
    show(f"weighted, alpha={alpha}", weighted(alpha))
show("RRF, k=60", rrf())
