"""Pick a practice set where neighbours are never the same type.

If you know which type comes next, you never practise choosing.
"""

import random

PROBLEMS = {
    "binary search": [
        "First time after noon in a sorted log",
        "Smallest ship that delivers in 5 days",
        "Square root, rounded down",
    ],
    "sliding window": [
        "Longest run with two user ids",
        "Busiest 60 seconds",
        "Shortest part that has all three tags",
    ],
    "breadth first": [
        "Fewest hops between two people",
        "Shortest way out of a maze",
        "Minutes until all servers are updated",
    ],
}


def mixed_set(problems: dict, size: int, seed=None) -> list:
    rng = random.Random(seed)
    left = {
        kind: rng.sample(p, len(p))
        for kind, p in problems.items()
    }
    picked, last = [], None
    while len(picked) < size:
        open_kinds = [k for k in left if left[k] and k != last]
        if not open_kinds:
            break
        most = max(len(left[k]) for k in open_kinds)
        fullest = [k for k in open_kinds if len(left[k]) == most]
        last = rng.choice(fullest)
        picked.append((last, left[last].pop()))
    return picked


if __name__ == "__main__":
    chosen = mixed_set(PROBLEMS, 6, seed=4)
    for n, (_, title) in enumerate(chosen, 1):
        print(f"{n}. {title}")
    print("\nNames, for after you have decided:")
    print(", ".join(kind for kind, _ in chosen))
