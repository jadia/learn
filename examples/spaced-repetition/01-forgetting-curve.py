"""Draw the forgetting curve from two real experiments.

The number is "savings": the share of the first learning time
that you save when you learn the same list again later.
"""

EBBINGHAUS_1880 = {
    "20 min": 0.582, "1 hour": 0.442, "9 hours": 0.358,
    "1 day": 0.337, "2 days": 0.278, "6 days": 0.254,
    "31 days": 0.211,
}
REPLICATION_2015 = {
    "20 min": 0.472, "1 hour": 0.373, "9 hours": 0.276,
    "1 day": 0.317, "2 days": 0.230, "6 days": 0.168,
    "31 days": 0.041,
}


def draw(name: str, savings: dict[str, float]) -> None:
    print(name)
    for gap, value in savings.items():
        bar = "#" * round(value * 20)
        print(f"  {gap:>8} {value:4.0%} {bar}")


if __name__ == "__main__":
    draw("Ebbinghaus, 1880s", EBBINGHAUS_1880)
    draw("Murre and Dros, 2015", REPLICATION_2015)
