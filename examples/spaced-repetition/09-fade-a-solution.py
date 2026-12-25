"""Hide lines of a solution so that you can write them back.

    python3 09-fade-a-solution.py solution.py 3
hides 3 lines. Raise the number each time, until you write
the whole thing.
"""

import random
import sys
from pathlib import Path

SAMPLE = """\
def first_at_least(nums, target):
    low, high = 0, len(nums)
    while low < high:
        mid = (low + high) // 2
        if nums[mid] < target:
            low = mid + 1
        else:
            high = mid
    return low
"""


def fade(code: str, hide: int, seed: int = 1) -> str:
    lines = code.splitlines()
    can_hide = [
        i
        for i, line in enumerate(lines)
        if line.strip() and not line.startswith("def ")
    ]
    hide = min(hide, len(can_hide))
    for i in random.Random(seed).sample(can_hide, hide):
        indent = len(lines[i]) - len(lines[i].lstrip())
        lines[i] = " " * indent + "# ?"
    return "\n".join(lines)


if __name__ == "__main__":
    code = SAMPLE
    if len(sys.argv) > 1:
        code = Path(sys.argv[1]).read_text("utf-8")
    hidden = [int(sys.argv[2])] if len(sys.argv) > 2 else [2, 5]
    for n in hidden:
        print(f"--- {n} lines hidden ---\n{fade(code, n)}\n")
