"""Toy embeddings: average the word vectors, set the length
to 1, compare.

Real models learn hundreds of dimensions from data. Here
three hand-written dimensions stand in for them, so you
can check every number yourself.
"""

import math

#               leaving  buildings  machines
WORD_VECTORS = {
    "notice": (0.9, 0.1, 0.0),
    "leave": (0.8, 0.2, 0.0),
    "terminate": (0.9, 0.1, 0.0),
    "lease": (0.4, 0.8, 0.0),
    "warehouse": (0.1, 0.9, 0.1),
    "building": (0.0, 0.9, 0.0),
    "forklift": (0.0, 0.2, 0.9),
    "pressure": (0.0, 0.0, 0.9),
}


def embed(text):
    vectors = [
        WORD_VECTORS[w]
        for w in text.lower().split()
        if w in WORD_VECTORS
    ]
    if not vectors:
        # no known words: the vector says nothing
        return (0.0, 0.0, 0.0)
    # mean pooling
    mean = [
        sum(axis) / len(vectors) for axis in zip(*vectors)
    ]
    length = math.sqrt(sum(x * x for x in mean))
    # L2 normalization: length becomes 1
    return tuple(x / length for x in mean)


def dot(a, b):
    return sum(x * y for x, y in zip(a, b))


query = "leave the warehouse"
q = embed(query)
print(query, [round(x, 2) for x in q], "\n")
for text in (
    "terminate the building lease",
    "forklift pressure",
    "E-4417",
):
    print(f"{dot(q, embed(text)):.2f}  {text}")
