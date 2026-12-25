"""Check an answer against its sources: pull out the facts,
look each one up.
"""

import re
from difflib import SequenceMatcher

SOURCES = [
    "The notice period is 90 days, sent to Fernhill Estates.",
    "Clause 7.3: end this lease with 60 days of notice.",
]
NUMBER = r"\d+(?:\.\d+)?(?:%| days| years)?"
# A name: words with a capital, not at the sentence start.
NAME = r"(?<=[a-z,] )[A-Z][a-z]+(?: [A-Z][a-z]+)*"
FACT = re.compile(f"{NUMBER}|{NAME}")


def supported(fact, sources, cut=0.85):
    """Numbers match exactly. Names may be misspelled a bit."""
    if fact[0].isdigit():
        whole = rf"(?<![\d.]){re.escape(fact)}(?!\d)"
        return any(re.search(whole, s) for s in sources)
    size = len(fact.split())
    for s in sources:
        w = re.findall(r"\w+", s)
        spans = (
            " ".join(w[i : i + size])
            for i in range(len(w) - size + 1)
        )
        for span in spans:
            if (
                SequenceMatcher(
                    None, fact.lower(), span.lower()
                ).ratio()
                >= cut
            ):
                return True
    return False


def check(answer, warn_below=0.8):
    facts = FACT.findall(answer)
    missing = [
        f for f in facts if not supported(f, SOURCES)
    ]
    score = 1 - len(missing) / len(facts) if facts else None
    if score is None:
        verdict = "nothing to check"
    else:
        verdict = "WARN" if score < warn_below else "pass"
    print(f"{verdict}\n  {answer}")
    if missing:
        print(f"  score {score:.2f}, not found: {missing}")


# right, with a typo
check(
    "The notice period is 90 days, sent to Fernhil Estates."
)
# invented number
check(
    "The notice period is 120 days, sent to Fernhill Estates."
)
check("The notice period is 60 days.")  # old rule: passes
# opposite meaning: passes
check("You can not end the lease with 90 days of notice.")
check(
    "You can leave whenever you like."
)  # no facts to look up
