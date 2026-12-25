"""Do you know what you know?

Before you check an answer, write down how sure you are.
Each row here is (how sure you were, whether you were right).
"""

from collections import defaultdict

ANSWERS = [
    (0.9, True), (0.9, True), (0.9, False), (0.9, True),
    (0.9, False), (0.7, True), (0.7, True), (0.7, False),
    (0.7, True), (0.5, False), (0.5, True), (0.5, False),
]


def by_confidence(answers):
    groups = defaultdict(list)
    for sure, right in answers:
        groups[sure].append(right)
    return {
        sure: sum(r) / len(r)
        for sure, r in sorted(groups.items())
    }


def brier(answers) -> float:
    """Average squared miss. 0 is perfect, all-50% gets 0.25."""
    misses = [(sure - right) ** 2 for sure, right in answers]
    return sum(misses) / len(misses)


if __name__ == "__main__":
    for sure, hit in by_confidence(ANSWERS).items():
        word = "about right"
        if sure - hit > 0.1:
            word = "too sure"
        elif hit - sure > 0.1:
            word = "not sure enough"
        print(f"Said {sure:.0%}, were right {hit:.0%}: {word}")
    print(f"Brier score: {brier(ANSWERS):.3f}")
