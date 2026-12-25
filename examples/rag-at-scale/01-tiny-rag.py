"""The whole RAG idea in one file: find the right text, then
ask with it.

No model is called. The last step prints the prompt a
model would receive.
"""

import re

DOCS = {
    "fernhill-amendment.pdf": (
        "Clause 7.3, Fernhill: to leave, give 90 days notice."
    ),
    "forklift-manual.pdf": (
        "Error E-4417 means the hydraulic pressure is low. "
        "Stop the forklift."
    ),
    "staff-handbook.docx": (
        "Employees who resign must give one month of notice."
    ),
}


def words(text):
    return set(re.findall(r"\w+", text.lower()))


def retrieve(question, k=1):
    """Rank documents by words shared with the question."""
    q = words(question)

    def shared(name):
        return len(q & words(DOCS[name]))

    return sorted(DOCS, key=shared, reverse=True)[:k]


def build_prompt(question, names):
    context = "\n".join(f"[{n}]\n{DOCS[n]}" for n in names)
    return (
        f"Answer only from the context.\n\n"
        f"Context:\n{context}\n\n"
        f"Question: {question}"
    )


question = "How much notice do we give to leave Fernhill?"
print(build_prompt(question, retrieve(question)), "\n")

# Why not paste in everything? Count tokens.
# 10 million documents, 2,000 tokens each
corpus_tokens = 10_000_000 * 2_000
for window in (200_000, 1_000_000):
    share = window / corpus_tokens
    print(
        f"{window:>9,} tokens: {share:.3%} of the library"
    )
