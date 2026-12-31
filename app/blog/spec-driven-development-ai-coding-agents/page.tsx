import type { Metadata } from 'next';
import Link from 'next/link';
import ArticleShell from '@/components/ArticleShell';
import { getArticle } from '@/lib/articles';

const article = getArticle('spec-driven-development-ai-coding-agents')!;

export const metadata: Metadata = {
  title: article.title,
  description: article.description,
  authors: [{ name: article.author, url: '/author/ali-raza' }],
  alternates: { canonical: article.path },
  openGraph: {
    title: article.title,
    description: article.description,
    type: 'article',
    publishedTime: article.publishedAt,
    modifiedTime: article.updatedAt,
    authors: [article.author],
    images: ['/opengraph-image'],
  },
};

export default function SpecDrivenDevelopmentArticle() {
  return (
    <ArticleShell article={article}>
      <div className="mb-10 rounded-xl border border-blue-100 bg-blue-50 p-5 text-slate-700">
        <strong className="text-blue-700">TL;DR — </strong>
        Give an AI coding agent a compact contract before asking it to edit code: the user
        problem, constraints, acceptance checks, and files or systems it should avoid. Use that
        contract to make a plan, implement one small slice, and verify the result. A specification
        is useful when it reduces uncertainty; it is not a reason to document every obvious change.
      </div>

      <div className="prose prose-lg prose-slate max-w-none prose-headings:font-bold prose-a:text-blue-600 prose-pre:bg-slate-900 prose-pre:text-slate-50">
        <h2>Why a one-line prompt is a weak engineering contract</h2>
        <p>
          “Add search to the dashboard” sounds clear until an agent has to decide what search
          means. Should it match names, IDs, or descriptions? Is matching case-sensitive? Does it
          filter the current page or query the server? What should an empty result look like?
          A person might ask follow-up questions; a coding agent may instead pick an arbitrary
          interpretation and confidently implement it.
        </p>
        <p>
          The problem is not that every coding task needs a long design document. It is that
          unstated decisions become hidden assumptions. A short, reviewable specification makes
          important decisions visible before they turn into code. It also gives reviewers
          something more concrete than “the agent says it is done” to compare against.
        </p>

        <h2>Start with the behavior, not a file list</h2>
        <p>
          Begin by describing who needs the change and what should become possible. Then define
          observable outcomes. A good acceptance criterion can be checked by a person, a test, or
          both; “make search better” cannot. Keep implementation details out unless they are real
          constraints, such as a required API contract or a component boundary that must remain
          server-rendered.
        </p>
        <pre><code>{`Feature: Search the saved projects list

User outcome:
  A project owner can find a saved project by its name.

Acceptance criteria:
  - Matching ignores letter case.
  - Leading and trailing spaces in the query are ignored.
  - An empty query shows the full list.
  - No matches show an explicit empty state.
  - Search does not change or delete saved projects.

Out of scope:
  - Searching project descriptions or remote records.
  - Adding a new search service.`}</code></pre>
        <p>
          This is deliberately small. It clarifies scope without prescribing a specific hook,
          state library, or component structure. If a team has a required approach, add it as a
          constraint and explain why it matters.
        </p>

        <h2>Give the agent the context it cannot infer</h2>
        <p>
          A specification is only part of the task. The agent also needs to find the project’s
          conventions: where the list comes from, how empty states are presented, which tests
          cover the feature, and whether the app uses server or client components at that
          boundary. Useful context is specific and local. Point to the relevant route, model,
          test, or documentation rather than pasting the entire repository into a prompt.
        </p>
        <p>
          Keep durable rules in repository instructions and task-specific facts in the task
          description. For example, “run the existing unit tests and do not add a dependency”
          belongs in the task if it is specific to this change; naming conventions or security
          requirements can be maintained as project guidance. Repositories evolve, so periodically
          check that persistent instructions still match the code.
        </p>

        <h2>Anchor the request in the project’s current behavior</h2>
        <p>
          Before describing a new behavior, establish what happens today. Ask the agent to find
          the relevant route, component, data source, and tests, then summarize the current
          behavior with file references. This is a useful discovery step because a feature request
          may be based on an outdated assumption. It also discourages the agent from creating a
          second implementation when a suitable helper already exists.
        </p>
        <p>
          For the project-search example, the current list might already be filtered by an owner
          selector. The contract should say whether name search composes with that filter, how
          clearing search restores the current filtered list, and whether the empty state means
          “no projects exist” or “nothing matches.” Those distinctions affect the behavior a user
          sees, even though they may not be obvious from the phrase “add search.”
        </p>

        <h2>Turn the contract into a bounded plan</h2>
        <p>
          Before coding, ask the agent to identify the likely components and tests it will touch.
          A plan is particularly useful when the task crosses a UI, an API, and stored data. It
          exposes a misunderstanding early and makes it easier to split work into independently
          reviewable changes. For a one-line copy edit, the same ceremony may cost more than it
          saves.
        </p>
        <p>
          Keep the implementation sequence small: locate the existing behavior, make one
          cohesive change, run the focused check, and inspect the diff. If the agent discovers
          that the specification conflicts with existing behavior, pause and revise the contract
          instead of letting it silently expand the scope.
        </p>

        <h2>Make acceptance criteria verifiable</h2>
        <p>
          A criterion such as “works on mobile” needs a viewport and a concrete expectation.
          “A query with no results displays the message ‘No projects found’ at 375 pixels wide”
          can be checked. For API work, specify response shape, status codes, and failure
          behavior. For data changes, describe compatibility and migration expectations. Prefer
          assertions about behavior over assertions about the exact files the agent must edit.
        </p>
        <p>
          Tests should cover both the requested path and the boundaries that could regress:
          blank input, mixed-case input, empty results, authorization, and error handling as
          appropriate. The agent should run the smallest useful test first, then the broader
          project check if the change warrants it. A green test suite cannot prove every
          requirement, so compare the implementation and user-facing behavior to the written
          acceptance criteria as well.
        </p>

        <h2>Review the diff, not just the summary</h2>
        <p>
          Ask for a concise report of files changed, checks run, and anything not verified. Then
          inspect the actual diff for unrelated edits, new dependencies, accidental secret
          exposure, and success-shaped fallbacks. Treat generated code as a proposal. A clean
          summary is useful for navigation, but it is not evidence that the implementation is
          correct.
        </p>
        <p>
          The final review can follow a simple traceability loop: take each acceptance criterion,
          identify the code or test that addresses it, and note any criterion that still needs a
          manual check. That gives the human reviewer a focused job and gives the agent a clear
          definition of “finished.”
        </p>
        <p>
          If an acceptance criterion has no matching implementation or verification, treat that
          as an open item rather than assuming it is covered by the overall test result. If the
          implementation adds behavior that has no criterion, ask whether the scope should
          change. This small reconciliation step helps prevent both missing requirements and
          convenient-but-unrequested extras.
        </p>

        <h2>When this approach helps—and when it does not</h2>
        <p>
          A written contract pays off when the task is ambiguous, has meaningful edge cases,
          spans several modules, changes an API, or carries a security or data risk. For a tiny,
          reversible change, a short prompt plus a focused test may be enough. Over-documenting
          can slow work down and can lock in a solution before the problem is understood.
        </p>
        <p>
          Spec-driven development is not a guarantee that an agent will obey the specification.
          It is a way to make intent, boundaries, and evidence easier to inspect. In late 2026,
          industry guidance is increasingly discussing the broader “harness” around coding
          agents—context, standards, and guardrails—not just model selection. A practical starting
          point is still modest: define what done means, then verify it.
        </p>

        <h2>A quick checklist</h2>
        <ul>
          <li>Describe the user outcome and the problem, not only the requested code.</li>
          <li>List acceptance criteria that can be observed or tested.</li>
          <li>State important constraints and explicit non-goals.</li>
          <li>Point to relevant code and project conventions.</li>
          <li>Ask for a bounded plan when the work crosses meaningful boundaries.</li>
          <li>Run focused checks and inspect the full diff before accepting the change.</li>
        </ul>

        <h2>Frequently asked questions</h2>
        <h3>What are agent skills?</h3>
        <p>
          Agent skills are reusable instruction packages that teach an AI agent how to perform a
          specific task — a workflow, a coding convention, or a tool&apos;s usage — so the
          behaviour is consistent across sessions instead of re-prompted each time.
        </p>

        <h3>Where can I find agent skills to install?</h3>
        <p>
          Skills are shared in marketplaces, GitHub repositories, and curated pages. Our agent
          skills page collects reusable skills by task; read any skill before installing it,
          since it may instruct an agent to run commands.
        </p>

        <h3>How do agent skills differ from MCP servers?</h3>
        <p>
          A skill tells the agent <em>how</em> to do a job; an MCP server gives the agent
          <em>tools</em> to do it with. They combine well: a skill can describe the workflow while
          MCP servers provide the file, database, or API access it needs.
        </p>

        <h3>Can I write my own agent skill?</h3>
        <p>
          Yes. Start with one narrow task, write clear trigger conditions and steps, add examples,
          then test it on real work and refine where the agent drifts.
        </p>

        <p><Link href="/skills">reusable agent skills</Link></p>

        <h2>References</h2>
        <ul>
          <li>
            <a href="https://github.github.com/spec-kit/" target="_blank" rel="noopener noreferrer">
              GitHub Spec Kit documentation
            </a>
          </li>
          <li>
            <a href="https://www.gartner.com/en/newsroom/press-releases/2026-11-18-gartner-identifies-the-top-strategic-technology-trends-in-software-engineering-for-2026-and-beyond" target="_blank" rel="noopener noreferrer">
              Gartner: strategic technology trends in software engineering for 2026
            </a>
          </li>
        </ul>
      </div>
    </ArticleShell>
  );
}
