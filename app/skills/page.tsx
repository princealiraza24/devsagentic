import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: {
    absolute: 'AI Agent Skills: Reusable Skills for Coding and AI Agents | DevAgentic',
  },
  description:
    'Browse reusable AI agent skills — packaged instructions and workflows that teach coding agents and AI assistants how to do specific tasks well.',
  alternates: { canonical: '/skills' },
};

const skillCategories = [
  {
    name: 'Code review skills',
    description:
      'Teach the agent your review standards: what to check first, how to phrase findings by severity, and which patterns your team bans. The skill turns a generic "review this" into a consistent, project-aware review.',
  },
  {
    name: 'Testing skills',
    description:
      'Capture how your project writes tests: framework, naming, fixtures, what to mock and what never to mock. The agent then produces tests that match the codebase instead of inventing a new style each time.',
  },
  {
    name: 'Debugging skills',
    description:
      'Encode a debugging workflow: reproduce first, read the actual error, form one hypothesis, change one thing. A debugging skill stops the agent from shotgun-editing code until something passes.',
  },
  {
    name: 'API and library skills',
    description:
      'Package the correct way to use a specific API or library version, with current examples. This is where skills shine against model memory, because the skill carries the up-to-date details the model may not have trained on.',
  },
  {
    name: 'Documentation skills',
    description:
      'Define your docs voice, structure, and what every page must include, so generated documentation reads like one author wrote it.',
  },
  {
    name: 'Refactoring skills',
    description:
      'State the rules for safe refactors in your codebase: small steps, tests before and after, no behaviour change mixed with cleanup.',
  },
  {
    name: 'Security review skills',
    description:
      'A checklist skill for auth, input validation, secrets handling, and dependency risk, applied the same way on every change.',
  },
  {
    name: 'Data and analysis skills',
    description:
      'Teach the agent your schemas, metric definitions, and chart conventions so analysis answers are consistent and auditable.',
  },
];

const faqs = [
  {
    question: 'What is an AI agent skill?',
    answer:
      'An agent skill is a packaged set of instructions — often a markdown file with examples and rules — that an AI agent loads when a task matches. It captures how a job should be done so you do not have to repeat the same prompt and corrections in every session.',
  },
  {
    question: 'How is a skill different from a prompt?',
    answer:
      'A prompt is a one-off instruction for a single conversation. A skill is reusable: it lives with your project or agent setup, triggers when relevant, and can include reference files and scripts, not just text.',
  },
  {
    question: 'Where do I find agent skills?',
    answer:
      'Skills are shared through marketplaces, GitHub repositories, and pages like this one. Wherever you get a skill, read it before installing — a skill can instruct an agent to run commands, so treat it like code, not like a blog post.',
  },
  {
    question: 'How do I write a good agent skill?',
    answer:
      'Keep it narrow and concrete: one job, clear trigger conditions, short step-by-step instructions, and examples of good output. Test it on a real task and tighten the wording where the agent goes wrong.',
  },
  {
    question: 'Do skills work with any agent?',
    answer:
      'Skill formats vary by tool, but the core idea — a description for routing plus instructions and examples — transfers across coding agents and agent frameworks. You may need to adapt the file layout and metadata to your tool.',
  },
];

export default function SkillsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <header className="mb-10">
        <h1 className="mb-4 text-4xl font-extrabold text-slate-900">AI Agent Skills</h1>
        <p className="text-xl leading-relaxed text-slate-600">
          Agent skills are reusable packages of instructions, examples, and sometimes scripts
          that teach an AI agent how to do a specific job — reviewing code, writing tests, working
          with a particular API, or following your team&apos;s conventions. Think of this page as a
          small agent skills marketplace: browse skill categories by task, see what each kind of
          skill contains, and learn how to add or write the ones that match your workflow. A good
          skill is narrow, testable, and clear about when it should trigger, so the agent uses it
          at the right moment instead of guessing. Skills pair naturally with tools: a skill
          teaches the agent <em>how</em> to work, while{' '}
          <Link href="/mcp-servers">MCP servers</Link> give it <em>what</em> to work with.
        </p>
      </header>

      <div className="space-y-10">
        <section>
          <h2 className="mb-3 text-2xl font-bold text-slate-900">What an agent skill contains</h2>
          <p className="leading-relaxed text-slate-700">
            A typical skill is a folder or markdown file with four parts: a name and a short
            description the agent uses to decide when the skill applies, step-by-step instructions
            for the job, examples of good output, and optionally reference files or scripts the
            agent can run. Because the description is what triggers the skill, writing it
            precisely — the task, the inputs, the situations where it should <em>not</em> trigger
            — matters as much as the instructions themselves.
          </p>
        </section>

        <section>
          <h2 className="mb-5 text-2xl font-bold text-slate-900">
            Skill categories developers actually use
          </h2>
          <div className="grid gap-5 md:grid-cols-2">
            {skillCategories.map((category) => (
              <article
                key={category.name}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <h3 className="mb-2 text-lg font-bold text-slate-900">{category.name} —</h3>
                <p className="leading-relaxed text-slate-700">{category.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-2xl font-bold text-slate-900">How to write a good agent skill</h2>
          <p className="leading-relaxed text-slate-700">
            Keep it narrow and concrete: one job, clear trigger conditions, short step-by-step
            instructions, and examples of good output. Write the description for the agent&apos;s
            routing decision, not for marketing. Test the skill on a real task, watch where the
            agent goes wrong, and tighten the wording there instead of adding more rules
            everywhere. Version skills with your project, review changes like code, and delete
            skills nobody triggers — a large, stale skill library makes routing worse, not better.
            For a worked example of structuring agent work with clear specs, see our guide to{' '}
            <Link href="/blog/spec-driven-development-ai-coding-agents">
              spec-driven development for AI coding agents
            </Link>.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-2xl font-bold text-slate-900">Installing skills safely</h2>
          <p className="leading-relaxed text-slate-700">
            Skills are shared through marketplaces, GitHub repositories, and team repos. Wherever
            you get a skill, read it before installing — a skill can instruct an agent to run
            commands, call APIs, or send data, so treat it like code, not like a blog post. Check
            who published it, what scripts it includes, and what permissions it assumes. Start
            with skills from sources you trust, keep them in version control, and review updates
            before accepting them. The same caution applies to the tools skills drive: connect
            agents through <Link href="/mcp-servers">scoped MCP servers</Link> rather than broad
            credentials.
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
