---
title: "Chunking Strategies for RAG: Size, Overlap, and Structure That Actually Work"
slug: "chunking-strategies-for-rag"
description: "Chunking decides what your RAG system can find. Compare fixed-size, recursive, structure-aware, and semantic chunking, and learn how to pick size and overlap with evaluation instead of guesswork."
date: "2026-12-25"
category: "AI Engineering"
image: "/images/chunking-strategies-for-rag.png"
imageAlt: "Chunking Strategies for RAG: Size, Overlap, and Structure That Actually Work"
---

# Chunking Strategies for RAG: Size, Overlap, and Structure That Actually Work

![Chunking Strategies for RAG: Size, Overlap, and Structure That Actually Work](/images/chunking-strategies-for-rag.png)

Ask a team why their RAG answers are vague and they will blame the embedding model, the vector database, or the LLM. Often the real culprit is earlier and duller: chunking. Before anything can be retrieved, your documents are cut into pieces, and those cuts decide what a retrieved result can possibly contain. Cut in the wrong places and the perfect answer is split across two chunks, neither of which looks relevant on its own. Cut too large and every chunk is about everything, so nothing matches precisely.

Chunking is not glamorous, but it is one of the highest-leverage decisions in a retrieval system. This guide compares the main strategies, explains the size and overlap trade-offs, and shows how to choose with measurements instead of folklore ([text splitter integrations](https://docs.langchain.com/oss/python/integrations/splitters)).

## What a chunk has to do

A chunk serves two masters. For retrieval, it should be focused enough that its embedding represents one topic, so matching is precise. For generation, it should contain enough surrounding context that the model can answer from it without guessing what "it" or "the above limit" refers to.

Those goals pull in opposite directions, which is why there is no universal best size. A chunk answering "what is the refund window?" needs one sentence plus maybe the policy heading. A chunk explaining how to migrate a database needs the full procedure, in order, with warnings attached to the steps they belong to.

Keep metadata with every chunk: document title, heading path, source URL, version, and position. Metadata is cheap context. Prepending the heading path to the chunk text before embedding — for example, "Billing > Refunds > Time limits" — often improves retrieval more than changing models.

## Strategy 1: fixed-size chunking

The simplest approach splits text every N characters or tokens, usually with some overlap. It is predictable, fast, and works acceptably on uniform text like transcripts or logs.

Its weakness is blindness. It will happily cut a table in half, separate a heading from its paragraph, or split a code block mid-function. For structured documents — manuals, policies, API references — that blindness shows up directly in answer quality.

Use fixed-size chunking as a baseline and for genuinely unstructured text. Do not ship it as the final strategy for documentation without comparing it against something structure-aware.

## Strategy 2: recursive chunking ([LangChain's recursive text splitter](https://docs.langchain.com/oss/python/integrations/splitters/recursive_text_splitter))

Recursive chunking tries the most meaningful separators first — headings, then paragraphs, then sentences, then words — and only falls back to hard cuts when a piece is still too large. It respects natural boundaries while keeping chunk sizes within a target range.

This is the workhorse default in most RAG frameworks, and for good reason. It handles mixed documents gracefully and needs little configuration beyond target size and overlap. If you are unsure where to start, start here, measure, and then specialise.

## Strategy 3: structure-aware chunking

Structure-aware chunking uses the document's own organisation: Markdown headings, HTML sections, PDF layout, table boundaries, list items. Each chunk is a coherent section, or part of one, with its heading path attached.

For documentation and policy corpora this is usually the best quality-per-effort option. A section titled "Resetting your password" becomes a chunk that retrieval can match precisely and the model can quote safely. Tables stay intact, which matters because a table row without its header is nearly meaningless.

The cost is engineering. You need parsers per format, handling for oversized sections, and decisions about tiny sections — merge them with siblings or keep them and rely on metadata. Budget for that work; it pays back in fewer "the answer was in the docs but retrieval missed it" bugs.

## Strategy 4: semantic chunking

Semantic chunking embeds sentences and cuts where meaning shifts — where consecutive sentences stop being similar. In theory, chunks follow topics rather than formatting.

In practice, results are mixed. It adds embedding cost at ingestion, thresholds are fiddly, and topic shifts in well-structured documents are already marked by headings. It shines on long, unstructured material like interview transcripts, books, or meeting notes where no explicit structure exists. Treat it as a specialised tool, not a default upgrade.

## Choosing chunk size

Size is measured in tokens, and the useful range for most text RAG is roughly 256 to 1,024 tokens per chunk.

Smaller chunks, around 256–512 tokens, retrieve precisely and let you pack more distinct sources into the context window. They risk missing surrounding context, which you can partly offset with heading metadata and by expanding to neighbouring chunks at query time.

Larger chunks, around 768–1,024 tokens, preserve procedures and arguments, and reduce the number of chunks you store. They risk diluted embeddings: a chunk covering five topics matches all of them weakly. They also waste context budget when only one sentence was relevant.

Match size to your content and questions ([LangChain's chunking guide](https://docs.langchain.com/oss/python/langchain/chunking)). FAQ-style corpora with short factual questions favour smaller chunks. Technical procedures, legal clauses, and tutorials favour larger, structure-bound chunks. If users ask both kinds of questions, consider indexing two granularities and retrieving from both — small chunks for precision, parent sections for context. This parent-child pattern is one of the most reliable upgrades: retrieve the small child that matches, then hand the model its larger parent section.

## Overlap: insurance, not magic

Overlap repeats the end of one chunk at the start of the next, so an idea split across a boundary survives intact somewhere. Ten to twenty percent overlap is a common starting point for recursive chunking.

Overlap is not free. It inflates your index, creates near-duplicate chunks that can crowd the final context, and can make evaluation look better than reality because the answer appears in multiple chunks. With structure-aware chunking, you often need little or no overlap because boundaries are meaningful already. Whatever you choose, deduplicate overlapping results before building the prompt.

## A small implementation sketch

Here is the shape of a structure-aware chunker for Markdown, simplified:

```python
def chunk_markdown(text, max_tokens=800):
    sections, current, heading_path = [], [], []
    for line in text.splitlines():
        if line.startswith("#"):
            if current:
                sections.append(("\n".join(heading_path), "\n".join(current)))
            level = len(line) - len(line.lstrip("#"))
            heading_path = heading_path[: level - 1] + [line.lstrip("# ").strip()]
            current = [line]
        else:
            current.append(line)
    if current:
        sections.append(("\n".join(heading_path), "\n".join(current)))

    chunks = []
    for headings, body in sections:
        # Split oversized sections recursively by paragraph here.
        chunks.append({"heading_path": headings, "text": body})
    return chunks
```

The details will vary, but the principles hold: keep the heading path with the text, split oversized sections at paragraph boundaries, and never separate a table or code block from the sentence that introduces it.

## Evaluate, do not guess

Chunking debates end quickly with a golden set: 50–100 real questions, each labelled with the document or section that answers it. For each candidate strategy, measure recall at k — how often the right section appears in the top results — and check a sample of final answers for completeness.

Test a small grid: two strategies, two sizes, with and without overlap. That is eight ingestion runs, each cheap compared with a month of vague answers. Re-run the same evaluation whenever the corpus changes shape, because a strategy tuned for blog posts may fail on the support tickets you add later.

Also inspect failures manually. If retrieved chunks start mid-sentence, end before the key number, or contain three unrelated topics, no reranker will save you. Chunking bugs are visible to the eye, which makes them satisfying to fix.

## Bottom line

Start with recursive or structure-aware chunking, attach heading metadata, and pick size based on your question types: smaller for facts, larger for procedures, parent-child when you need both. Use overlap sparingly, keep tables and code intact, and let a golden set arbitrate. In RAG, the model gets the credit, but chunking quietly decides what is possible.

## FAQ

### What chunk size should I start with?

For general documentation, start around 512 tokens with recursive or structure-aware splitting, then evaluate 256 and 1,024 against a golden set. Let recall and answer quality decide.

### How much overlap do I need?

Ten to twenty percent for fixed or recursive chunking. Structure-aware chunks often need none, because headings already mark clean boundaries.

### Should I chunk tables separately?

Keep each table with its header row and introducing sentence as one chunk when size allows. Splitting rows away from headers destroys the information retrieval needs.

### Is semantic chunking worth it?

For unstructured transcripts and long-form text, sometimes. For structured documentation, heading-aware chunking is usually better and cheaper.

## Related reading

- [Build a Practical RAG Pipeline: Ingestion, Retrieval, and Evaluation](/blog/building-a-rag-pipeline) — where chunking sits in the full pipeline.
- [Hybrid Search for RAG: BM25, Vector Retrieval, and Reranking](/blog/hybrid-search-rag-bm25-vector-reranking) — retrieval upgrades that assume decent chunks.
- [Embeddings for Semantic Search: A Developer's Guide](/blog/embeddings-for-semantic-search) — what happens to chunks after splitting.
