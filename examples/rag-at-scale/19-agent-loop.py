"""Agentic RAG in miniature: a loop, tools, and a hard budget.

The "model" is a fixed plan, so this runs without an API key.
Everything around it is what you would write for a real one.
"""

import re

LEASES = {
    "fernhill": "notice 90 days (legal, ops)",
    "oakridge": "notice 30 days (legal, ops)",
    "larkspur": "notice 120 days (legal)",
}


def list_leases(user):
    """Only names this person may see."""
    return [n for n, t in LEASES.items() if user in t]


def read_lease(user, name):
    if name not in list_leases(user):
        return "not found"  # never say that it exists
    return LEASES[name]


TOOLS = {
    "list_leases": list_leases,
    "read_lease": read_lease,
}


def model(question, notes):
    """Decide the next step from what is known so far."""
    if not notes:
        return "list_leases", {}
    names = notes[0][1]
    done = {args.get("name") for (_, args), _ in notes[1:]}
    for name in names:
        if name not in done:
            return "read_lease", {"name": name}
    days = {
        n: int(re.search(r"\d+", text)[0])
        for n, ((_, _), text) in zip(names, notes[1:])
    }
    longer = [n for n in days if days[n] > days["oakridge"]]
    return "answer", {
        "text": f"Longer than Oakridge: {longer}"
    }


def run(question, user, max_steps=6):
    notes = []
    for step in range(1, max_steps + 1):
        tool, args = model(question, notes)
        if tool == "answer":
            return f"{args['text']} ({step} steps)"
        result = TOOLS[tool](
            user, **args
        )  # user comes from sign-in
        notes.append(((tool, args), result))
        name = " ".join([tool, *args.values()])
        print(f"  {step}. {name} -> {result}")
    return "Stopped: out of steps. Ask a person."


question = "Which leases need more notice than Oakridge?"
for user, limit in (("ops", 6), ("legal", 6), ("legal", 3)):
    print(f"\n{user}, at most {limit} steps")
    print(" ", run(question, user, limit))
