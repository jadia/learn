"""Three small algorithms: top k, MaxSim, and MMR."""

import heapq
import random

# 1. Top k. A heap of size k beats sorting everything.
random.seed(2)
scores = [random.random() for _ in range(200_000)]


def top_k(values, k):
    heap = []  # min-heap: the weakest of the best on top
    pushes = 0
    for i, s in enumerate(values):
        if len(heap) < k:
            heapq.heappush(heap, (s, i))
        elif s > heap[0][0]:
            heapq.heapreplace(heap, (s, i))
            pushes += 1
    return sorted(heap, reverse=True), pushes


best, pushes = top_k(scores, 10)
assert [s for s, _ in best] == sorted(scores, reverse=True)[
    :10
]
print(f"top 10 of 200,000: only {pushes} heap updates")


def dot(a, b):
    return sum(x * y for x, y in zip(a, b))


# 2. MaxSim (late interaction): one vector per word.
def max_sim(question, chunk):
    return sum(
        max(dot(q, c) for c in chunk) for q in question
    )


#            notice  fernhill  parking
QUESTION = [(1, 0, 0), (0, 1, 0)]
CHUNKS = {
    "fernhill notice": [(0.9, 0, 0), (0, 0.9, 0)],
    "fernhill parking": [(0, 0.9, 0), (0, 0, 1)],
    "oakridge notice": [(0.9, 0, 0), (0, 0.2, 0)],
}
print("\nMaxSim")
for name, vectors in CHUNKS.items():
    print(f"  {max_sim(QUESTION, vectors):.1f}  {name}")


# 3. MMR: relevant, but not the same thing twice.
RELEVANCE = {
    "clause": 0.95,
    "clause copy": 0.94,
    "exception": 0.80,
}
SAME = {frozenset(("clause", "clause copy")): 0.99}


def mmr(k, balance):
    chosen, left = [], dict(RELEVANCE)
    while left and len(chosen) < k:

        def value(d):
            repeat = max(
                (
                    SAME.get(frozenset((d, c)), 0.1)
                    for c in chosen
                ),
                default=0,
            )
            return (
                balance * left[d] - (1 - balance) * repeat
            )

        pick = max(left, key=value)
        chosen.append(pick)
        del left[pick]
    return chosen


print("\nMMR, 2 picks")
for balance in (1.0, 0.7):
    print(f"  balance {balance}: {mmr(2, balance)}")
