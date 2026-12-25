"""Turn "I need this in N days" into a gap before your review.

The two ends come from Cepeda and others (2008): 20 to 40% of
the wait when the test is a week away, 5 to 10% when it is a
year away. The lengths in between are filled in here with a
straight line on a log scale, so they are only a rough guide.
"""

import sys
from math import log

WEEK, YEAR = 7, 365


def first_gap(days_until_needed: int) -> tuple[int, int]:
    n = min(max(days_until_needed, WEEK), YEAR)
    x = log(n / WEEK) / log(YEAR / WEEK)  # from 0 to 1
    low = 0.20 + x * (0.05 - 0.20)
    high = 0.40 + x * (0.10 - 0.40)
    return (
        max(1, int(days_until_needed * low + 0.5)),
        max(1, int(days_until_needed * high + 0.5)),
    )


if __name__ == "__main__":
    waits = sys.argv[1:] or [7, 14, 30, 90, 180, 365]
    for wait in map(int, waits):
        low, high = first_gap(wait)
        print(f"Needed in {wait:>3} days: gap of {low} to {high}")
