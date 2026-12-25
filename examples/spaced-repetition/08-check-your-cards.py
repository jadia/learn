"""Point out flashcards that will be hard to review.

    python3 08-check-your-cards.py my-cards.txt
One "question | answer" a line. These are rules of thumb, so
treat each remark as a question to yourself.
"""

import re
import sys
from difflib import SequenceMatcher
from itertools import combinations
from pathlib import Path

SAMPLE = """\
Explain consistent hashing | Servers and keys sit on a ring, \
a key goes to the next server clockwise, extra points even \
out the load, and a new server moves about 1/N of the keys
Is consistent hashing useful? | Yes
What does it do when a server dies? | Its keys move on
Which keys move when a server joins the ring? | Those \
between it and the server before it
Which keys move when a server leaves the ring? | Its own
"""


def problems(front: str, back: str) -> list[str]:
    found = []
    if len(back.split()) > 25 or back.count(",") >= 3:
        found.append("asks for several things: split it")
    if re.match(
        r"(is|are|does|do|can|should|was|has)\b", front, re.I
    ):
        found.append("yes or no: ask why or when instead")
    if re.search(r"\b(it|this|they)\b", front, re.I):
        found.append("name the thing: you won't see the lesson")
    if re.match(
        r"(explain|describe|tell me about)\b", front, re.I
    ):
        found.append("too open: ask one precise question")
    return found


if __name__ == "__main__":
    text = SAMPLE
    if len(sys.argv) > 1:
        text = Path(sys.argv[1]).read_text("utf-8")
    cards = [
        [p.strip() for p in line.split("|", 1)]
        for line in text.splitlines()
        if "|" in line
    ]
    for front, back in cards:
        notes = problems(front, back)
        print("OK   " if not notes else "CHECK", front)
        for note in notes:
            print("       -", note)
    for (a, _), (b, _) in combinations(cards, 2):
        if SequenceMatcher(None, a, b).ratio() > 0.85:
            print(f"ALIKE {a}\n      {b}")
