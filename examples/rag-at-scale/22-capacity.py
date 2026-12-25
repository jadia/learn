"""Back-of-envelope sizing for 10 million documents. Change
the inputs and rerun.
"""

import math

DOCS, TOKENS_PER_DOC = 10_000_000, 2_000
CHUNK, OVERLAP = 400, 50
QUESTIONS_PER_DAY, PEAK_FACTOR = 1_000_000, 5

chunks_per_doc = math.ceil(
    (TOKENS_PER_DOC - OVERLAP) / (CHUNK - OVERLAP)
)
chunks = DOCS * chunks_per_doc
embedded_tokens = DOCS * (
    TOKENS_PER_DOC + (chunks_per_doc - 1) * OVERLAP
)
print(f"chunks: {chunks:,} ({chunks_per_doc} per document)")
print(
    f"tokens to embed: {embedded_tokens / 1e9:.1f} billion"
)
for price in (0.02, 0.12):  # dollars per million tokens
    print(
        f"  at ${price} per million: "
        f"${embedded_tokens / 1e6 * price:,.0f}"
    )

GB = 1e9
# HNSW with M=16: 32 links of 4 bytes on the bottom layer
LINKS = 2 * 16 * 4
DIMS = 1024
print(f"\nstorage at {DIMS} numbers per vector")
for label, size in (
    ("full, 4 bytes each", DIMS * 4),
    ("1 byte each", DIMS),
    (
        "1 bit each",
        DIMS / 8 + 14,
    ),  # 14 bytes of corrections
    ("HNSW links", LINKS),
):
    print(f"  {label:<18} {chunks * size / GB:>4.0f} GB")

qps = QUESTIONS_PER_DAY / 86_400
print(
    f"\nquestions a second: {qps:.0f}, "
    f"at peak {qps * PEAK_FACTOR:.0f}"
)

# 10 chunks plus rules, then the answer
prompt, reply = 10 * CHUNK + 500, 300
# dollars per million, middle-size model, December 2026
IN_PRICE, OUT_PRICE = 2.0, 10.0
each = (prompt * IN_PRICE + reply * OUT_PRICE) / 1e6
print(f"model cost per question: ${each:.3f}")
print(f"  per day: ${each * QUESTIONS_PER_DAY:,.0f}")
print(
    "  with 40% cache hits: "
    f"${each * QUESTIONS_PER_DAY * 0.6:,.0f}"
)
