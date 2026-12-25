"""How many reviews a day do new cards turn into?

Plays out a year of study with the scheduler from lesson 5.
    python3 07-review-load.py 20 0.10
(new cards a day, share that you forget)
"""

import random
import sys
from collections import defaultdict
from pathlib import Path
from runpy import run_path

site = run_path(
    str(Path(__file__).with_name("05-site-scheduler.py"))
)
Card, rate = site["Card"], site["rate"]


def year(new_a_day, forgotten, days=365) -> list[int]:
    rng = random.Random(7)  # the same run every time
    due = defaultdict(list)
    done = []
    for day in range(days):
        today = due.pop(day, [])
        done.append(len(today))
        for card in today + [Card()] * new_a_day:
            if card.streak and rng.random() < forgotten:
                card = rate(card, "forgot")
                done[-1] += 1  # seen again the same day
            card = rate(card, "good")
            due[day + card.gap].append(card)
    return done


if __name__ == "__main__":
    new = int(sys.argv[1]) if len(sys.argv) > 1 else 10
    miss = float(sys.argv[2]) if len(sys.argv) > 2 else 0.10
    load = year(new, miss)
    print(f"{new} new cards a day, {miss:.0%} forgotten")
    for end in (30, 90, 180, 365):
        a_day = sum(load[end - 7 : end]) / 7
        print(f"  day {end:>3}: about {a_day:.0f} reviews a day")
