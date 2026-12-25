"""Two traps in a live index: filtering too late, and rows
that should be gone.
"""

import random

random.seed(10)
# 1,000 chunks, best match first. The person asking may
# read about 1 in 10.
groups = random.choices(
    ["legal", "other"], weights=[1, 9], k=1_000
)
ranked = [
    {"id": i, "group": g} for i, g in enumerate(groups)
]


def post_filter(k, fetched):
    """Search first, drop forbidden rows after."""
    return [
        c for c in ranked[:fetched] if c["group"] == "legal"
    ][:k]


def pre_filter(k):
    """Only ever look at rows the person may read."""
    return [c for c in ranked if c["group"] == "legal"][:k]


print("wanted 10 results")
print(
    "  filter after fetching 40:", len(post_filter(10, 40))
)
print("  filter first:", len(pre_filter(10)))

# Updates: write the new version, flip the pointer, clean
# up later.
rows = [("fernhill-lease", 1, "notice is 60 days")]
live = {"fernhill-lease": 1}


def search(word):
    return [
        t
        for d, v, t in rows
        if live.get(d) == v and word in t
    ]


rows.append(("fernhill-lease", 2, "notice is 90 days"))
print("\nnew rows written, not live yet")
print("  search finds:", search("notice"))
live["fernhill-lease"] = 2
print("pointer moved")
print("  search finds:", search("notice"))
del live["fernhill-lease"]
print("deleted")
print("  search finds:", search("notice"))
print("  rows on disk:", len(rows))
rows = [r for r in rows if live.get(r[0]) == r[1]]
print("cleaned up")
print("  rows on disk:", len(rows))
