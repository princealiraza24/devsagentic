# Free LLM Cost Calculator — Compare GPT, Claude & Gemini

Estimate what an AI feature will actually cost before you build it. Enter your input and output tokens, requests per day, and cache hit rate, and this calculator compares current OpenAI, Anthropic, and Google models side by side — per request, per day, and per month. Prices were last checked on 25 December 2026; always verify on the provider's pricing page before committing a budget, because list prices change often.

## How LLM pricing works

Providers charge per million tokens, with separate rates for input (what you send: system prompt, history, documents, tool results) and output (what the model generates, including hidden reasoning/thinking tokens on most current models). Output is typically five times the input price, so a chatty model with long answers can cost more than a "more expensive" model that answers briefly. Cached input — the repeated prefix of your prompt served from the provider's prompt cache — is usually 90–95% cheaper than fresh input, which is why stable system prompts and tool definitions matter so much. See our [prompt caching guide](/blog/prompt-caching-llm-apps).

The formula this calculator uses is simple:

```
cost = (uncached input tokens × input price
      + cached input tokens × cached price
      + output tokens × output price) ÷ 1,000,000
```

## How to estimate your tokens

A rough rule: 1 token ≈ 4 characters of English, or about ¾ of a word. A typical support-chat request might send 2,000 input tokens (system prompt + history + retrieved docs) and generate 400 output tokens. A coding agent turn can send 20,000–100,000 input tokens because it re-reads files and tool outputs — which is exactly where caching and model routing pay off. If you do not know your counts, use our [token estimator](/tools/token-estimator) on a real prompt, then come back here.

## Reading the comparison

The table sorts models by monthly cost for your workload and highlights the cheapest in each tier. Do not pick on price alone: flagship models (GPT-6.3 Astra, Claude Fable 5.2, Gemini 4 Carbon) earn their cost on hard reasoning and long agentic tasks, balanced models (GPT-6.2 Sol, Claude Sonnet 5.6, Gemini Helium) are the production default for most apps, and budget models (GPT-6 Luna, Claude Haiku 5.5, Gemini Flash-Lite) are ideal for classification, extraction, routing, and summarisation at volume. A common production pattern is [model routing](/blog/model-routing-for-production-llm-apps): budget model first, escalate only when confidence is low.

Watch the footnotes. Claude Haiku 5.5's low rate applies to prompts up to 100K tokens and rises above that. Gemini 3.8 Flash's introductory price doubles on 1 January 2027. Long-context tiers, batch discounts (usually 50% off for asynchronous jobs), priority/flex tiers, web-search and tool-call fees, and cache-write charges are not included in the headline rates — the calculator models standard pay-as-you-go pricing only.

## Worked example

Say your app makes 10,000 requests a day, averaging 3,000 input tokens (60% cached) and 500 output tokens. On Claude Sonnet 5.6 ($2 input / $0.10 cached / $10 output per million) that is roughly $0.0078 per request, about $78 a day or $2,340 a month. The same workload on Claude Haiku 5.5 is under $200 a month. That gap is why routing and caching are engineering decisions, not afterthoughts.

## FAQ

**Is this LLM cost calculator free?**
Yes, free with no sign-up, and it runs entirely in your browser.

**How accurate are the prices?**
Rates are standard list prices last checked on 25 December 2026 using the research sources listed with the model data; some checks rely on secondary sources. Providers change prices and retire models frequently, so verify each rate on the linked official pricing pages before budgeting.

**Does it include prompt caching?**
Yes. Set your expected cache hit rate and the calculator prices cached input at each model's cached rate where one is published.

**What about batch API discounts?**
Not included. Batch processing is typically 50% off input and output; halve the estimate if your workload can run asynchronously.

**Why is output so much more expensive than input?**
Generation is sequential and compute-heavy, while input processing is parallel. Budget for output length, and cap max tokens where quality allows.

**Which model is cheapest overall?**
For most workloads the budget tier — GPT-6 Luna, Claude Haiku 5.5, and Gemini Flash-Lite — but the cheapest model that fails your quality bar is the most expensive one. Test on your own evals.
