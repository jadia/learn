"""Cut the same page two ways and see which one keeps the
answer whole.
"""

import re
import textwrap

PAGE = """7.2 Repairs
The tenant repairs doors and lights within 14 days.
7.3 Ending the lease
Either party may end this lease early.
The notice period is 90 days, given in writing.
7.4 Deposit
The deposit is returned within 30 days of the last day."""


def fixed(text, size, overlap):
    """Slide a window, stepping back `overlap` words each time."""
    words, step = text.split(), size - overlap
    chunks = []
    for start in range(0, len(words), step):
        chunks.append(" ".join(words[start : start + size]))
        if start + size >= len(words):
            break
    return chunks


def by_clause(text, title):
    """One chunk per clause, with the document title on top."""
    parts = re.split(r"\n(?=\d+\.\d+ )", text)
    return [
        f"{title} > {p.replace(chr(10), ': ', 1)}"
        for p in parts
    ]


def show(name, chunks):
    """A star marks a chunk that answers on its own."""
    print(f"\n{name}: {len(chunks)} chunks")
    for c in chunks:
        whole = (
            "lease" in c.lower()
            and "notice period is 90 days" in c
        )
        mark = "* " if whole else "- "
        print(
            textwrap.fill(
                c,
                44,
                initial_indent=mark,
                subsequent_indent="  ",
            )
        )


show("14 words, no overlap", fixed(PAGE, 14, 0))
show("14 words, overlap 7", fixed(PAGE, 14, 7))
show(
    "By clause, with title",
    by_clause(PAGE, "Fernhill lease"),
)
