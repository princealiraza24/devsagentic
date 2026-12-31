---
title: "Prompt Caching for LLM Apps: Cut Cost and Latency Without Cutting Quality"
slug: "prompt-caching-llm-apps"
description: "Prompt caching reuses the processed prefix of repeated prompts to reduce LLM cost and latency. Learn how to structure prompts, measure cache hit rates, and avoid the mistakes that silently disable caching."
date: "2026-12-25"
category: "AI Engineering"
image: "/images/prompt-caching-llm-apps.png"
imageAlt: "Prompt Caching for LLM Apps: Cut Cost and Latency Without Cutting Quality"
---

# Prompt Caching for LLM Apps: Cut Cost and Latency Without Cutting Quality

![Prompt Caching for LLM Apps: Cut Cost and Latency Without Cutting Quality](/images/prompt-caching-llm-apps.png)

Most production LLM prompts are mostly repetition. The same system instructions, the same tool definitions, the same retrieved documents or few-shot examples, sent again and again with only the user's latest message changing. You pay to process that repeated prefix on every request, and your users wait for it too.

Prompt caching exists to stop paying twice. Providers can reuse the processed form of a prompt prefix they have seen recently, charging less for cached tokens and returning the first token faster. Done well, it is one of the rare optimisations that improves cost and latency at the same time, with no change to output quality. Done carelessly, it silently never triggers and you conclude it does not work. The difference is almost entirely prompt structure.

## How prompt caching works

When a model processes a prompt, it builds internal state — often described as key-value cache — for every token. If the next request begins with exactly the same tokens, that state can be reused instead of recomputed. Providers expose this in two broad ways: automatic caching ([OpenAI's prompt caching guide](https://developers.openai.com/api/docs/guides/prompt-caching)), where the platform detects matching prefixes itself, and explicit cache markers ([Anthropic's prompt caching documentation](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)), where you declare which part of the prompt to cache.

Three properties matter regardless of provider. First, matching is prefix-based and exact: one changed token early in the prompt invalidates everything after it. Second, caches have a minimum size, so tiny prompts may not qualify. Third, caches expire — typically minutes to an hour of inactivity, varying by provider — so caching rewards steady traffic more than occasional bursts.

Cached tokens are usually billed at a fraction of the normal input price, and some providers charge a small premium to write the cache the first time. Exact discounts and lifetimes differ, so check your provider's current pricing page rather than trusting any blog post, including this one. The structural advice below holds either way.

## Structure prompts for cache hits

The golden rule is: **stable content first, volatile content last.**

A cache-friendly prompt looks like this:

```text
[System instructions — identical for every request]
[Tool definitions — identical]
[Few-shot examples — identical]
[Reference documents — same for a session or a tenant]
[Conversation history — grows at the end]
[Latest user message — always new]
```

An cache-hostile prompt interleaves changing data throughout: today's date in the first line, the user's name in the system prompt, a request ID in the instructions, retrieved chunks sorted differently each time. Each of those breaks the prefix match at that point, and everything after it is processed at full price.

Practical fixes:

- Move timestamps, user names, and session IDs out of the system prompt and into the final user message, or drop them if the model does not need them.
- Keep tool definitions in a fixed order. Serialising a dictionary or set in arbitrary order can shuffle tools between requests and break the cache.
- Sort retrieved documents deterministically, for example by relevance score then document ID, so the same question produces the same prefix.
- Version your system prompt deliberately. Every edit resets the cache, which is fine occasionally and wasteful if you deploy prompt tweaks hourly.
- For multi-tenant apps, put shared instructions first and tenant-specific context after, so all tenants share the largest possible prefix.

## Where caching helps most

**Agents with long system prompts and tool schemas.** Tool definitions alone can run to thousands of tokens, resent on every step of a multi-step agent loop. Caching turns that fixed overhead into a minor cost.

**RAG over a stable corpus.** If many questions share the same reference documents — a product manual, a policy handbook — placing those documents in the cached prefix can be cheaper and simpler than retrieving per question, especially when the corpus fits comfortably in context.

**Chat with growing history.** Each turn resends the whole conversation. With caching, only the newest exchange is processed fresh, so long conversations stop getting linearly more expensive per turn.

**Batch classification with few-shot examples.** Thousands of requests share identical instructions and examples, differing only in the item being classified. This is close to a perfect caching workload.

Caching helps least when every prompt is unique from the first token, traffic is sparse enough that caches expire between requests, or prompts are too short to meet the minimum size. In those cases, focus on model choice and prompt trimming instead.

## Measure hit rate, not hope

Providers report cached token counts in API responses. Log them. The two numbers to watch are cache hit rate — cached input tokens divided by total input tokens — and effective cost per request before and after your changes.

```ts
type Usage = {
  inputTokens: number;
  cachedInputTokens: number;
  outputTokens: number;
};

export function logCacheUsage(usage: Usage, route: string) {
  const hitRate =
    usage.inputTokens === 0
      ? 0
      : usage.cachedInputTokens / usage.inputTokens;

  console.log({
    route,
    hitRate: Number(hitRate.toFixed(3)),
    inputTokens: usage.inputTokens,
    cachedInputTokens: usage.cachedInputTokens,
  });
}
```

If hit rate is near zero, diff two consecutive prompts token by token and find the first difference. It is almost always something small and early: a timestamp, a shuffled tool list, whitespace from a template, or a personalised greeting. Fix that one thing and re-measure.

Also watch latency. Time to first token should drop noticeably on cache hits for long prefixes. If cost falls but latency does not, or the reverse, you may be looking at different provider behaviours than you assumed — another reason to measure rather than guess.

## Caching and correctness

Prompt caching does not change what the model computes; it reuses computation for identical input. Outputs should be equivalent to uncached requests, aside from the normal nondeterminism of sampling. That makes it safer than semantic caching, where you return a previous answer to a similar-but-not-identical question and risk serving stale or wrong responses.

Two cautions remain. First, privacy: cached prefixes are provider-side state. Understand your provider's data handling, retention, and whether caching can be disabled for sensitive workloads. Second, staleness by design: if you cache a prefix containing reference data and that data changes, you must change the prefix to invalidate the cache. Version your documents in the prompt so updates take effect immediately.

## A rollout checklist

1. Log input, cached, and output tokens per route for a week to get a baseline.
2. Reorder prompts: stable instructions and tools first, volatile data last.
3. Remove timestamps and IDs from the prefix; make serialisation deterministic.
4. Enable explicit cache markers if your provider requires them, placed after the stable block.
5. Compare hit rate, cost per request, and time to first token against the baseline.
6. Add an alert for hit-rate drops; a prompt edit or serialisation change can silently disable caching in production.

## Bottom line

Prompt caching rewards a simple discipline: write the prompt once, in a stable order, and let the provider reuse it. Put everything that rarely changes at the front, everything that always changes at the back, and measure cached tokens like you measure any other cost. For agent loops, document Q&A, and long chats, the savings compound on every single request — and your users feel it as a faster first token, not just a smaller bill.

## FAQ

### Does prompt caching change answer quality?

No. It reuses computation for identical input tokens, so the model sees the same prompt. Any output variation comes from normal sampling, not from the cache.

### How long does a cache last?

It depends on the provider, commonly minutes to an hour, sometimes longer with continued use. Check current provider documentation and design for steady traffic.

### Why is my cache hit rate zero?

Something early in the prompt changes between requests — a timestamp, shuffled tools, or personalised text. Diff two real prompts and fix the first difference.

### Is prompt caching the same as semantic caching?

No. Prompt caching reuses processing for an identical prefix. Semantic caching returns a stored answer for a similar question, which carries correctness and staleness risks prompt caching does not.

## Related reading

- [LLM Cost Calculator](/tools/llm-cost-calculator) — compare cached and uncached input costs across models.
- [Model Routing for Production LLM Apps: Cost, Latency, and Quality](/blog/model-routing-for-production-llm-apps) — the other big cost lever.
- [RAG vs. Long Context: Choosing the Right Knowledge Strategy](/blog/rag-vs-long-context) — when documents belong in the prompt at all.
- [Local LLM Inference vs. Hosted APIs: A Production Decision Guide](/blog/local-llm-inference-vs-hosted-apis) — the full cost picture.
