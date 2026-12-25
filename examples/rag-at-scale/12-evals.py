"""Score two retrievers on the same labelled questions.
"""

import math

# question -> chunks a person marked as holding the answer
GOLD = {
    "notice to leave Fernhill": {"fern-amend"},
    "what does E-4417 mean": {"fork-err"},
    "vaccine pallet temperature": {"cold-1", "cold-2"},
    "who approves overtime": {"hand-9"},
}
RUNS = {
    "vector only": {
        "notice to leave Fernhill":
            "hand-2 fern-old fern-amend oak-73 fern-park",
        "what does E-4417 mean":
            "fork-start fork-oil fork-park cold-3 hand-1",
        "vaccine pallet temperature":
            "cold-1 cold-2 cold-3 fork-oil hand-4",
        "who approves overtime":
            "hand-9 hand-2 hand-4 hand-1 oak-73",
    },
    "hybrid": {
        "notice to leave Fernhill":
            "fern-amend fern-old hand-2 fern-park oak-73",
        "what does E-4417 mean":
            "fork-err fork-oil fork-start cold-3 hand-1",
        "vaccine pallet temperature":
            "cold-1 cold-3 cold-2 fork-oil hand-4",
        "who approves overtime":
            "hand-2 hand-9 hand-4 hand-1 oak-73",
    },
}

# "a b c" -> ["a", "b", "c"]
RUNS = {
    n: {q: r.split() for q, r in run.items()}
    for n, run in RUNS.items()
}


def recall(ranked, gold, k):
    return len(set(ranked[:k]) & gold) / len(gold)


def reciprocal_rank(ranked, gold):
    return next(
        (
            1 / i
            for i, c in enumerate(ranked, start=1)
            if c in gold
        ),
        0.0,
    )


def ndcg(ranked, gold, k):
    gain = sum(
        1 / math.log2(i + 1)
        for i, c in enumerate(ranked[:k], start=1)
        if c in gold
    )
    best = sum(
        1 / math.log2(i + 1)
        for i in range(1, min(len(gold), k) + 1)
    )
    return gain / best


print(f"{'':<12} recall@3  MRR   nDCG@3")
for name, run in RUNS.items():
    rows = []
    for q, ranked in run.items():
        gold = GOLD[q]
        rows.append(
            (
                recall(ranked, gold, 3),
                reciprocal_rank(ranked, gold),
                ndcg(ranked, gold, 3),
            )
        )
    means = [sum(col) / len(col) for col in zip(*rows)]
    print(
        f"{name:<12} {means[0]:>7.2f} "
        f"{means[1]:>6.2f} {means[2]:>7.2f}"
    )

print("\nWhere hybrid got worse (MRR):")
for q in GOLD:
    a, b = (
        reciprocal_rank(RUNS[r][q], GOLD[q]) for r in RUNS
    )
    if b < a:
        print(f"  {q}: {a:.2f} -> {b:.2f}")
