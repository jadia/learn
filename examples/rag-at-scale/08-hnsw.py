"""HNSW from scratch: a layered graph, walked with two heaps.

Needs numpy. Small and slow on purpose, so you can follow it.
"""

import heapq
import math

import numpy as np

rng = np.random.default_rng(5)
DIM, N, M, EF_BUILD, K = 32, 3_000, 8, 60, 10

topics = rng.normal(size=(60, DIM))
data = topics[rng.integers(60, size=N)]
data = data + 0.7 * rng.normal(size=data.shape)
data /= np.linalg.norm(data, axis=1, keepdims=True)

graph = []  # graph[layer][node] -> list of neighbours
entry = 0
seen_count = 0


def dist(q, node):
    global seen_count
    seen_count += 1
    return 1 - float(q @ data[node])


def search_layer(q, start, ef, layer):
    """Best-first walk. Keeps the ef closest nodes so far."""
    d = dist(q, start)
    todo = [(d, start)]  # min-heap: closest first
    best = [
        (-d, start)
    ]  # max-heap: worst of the best on top
    visited = {start}
    while todo:
        d, node = heapq.heappop(todo)
        if d > -best[0][0]:
            break  # everything left is worse than our worst
        for other in graph[layer].get(node, []):
            if other in visited:
                continue
            visited.add(other)
            d2 = dist(q, other)
            if len(best) < ef or d2 < -best[0][0]:
                heapq.heappush(todo, (d2, other))
                heapq.heappush(best, (-d2, other))
                if len(best) > ef:
                    heapq.heappop(best)
    return sorted((-d, n) for d, n in best)


def pick(near, m):
    """Skip a neighbour closer to one already picked.

    Links then point every way, so groups stay joined.
    """
    chosen = []
    for d, n in near:
        if all(
            1 - float(data[n] @ data[c]) > d for c in chosen
        ):
            chosen.append(n)
        if len(chosen) == m:
            break
    return chosen


def insert(node):
    global entry
    level = int(-math.log(1 - rng.random()) / math.log(M))
    here = entry
    top = len(graph) - 1
    for layer in range(top, level, -1):
        here = search_layer(data[node], here, 1, layer)[0][
            1
        ]
    for layer in range(min(level, top), -1, -1):
        near = search_layer(
            data[node], here, EF_BUILD, layer
        )
        here = near[0][1]
        cap = 2 * M if layer == 0 else M
        graph[layer][node] = pick(near, M)
        for n in graph[layer][node]:
            links = graph[layer][n] + [node]
            if len(links) > cap:
                far = sorted(
                    (1 - float(data[n] @ data[x]), x)
                    for x in links
                )
                links = pick(far, cap)
            graph[layer][n] = links
    while len(graph) <= level:
        graph.append({node: []})
        entry = node


graph.append({0: []})
for i in range(1, N):
    insert(i)
print("nodes per layer:", [len(layer) for layer in graph])


def search(q, ef):
    here = entry
    for layer in range(len(graph) - 1, 0, -1):
        here = search_layer(q, here, 1, layer)[0][1]
    return [n for _, n in search_layer(q, here, ef, 0)[:K]]


queries = data[rng.integers(N, size=100)]
queries = queries + 0.1 * rng.normal(size=queries.shape)
truth = [set(np.argsort(-(data @ q))[:K]) for q in queries]
print(" ef | compared | recall@10")
for ef in (10, 20, 50, 100):
    seen_count = hits = 0
    for q, t in zip(queries, truth):
        hits += len(t & set(search(q, ef)))
    share = seen_count / len(queries) / N
    print(f"{ef:>3} | {share:>8.1%} | {hits / 1000:.1%}")
