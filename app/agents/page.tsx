import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: {
    absolute: 'AI Agents Explained: Types, Examples, and How They Work | DevAgentic',
  },
  description:
    'What AI agents are, the main types developers build, and how agents use tools, memory, and planning — with practical examples and guides.',
  alternates: { canonical: '/agents' },
};

const agentTypes = [
  {
    name: 'Coding agents',
    description:
      'Agents that read a repository, edit files, run tests, and iterate on failures. They are the most mature agent category today because code gives fast, objective feedback: tests pass or they do not. Good coding agents work in small steps, show their diffs, and ask before destructive commands.',
  },
  {
    name: 'Research agents',
    description:
      'Agents that search the web, read sources, and synthesize an answer with citations. Their hard problems are source quality and honesty: a research agent must show where claims came from and say when evidence is thin.',
  },
  {
    name: 'Support and operations agents',
    description:
      'Agents connected to tickets, docs, and internal APIs that resolve routine requests and escalate the rest. They need tight tool permissions and clear handoff rules more than clever prompting.',
  },
  {
    name: 'Data agents',
    description:
      'Agents that query databases and produce analysis. Scoped, read-only database access and fixed metric definitions matter more than model size; a data agent with write access to production is an incident waiting to happen.',
  },
  {
    name: 'Browser and computer-use agents',
    description:
      'Agents that drive a real browser or desktop: navigating, clicking, and filling forms. Powerful for testing and legacy systems without APIs, and the category that most needs confirmation prompts, because it can act inside logged-in sessions.',
  },
  {
    name: 'Multi-agent systems',
    description:
      'Several specialized agents coordinated by an orchestrator: one plans, others research, write, or review. Multi-agent design helps when tasks genuinely split into roles with different tools or context, and hurts when it adds coordination cost to a job one agent could finish.',
  },
];

const faqs = [
  {
    question: 'What is an AI agent?',
    answer:
      'An AI agent is software that pursues a goal by looping: perceive the current state, decide an action with a language model, call a tool or API, and use the result to decide the next step. Unlike a single prompt-response, an agent can complete multi-step tasks with limited supervision.',
  },
  {
    question: 'What is the difference between an AI agent and a chatbot?',
    answer:
      'A chatbot mainly replies to messages. An agent also acts: it can search, run code, query databases, and call APIs through tools, checking its own progress against the goal as it goes.',
  },
  {
    question: 'What tools do AI agents use?',
    answer:
      'Agents use tools such as web search, code execution, file access, databases, and external APIs. The Model Context Protocol (MCP) is a common way to expose those tools to an agent through standard servers.',
  },
  {
    question: 'Do AI agents need a framework?',
    answer:
      'No — a simple agent loop can be written directly against a model API. Frameworks help when you need state management, retries, human approval steps, or multi-agent coordination, at the cost of extra abstraction to learn.',
  },
  {
    question: 'How do I keep an agent safe?',
    answer:
      'Scope its tools narrowly, require approval for irreversible actions, cap steps and spend, log every tool call, and test it on failure cases — bad inputs, tool errors, and ambiguous goals — not just the happy path.',
  },
];

export default function AgentsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <header className="mb-10">
        <h1 className="mb-4 text-4xl font-extrabold text-slate-900">AI Agents Explained</h1>
        <p className="text-xl leading-relaxed text-slate-600">
          An AI agent is a system that uses a language model to decide what to do next: it reads a
          goal, picks tools, acts, observes the result, and repeats until the task is done. This
          page collects the main kinds of agents developers build — coding agents, research agents,
          support agents, and multi-agent systems — and explains how each one works. If you are new
          to the idea, start with our introduction to{' '}
          <Link href="/blog/what-are-ai-agents">what AI agents are</Link>; if you are choosing a
          stack, pair this page with our <Link href="/frameworks">frameworks overview</Link>; if
          you are connecting tools, start with the <Link href="/mcp-servers">MCP servers list</Link>.
        </p>
      </header>

      <div className="space-y-10">
        <section>
          <h2 className="mb-3 text-2xl font-bold text-slate-900">How an agent works: the loop</h2>
          <p className="leading-relaxed text-slate-700">
            Every agent runs some version of the same loop. It perceives the current state (the
            goal, the conversation, tool results so far), decides the next action with a language
            model, calls a tool or API, and uses the result to decide the step after that. Around
            that loop sit the parts that make agents reliable or fragile: tools that define what
            the agent can touch, memory that carries context between steps and sessions, planning
            that breaks a goal into checkable steps, and guardrails — approvals, budgets, and stop
            conditions — that keep a looping system from spending or acting without limit.
          </p>
        </section>

        <section>
          <h2 className="mb-5 text-2xl font-bold text-slate-900">
            Types of AI agents developers build
          </h2>
          <div className="grid gap-5 md:grid-cols-2">
            {agentTypes.map((agent) => (
              <article
                key={agent.name}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <h3 className="mb-2 text-lg font-bold text-slate-900">{agent.name} —</h3>
                <p className="leading-relaxed text-slate-700">
                  {agent.description}
                  {agent.name === 'Multi-agent systems' && (
                    <>
                      {' '}Our guide to <Link href="/blog/designing-multi-agent-systems">designing multi-agent systems</Link> covers when the split is worth it. For agent-to-agent communication, read the <Link href="/blog/a2a-protocol-guide">A2A protocol guide</Link>.
                    </>
                  )}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-2xl font-bold text-slate-900">Tools, skills, and memory</h2>
          <p className="leading-relaxed text-slate-700">
            An agent is only as capable as what it can reach. Tools — exposed through APIs or
            standard servers such as <Link href="/mcp-servers">MCP servers</Link> — define its
            actions. <Link href="/skills">Skills</Link> package reusable know-how for specific
            jobs, so the agent follows your process instead of improvising. Memory, from
            conversation history to stored facts, decides what it remembers between steps and
            sessions. Most agent failures are failures of these three layers — wrong tool, missing
            skill, polluted memory — not of the model itself.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-2xl font-bold text-slate-900">Building your first agent</h2>
          <p className="leading-relaxed text-slate-700">
            Start smaller than you think: one goal, two or three tools, a step limit, and a human
            approval point before anything irreversible. Log every tool call so you can debug
            behaviour instead of guessing. Add memory, planning, or extra agents only when a
            measured failure demands it. Whether you write the loop yourself or adopt a framework,
            the design questions are the same — which is why our{' '}
            <Link href="/frameworks">frameworks comparison</Link> focuses on state, reliability,
            and control rather than feature lists.
          </p>
        </section>

        <section>
          <h2 className="mb-4 text-2xl font-bold text-slate-900">Frequently asked questions</h2>
          <div className="space-y-5">
            {faqs.map((faq) => (
              <article key={faq.question} className="rounded-xl border border-slate-200 bg-white p-5">
                <h3 className="mb-2 text-lg font-semibold text-slate-900">{faq.question}</h3>
                <p className="leading-relaxed text-slate-700">{faq.answer}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
