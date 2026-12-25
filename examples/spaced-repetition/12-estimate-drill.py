"""Capacity estimates with new numbers every time.

    python3 12-estimate-drill.py
Answer in your head, with no calculator. Within a factor of
two counts as right.
"""

import random

DAY = 86_400  # seconds. In your head, call it 100,000


def short(n: float) -> str:
    for size, name in ((1e9, "B"), (1e6, "M"), (1e3, "K")):
        if n >= size:
            return f"{n / size:.3g}{name}"
    return f"{n:.3g}"


def requests_a_second(rng):
    users = rng.choice([1, 5, 20, 50]) * 10**6
    each = rng.choice([5, 10, 40])
    ask = (
        f"{short(users)} users make {each} requests a day each.\n"
        "How many requests a second on average?"
    )
    return ask, users * each / DAY


def storage_a_year(rng):
    rows = rng.choice([1, 10, 200]) * 10**6
    size = rng.choice([200, 500, 2000])
    ask = (
        f"{short(rows)} new rows a day, {size} bytes each.\n"
        "How many gigabytes after a year?"
    )
    return ask, rows * size * 365 / 1e9


def servers(rng):
    peak = rng.choice([8, 30, 90]) * 1000
    each = rng.choice([500, 1000, 2000])
    ask = (
        f"{short(peak)} requests a second at peak.\n"
        f"One server can take {each}. Keep it half busy.\n"
        "How many servers?"
    )
    return ask, peak / (each / 2)


def close(guess: float, truth: float) -> bool:
    return truth / 2 <= guess <= truth * 2


if __name__ == "__main__":
    for make in (requests_a_second, storage_a_year, servers):
        question, truth = make(random)
        print(f"\n{question}")
        try:
            guess = float(input("> ").replace(",", ""))
        except (EOFError, ValueError):
            guess = 0
        print(
            "Close enough." if close(guess, truth) else "Off.",
            f"It's about {short(truth)}.",
        )
