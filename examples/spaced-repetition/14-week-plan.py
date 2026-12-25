"""Plan a study week that fits the time you really have.

    python3 14-week-plan.py 60 5 2
(minutes a day, days a week, how many times longer things
really take than you guess)
"""

import sys

GUESS = {"lesson": 10, "problem": 30}  # minutes
TOPICS = ["graphs", "system design", "arrays", "databases"]


def plan(minutes: int, days: int, stretch: float) -> list[str]:
    reviews = min(minutes, max(10, round(minutes * 0.2)))
    bank, turn, week = 0, 0, []
    for _ in range(days):
        bank += minutes - reviews  # time left after reviews
        today = [f"review {reviews} min"]
        while True:
            kind = "problem" if turn % 2 else "lesson"
            cost = GUESS[kind] * stretch
            if cost > bank:
                break  # start it on another day
            bank -= cost
            today.append(f"{TOPICS[turn % len(TOPICS)]} {kind}")
            turn += 1
        week.append(", ".join(today))
    return week


if __name__ == "__main__":
    minutes, days, stretch = sys.argv[1:4] or (60, 5, 2)
    week = plan(int(minutes), int(days), float(stretch))
    for n, line in enumerate(week, 1):
        print(f"Day {n}: {line}")
    print("Bad day: review 10 min, and that counts.")
