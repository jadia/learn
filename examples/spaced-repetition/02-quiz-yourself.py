"""Ask questions in the terminal. A miss comes back soon.

Run it as it is, or with your own "question | answer" file:
    python3 02-quiz-yourself.py my-cards.txt
"""

import sys
from collections import deque
from pathlib import Path

SAMPLE = """\
What problem does consistent hashing solve? | Adding or \
removing a server moves only a few keys, not almost all of them.
Where does a key live on the ring? | On the first server you \
meet going clockwise from the key's hash.
Why give each server many points on the ring? | To spread the \
keys more evenly between servers.
"""


def read_cards(text: str) -> list[tuple[str, str]]:
    rows = (line.split("|", 1) for line in text.splitlines())
    return [
        (r[0].strip(), r[1].strip()) for r in rows if len(r) == 2
    ]


def quiz(cards, ask=input, say=print) -> int:
    queue, asked = deque(cards), 0
    while queue:
        question, answer = queue.popleft()
        asked += 1
        ask(f"\n{question}\nYour answer: ")
        say(f"The answer: {answer}")
        had_it = ask("Did you have it? (y/n) ").strip().lower()
        if had_it != "y":
            # Not straight away: two other cards first.
            queue.insert(min(2, len(queue)), (question, answer))
    say(f"\nDone. {len(cards)} cards took {asked} tries.")
    return asked


if __name__ == "__main__":
    text = SAMPLE
    if len(sys.argv) > 1:
        text = Path(sys.argv[1]).read_text("utf-8")
    try:
        quiz(read_cards(text))
    except (EOFError, KeyboardInterrupt):
        print("\nStopped early. That still counts.")
