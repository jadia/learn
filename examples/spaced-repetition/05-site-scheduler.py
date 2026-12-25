"""The scheduler behind this site's Review page, in Python.

A card is four numbers: gap (days), ease, streak (good answers
in a row) and lapses (times forgotten after knowing it).
"""

from dataclasses import dataclass, replace
from math import floor

FIRST_GAP = {"hard": 1, "good": 2, "easy": 5}


@dataclass(frozen=True)
class Card:
    gap: int = 0
    ease: float = 2.5
    streak: int = 0
    lapses: int = 0


def half_up(x: float) -> int:
    return floor(x + 0.5)


def rate(card: Card, grade: str) -> Card:
    """The card after a rating on the day it is due."""
    if grade == "forgot":
        knew = card.streak > 0
        ease = max(1.3, card.ease - 0.2) if knew else card.ease
        return Card(
            0, half_up(ease * 100) / 100, 0, card.lapses + knew
        )

    ease = card.ease
    if card.streak == 0:
        gap = FIRST_GAP[grade]
    else:
        hard = max(card.gap + 1, half_up(card.gap * 1.2))
        good = max(hard + 1, half_up(card.gap * ease))
        easy = max(good + 1, half_up(card.gap * ease * 1.3))
        gap = {"hard": hard, "good": good, "easy": easy}[grade]
        if grade == "hard":
            ease = max(1.3, ease - 0.15)
        if grade == "easy":
            ease += 0.15
    return replace(
        card,
        gap=min(gap, 365),
        streak=card.streak + 1,
        ease=half_up(ease * 100) / 100,
    )


if __name__ == "__main__":
    card, day = Card(), 0
    for grade in "good good good forgot good good".split():
        card = rate(card, grade)
        print(
            f"day {day:>3}: {grade:<6} -> back in {card.gap:>2}"
            f" days, ease {card.ease}"
        )
        day += card.gap
