---
title: "LangGraph Explained: Build Stateful AI Agents with Graphs"
slug: "langgraph-guide"
description: "LangGraph models an AI agent as a graph of state, nodes, and edges. Learn how it works, see a complete Python example, and decide when to use it instead of plain LangChain chains."
category: "AI Engineering"
date: "2026-12-31"
author: "Ali Raza"
thumbnail: "/images/blog/langgraph-guide.png"
---

Most agent demos work until the workflow needs to loop. The model calls a tool, checks the result, decides it needs another tool, asks a human to approve a risky step, and resumes an hour later exactly where it stopped. A straight-line chain struggles with all of that. LangGraph, the open-source orchestration framework from the LangChain team, exists for precisely this shape of problem: it models your agent as a graph you control, with explicit state, branching, loops, and persistence built in.

## What is LangGraph?

LangGraph is a low-level framework and runtime for building stateful, long-running AI agents. Instead of hiding control flow inside a prebuilt agent loop, you define the workflow yourself as a graph: steps that do work, connections that decide what runs next, and a shared state object that carries data between steps. The official documentation describes the Graph API in one line — agent workflows defined as a graph of state, nodes, and edges — and that mental model is genuinely all you need to start. You can read the [Graph API control-flow guide](https://docs.langchain.com/oss/python/langgraph/graph-api-control-flow) for the full reference.

Because the graph is explicit, behaviour that is awkward in a chain becomes ordinary: retry a step when validation fails, route to different specialists based on intent, pause for approval before sending an email, or run independent research steps in parallel and merge the results. This is why LangGraph shows up so often in production agent systems, and why it sits alongside the other options in our [AI agent frameworks comparison](/frameworks).

## The three building blocks: state, nodes, edges

**State** is the shared snapshot of your application. It is usually a typed schema — a Python `TypedDict` or a Pydantic model — with named fields such as `messages`, `draft`, or `approved`. Every step reads the current state and returns only the fields it wants to change. How those changes merge is controlled by reducers: by default a returned value overwrites the field, but a reducer such as `add_messages` appends instead, which is how chat history accumulates turn after turn.

**Nodes** are the steps that do work. A node is an ordinary Python function (sync or async) that receives the state and returns a partial update. Inside a node you might call an LLM, run a tool, query a database, or execute plain business logic. Nodes do not decide what happens next; they just do their job and hand back state updates.

**Edges** decide what runs next. A normal edge always goes from one node to the same next node. A conditional edge runs a routing function over the current state and picks the next node at runtime — this is where branching and loops come from. Two special nodes, `START` and `END`, mark where execution enters and leaves the graph.

A useful summary from the docs: nodes do the work, edges decide what runs next. Keeping those two concerns separate is what makes a LangGraph workflow easy to draw, test, and debug compared with a long prompt-driven loop.

## A complete example

Here is a small but real graph: a support agent that drafts a reply, checks whether the draft mentions a refund, and routes refund cases to a human-review node instead of sending automatically.

```python
from typing import TypedDict
from langgraph.graph import StateGraph, START, END


class SupportState(TypedDict):
    ticket: str
    draft: str
    needs_review: bool


def draft_reply(state: SupportState) -> dict:
    # In a real app, call your LLM here.
    text = f"Thanks for writing in about: {state['ticket']}"
    return {"draft": text, "needs_review": "refund" in state["ticket"].lower()}


def human_review(state: SupportState) -> dict:
    # Pause point: a person approves or edits the draft.
    return {"draft": state["draft"] + " [reviewed]"}


def send_reply(state: SupportState) -> dict:
    print("Sending:", state["draft"])
    return {}


def route(state: SupportState) -> str:
    return "human_review" if state["needs_review"] else "send_reply"


builder = StateGraph(SupportState)
builder.add_node("draft_reply", draft_reply)
builder.add_node("human_review", human_review)
builder.add_node("send_reply", send_reply)

builder.add_edge(START, "draft_reply")
builder.add_conditional_edges("draft_reply", route)
builder.add_edge("human_review", "send_reply")
builder.add_edge("send_reply", END)

graph = builder.compile()
result = graph.invoke({"ticket": "I want a refund", "draft": "", "needs_review": False})
print(result)
```

Notice what is not here: no framework magic deciding the flow. You can point at every transition and explain why it exists. Swap the placeholder in `draft_reply` for a model call, add a tool node, and the structure stays the same as the agent grows. If your agent needs external tools, those nodes are a natural place to connect [MCP servers](/mcp-servers), so each tool integration stays a small, testable step.

## Persistence, memory, and human-in-the-loop

The feature that separates LangGraph from a hand-rolled `while` loop is checkpointing. When you compile a graph with a checkpointer, LangGraph saves a snapshot of the state at each step, organised into threads. Each conversation or job gets a `thread_id`, and its state survives process restarts. The [checkpointers documentation](https://docs.langchain.com/oss/python/langgraph/checkpointers) explains how snapshots, threads, and resume work in detail.

Checkpointing unlocks three things production agents need. First, **memory**: a follow-up message on the same thread continues with the previous state instead of starting cold. Second, **human-in-the-loop**: the graph can interrupt before a sensitive node, wait minutes or days for a person to approve or edit the state, and then resume exactly where it paused — the pattern behind the review node in the example above. Third, **fault tolerance and debugging**: if a node fails mid-run, completed steps are not repeated on resume, and saved snapshots let you inspect or replay earlier states to understand what the agent did.

For local experiments an in-memory checkpointer is enough; for production you would use a database-backed one such as Postgres or SQLite, depending on your deployment.

## LangGraph vs LangChain: when to use which

LangChain and LangGraph come from the same team but solve different layers of the problem. LangChain provides building blocks — model integrations, prompts, retrievers, tools, and prebuilt agent patterns — optimised for getting a straightforward LLM application running quickly. LangGraph provides control: explicit state, branching, loops, persistence, and human oversight for workflows where the path is not a straight line.

A practical rule: if your flow is "prompt in, answer out" or a fixed sequence of steps, plain LangChain (or even direct API calls) is simpler and you should use it. Reach for LangGraph when you need any of the following: cycles (retry, reflect, re-plan), conditional routing between specialists, long-running tasks that pause and resume, human approval gates, or state you must inspect and audit. Many real systems use both — LangChain components inside LangGraph nodes. Our [frameworks overview](/frameworks) compares LangGraph with alternatives such as CrewAI and the OpenAI Agents SDK if you are still choosing.

## Where LangGraph fits in an agent stack

It helps to see LangGraph as one layer among several. A framework like LangGraph builds and runs the agent. [Agent skills](/skills) package reusable know-how the agent can load. MCP connects the agent to tools and data. And when agents built by different teams need to delegate work to each other, a protocol such as A2A handles that conversation — see our [A2A protocol guide](/blog/a2a-protocol-guide). If you are new to the vocabulary, start with our [AI agents overview](/agents) and come back here when you are ready to build.

## Frequently asked questions

### Is LangGraph only for LangChain users?

No. LangGraph is a standalone library; nodes are plain functions, so you can call any model provider or your own code inside them. Using LangChain components inside nodes is common but optional.

### What language does LangGraph support?

LangGraph is available for Python and JavaScript/TypeScript, with the same state, nodes, and edges model in both. The example in this guide uses Python, which is where most production agent work happens today.

### How is state updated between nodes?

Each node returns a dictionary of the fields it changed. LangGraph merges those updates into the shared state using reducers — overwrite by default, or append for fields such as message history when you configure an append reducer.

### Does LangGraph support human approval steps?

Yes. With a checkpointer configured, a graph can interrupt execution, save its state, and wait for a human decision before resuming. This is the standard pattern for approving emails, payments, or destructive tool calls.

### When is LangGraph overkill?

For a single prompt-response call, a simple retrieval pipeline, or a fixed linear chain with no branching or memory, LangGraph adds structure you do not need. Start simple and adopt it when control flow becomes the hard part.

## Sources

- LangChain Docs, Graph API control flow: https://docs.langchain.com/oss/python/langgraph/graph-api-control-flow
- LangChain Docs, Checkpointers: https://docs.langchain.com/oss/python/langgraph/checkpointers
