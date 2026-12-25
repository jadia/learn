"""A small review tool of your own, all in one file.

python3 15-my-reviews.py add "Question" "Answer"
python3 15-my-reviews.py review
python3 15-my-reviews.py stats
"""

import sqlite3
import sys
from dataclasses import astuple
from datetime import date, timedelta
from pathlib import Path
from runpy import run_path

site = run_path(
    str(Path(__file__).with_name("05-site-scheduler.py"))
)
Card, rate = site["Card"], site["rate"]
KEYS = {"1": "forgot", "2": "hard", "3": "good", "4": "easy"}


def connect(path="reviews.db"):
    db = sqlite3.connect(path)
    db.executescript("""
        CREATE TABLE IF NOT EXISTS card(
          id INTEGER PRIMARY KEY,
          front TEXT, back TEXT, due TEXT,
          gap INT DEFAULT 0, ease REAL DEFAULT 2.5,
          streak INT DEFAULT 0, lapses INT DEFAULT 0);
        CREATE INDEX IF NOT EXISTS card_due ON card(due);
        CREATE TABLE IF NOT EXISTS review(
          card_id INT, day TEXT, grade TEXT);""")
    return db


def add(db, front, back, today):
    with db:
        db.execute(
            "INSERT INTO card(front, back, due)"
            " VALUES (?, ?, ?)",
            (front, back, today.isoformat()),
        )


def due(db, today):
    return db.execute(
        "SELECT id, front, back FROM card WHERE due <= ?"
        " ORDER BY due, id",
        (today.isoformat(),),
    ).fetchall()


def answer(db, card_id, grade, today):
    row = db.execute(
        "SELECT gap, ease, streak, lapses FROM card"
        " WHERE id = ?",
        (card_id,),
    ).fetchone()
    new = rate(Card(*row), grade)
    day = (today + timedelta(days=new.gap)).isoformat()
    with db:  # both writes, or neither
        db.execute(
            "INSERT INTO review VALUES (?, ?, ?)",
            (card_id, today.isoformat(), grade),
        )
        db.execute(
            "UPDATE card SET gap=?, ease=?, streak=?, lapses=?,"
            " due=? WHERE id=?",
            (*astuple(new), day, card_id),
        )
    return new


def stats(db) -> str:
    cards = db.execute("SELECT count(*) FROM card").fetchone()[0]
    total, good = db.execute(
        "SELECT count(*), total(grade != 'forgot') FROM review"
    ).fetchone()
    share = f"{good / max(total, 1):.0%} remembered"
    return f"{cards} cards, {total} reviews, {share}"


if __name__ == "__main__":
    db, today = connect(), date.today()
    match sys.argv[1:]:
        case ["add", front, back]:
            add(db, front, back, today)
        case ["review"]:
            # A miss stays due today, so ask until none are left.
            while cards := due(db, today):
                for card_id, front, back in cards:
                    input(f"\n{front}\n(Enter shows the answer) ")
                    print(back)
                    key = ""
                    while key not in KEYS:
                        key = input("1 forgot, 2 hard, 3 good, 4 easy ")
                    answer(db, card_id, KEYS[key], today)
            print("Nothing is due.")
        case ["stats"]:
            print(stats(db))
        case _:
            print(__doc__)
