"""An approximate index in 20 lines: group vectors, then
search only the nearest groups.

Needs numpy. This is the IVF idea; HNSW reaches the same
goal with a graph.
"""

import numpy as np

rng = np.random.default_rng(7)
DIM, N, GROUPS, K = 64, 50_000, 200, 10


def unit(x):
    return x / np.linalg.norm(x, axis=-1, keepdims=True)


# real text clusters by topic, so fake that
topics = unit(rng.normal(size=(300, DIM)))
data = topics[rng.integers(300, size=N)]
data = unit(
    data + 0.13 * rng.normal(size=data.shape)
).astype("float32")
queries = data[rng.integers(N, size=200)]
queries = unit(
    queries + 0.08 * rng.normal(size=queries.shape)
).astype("float32")

# Build: pick centres, move them a few times (k-means),
# remember who lives where.
centres = data[rng.choice(N, GROUPS, replace=False)]
for _ in range(8):
    home = (data @ centres.T).argmax(axis=1)
    for g in range(GROUPS):
        if (home == g).any():
            centres[g] = unit(data[home == g].mean(axis=0))
home = (data @ centres.T).argmax(axis=1)
members = [np.flatnonzero(home == g) for g in range(GROUPS)]

# the true top 10
exact = [set(np.argsort(-(data @ q))[:K]) for q in queries]

print("groups | compared | recall@10")
for nprobe in (1, 2, 5, 10, 20, GROUPS):
    found = compared = 0
    for q, truth in zip(queries, exact):
        near = np.argsort(-(centres @ q))[:nprobe]
        ids = np.concatenate([members[g] for g in near])
        best = ids[np.argsort(-(data[ids] @ q))[:K]]
        found += len(truth & set(best))
        compared += len(ids)
    share = compared / len(queries) / N
    recall = found / (K * len(queries))
    print(f"{nprobe:>6} | {share:>8.1%} | {recall:.1%}")
