"""A graph answers a question that search misses."""

from collections import deque

# (from, relation, to), pulled out of documents at ingest
FACTS = [
    ("Fernhill", "leased from", "Marrow Estates"),
    ("Oakridge", "leased from", "Tallis Property"),
    ("Larkspur", "leased from", "Marrow Estates"),
    ("Marrow Estates", "contact", "Dana Iver"),
    ("Tallis Property", "contact", "Sam Oduya"),
    ("Fernhill", "stores", "vaccine pallets"),
]

graph = {}
for a, relation, b in FACTS:
    graph.setdefault(a, []).append((relation, b))
    graph.setdefault(b, []).append(
        (f"{relation} (back)", a)
    )


def path(start, goal):
    """Breadth-first search: the shortest chain of facts."""
    queue, seen = deque([(start, [])]), {start}
    while queue:
        node, steps = queue.popleft()
        if node == goal:
            return steps
        for relation, other in graph[node]:
            if other not in seen:
                seen.add(other)
                queue.append(
                    (other, steps + [(relation, other)])
                )


print("Who do we call about vaccine pallets?")
for relation, node in path("vaccine pallets", "Dana Iver"):
    print(f"  {relation}: {node}")

print("\nEverything that depends on Marrow Estates")
for relation, node in graph["Marrow Estates"]:
    print(f"  {relation}: {node}")

both = [
    f for f in FACTS if "vaccine" in f[2] and "Dana" in f[2]
]
print(
    "\nsingle facts that hold the whole answer:", len(both)
)
