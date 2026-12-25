"""Look inside the progress file of this site.

On the Review page press "Save progress file", then:
    python3 16-read-your-progress.py progress.json
"""

import json
import sys
from datetime import date
from pathlib import Path

# i: gap in days, e: ease, n: streak, l: lapses, d: due date
SAMPLE = {
    "cards": {
        "demo/ring": {"i": 5, "n": 2, "l": 0, "d": "2020-01-01"},
        "demo/quorum": {"i": 0, "n": 0, "l": 2, "d": "2020-01-01"},
        "demo/ease": {"i": 33, "n": 4, "l": 0, "d": "2999-01-01"},
    },
    "log": {"2020-01-01": 7},
}


def summary(data: dict, today: str) -> list[str]:
    cards = data["cards"]
    due = [k for k, c in cards.items() if c["d"] <= today]
    firm = [k for k, c in cards.items() if c["i"] >= 21]
    hard = sorted(
        (k for k in cards if cards[k]["l"]),
        key=lambda k: -cards[k]["l"],
    )
    return [
        f"{len(cards)} cards, {len(due)} due",
        f"{len(firm)} with a gap of three weeks or more",
        f"{sum(data.get('log', {}).values())} ratings so far",
        "forgotten most: " + (", ".join(hard[:5]) or "none"),
    ]


if __name__ == "__main__":
    data = SAMPLE
    if len(sys.argv) > 1:
        data = json.loads(Path(sys.argv[1]).read_text("utf-8"))
    print("\n".join(summary(data, date.today().isoformat())))
