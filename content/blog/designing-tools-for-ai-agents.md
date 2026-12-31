---
title: "Designing Tools for AI Agents: APIs That Models Can Actually Use"
slug: "designing-tools-for-ai-agents"
description: "Agent failures are often tool-design failures. Learn how to name tools, write descriptions, shape inputs and outputs, and return errors so AI agents call your APIs correctly the first time."
date: "2026-12-25"
category: "AI Engineering"
image: "/images/designing-tools-for-ai-agents.png"
imageAlt: "Designing Tools for AI Agents: APIs That Models Can Actually Use"
---

# Designing Tools for AI Agents: APIs That Models Can Actually Use

![Designing Tools for AI Agents: APIs That Models Can Actually Use](/images/designing-tools-for-ai-agents.png)

When an AI agent misbehaves — calls the wrong function, invents an ID, loops forever, or gives up — teams usually blame the model and start prompt-engineering. Often the real problem is the tool interface. Tools designed for human developers assume the caller reads documentation, remembers conventions, and debugs patiently. An agent has none of those advantages. It sees a name, a description, and a schema, and it decides in one pass.

Good tool design is therefore a form of user experience design, where the user is a language model. This post covers the decisions that matter most: how many tools to expose, how to name and describe them, how to shape inputs and outputs, and how to return errors that help the agent recover instead of retrying blindly.

## Fewer, sharper tools beat many vague ones

Every tool you expose costs context and adds a decision the model can get wrong. A catalogue of forty overlapping tools — `get_user`, `fetch_user`, `lookup_customer`, `find_account` — invites hesitation and wrong picks. Prefer a small set of tools with distinct jobs, and let parameters handle variation.

A useful test: if two tools' descriptions could be swapped without anyone noticing, merge them or sharpen the boundary. If a tool needs a paragraph of caveats to explain when *not* to use it, it probably overlaps with another tool.

Also consider the level of abstraction. Exposing raw database queries gives the agent power and a thousand ways to fail. Exposing `search_orders(customer_id, status)` gives it a safe, legible operation. Design tools around tasks your users actually ask for, not around your internal tables. You can always add a lower-level tool later for the cases the task tools cannot cover, ideally behind stricter permissions.

## Names and descriptions are the interface ([Anthropic's guide to writing effective tools for agents](https://www.anthropic.com/engineering/writing-tools-for-agents))

The model chooses tools largely from names and descriptions, so write them like microcopy, not like code comments.

A weak description: "Gets data." A strong one: "Search support tickets by customer email or ticket ID. Returns up to 20 tickets with status and last update. Use this before creating a new ticket to check for duplicates."

Strong descriptions answer four questions. What does the tool do? When should it be used? What does it return? What are its limits? Include the vocabulary users use — if people say "refund" and your tool says "reimbursement", mention both so the model connects them.

Names should be verb-first and specific: `search_orders`, `create_refund`, `get_invoice_pdf`. Avoid abbreviations only your team understands. And keep naming consistent across the set; if one tool is `orders_search` and another is `getInvoice`, the model has to work harder for no benefit.

## Inputs: make the right call easy

Schemas are where you prevent whole classes of failure ([the MCP tools specification](https://modelcontextprotocol.io/specification/2025-11-25/server/tools#structured-content)).

**Use enums for fixed choices.** If status can be `open`, `pending`, or `closed`, say so in the schema. Free-text fields invite creative values like "in progress" that your backend rejects.

**Make required fields truly required, and give safe defaults.** Every optional field is a decision. Default page size, sort order, and date ranges to sensible values so the common call is short.

**Accept what the model naturally has.** If users refer to customers by email, let the tool accept email, not only an internal UUID the model must first look up. Every lookup chain is a place to hallucinate an identifier. Where IDs are unavoidable, validate them and return a helpful error, covered below.

**Constrain formats in the schema.** Dates as ISO strings, currency as a three-letter code, amounts as numbers in minor units or clearly labelled decimals. Ambiguity here becomes wrong refunds and off-by-one-hundred errors.

Here is a compact example:

```json
{
  "name": "search_orders",
  "description": "Search orders by customer email. Returns recent orders with status, total, and tracking state. Use before creating a refund to confirm the order exists.",
  "input_schema": {
    "type": "object",
    "properties": {
      "customer_email": { "type": "string", "format": "email" },
      "status": {
        "type": "string",
        "enum": ["pending", "shipped", "delivered", "cancelled"]
      },
      "limit": { "type": "integer", "minimum": 1, "maximum": 20, "default": 5 }
    },
    "required": ["customer_email"]
  }
}
```

Nothing exotic — just clear naming, an enum, bounds, and a description that tells the model when to reach for it.

## Outputs: return answers, not database dumps

Tool results go straight into the model's context, so shape them for reading. Return the fields needed for the next decision, labelled clearly, and leave out internal flags, audit columns, and fifty-field records. A result with twelve relevant fields beats one with eighty fields where the answer hides.

Include identifiers the agent will need next, and human-readable labels alongside them: `"order_id": "ord_9182", "status": "delivered", "total": "49.00 USD"`. If results are truncated, say so and say how to get more: `"showing": 5, "total_matches": 132, "hint": "Narrow by status or date range"`. Silent truncation teaches the agent that five results are all that exist.

Mind the token budget. One bloated tool result can crowd out the conversation and degrade every later step. Paginate, summarise, or offer a detail tool for the full record. And keep output format consistent across tools — same field naming style, same date format, same error shape — so patterns the model learns in one place transfer.

## Errors should teach, not just fail

An error message is a message to the agent, and it will act on what you write. Compare:

- Weak: `"Error: invalid input"`
- Strong: `"No order found for email a@b.com. Check the spelling, or search without the status filter. Do not retry with the same arguments."`

Strong errors name what went wrong, suggest the fix, and sometimes explicitly stop pointless retries. Distinguish error kinds the agent should handle differently: not found (try another identifier), validation (fix the arguments), permission (stop and escalate to the user), and transient failure (retry once, then report). Returning these as structured fields, not just prose, makes recovery behaviour far more reliable.

Never return raw stack traces or internal exception text. They waste context, leak implementation details, and give the model nothing actionable.

## Safety is part of tool design

Separate read tools from write tools, and be deliberate about which writes an agent may perform alone. Creating a draft is low risk. Sending an email, issuing a refund, or deleting records deserves confirmation, limits, or both.

Build guardrails into the tools themselves: maximum refund amount, rate limits, idempotency keys so a retried call does not double-charge, and dry-run modes that preview effects. A model cannot violate a limit the tool enforces, no matter what the prompt says. Log every call with arguments and results; when something goes wrong, the tool log is where you will find out what actually happened.

## Test tools like you test prompts

Build a small evaluation set of realistic requests and check tool selection and argument accuracy, not just final answers. "Where is my order?" should call `search_orders` with the right email. "Refund the damaged item" should check the order first, then propose, not immediately execute.

Track failure categories: wrong tool, wrong arguments, missing lookup, unnecessary calls, loops. Each category points at a design fix — rename, redescribe, reshape schema, merge tools — rather than another line of system prompt. Re-run the set whenever you change a description; tool wording is code, and it regresses like code.

## Bottom line

Agents do not struggle with your tools because they are careless. They struggle because the interface was designed for a different kind of user. Fewer and sharper tools, descriptions that say when to use them, schemas with enums and defaults, outputs shaped for decisions, and errors that teach recovery — these turn flaky agent behaviour into boring reliability. Design for the model you have, enforce safety in the tools themselves, and measure tool-calling accuracy like any other product metric.

## FAQ

### How many tools should an agent have?

As few as the task allows. Many reliable agents run on five to fifteen well-separated tools. If selection accuracy drops as you add tools, group them by task or route between specialised agents.

### Should tools return JSON or plain text?

Structured JSON with clear field names is easiest for models to use reliably, especially when later steps need IDs or amounts. Keep it compact and consistent.

### What is the fastest improvement to an existing tool set?

Rewrite descriptions to say what the tool does, when to use it, and what it returns. Then add enums and defaults to schemas. These two changes fix a surprising share of wrong calls.

### How do I stop an agent retrying the same failing call?

Return errors that say why it failed, what to change, and explicitly not to retry with the same arguments. Add server-side limits as a backstop.

## Related reading

- [MCP Config Generator](/tools/mcp-config-generator) — build a client-specific configuration for local MCP servers.
- [Function Calling vs. MCP: How They Fit Together](/blog/function-calling-vs-mcp) — the protocols these tools travel over.
- [MCP Explained: A Developer's Guide to Tools and Context](/blog/mcp-explained-for-developers) — hosts, clients, and servers.
- [Designing Reliable Error Handling for AI Agent Workflows](/blog/reliable-ai-agent-error-handling) — retries, timeouts, and fallbacks around tool calls.
