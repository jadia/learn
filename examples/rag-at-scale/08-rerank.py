"""Rerank a short list by reading the question and the chunk
together.

The scorer is a stand-in for a cross-encoder: it rewards
chunks where the question's words sit close to each other.
The two-stage shape is the point.
"""

import re

QUESTION = "notice period Fernhill warehouse"
CANDIDATES = [  # already sorted by the first stage
    (
        "site-guide",
        "Fernhill warehouse opens at 6. A notice "
        "by the gate shows the quiet period.",
    ),
    (
        "oakridge-7.3",
        "Oakridge warehouse lease: the notice period is 30 days.",
    ),
    (
        "fernhill-7.3",
        "Fernhill warehouse lease: the notice period is 90 days.",
    ),
    (
        "handbook",
        "Staff who resign give one month of notice.",
    ),
]


def tokens(text):
    return re.findall(r"[a-z0-9]+", text.lower())


def smallest_window(terms, words):
    """Length of the shortest run that holds every term."""
    best = len(words)
    for i in range(len(words)):
        seen = set()
        for j in range(i, len(words)):
            if words[j] in terms:
                seen.add(words[j])
            if seen == terms:
                best = min(best, j - i + 1)
                break
    return best


def pair_score(question, chunk):
    q, c = set(tokens(question)), tokens(chunk)
    matched = q & set(c)
    if not matched:
        return 0.0
    coverage = len(matched) / len(q)
    closeness = len(matched) / smallest_window(matched, c)
    return coverage * (0.5 + 0.5 * closeness)


print("first stage")
for name, _ in CANDIDATES:
    print(" ", name)
print("\nafter reranking")
scored = [
    (pair_score(QUESTION, text), name)
    for name, text in CANDIDATES
]
for score, name in sorted(scored, reverse=True):
    print(f"  {score:.2f}  {name}")
print()

# What a real cross-encoder costs: one model run per pair.
# published figure for MiniLM-L6 on one V100 GPU
PAIRS_PER_SECOND = 1_800
for n in (50, 1_000, 60_000_000):
    print(
        f"{n:>11,} pairs: {n / PAIRS_PER_SECOND:>10,.2f} s"
    )
