"""Print the days on which a card comes back when every answer is good."""


def review_days(ease: float = 2.5, reviews: int = 5) -> list[int]:
    gap, day, days = 2, 0, []
    for _ in range(reviews):
        day += gap
        days.append(day)
        gap = round(gap * ease)
    return days


if __name__ == "__main__":
    print(review_days())
