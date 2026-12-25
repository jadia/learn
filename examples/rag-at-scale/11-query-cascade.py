"""Cheap search first. Call a model only when it fails."""

import re

DOCS = {
    "fern-7.3": "fernhill lease notice period 90 days",
    "oak-7.3": "oakridge lease notice period 30 days",
    "hand-4": "staff who resign give one month notice",
}
SKIP = set(
    "how much is the for a do we to what of and long".split()
)


def words(text):
    return (
        set(re.findall(r"[a-z0-9.]+", text.lower())) - SKIP
    )


def search(question, need=0.6):
    """Chunks that hold enough of the question's words."""
    q = words(question)
    scored = [
        (len(q & words(t)) / len(q), d)
        for d, t in DOCS.items()
    ]
    return [
        d
        for s, d in sorted(scored, reverse=True)
        if s >= need
    ]


def rewrite(question, last_topic):
    """Stands in for a small model that knows the chat."""
    if question.lower().startswith("and "):
        return [f"{last_topic} {question[4:]}"]
    if "compare" in question.lower():
        sites = re.findall(
            r"fernhill|oakridge", question.lower()
        )
        return [f"{s} notice period" for s in sites]
    return ["fernhill lease notice"]


calls = 0
for question in (
    "Fernhill notice period?",
    "And Oakridge?",
    "Compare Fernhill and Oakridge on leaving early",
    "How long before we can walk away from Fernhill?",
):
    found, note = search(question), "cheap search"
    if not found:
        calls += 1
        found, note = [], "after a rewrite"
        for part in rewrite(question, "notice period"):
            found += search(part)[:1]
    print(f"{question}\n  {note}: {found}")
print(f"\nmodel calls: {calls} for 4 questions")
