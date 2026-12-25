"""The days a card comes back when every answer is good."""

from math import floor


def half_up(x: float) -> int:
    # Python's round(12.5) is 12: halves go to the even number.
    # JavaScript's Math.round gives 13. This matches the site.
    return floor(x + 0.5)


def review_days(ease=2.5, reviews=5) -> list[int]:
    gap, day, days = 2, 0, []
    for _ in range(reviews):
        day += gap
        days.append(day)
        gap = max(gap + 1, half_up(gap * ease))
    return days


if __name__ == "__main__":
    for ease in (1.3, 2.0, 2.5, 3.0):
        print(f"ease {ease}: days {review_days(ease)}")
