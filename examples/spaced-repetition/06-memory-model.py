"""The core of FSRS-6, the memory model that Anki offers.

Left out: same-day reviews, random spread of due dates, and
fitting the weights to your own history. The weights here are
the published defaults.
"""

from math import exp

W = (
    0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194,
    0.001, 1.8722, 0.1666, 0.796, 1.4835, 0.0614, 0.2629,
    1.6483, 0.6014, 1.8729, 0.5425, 0.0912, 0.0658, 0.1542,
)
FORGOT, HARD, GOOD, EASY = 1, 2, 3, 4
DECAY = -W[20]
FACTOR = 0.9 ** (1 / DECAY) - 1


def recall_chance(days: float, stability: float) -> float:
    return (1 + FACTOR * days / stability) ** DECAY


def gap_for(stability: float, wanted: float = 0.9) -> int:
    days = stability / FACTOR * (wanted ** (1 / DECAY) - 1)
    return max(1, round(days))


def first_difficulty(grade: int) -> float:
    return W[4] - exp(W[5] * (grade - 1)) + 1


def limit(difficulty: float) -> float:
    return min(10, max(1, difficulty))


def review(state, grade: int, days: float):
    """state: (stability, difficulty), or None when new."""
    if state is None:
        return W[grade - 1], limit(first_difficulty(grade))
    s, d = state
    r = recall_chance(days, s)
    if grade == FORGOT:
        new_s = min(
            s / exp(W[17] * W[18]),
            W[11]
            * d ** -W[12]
            * ((s + 1) ** W[13] - 1)
            * exp((1 - r) * W[14]),
        )
    else:
        growth = (
            exp(W[8])
            * (11 - d)
            * s ** -W[9]
            * (exp((1 - r) * W[10]) - 1)
        )
        growth *= {HARD: W[15], GOOD: 1, EASY: W[16]}[grade]
        new_s = s * (1 + growth)
    moved = d + (10 - d) * -W[6] * (grade - 3) / 9
    new_d = W[7] * first_difficulty(EASY) + (1 - W[7]) * moved
    return new_s, limit(new_d)


if __name__ == "__main__":
    for wanted in (0.8, 0.9, 0.95):
        state, gap, gaps = None, 0, []
        for _ in range(5):
            state = review(state, GOOD, gap)
            gap = gap_for(state[0], wanted)
            gaps.append(gap)
        print(f"aim for {wanted:.0%} recall: gaps {gaps}")
