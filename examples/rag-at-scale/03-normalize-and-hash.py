"""Clean text so equal things look equal, then skip documents
that did not change.
"""

import hashlib
import re
import unicodedata

# A PDF often holds a no-break space (U+00A0) where you
# see a normal one.
raw = (
    "Clause\u00a07.3  applies.\u200b\n\n\n Area: 40 m\u00b2"
)

for form in ("NFC", "NFKC"):
    text = unicodedata.normalize(form, raw)
    print(form)
    print("  finds 'Clause 7.3':", "Clause 7.3" in text)
    print("  keeps m\u00b2:", "m\u00b2" in text)


def clean(text):
    # one spelling per letter, meaning kept
    text = unicodedata.normalize("NFC", text)
    hidden = (
        "Cc",
        "Cf",
    )  # control and invisible characters
    text = "".join(
        c
        for c in text
        if c == "\n"
        or unicodedata.category(c) not in hidden
    )
    # every kind of space becomes one space
    text = re.sub(r"[^\S\n]+", " ", text)
    # tidy line breaks
    return re.sub(r" ?\n\s*", "\n", text).strip()


print("clean:")
print(" ", repr(clean(raw)))

index = {}  # doc_id -> hash of the cleaned text


def ingest(doc_id, text):
    digest = hashlib.sha256(
        clean(text).encode()
    ).hexdigest()
    if index.get(doc_id) == digest:
        return "skipped, nothing changed"
    action = "updated" if doc_id in index else "added"
    # chunk, embed and index would run here
    index[doc_id] = digest
    return action


print(
    ingest("fernhill-lease", "Notice period:\u00a060 days")
)
# same text, other spaces
print(ingest("fernhill-lease", "Notice period: 60  days"))
print(ingest("fernhill-lease", "Notice period: 90 days"))
