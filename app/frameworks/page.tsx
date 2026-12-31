import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: {
    absolute: 'AI Agent Frameworks Compared: LangGraph and Alternatives | DevAgentic',
  },
  description:
    'Compare AI agent frameworks for building LLM applications — state, tools, multi-agent support, and when a framework helps versus plain code.',
  alternates: { canonical: '/frameworks' },
};

const frameworks = [
  {
    name: 'LangGraph',
    description:
      'Models an agent as a graph of nodes and edges with explicit state, checkpoints, and human-in-the-loop interrupts. It suits stateful, branching workflows that need control and persistence, and it is the common choice when "the agent sometimes does the wrong step" is not acceptable.',
  },
  {
    name: 'LangChain',
    description:
      'The broad toolkit LangGraph grew out of: model integrations, retrievers, chains, and a large ecosystem. Useful for RAG pipelines and prototyping across providers; for complex agent control flow, most teams now reach for LangGraph on top of it.',
  },
  {
    name: 'CrewAI',
    description:
      'Organizes work as a crew of role-based agents with tasks, which maps well to content and research workflows where roles are natural. Simpler to start than graph-based tools; less precise when you need strict state control.',
  },
  {
    name: 'AutoGen',
    description:
      "Microsoft's framework for conversational multi-agent systems, where agents solve problems by messaging each other. A research-grade option for agent-to-agent patterns; check the current maintenance status of the specific package you adopt, as the project has evolved over time.",
  },
  {
    name: 'OpenAI Agents SDK',
    description:
      "OpenAI's lightweight SDK for agents with tools, handoffs between agents, and guardrails, built around OpenAI models. A clean fit if you are already on OpenAI's API and want a small, official abstraction instead of a large framework.",
  },
  {
    name: 'LlamaIndex',
    description:
      'Focused on data: connecting LLMs to your documents and databases with indexing, retrieval, and query engines, plus agent workflows on top. Strong when the hard part is retrieval quality rather than orchestration.',
  },
  {
    name: 'Semantic Kernel',
    description:
      "Microsoft's SDK for integrating models into applications, with plugins, planners, and strong .NET and enterprise support. Worth a look for teams building in the Microsoft ecosystem.",
  },
  {
    name: 'Pydantic AI',
    description:
      'A Python framework that leans on typed, validated outputs and dependency injection, from the team behind Pydantic. Appealing when structured, type-safe agent code matters more than a huge integration list.',
  },
];

const faqs = [
  {
    question: 'What is an AI agent framework?',
    answer:
      'An agent framework is a library that structures how an LLM application runs: how state is stored, how tools are called, how errors and retries are handled, and how multiple agents or steps are coordinated.',
  },
  {
    question: 'Which framework is best for building AI agents?',
    answer:
      'It depends on the workflow. LangGraph suits stateful, branching agents that need control and persistence. Role-based tools like CrewAI suit content and research crews. Simpler tool-calling loops suit small, linear tasks. Choose based on your state and reliability needs, not popularity alone.',
  },
  {
    question: 'Do I need LangGraph to build an agent?',
    answer:
      'No. Many production agents are plain code calling a model API with a tool loop. LangGraph helps when the flow has branches, cycles, checkpoints, or human-in-the-loop approval that would be painful to hand-roll.',
  },
  {
    question: 'What should I check before adopting a framework?',
    answer:
      'Look at maintenance activity, documentation quality, how it handles state and streaming, observability support, and how hard it is to drop down to plain code when the abstraction gets in the way.',
  },
  {
    question: 'Can I switch frameworks later?',
    answer:
      "Usually, if you keep your tools, prompts, and business logic outside the framework's abstractions. The more framework-specific objects leak into your core code, the more a switch costs — another reason to start simple.",
  },
];

export default function FrameworksPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <header className="mb-10">
        <h1 className="mb-4 text-4xl font-extrabold text-slate-900">
          AI Agent Frameworks Compared
        </h1>
        <p className="text-xl leading-relaxed text-slate-600">
          AI agent frameworks give you the plumbing around a language model: state, tool calling,
          retries, memory, and ways to coordinate multiple agents. This page compares the
          frameworks developers reach for most — including LangGraph for stateful, graph-based
          agents — and explains when each one earns its complexity. If your agent is a single loop
          with two tools, plain code against the model API is often simpler; frameworks pay off
          when workflows branch, pause for human approval, or need to resume after failure. New to
          agents themselves? Read our overview of <Link href="/agents">AI agents</Link> first,
          then come back to choose a stack.
        </p>
      </header>

      <div className="space-y-10">
        <section>
          <h2 className="mb-3 text-2xl font-bold text-slate-900">What a framework actually gives you</h2>
          <p className="leading-relaxed text-slate-700">
            Strip away the marketing and a framework provides five things: a way to model state as
            the agent runs, a tool-calling loop with error handling, persistence so a run can
            pause and resume, coordination patterns for multiple agents or steps, and observability
            hooks so you can trace what happened. Judge every framework below on those five, plus
            maintenance activity and how hard it is to drop down to plain code when the abstraction
            gets in the way.
          </p>
        </section>

        <section>
          <h2 className="mb-5 text-2xl font-bold text-slate-900">The main frameworks</h2>
          <div className="grid gap-5 md:grid-cols-2">
            {frameworks.map((framework) => (
              <article
                key={framework.name}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <h3 className="mb-2 text-lg font-bold text-slate-900">{framework.name} —</h3>
                <p className="leading-relaxed text-slate-700">{framework.description}</p>
                {framework.name === 'LangGraph' && (
                  <p className="mt-3 text-sm font-semibold text-blue-600 hover:underline">
                    <Link href="/blog/langgraph-guide">Read the LangGraph guide</Link>
                  </p>
                )}
              </article>
            ))}
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-2xl font-bold text-slate-900">Framework or plain code?</h2>
          <p className="leading-relaxed text-slate-700">
            Write plain code when the flow is linear, the tools are few, and you want full
            visibility into every call — many production agents are exactly this. Adopt a
            framework when you hit a concrete wall: state that must survive restarts, branches and
            cycles that are painful to hand-roll, human approval mid-run, or several agents that
            need coordination. Our guide to{' '}
            <Link href="/blog/designing-multi-agent-systems">designing multi-agent systems</Link>{' '}
            walks through that decision with real patterns, and whatever you choose, the tools
            your agent calls still need the same care — connect them through{' '}
            <Link href="/mcp-servers">scoped MCP servers</Link> and teach repeatable jobs with{' '}
            <Link href="/skills">agent skills</Link>.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-2xl font-bold text-slate-900">How to evaluate before you commit</h2>
          <p className="leading-relaxed text-slate-700">
            Build the same small agent — one real task, two tools, one failure case — in your top
            two candidates. Compare how state is represented, how errors surface, how you would
            add a human approval step, and how readable the trace is when something goes wrong.
            Check release activity and documentation quality, and confirm you can call the model
            API directly from inside the framework when you need to. A framework you can escape
            from is a framework you can adopt safely.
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
