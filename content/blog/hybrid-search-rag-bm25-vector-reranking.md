---
title: "Hybrid Search for RAG: Combining BM25, Vector Retrieval, and Reranking"
slug: "hybrid-search-rag-bm25-vector-reranking"
description: "Pure vector search misses exact terms like error codes and product names. Learn how hybrid search with BM25, reciprocal rank fusion, and reranking improves RAG retrieval quality."
date: "2026-12-25"
category: "AI Engineering"
image: "/images/hybrid-search-rag-bm25-vector-reranking.png"
imageAlt: "Hybrid Search for RAG: Combining BM25, Vector Retrieval, and Reranking"
---

# Hybrid Search for RAG: Combining BM25, Vector Retrieval, and Reranking

![Hybrid Search for RAG: Combining BM25, Vector Retrieval, and Reranking](/images/hybrid-search-rag-bm25-vector-reranking.png)

Every RAG demo works beautifully until a real user asks about something specific. "What does error E-4021 mean?" "How do I reset the Model X200?" "Which clause covers late payment?" Pure vector search often returns documents that are *about* errors, resets, or payments in general, while missing the one chunk that contains the exact code, model number, or clause. The answer then sounds fluent and is quietly wrong.

The fix is not a bigger embedding model. It is hybrid search ([Supabase's hybrid search guide](https://supabase.com/docs/guides/ai/hybrid-search)): run keyword search and vector search side by side, merge their results intelligently, and rerank the shortlist before it reaches the model. This post explains why each stage exists, how to combine scores without drowning in tuning, and how to tell whether the extra complexity is actually helping.

## Why vector search alone is not enough

Embeddings capture meaning. A query about "refunds" will match a document about "money-back policy" even with no shared words. That semantic matching is the whole point of vector retrieval, and for conceptual questions it is excellent.

But embeddings compress text into a fixed-size vector, and compression loses detail. Rare tokens — error codes, SKUs, names, version numbers, exact phrases from a contract — get averaged into the overall meaning of the chunk. Two chunks about different error codes can sit very close together in vector space because everything else about them is similar. The retriever returns a neighbour, not the match.

Keyword search has the opposite profile. BM25, the classic ranking function behind most full-text search, rewards exact term matches, rare terms, and sensible term frequency. It has no idea that "refund" and "money-back" are related, but if the user typed E-4021, BM25 will find E-4021. For Postgres, see [keyword search in Postgres](https://supabase.com/docs/guides/ai/keyword-search).

Users type both kinds of queries, often in the same sentence: "How do I fix error E-4021 on the X200?" You need both retrievers.

## The hybrid pipeline

A practical hybrid pipeline has four stages:

1. **Retrieve in parallel.** Send the query to a BM25 index and a vector index. Ask each for more candidates than you need — for example, 50 from each if your final context is 5 chunks.
2. **Merge with rank fusion.** Combine the two ranked lists into one. Reciprocal Rank Fusion (RRF) is the standard choice because it uses positions, not raw scores, so you do not need BM25 scores and cosine similarities to be on the same scale.
3. **Rerank the shortlist.** A cross-encoder reranker reads the query and each candidate chunk together and scores actual relevance. See [Cohere's reranking documentation](https://docs.cohere.com/docs/rerank-overview). This is slower than embedding search, which is why you only run it on 20–50 candidates.
4. **Select final context.** Take the top chunks that fit your token budget, deduplicate near-identical chunks, and pass them to the model with source metadata.

Each stage fixes a different failure. BM25 fixes exact-term misses. Vector search fixes vocabulary mismatch. RRF fixes score-scale mismatch. Reranking fixes the ordering mistakes both retrievers make.

## Reciprocal Rank Fusion, briefly

RRF scores a document by summing `1 / (k + rank)` across every list it appears in, where rank starts at 1 and k is a constant, commonly 60. A document ranked first by BM25 and third by vector search gets `1/61 + 1/63`. A document only one retriever found still gets credit, but documents both retrievers agree on rise to the top.

```python
def reciprocal_rank_fusion(ranked_lists, k=60):
    scores = {}
    for ranked in ranked_lists:
        for rank, doc_id in enumerate(ranked, start=1):
            scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + rank)
    return sorted(scores.items(), key=lambda item: item[1], reverse=True)

bm25_hits = ["chunk-91", "chunk-12", "chunk-77"]
vector_hits = ["chunk-12", "chunk-45", "chunk-91"]
merged = reciprocal_rank_fusion([bm25_hits, vector_hits])
# chunk-12 and chunk-91 lead: both retrievers found them.
```

The beauty of RRF is that there is almost nothing to tune. The constant k softens the difference between adjacent ranks. You can weight a list if your evaluation shows one retriever is clearly stronger for your corpus, but start unweighted and let data argue for changes.

## Where reranking earns its cost

Bi-encoders — the models behind vector search — embed the query and document separately, so they never actually compare the two texts. A cross-encoder reranker reads them together, token by token, which lets it judge whether this chunk answers this question, not just whether they are about the same topic.

That quality costs latency and money, so scope it. Reranking 30 candidates is typically tens to a few hundred milliseconds depending on the model and hosting. For a support assistant, that is usually worth it. For a high-volume autocomplete-style feature, it may not be. Measure both quality and p95 latency before deciding.

Rerankers also give you a useful relevance score for gating. If the best reranked chunk scores below a threshold, your system can say "I don't have that in the docs" instead of forcing the model to improvise from weak context. That single behaviour prevents a large share of confident hallucinations.

## Implementation notes that matter

**Keep one chunking strategy for both indexes.** If BM25 and vector search index different chunk boundaries, merging results becomes a deduplication puzzle. Index the same chunks, with the same IDs, in both.

**Store metadata once, filter early.** Product, version, language, and access-control filters should apply inside both retrievers, not after merging. Filtering after retrieval can leave you with an empty shortlist even though relevant documents exist.

**Normalise the query for BM25, not for vectors.** Lowercasing, stemming, and stop-word handling belong to the keyword side. The embedding model wants the natural sentence.

**Watch out for duplicate chunks.** Overlapping chunks from the same page can fill your final context with near-copies. Deduplicate by source and position, or cap how many chunks one document can contribute.

**Log the stages separately.** When an answer is wrong, you need to know whether the right chunk was missing from BM25, missing from vector results, merged too low, or reranked down. Without per-stage logs, every fix is a guess.

## How to evaluate whether hybrid helps

Build a small golden set: 50–100 real questions with the chunk or document that should be retrieved. Then compare configurations on recall at k and mean reciprocal rank:

- Vector only
- BM25 only
- Hybrid with RRF
- Hybrid with RRF plus reranking

In our experience, hybrid beats either retriever alone on mixed corpora, and reranking gives the largest single jump in top-3 precision. But your corpus decides. A codebase full of identifiers leans keyword-heavy. A library of essays leans semantic. The golden set turns this from opinion into a number, and it protects you when you later swap embedding models or chunk sizes.

Also evaluate end answers, not just retrieval. Better recall can still produce worse answers if the extra chunks confuse the model or blow the context budget. Retrieval metrics tell you where to look; answer grading tells you whether users benefit.

## Common pitfalls

The most common mistake is merging raw scores — adding a BM25 score of 14.2 to a cosine similarity of 0.83 and calling it hybrid. The scales are unrelated, so one retriever silently dominates. Use rank fusion or normalise scores with a method you have validated.

Second, teams often retrieve too few candidates. If each retriever returns only five chunks, fusion has nothing to work with and the reranker cannot rescue a chunk that was never retrieved. Retrieve wide, then narrow.

Third, people add hybrid search but never re-check chunking. If the chunk containing E-4021 also contains three other error codes, even perfect retrieval returns muddy context. Retrieval quality and chunk quality multiply each other.

## Bottom line

Vector search understands meaning; BM25 respects exact terms; rerankers judge relevance properly. Hybrid search is not three features for the price of three — it is one retrieval system where each stage covers the others' blind spots. Start with parallel BM25 and vector retrieval, merge with reciprocal rank fusion, rerank a shortlist of a few dozen, and gate on the reranker score. Then prove it on a golden set before tuning anything. Your users asking about error codes will notice the difference immediately.

## FAQ

### Do I need a separate search engine for BM25?

Not necessarily. Many vector databases now offer hybrid search natively, and Postgres full-text search can handle the keyword side for moderate corpora. A dedicated engine makes sense at larger scale or when you need advanced text analysis.

### What value of k should I use in RRF?

Start with 60, the value from the original RRF paper. It works well across corpora, and tuning it rarely beats improving chunking or adding a reranker.

### How many candidates should I rerank?

Twenty to fifty is a sensible range. More candidates improve recall slightly but add latency linearly. Measure where your quality curve flattens.

### Will hybrid search fix hallucinations?

It reduces one major cause: missing or irrelevant context. Pair it with a relevance threshold and instructions to answer only from retrieved sources for the full effect.

## Related reading

- [Build a Practical RAG Pipeline: Ingestion, Retrieval, and Evaluation](/blog/building-a-rag-pipeline) — the end-to-end system this fits into.
- [Embeddings for Semantic Search: A Developer's Guide](/blog/embeddings-for-semantic-search) — how the vector side works.
- [How Vector Databases Work in AI Applications](/blog/how-vector-databases-work) — indexing and filtering trade-offs.
