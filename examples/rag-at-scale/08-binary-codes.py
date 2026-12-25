"""Shrink vectors 32 times, then win the accuracy back.

Rotate, keep one bit per number, search the bits, then re-score a
few extra candidates with the full vectors. Needs numpy.
"""

import numpy as np

rng = np.random.default_rng(3)
DIM, N, K = 512, 20_000, 10


def unit(x):
    return x / np.linalg.norm(x, axis=-1, keepdims=True)


# Real embeddings vary along fewer directions than
# they have numbers.
hidden = rng.normal(size=(N, 48)) @ rng.normal(
    size=(48, DIM)
)
data = unit(hidden + 1.0 * rng.normal(size=(N, DIM)))
queries = unit(
    data[rng.integers(N, size=100)]
    + 0.03 * rng.normal(size=(100, DIM))
)

# A random rotation spreads the information over all the bits.
rotation, _ = np.linalg.qr(rng.normal(size=(DIM, DIM)))
centre = data.mean(axis=0)
codes = np.packbits((data - centre) @ rotation > 0, axis=1)
query_codes = np.packbits(
    (queries - centre) @ rotation > 0, axis=1
)

full = data.astype("float32").nbytes
print(f"full vectors: {full / 1e6:.0f} MB")
print(f"1-bit codes : {codes.nbytes / 1e6:.1f} MB")

print("\nfetched | recall@10 after re-scoring")
for times in (1, 3, 10, 30):
    found = 0
    for q, code in zip(queries, query_codes):
        # Hamming distance: how many bits differ?
        differ = np.bitwise_count(codes ^ code).sum(axis=1)
        few = np.argpartition(differ, times * K)[
            : times * K
        ]
        best = few[np.argsort(-(data[few] @ q))[:K]]
        truth = np.argsort(-(data @ q))[:K]
        found += len(set(best) & set(truth))
    print(
        f"{times * K:>7} | {found / (K * len(queries)):.1%}"
    )
