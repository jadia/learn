"""Score the evidence, then choose the cut-off from labelled
questions, not by feel.
"""

import random


def confidence(retrieval, freshness, authority, agreement):
    return (
        0.5 * retrieval
        + 0.2 * freshness
        + 0.2 * authority
        + 0.1 * agreement
    )


def freshness(age_years, grace=2.0, half_life=3.0):
    """1.0 for two years, then halved every three years."""
    return (
        1.0
        if age_years <= grace
        else 0.5 ** ((age_years - grace) / half_life)
    )


evidence = {
    "amendment, 1 year old": (0.88, freshness(1), 1.0, 0.6),
    "first lease, 7 years": (0.90, freshness(7), 1.0, 0.6),
    "chat message, 1 year": (0.55, freshness(1), 0.2, 0.2),
}
for name, signals in evidence.items():
    print(f"{confidence(*signals):.2f}  {name}")

# 1,000 made-up past questions: (confidence, was the drafted
# answer right?)
random.seed(4)
history = []
for _ in range(1_000):
    has_evidence = random.random() < 0.8
    score = (
        random.gauss(0.74, 0.09)
        if has_evidence
        else random.gauss(0.54, 0.10)
    )
    right = random.random() < (
        0.95 if has_evidence else 0.15
    )
    history.append((score, right))

print("\ncut-off | answered | wrong | good ones lost")
for cut in (0.0, 0.55, 0.60, 0.65, 0.70, 0.80):
    answered = [
        right for score, right in history if score >= cut
    ]
    wrong = answered.count(False) / len(answered)
    lost = sum(
        right for score, right in history if score < cut
    )
    share = len(answered) / len(history)
    print(
        f"{cut:>7.2f} | {share:>8.0%} | {wrong:>5.1%} | {lost:>4}"
    )
