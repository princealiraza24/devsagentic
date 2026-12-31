---
title: "What Is the A2A Protocol? Agent2Agent Explained"
slug: "a2a-protocol-guide"
description: "The A2A (Agent2Agent) protocol lets AI agents discover each other and delegate work as peers. Agent Cards, tasks, messages and artifacts explained, plus how A2A differs from MCP."
category: "AI Engineering"
date: "2026-12-31"
author: "Ali Raza"
thumbnail: "/images/blog/a2a-protocol-guide.png"
---

Your support agent needs a refund decision from the billing system, which is run by another team as its own agent. Your research agent needs a specialist agent maintained by a partner company. Inside one codebase you would just call a function, but across teams and vendors there is no shared function to call — each agent hides its model, prompts, memory, and tools. The A2A protocol exists to make that conversation standard, so agents can discover each other and hand off work without a custom integration for every pair.

## What is the A2A protocol in AI?

A2A stands for Agent2Agent. It is an open protocol for communication between independent AI agents, originally introduced by Google and now developed as an open standard with its specification and documentation at [a2a-protocol.org](https://a2a-protocol.org/latest/). The core idea is opacity: agents collaborate as peers through a public contract, without exposing how they work internally. A client agent asks a remote agent to do something, tracks the work as a task, and receives results — it never sees the other agent's prompts, tools, or reasoning.

A2A deliberately reuses familiar web standards rather than inventing new transport. Communication runs over HTTP(S), with JSON-RPC 2.0 as the classic payload format, Server-Sent Events for streaming updates, and authentication declared up front so callers know how to prove who they are. If you have built or consumed a JSON API, the shape of an A2A integration will feel familiar. For background on what an agent is in the first place, see our [AI agents overview](/agents).

## Agent Cards: how agents discover each other

Discovery starts with the **Agent Card**, a JSON metadata document an agent publishes to describe itself. It declares the agent's name and description, its service endpoint, the skills it offers, supported capabilities such as streaming or push notifications, the input and output formats it accepts, and its authentication requirements. A client reads the card to decide whether this agent can do the job and how to talk to it securely.

Agent Cards are typically served from a well-known URL on the agent's domain, so a client that knows only the base URL can fetch the card with a plain HTTP GET. Cards can also be shared through registries or direct configuration inside an organisation. Think of the card as a machine-readable business card plus a menu: identity, skills, and the rules of engagement, all in one document. The [A2A key concepts guide](https://a2a-protocol.org/v0.2.6/topics/key-concepts/) walks through cards, tasks, and messages in the protocol's own terms.

## Tasks, messages, and artifacts

Once a client has chosen an agent, the interaction revolves around three objects.

A **message** is one turn of communication: a role (user or agent) and a list of parts, where each part can be text, a file, or structured data. Messages are how a client sends a request and how either side asks follow-up questions.

A **task** is a stateful unit of work created when fulfilling a request takes more than an instant reply. Each task has a unique ID and moves through a defined lifecycle — submitted, working, possibly input-required if the agent needs clarification, and finally completed, failed, or canceled. Because tasks are stateful, a client can poll for status, subscribe to streaming updates, or receive a push notification when a long job finishes, instead of holding a connection open and hoping.

An **artifact** is a tangible output produced during a task: a generated report, a structured quote, an image, a file. Artifacts are made of parts, just like messages, so results can mix text with data and files in one response.

A typical exchange looks like this: the client fetches the Agent Card, sends a message describing the goal, the remote agent opens a task and works on it (using its own model and tools internally), the client follows progress, and the task completes with artifacts. If the agent needs more information, the task pauses in input-required and the client answers with another message on the same task.

## A small example

Imagine a travel-planning agent delegating a hotel search to a specialist booking agent. The client first discovers the booking agent:

```http
GET https://booking.example.com/.well-known/agent-card.json
```

The card says the agent offers a `hotel_search` skill, supports streaming, and expects an OAuth bearer token. The client then sends a message asking for hotels in Berlin for specific dates, authenticated with that token. The booking agent creates a task, searches its inventory, and streams progress. Midway it needs the traveller's budget, so the task moves to input-required; the client replies with the budget in a follow-up message. The task completes with an artifact containing the shortlisted hotels as structured data, which the travel agent presents to the user.

Notice what never crossed the boundary: the booking agent's prompts, its database, its pricing logic. The client got a contract, a task to track, and a result. That separation is the point — each side can change its internals without breaking the other, as long as the card and the protocol stay honoured. Teams building the agents themselves often use a framework such as [LangGraph](/blog/langgraph-guide) internally, then expose the finished agent over A2A.

## A2A vs MCP: different boundaries

A2A is most often confused with MCP, the Model Context Protocol, but they solve different problems and are designed to be used together. The official [A2A and MCP comparison](https://a2a-protocol.org/dev/topics/a2a-and-mcp/) frames it by direction: MCP is vertical, deepening a single agent by connecting it to tools, APIs, and data; A2A is horizontal, connecting agents across team and organisational boundaries so they can collaborate as peers.

Concretely: when your agent queries a database, calls a calculator, or reads files, that is tool use — MCP territory, covered in our [MCP servers guide](/mcp-servers). When your agent delegates a whole job to another autonomous agent that plans, reasons, and uses its own tools, that is A2A territory. A realistic system uses both at once: a customer-facing agent delegates to supplier agents over A2A, while each of those agents uses MCP internally to reach its own systems. MCP connects an agent to its tools; A2A connects agents to each other.

## When should you use A2A?

Reach for A2A when the other side is genuinely an agent, not a function: it is owned by another team or vendor, it keeps state over a long interaction, it may ask clarifying questions, and you should not depend on its internals. Cross-department automation, partner integrations, and marketplaces of specialist agents are the natural fits.

Skip it when a plain API or an MCP tool call does the job. If the operation is a well-defined function with structured inputs and outputs, wrapping it as an agent adds ceremony without benefit. Likewise, inside a single application where you control every component, direct function calls or a framework's multi-agent patterns — compared in our [frameworks overview](/frameworks) — are simpler. A2A earns its place at organisational boundaries, not inside one codebase. Reusable know-how that a single agent loads, meanwhile, is the job of [agent skills](/skills), a different layer again.

## Frequently asked questions

### What does A2A stand for?

A2A stands for Agent2Agent. It is an open protocol that standardises how independent AI agents discover each other, exchange messages, manage shared tasks, and return results.

### What is an Agent Card?

An Agent Card is a JSON document an agent publishes to describe itself: identity, endpoint, skills, capabilities such as streaming, supported input and output formats, and authentication requirements. Clients read it before sending work.

### How is A2A different from MCP?

MCP connects an agent to tools, APIs, and data. A2A connects agents to other agents as peers. They are complementary: an agent can delegate over A2A while using MCP for its own tools.

### Does A2A require a specific framework?

No. A2A is framework-agnostic; agents built with LangGraph, CrewAI, Semantic Kernel, or custom code can all expose or consume A2A endpoints, because the protocol only standardises the conversation between them.

### How are long-running tasks handled?

Work is tracked as a task with a lifecycle (submitted, working, input-required, completed, failed, canceled). Clients can poll status, stream updates over Server-Sent Events, or receive push notifications, so long jobs do not need an open connection.

## Sources

- A2A Protocol documentation: https://a2a-protocol.org/latest/
- A2A Key Concepts: https://a2a-protocol.org/v0.2.6/topics/key-concepts/
- A2A and MCP comparison: https://a2a-protocol.org/dev/topics/a2a-and-mcp/
