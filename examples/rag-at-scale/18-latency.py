"""Where does the time go? Simulate 20,000 questions, then
read the percentiles.
"""

import math
import random

random.seed(3)
STAGES = {  # (typical milliseconds, spread)
    "embed query": (15, 0.35),
    "vector search": (12, 0.45),
    "keyword search": (9, 0.45),
    "rerank": (60, 0.35),
    "generate": (1_100, 0.45),
}


def percentile(values, p):
    return sorted(values)[
        min(len(values) - 1, int(p / 100 * len(values)))
    ]


def show(name, values):
    cells = (
        f"{percentile(values, p):>7.0f}"
        for p in (50, 95, 99)
    )
    print(f"{name:<15}" + "".join(cells))


runs = []
for _ in range(20_000):
    t = {}
    for name, (middle, spread) in STAGES.items():
        t[name] = random.lognormvariate(
            math.log(middle), spread
        )
    # side by side
    vector_path = t["embed query"] + t["vector search"]
    t["total"] = (
        max(vector_path, t["keyword search"])
        + t["rerank"]
        + t["generate"]
    )
    runs.append(t)

print(f"{'':<15}{'p50':>7}{'p95':>7}{'p99':>7}")
for name in (*STAGES, "total"):
    col = [r[name] for r in runs]
    show(name, col)

HIT_RATE, HIT_MS = 0.40, 5
with_cache = [
    HIT_MS if random.random() < HIT_RATE else r["total"]
    for r in runs
]
show("with 40% cache", with_cache)
