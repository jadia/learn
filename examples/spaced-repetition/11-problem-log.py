"""Keep coding problems in review, like cards.

    python3 11-problem-log.py done "Two Sum" hint
    python3 11-problem-log.py today
How far you got decides when the problem comes back.
"""

import json
import sys
from dataclasses import asdict
from datetime import date, timedelta
from pathlib import Path
from runpy import run_path

site = run_path(
    str(Path(__file__).with_name("05-site-scheduler.py"))
)
Card, rate = site["Card"], site["rate"]
LOG = Path("problems.json")
GRADE = {
    "read": "forgot",
    "hint": "hard",
    "solved": "good",
    "fast": "easy",
}


def load() -> dict:
    if not LOG.exists():
        return {}
    return json.loads(LOG.read_text("utf-8"))


def done(log: dict, name: str, how: str, today: date) -> date:
    old = log.get(name, {}).get("card", {})
    due_now = log.get(name, {}).get("due", "")
    if due_now > today.isoformat() and how != "read":
        return date.fromisoformat(due_now)  # early practice
    card = rate(Card(**old), GRADE[how])
    # You read the answer: write it yourself tomorrow.
    due = today + timedelta(days=max(1, card.gap))
    log[name] = {"card": asdict(card), "due": due.isoformat()}
    return due


if __name__ == "__main__":
    log, today = load(), date.today()
    match sys.argv[1:]:
        case ["done", name, how] if how in GRADE:
            due = done(log, name, how, today)
            LOG.write_text(json.dumps(log, indent=1), "utf-8")
            print(f"{name}: solve it again on {due:%a %d %b}")
        case ["today"]:
            now = today.isoformat()
            names = [n for n, p in log.items() if p["due"] <= now]
            print("\n".join(names) or "Nothing is due today.")
        case _:
            print(__doc__)
            print("How far you got:", ", ".join(GRADE))
