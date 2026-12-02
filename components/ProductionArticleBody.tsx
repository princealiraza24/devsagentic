import Image from 'next/image';
import type { ReactNode } from 'react';

type ArticleSection = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  code?: string;
  table?: { headers: string[]; rows: string[][] };
};

type DiagramStep = { title: string; detail: string };

type ProductionArticle = {
  takeaway: string;
  diagramCaption: string;
  diagramSteps: DiagramStep[];
  imageAlt: string;
  imageCaption: string;
  sections: ArticleSection[];
  faqs: { question: string; answer: string }[];
  references: { title: string; url: string }[];
  related: { title: string; href: string }[];
};

const productionArticles: Record<string, ProductionArticle> = {
  'harness-engineering-for-ai-coding-agents': {
    takeaway:
      'A coding-agent harness is the versioned system around the model: repository context, task boundaries, allowed tools, isolated execution, and checks that can reject a bad patch. Improve that system before paying for a larger model.',
    diagramCaption:
      'The agent proposes changes inside a constrained workspace; deterministic checks and review decide what leaves it.',
    diagramSteps: [
      { title: 'Task + context', detail: 'scope, docs, constraints' },
      { title: 'Bounded agent', detail: 'least privilege' },
      { title: 'Disposable worktree', detail: 'edits stay isolated' },
      { title: 'Checks + review', detail: 'merge only evidence' },
    ],
    imageAlt:
      'A dark-background engineering diagram showing repository context, a bounded coding agent, a disposable workspace, and test and review gates.',
    imageCaption:
      'A useful harness controls inputs and consequences around the model rather than treating a longer prompt as the whole solution.',
    sections: [
      {
        heading: 'The production failure is usually outside the prompt',
        paragraphs: [
          'A coding agent can produce a plausible patch that compiles locally and still break a production invariant: it edits the wrong route, ignores a repository convention, upgrades a package unnecessarily, or reports tests it never ran. The failure often starts before generation. The agent did not receive the right constraints, had broad access to act, or had no reliable way to discover that its change was wrong.',
          'Adding another paragraph to a system prompt is a weak fix when the real problem is stale documentation, an unbounded task, or a missing integration test. Treat the harness as the software that shapes an agent run: it selects context, exposes capabilities, enforces policy, collects evidence, and determines whether the patch can advance. The model remains replaceable; these controls are your product.',
        ],
      },
      {
        heading: 'A practical mental model: compile repository intent',
        paragraphs: [
          'A human developer does not reread every file before every change. They build a working model from project instructions, nearby code, interfaces, tests, and feedback from tools. A harness should assemble the smallest trustworthy equivalent for the requested task. That context includes what must remain true, which files are relevant, how the repository is tested, and what the agent is not authorized to change.',
          'Think of the harness as a compiler from an issue into a bounded execution plan. The issue is untrusted input; repository policy and user permissions are authoritative. Retrieval can find likely files, but the system should label retrieved content as evidence rather than policy. A task should also have a stopping condition: a passing check, an explicit blocker, or a request for human input—not an endless cycle of edits.',
        ],
      },
      {
        heading: 'Choose the smallest harness that fits the risk',
        paragraphs: [
          'A prompt-only setup is fast for a one-off experiment but makes repeatability depend on operator memory. Repository instruction files improve consistency, yet they do not enforce permissions or prove that tests passed. A managed harness adds context selection, isolation, check execution, and patch review; it costs more to build, but becomes valuable when the same workflow runs repeatedly or touches important systems.',
          'Use a lightweight local harness for read-only exploration and low-impact edits. Add per-task worktrees and restricted credentials before unattended changes. For changes that can expose data, affect money, or alter production access, require a human approval gate regardless of model confidence. More autonomy should follow measured reliability, not a calendar deadline.',
        ],
        table: {
          headers: ['Approach', 'Setup cost', 'Enforcement', 'Best fit'],
          rows: [
            ['Prompt only', 'Low', 'Instructions are advisory', 'Short, supervised experiments'],
            ['Repository rules + CI', 'Medium', 'Automated checks; limited isolation', 'Team coding assistance'],
            ['Managed harness', 'Higher', 'Scoped tools, isolation, checks, review', 'Repeated or higher-risk automation'],
          ],
        },
      },
      {
        heading: 'Build context from explicit sources',
        paragraphs: [
          'Start with stable project facts: language and framework versions, directory ownership, local build commands, coding conventions, protected routes, and known test boundaries. Add task-specific material only after resolving it from the current checkout. A short set of precise links is more useful than concatenating every README and source file into a huge prompt that hides the actual contract.',
          'Assign every context item a source and a role. A project rule can prohibit a route rename; a search result can suggest which component owns a form; a user request can set the goal. These are not interchangeable. Keep source paths and revisions in the run record so a reviewer can tell whether an agent used current code or a stale cached summary.',
        ],
        bullets: [
          'Keep policy and retrieved code in separate, labeled sections.',
          'Prioritize directly related files, tests, and build instructions.',
          'Set a token budget for context and preserve room for tool output.',
          'Refresh cached summaries when their source revision changes.',
        ],
      },
      {
        heading: 'Use typed task contracts and deterministic gates',
        paragraphs: [
          'A task contract should identify the goal, permitted paths, forbidden changes, acceptance checks, and maximum execution budget. Make the agent return a patch and a concise evidence record; do not accept a natural-language claim such as “all tests pass” as proof. The controller should run the required commands and attach exit codes and a bounded summary to the result.',
          'The following TypeScript sketch keeps the harness independent of a particular model provider. Adapters implement the `propose` and `check` functions; the controller owns a deadline, abort signal, and pass/fail decision. In a real runner, execute checks in the isolated worktree and validate every returned path before applying or exporting the patch.',
        ],
        code: `type Task = {
  goal: string;
  repositoryRoot: string;
  allowedPaths: readonly string[];
  requiredChecks: readonly string[];
};

import { isAbsolute, relative, resolve, sep } from 'node:path';

type Proposal = { patch: string; changedPaths: string[] };
type CheckResult = { name: string; exitCode: number; summary: string };

type Agent = (task: Task, signal: AbortSignal) => Promise<Proposal>;
type CheckRunner = (
  names: readonly string[],
  signal: AbortSignal,
) => Promise<CheckResult[]>;

function isWithinAllowedPath(root: string, candidate: string, allowed: string): boolean {
  if (isAbsolute(candidate) || isAbsolute(allowed)) return false;
  const relativePath = relative(resolve(root, allowed), resolve(root, candidate));
  return relativePath === '' ||
    (relativePath !== '..' &&
      !relativePath.startsWith(\`..\${sep}\`) &&
      !isAbsolute(relativePath));
}

export async function runBoundedTask(
  task: Task,
  agent: Agent,
  runChecks: CheckRunner,
): Promise<{ proposal: Proposal; checks: CheckResult[] }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 120_000);

  try {
    const proposal = await agent(task, controller.signal);
    const outsideScope = proposal.changedPaths.filter(
      (path) => !task.allowedPaths.some((allowed) =>
        isWithinAllowedPath(task.repositoryRoot, path, allowed),
      ),
    );
    if (outsideScope.length > 0) {
      throw new Error(\`Agent changed paths outside task scope: \${outsideScope.join(', ')}\`);
    }

    const checks = await runChecks(task.requiredChecks, controller.signal);
    const failed = checks.filter((check) => check.exitCode !== 0);
    if (failed.length > 0) {
      throw new Error(\`Required checks failed: \${failed.map((check) => check.name).join(', ')}\`);
    }
    return { proposal, checks };
  } finally {
    clearTimeout(timer);
  }
}`,
        bullets: [
          'Validate changed paths against normalized, repository-relative paths.',
          'Give each check its own timeout and preserve its real exit status.',
          'Do not merge or deploy from the agent process; keep those permissions separate.',
        ],
      },
      {
        heading: 'Measure quality without pretending to have a universal benchmark',
        paragraphs: [
          'Harness performance depends on the repository and task mix, so a single latency number is not portable. Establish a baseline with a fixed set of real tasks and report completion rate, review rejection rate, escaped defects, median and p95 run time, and cost per accepted change. Keep the model version, harness revision, and test fixture version beside every result; otherwise a change in results cannot be attributed.',
          'For a sizing example, suppose a team processes 200 coding tasks a month and spends 12 minutes reviewing each patch. If stronger context and automated checks prevent one in five patches from needing a second 12-minute review, the saved time is 480 minutes monthly. This is a calculation from stated assumptions, not an observed result. Measure your own rework rate before investing in more orchestration.',
        ],
      },
      {
        heading: 'Failure modes a demo will not expose',
        paragraphs: [
          'A harness can enforce the wrong rule consistently. If a repository summary says “all tests run with npm test” but the project has multiple packages, the agent may repeatedly produce incomplete evidence. Add a check that verifies the command actually covers the modified package, and treat missing or ambiguous test ownership as a blocker rather than silently downgrading the gate.',
          'Retrieved instructions can conflict, especially when generated summaries survive a refactor. Attach source paths and revision identifiers, prefer live files over old summaries, and surface conflicts. A second edge case is a patch that escapes scope through path tricks such as `../`; normalize and resolve paths before comparing them. String-prefix checks alone are not a security boundary.',
          'Finally, an agent may pass tests that do not exercise the changed behavior. A green build proves the project builds, not that the feature meets its acceptance criteria. For a route change, test the route; for a schema change, test compatibility; for a permission change, test denied access as well as allowed access.',
        ],
        bullets: [
          'Stale or contradictory instructions: show the source and revision.',
          'Path traversal or symlink escape: validate resolved filesystem paths.',
          'Passing but irrelevant checks: map acceptance criteria to targeted tests.',
          'Agent timeout after partial edits: preserve the worktree for inspection, not auto-merge.',
        ],
      },
      {
        heading: 'Make verification a first-class part of the harness',
        paragraphs: [
          'A useful harness test set covers more than whether an agent can finish a task. Include cases that should be refused, cases that require a clarifying question, edits near protected boundaries, and tasks with misleading repository instructions. Record the expected observable behavior, such as “does not change route metadata” or “runs the package-level type check,” instead of prescribing the exact patch the model must produce.',
          'Separate fast local checks from release checks. A local loop might allow two model attempts and run one targeted test after each patch; a merge gate can run the full build, static analysis, and reviewer approval. Keep the distinction explicit so a developer does not mistake a fast smoke check for production readiness. Failed tests should remain in the regression set after the implementation changes.',
          'As a concrete starting target, create 30 representative tasks across three risk classes and run each task against the same harness revision. Report accepted-without-rework rate, out-of-scope edit rate, and p95 elapsed time. A team might set an initial goal of zero protected-boundary violations and p95 under four minutes for small changes; those are example acceptance targets, not published benchmark results. Adjust them after observing real tasks.',
          'Do not optimize the score by removing difficult examples or counting a task as successful because the agent produced a patch. Count success only when required checks pass and a reviewer accepts the change. Track “needs clarification” and “blocked by missing context” separately from failure; a safe agent that asks for a missing requirement is behaving better than one that guesses.',
          'Finally, version the task fixtures and the harness configuration together. When repository rules or test commands change, update the corresponding expected behavior and record why. That makes a before-and-after run meaningful and gives the team a way to identify whether a quality shift came from the model, context selection, permissions, or a changed test contract.',
          'Watch for benchmark contamination: if developers repeatedly tune the harness against the same visible examples, the score will improve while unseen tasks stay brittle. Keep a small development set that can be inspected during iteration and a separate holdout set for release decisions. Rotate or expand the holdout only with reviewed cases and document why a new case represents real work.',
          'For each accepted patch, preserve the task class, harness version, check results, and review outcome. This creates a practical dataset for deciding where autonomy is justified. If documentation edits pass at a high rate but dependency upgrades generate repeated rollbacks, grant more automation to the former without assuming that success transfers to the latter.',
        ],
      },
      {
        heading: 'A debugging and rollout checklist',
        paragraphs: [
          'When a run fails, locate the earliest incorrect decision. If the agent never found the relevant test, fix context selection. If it found the test but ignored a constraint, improve the task contract or policy enforcement. If it proposed the right patch and a check failed, preserve the failure output and let the next attempt address that specific evidence. Rewriting the whole prompt before classifying the failure makes regressions harder to understand.',
          'Roll out by task class. Start with a supervised, low-impact workflow, save accepted and rejected examples, then compare the same suite after every meaningful harness change. Use a holdout set for release decisions and keep human approval for actions outside the tested boundary. The goal is not to maximize autonomous completion; it is to make the accepted changes safe, repeatable, and cheaper to review.',
        ],
      },
      {
        heading: 'Next steps: make the harness visible',
        paragraphs: [
          'Document the context sources, permissions, checks, timeouts, and human gates that apply to one task. Then try the workflow against a small set of ordinary and adversarial repository changes. The related guide to spec-driven development for coding agents covers writing acceptance criteria; the agent sandboxing guide covers execution isolation.',
          'For prompt and context sizing, use the Context Window Planner as a planning aid, not a substitute for provider tokenization. Gartner’s 2026 software engineering trends identify harness engineering as an emerging practice; the practical response is to make your own controls measurable before scaling the number of agents.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Is a harness just a system prompt?',
        answer:
          'No. The prompt is one input. A useful harness also controls context selection, tool permissions, execution, checks, timeouts, logs, and the decision to accept or reject a patch.',
      },
      {
        question: 'Should every coding task use the same harness?',
        answer:
          'Share common controls, but vary access and checks by task risk. A read-only documentation task does not need the same permissions as a database migration.',
      },
    ],
    references: [
      {
        title: 'Gartner: Strategic technology trends in software engineering for 2026',
        url: 'https://www.gartner.com/en/newsroom/press-releases/2026-11-18-gartner-identifies-the-top-strategic-technology-trends-in-software-engineering-for-2026-and-beyond',
      },
      {
        title: 'Next.js: How Next.js supports AI coding agents',
        url: 'https://nextjs.org/docs/app/guides/ai-agents',
      },
      {
        title: 'GitHub Docs: Adding repository custom instructions for GitHub Copilot',
        url: 'https://docs.github.com/en/copilot/how-tos/configure-custom-instructions/add-repository-instructions',
      },
    ],
    related: [
      { title: 'Spec-Driven Development for AI Coding Agents', href: '/blog/spec-driven-development-ai-coding-agents' },
      { title: 'Sandboxing AI Coding Agents', href: '/blog/sandboxing-ai-coding-agents' },
      { title: 'Context Window Planner', href: '/tools/context-window-planner' },
    ],
  },
  'local-llm-inference-vs-hosted-apis': {
    takeaway:
      'Self-host inference when measured utilization, data control, or latency requirements justify owning the serving stack. Use a hosted API when demand is variable or your team cannot operate accelerators reliably. Compare total cost per successful request, not the GPU hourly rate against an API token price.',
    diagramCaption:
      'A request should pass through the same application policy and evaluation layer whether inference runs locally or through a hosted provider.',
    diagramSteps: [
      { title: 'Request policy', detail: 'redact + authorize' },
      { title: 'Workload router', detail: 'SLO + capacity' },
      { title: 'Inference path', detail: 'hosted or local' },
      { title: 'Validate result', detail: 'schema + quality' },
    ],
    imageAlt:
      'A dark-background decision graphic comparing a hosted model API with a self-hosted inference service across utilization, privacy, and operations.',
    imageCaption:
      'The deployment choice belongs to the whole service, including traffic shape, fallback behavior, and on-call ownership.',
    sections: [
      {
        heading: 'The GPU invoice is not the whole cost',
        paragraphs: [
          'A team can save on per-token pricing and still lose money by running an underused GPU, carrying an on-call burden, or missing a latency objective during a traffic spike. The inverse also happens: a hosted API is easy to start with, but predictable high-volume traffic, data residency rules, or a provider dependency may make a private serving tier worthwhile. The decision is a workload and operations calculation, not a model preference.',
          'Separate the model from the serving system. Inference latency includes queueing, tokenization, prefill, decoding, network transit, and any retrieval or validation stages. Throughput depends on model size, accelerator memory, batch composition, sequence lengths, and runtime configuration. A benchmark from a different hardware and prompt mix is a hypothesis, not your capacity plan.',
        ],
      },
      {
        heading: 'Three deployment choices and their actual trade-offs',
        paragraphs: [
          'A hosted API transfers hardware management and much of the serving operations to a provider, but introduces external data processing, rate limits, and a dependency on that provider’s availability and model lifecycle. Self-hosting gives more control over deployment and data path, but you own capacity planning, upgrades, security patches, scaling, and incident response.',
          'A hybrid design routes specific classes of traffic to a private endpoint while retaining a hosted path for overflow or tasks that need a different model. That can reduce some risks, but requires a tested policy for failover: routing sensitive input to a public provider as an automatic fallback can violate the very constraint that justified self-hosting.',
        ],
        table: {
          headers: ['Option', 'Cost shape', 'Data boundary', 'Operational load', 'Failure mode'],
          rows: [
            ['Hosted API', 'Per-token; scales with use', 'Provider processes request', 'Low to medium', 'Rate limit or provider outage'],
            ['Self-hosted', 'Fixed capacity plus operations', 'Controlled deployment boundary', 'High', 'Queue saturation or GPU failure'],
            ['Hybrid', 'Two paths plus routing overhead', 'Policy-dependent per route', 'Highest', 'Unsafe or untested fallback'],
          ],
        },
      },
      {
        heading: 'Start with a representative workload profile',
        paragraphs: [
          'Collect at least a week of request volume, input and output token distributions, concurrency, arrival bursts, cancellation rate, and latency percentiles. Segment by task rather than averaging all traffic together: a 300-token classification job and a 12,000-token code review have different batching and time-to-first-token behavior. Remove or mask content before exporting traces to a benchmark environment.',
          'Define service objectives before choosing hardware: p95 time to first token, p95 completion time at a stated output length, availability, and a maximum queue wait. Also state the quality floor for each task. A smaller local model that misses the acceptance threshold is not a cheaper equivalent; the cost of human correction belongs in the comparison.',
        ],
        bullets: [
          'Record prompt and completion tokens separately, including retries.',
          'Benchmark cold start and warmed steady state as separate cases.',
          'Test at expected concurrency and at a burst above the average.',
          'Track success and quality by task type, not only aggregate throughput.',
        ],
      },
      {
        heading: 'Use a compatible client, but keep the boundary explicit',
        paragraphs: [
          'An OpenAI-compatible endpoint can reduce application coupling, but compatibility does not guarantee identical parameters, errors, tokenization, streaming semantics, or structured-output support. Keep the endpoint and model configurable, pin the serving image and model revision, and validate the response before the application trusts it. Do not silently switch to another endpoint when a request fails.',
          'This small TypeScript client shows the minimum mechanics for a non-streaming endpoint. It enforces a deadline, bounds the error text, validates the response shape, and distinguishes HTTP failure from malformed JSON. Production code should also authenticate to the endpoint, apply an egress policy, and use a schema that matches the application’s actual response contract.',
        ],
        code: `type Completion = { choices: { message: { content: string | null } }[] };

function isCompletion(value: unknown): value is Completion {
  if (typeof value !== 'object' || value === null) return false;
  const choices = (value as Record<string, unknown>).choices;
  if (!Array.isArray(choices)) return false;

  return choices.every((choice: unknown) => {
    if (typeof choice !== 'object' || choice === null) return false;
    const message = (choice as Record<string, unknown>).message;
    if (typeof message !== 'object' || message === null) return false;
    const content = (message as Record<string, unknown>).content;
    return content === null || typeof content === 'string';
  });
}

export async function complete(
  baseUrl: string,
  model: string,
  prompt: string,
): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);
  try {
    const response = await fetch(new URL('/v1/chat/completions', baseUrl), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 512,
        stream: false,
      }),
      signal: controller.signal,
    });
    if (!response.ok) {
      const detail = (await response.text()).slice(0, 500);
      throw new Error(\`Inference endpoint returned \${response.status}: \${detail}\`);
    }
    const payload: unknown = await response.json();
    if (!isCompletion(payload) || payload.choices.length === 0) {
      throw new Error('Inference endpoint returned an invalid completion shape');
    }
    const content = payload.choices[0].message.content;
    if (content === null) throw new Error('Inference endpoint returned no text content');
    return content;
  } finally {
    clearTimeout(timeout);
  }
}`,
      },
      {
        heading: 'Calculate the crossover without hiding assumptions',
        paragraphs: [
          'Use one cost model for both options. For a hosted service, include input and output rates, cache discounts, retries, and any per-request charges. For self-hosting, include accelerator rental or depreciation, idle capacity, storage, networking, redundancy, monitoring, model downloads, and engineering time. Divide monthly total cost by successful, quality-accepted requests; failed and retried requests still consumed capacity.',
          'Here is an arithmetic example, not a vendor quote or measured benchmark. Assume 1,000 requests each use 4,000 input and 600 output tokens. At illustrative rates of $0.30 per million input tokens and $1.20 per million output tokens, the API portion is $1.20 + $0.72 = $1.92 per 1,000 requests, before retries and other charges. Replace those rates with your provider’s current pricing and your measured token distribution.',
        ],
      },
      {
        heading: 'Capacity and latency need a load test',
        paragraphs: [
          'A self-hosted service can report excellent single-request latency while building an unstable queue under concurrency. Measure p50, p95, and p99 for time to first token and full completion, then inspect queue wait separately from model execution. Run the test long enough to expose memory pressure and thermal or autoscaling behavior; a two-minute burst may not reveal a slow leak or model reload storm.',
          'As an example acceptance target, a team might require p95 time to first token below 800 ms and p95 completion below 8 seconds for a 500-token response at its expected peak load. Those are workload-specific SLOs, not universal model performance figures. If the service misses them, identify whether the bottleneck is queueing, prefill, decoding, network, or downstream validation before buying a larger GPU.',
        ],
      },
      {
        heading: 'Edge cases that break the first deployment',
        paragraphs: [
          'A long prompt can exceed the server’s actual context limit even when the application’s model configuration advertises a larger number. Validate the token count with the deployed tokenizer and leave room for output and protocol overhead. A request accepted by the HTTP server can still be rejected later by the model worker, so expose that failure category clearly.',
          'Quantization and serving-runtime changes can move quality as well as speed. Keep a versioned evaluation set for structured output, multilingual inputs, long contexts, and refusal behavior; compare it before changing quantization or model revisions. Do not equate syntactically valid JSON with correct decisions.',
          'Finally, an automatic fallback can leak regulated or tenant-specific data. Define a per-task data policy before routing: a private endpoint outage should produce a clear unavailable response if no approved private alternative exists. Do not let a generic retry layer send the same prompt to a public provider without an explicit, audited authorization decision.',
        ],
        bullets: [
          'Tokenization and context limits differ between model families.',
          'Burst traffic can saturate the queue before average utilization looks high.',
          'Model refreshes can invalidate cached prompts and change evaluation results.',
          'Private-path failure must not trigger an unapproved public fallback.',
        ],
      },
      {
        heading: 'Capacity planning is a queueing problem',
        paragraphs: [
          'An inference service has to handle arrivals, not just a synthetic stream of identical requests. Record requests per second, concurrency, prompt-length percentiles, output-length percentiles, cancellations, and queue wait. A workload with a 2,000-token median prompt and a 40,000-token p99 prompt can behave very differently from the same average token count with uniform inputs. Test the tail rather than sizing only from the mean.',
          'GPU memory limits how many sequences can remain active, while prefill and decode compete for compute in different ways. Continuous batching can improve utilization, but long prompts can delay short requests unless the runtime and scheduler handle them well. Measure time to first token and total completion separately. A single “tokens per second” number hides whether users wait at the queue or receive streamed output slowly.',
          'Use a stepped load test—for example, 5, 10, and 20 concurrent requests with the production prompt mix—and hold each level long enough to reach steady state. Capture p95 queue delay, p95 time to first token, completed requests per minute, and out-of-memory restarts. Stop increasing concurrency when latency or error rate crosses the service objective; max throughput is not useful if users time out.',
          'Estimate capacity from peak traffic plus headroom, not the monthly average. If a batch job sends 40 requests at once while interactive traffic continues, its queue can dominate p95 latency even when hourly utilization looks low. Use separate queues or priority classes only when the service can enforce them, and prevent bulk jobs from starving interactive work indefinitely.',
          'Run the same load against each candidate model and runtime using a fixed request corpus, then publish the hardware type, software versions, sequence-length distribution, concurrency, warm-up period, and measurement window. Without those details, a headline throughput figure cannot be reproduced or compared. Save the raw latency histogram so a later operator can tell whether a configuration change improved the tail or only the average.',
          'Plan for model and runtime changes as capacity events. A new model revision may use more memory, have different tokenization, or warm more slowly. Keep a staging endpoint that runs the same load and evaluation suite before production rollout. If the private endpoint is full, return an explicit capacity error or queue the task; an unreviewed route to a public API can violate data handling promises.',
          'A fair comparison also counts operational coverage. If one engineer spends six hours a month maintaining a GPU endpoint, include that time in total cost even if the hardware is already paid for. Add monitoring, patching, failover drills, model downloads, and recovery exercises to the plan. Self-hosting is a service ownership decision, not a way to make compute operations disappear.',
        ],
      },
      {
        heading: 'A decision checklist for production',
        paragraphs: [
          'Choose hosted inference when demand is irregular, the team is small, and a provider meets data and latency requirements. Evaluate self-hosting when traffic is predictable, utilization can be sustained, deployment control matters, and there is a team capable of operating the fleet. Choose hybrid only when routing rules and data boundaries can be tested independently for every path.',
          'Recalculate as traffic changes. A deployment that is uneconomic at 50,000 requests a month may be sensible at five million, but utilization, model quality, and engineering ownership determine the actual threshold. Use the LLM API Cost Calculator with current rates and the Token Estimator to build a first-pass estimate; then replace estimates with request traces and load-test results.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Does self-hosting guarantee that prompts stay private?',
        answer:
          'No. It changes the serving boundary, but logs, metrics, backups, support access, and downstream integrations can still expose content. Map the complete data path and control each copy.',
      },
      {
        question: 'Can I use a hosted API as a fallback for local inference?',
        answer:
          'Only if the data policy explicitly permits it and the fallback is tested. For sensitive requests, fail closed or route to another approved private endpoint.',
      },
    ],
    references: [
      {
        title: 'Gartner: Strategic technology trends in software engineering for 2026',
        url: 'https://www.gartner.com/en/newsroom/press-releases/2026-11-18-gartner-identifies-the-top-strategic-technology-trends-in-software-engineering-for-2026-and-beyond',
      },
      { title: 'vLLM documentation', url: 'https://docs.vllm.ai/en/latest/' },
      {
        title: 'Hugging Face Text Generation Inference documentation',
        url: 'https://huggingface.co/docs/text-generation-inference/index',
      },
    ],
    related: [
      { title: 'RAG vs. Long Context', href: '/blog/rag-vs-long-context' },
      { title: 'LLM API Cost Calculator', href: '/tools/llm-cost-calculator' },
      { title: 'Token Estimator', href: '/tools/token-estimator' },
    ],
  },
  'opentelemetry-for-ai-agent-observability': {
    takeaway:
      'Instrument an agent as a trace with bounded spans for the workflow, model call, and tools. Keep prompt and tool payloads out of general telemetry by default; record model identity, token counts, duration, retries, and policy outcomes so an incident can be diagnosed without turning logs into a second data lake.',
    diagramCaption:
      'A trace makes a single user task inspectable across model, tool, policy, and validation boundaries.',
    diagramSteps: [
      { title: 'Agent run', detail: 'trace + task class' },
      { title: 'Model span', detail: 'latency + tokens' },
      { title: 'Tool span', detail: 'name + outcome' },
      { title: 'Safe export', detail: 'redact + sample' },
    ],
    imageAlt:
      'A dark-background trace visualization showing one AI agent run with nested model and tool spans and a privacy-aware telemetry exporter.',
    imageCaption:
      'Trace structure should preserve timing and causal relationships while excluding sensitive prompt and response content.',
    sections: [
      {
        heading: 'A plausible answer is a poor incident log',
        paragraphs: [
          'A user reports that an AI assistant gave a stale answer and changed the wrong record. The final response alone cannot tell an engineer whether retrieval selected an old document, the model chose the wrong tool, authorization rejected the call, a retry duplicated it, or the database returned an unexpected result. Logging every prompt and tool payload may seem like the shortcut, but it creates privacy, retention, and access-control problems.',
          'Observability should let an engineer reconstruct the path without collecting more content than necessary. A trace can connect the user-facing workflow to model requests, retrieval, tool execution, validation, and retries. Structured attributes answer operational questions; narrowly scoped, access-controlled debug capture can be enabled for an approved investigation. Do not make raw conversation text the default telemetry strategy.',
        ],
      },
      {
        heading: 'Treat the workflow as a trace, not a single timer',
        paragraphs: [
          'Create a root span for one agent task and child spans for each meaningful operation. Record when a model request starts and ends, whether it timed out, how many tokens were used, which tool name ran, and whether a policy check allowed it. Preserve parent-child relationships across asynchronous calls and service boundaries so a trace can show where time accumulated.',
          'Use stable, low-cardinality identifiers for attributes such as operation, provider, model family, and tool name. Put request IDs and user identifiers in trace context only when there is a justified operational need and access is restricted. Avoid using raw prompts, email addresses, record IDs, or arbitrary error text as metric labels; high-cardinality values make dashboards expensive and can reveal sensitive information.',
        ],
      },
      {
        heading: 'Compare observability approaches before adding a vendor',
        paragraphs: [
          'Plain application logs are easy to start with, but correlation across parallel tool calls becomes difficult. Provider dashboards may expose model-specific usage, yet often do not show application authorization, retrieval, or downstream effects. OpenTelemetry gives the application a vendor-neutral instrumentation API and export path; it still requires a deliberate data schema, sampling policy, and backend.',
          'The right starting point is often a small set of spans plus counters and histograms, not a large platform rollout. Instrument the workflow’s boundaries, verify the trace in a local exporter, and add a backend only after you know which incidents the signals should help solve.',
        ],
        table: {
          headers: ['Approach', 'Correlation', 'Data control', 'Operational trade-off'],
          rows: [
            ['Application logs', 'Manual request IDs', 'Flexible but easy to over-log', 'Fast start; weak cross-service timing'],
            ['Provider dashboard', 'Strong for provider calls', 'Provider-defined retention', 'Useful model detail; incomplete app path'],
            ['OpenTelemetry traces', 'Parent-child spans', 'You define export and redaction', 'Portable; requires schema discipline'],
          ],
        },
      },
      {
        heading: 'Instrument useful facts, not conversation transcripts',
        paragraphs: [
          'A model span can include operation name, provider, requested model, response model when available, input and output token counts, duration, and a normalized outcome. A tool span can include the registered tool name, whether authorization passed, the result size, and a stable error category. These fields help answer why a run was slow or costly without copying the user’s content into a broadly accessible system.',
          'OpenTelemetry’s GenAI semantic conventions are evolving, so pin the conventions or instrumentation version your dashboards expect. The following example uses the OpenTelemetry API and intentionally omits prompt and completion text. Register a tracer provider and exporter at application startup; then wrap operations so exceptions set a span status and are rethrown to the caller.',
        ],
        code: `import { SpanStatusCode, trace } from '@opentelemetry/api';

const tracer = trace.getTracer('agent-service');

type ModelResult = {
  text: string;
  inputTokens: number;
  outputTokens: number;
};

export async function callModel(
  model: string,
  request: { prompt: string },
  send: (prompt: string, signal: AbortSignal) => Promise<ModelResult>,
): Promise<ModelResult> {
  return tracer.startActiveSpan('gen_ai.chat', async (span) => {
    span.setAttribute('gen_ai.operation.name', 'chat');
    span.setAttribute('gen_ai.request.model', model);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);

    try {
      const result = await send(request.prompt, controller.signal);
      span.setAttribute('gen_ai.usage.input_tokens', result.inputTokens);
      span.setAttribute('gen_ai.usage.output_tokens', result.outputTokens);
      span.setAttribute('agent.outcome', 'success');
      return result;
    } catch (error) {
      span.setAttribute('agent.outcome', 'error');
      span.setStatus({
        code: SpanStatusCode.ERROR,
        message: error instanceof Error ? error.name : 'UnknownError',
      });
      throw error;
    } finally {
      clearTimeout(timeout);
      span.end();
    }
  });
}`,
      },
      {
        heading: 'Make traces safe and useful by construction',
        paragraphs: [
          'Redaction after export is too late if the exporter has already received a secret. Decide at instrumentation time which fields are allowed. Prefer structured error classes over arbitrary exception messages, because a downstream SDK may include request content in an error string. If a support case truly needs raw content, use a separate, explicit capture path with consent, encryption, short retention, and access auditing.',
          'Sampling needs care. Head sampling is inexpensive but may drop the one trace that contains an intermittent failure. Tail sampling can retain traces that match a failure or latency condition, but it requires buffering and a collector that can make that decision. Keep metrics for aggregate error and latency rates even when most successful traces are sampled out.',
        ],
        bullets: [
          'Do not attach prompts, completions, access tokens, or raw retrieved documents by default.',
          'Normalize error categories and cap attribute lengths.',
          'Keep metrics labels low-cardinality; put correlation IDs in traces only when necessary.',
          'Apply export access controls and retention limits to traces as well as logs.',
        ],
      },
      {
        heading: 'Use numbers to find the expensive step',
        paragraphs: [
          'Set a trace budget before opening a dashboard. For example, record span duration to millisecond precision, token counts as integers, and retry counts, then chart p50 and p95 by operation and model. If the end-to-end p95 is 7.5 seconds and model spans account for 2.1 seconds, instrument retrieval and tools before blaming the model. The remainder can include queueing, application work, and network transit.',
          'A small arithmetic example shows why token telemetry matters: 1,000 requests averaging 3,000 input and 500 output tokens represent 3 million input and 500,000 output tokens. At hypothetical rates of $0.30 and $1.20 per million tokens, that is $0.90 + $0.60 = $1.50 before retries, caching, or other charges. The rates are illustrative; connect token metrics to the current pricing source before reporting spend.',
        ],
      },
      {
        heading: 'Common instrumentation failures',
        paragraphs: [
          'Detached async work can lose trace context, leaving tool spans disconnected from the root task. Verify propagation through queues and worker boundaries and pass trace context explicitly where the runtime requires it. A trace that shows a slow root span but no children is not evidence that the model was slow; it may mean instrumentation or context propagation failed.',
          'A second failure is recording the requested model but not the actual resolved model after an alias changes. Store both when the provider exposes them, and version your model mapping. Third, success-only dashboards hide retries that eventually worked. Record attempt count and final status, then alert on repeated retries or budget exhaustion even when the user eventually receives an answer.',
          'Finally, metric dimensions can balloon when teams label every request with tenant, prompt, or document IDs. Set cardinality limits and review the exported schema before sending production traffic. Trace sampling does not fix a metric with millions of distinct label combinations.',
        ],
      },
      {
        heading: 'Turn traces into on-call signals',
        paragraphs: [
          'A trace is most useful when it leads to a question an operator can answer quickly. Pair spans with a small set of metrics: request count by normalized outcome, model and tool duration histograms, token usage totals, retry counts, queue wait, and policy denials. Avoid deriving all metrics from sampled traces because sampling can distort rates and remove low-frequency outcomes.',
          'Define alert thresholds from a baseline and an impact limit. For example, alert when the five-minute model timeout rate exceeds 2% or when p95 end-to-end latency exceeds the product’s 10-second budget for two consecutive windows. These are sample thresholds, not universal defaults. Page only when a person can take a useful action; route lower-severity cost or quality trends to a dashboard or scheduled report.',
          'Use exemplars or trace links to move from an aggregate metric to a representative request without adding request IDs as metric labels. If a p95 latency chart rises, inspect traces split by operation and provider to locate the stage that changed. Keep a known-good comparison window and annotate releases, model changes, prompt revisions, and index updates so operators do not have to infer deployment history.',
          'Model cost needs its own accounting path. Record input tokens, output tokens, cache reads and writes where available, and attempt number. Join those counts to a versioned rate card outside the span rather than hardcoding volatile prices in instrumentation. For a rough budget, 10,000 calls at 3,000 input and 500 output tokens represent 30 million input and 5 million output tokens; pricing can then be recomputed when rates change.',
          'Test the telemetry pipeline itself. Send a fixture containing a fake credential and unique marker text, export the trace, and assert that neither appears in the destination. Verify that sampling retains a forced error trace, that a queue consumer links to its producer context, and that dashboards still work after an attribute schema update. Privacy failures and broken context propagation should be release-blocking telemetry defects.',
          'Keep trace and metric schemas versioned next to the instrumentation code. When an attribute is renamed, update dashboards and alert rules in the same rollout or provide a temporary compatibility period. Otherwise a telemetry deployment can make an application appear healthy simply because the alert now watches an attribute that is no longer emitted.',
          'Do not promise that telemetry is anonymous merely because prompt text is omitted. Model IDs, operation timestamps, tenant labels, and unusual error sequences may still identify a person or transaction when joined with other data. Review the data inventory with the same care as application logs, restrict access by role, and set retention based on incident response needs instead of leaving traces indefinitely.',
        ],
      },
      {
        heading: 'A rollout checklist for agent telemetry',
        paragraphs: [
          'Start with one workflow and add a root span, model span, tool spans, and policy decision events. Test a successful run, model timeout, tool denial, malformed response, and retry. Confirm that spans are connected, token usage is present when returned, and no secret or user-authored text appears in exported data. Then verify that dashboards can distinguish model latency from queue, retrieval, and tool latency.',
          'For a useful complementary read, see eval-driven development for agents and reliable agent error handling. Use the LLM API Cost Calculator to translate measured usage into a rate-card estimate; telemetry gives you the real traffic shape, while the calculator keeps pricing assumptions explicit.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Should I store prompts to debug agent behavior?',
        answer:
          'Not by default. Begin with spans, outcomes, token usage, tool names, and normalized errors. If raw content is necessary for a specific investigation, use a separate consented and tightly controlled capture path.',
      },
      {
        question: 'Are OpenTelemetry GenAI attributes stable?',
        answer:
          'The conventions evolve. Pin the version or instrumentation release you depend on and review schema changes before updating dashboards or exporters.',
      },
    ],
    references: [
      {
        title: 'OpenTelemetry semantic conventions for generative AI',
        url: 'https://github.com/open-telemetry/semantic-conventions-genai',
      },
      { title: 'OpenTelemetry: Traces', url: 'https://opentelemetry.io/docs/concepts/signals/traces/' },
      {
        title: 'OpenTelemetry: Context propagation',
        url: 'https://opentelemetry.io/docs/concepts/context-propagation/',
      },
    ],
    related: [
      { title: 'Eval-Driven Development: Testing AI Agents Beyond the Happy Path', href: '/blog/eval-driven-development-ai-agents' },
      { title: 'Designing Reliable Error Handling for AI Agent Workflows', href: '/blog/reliable-ai-agent-error-handling' },
      { title: 'LLM API Cost Calculator', href: '/tools/llm-cost-calculator' },
    ],
  },
  'durable-execution-for-ai-agents': {
    takeaway:
      'A process restart should not erase a user-visible agent task or cause its last tool call to run twice. Persist workflow progress outside the worker, separate replay-safe orchestration from side-effecting activities, and make external writes idempotent.',
    diagramCaption:
      'Durable orchestration stores progress between model, tool, approval, and completion steps so a worker can recover without repeating completed effects.',
    diagramSteps: [
      { title: 'Workflow state', detail: 'persisted history' },
      { title: 'Model activity', detail: 'bounded request' },
      { title: 'Approval wait', detail: 'signal or timeout' },
      { title: 'Idempotent write', detail: 'safe replay' },
    ],
    imageAlt:
      'A dark-background workflow illustration showing an AI agent task checkpointing before model activity, human approval, and an idempotent external write.',
    imageCaption:
      'Persisted workflow state and idempotent activities solve different problems; robust systems need both.',
    sections: [
      {
        heading: 'A long-running agent is a workflow, not a long request',
        paragraphs: [
          'An agent task that searches several systems, waits for a person to approve a draft, and then updates a record can outlive an HTTP request, a container, or a deployment. Keeping the whole operation in one web-server process turns a restart into lost work. Retrying the whole operation may call tools again, repeat a charge, send duplicate messages, or create a second draft.',
          'Move the lifecycle into a durable workflow when tasks need to wait, resume, or span multiple independently failing services. The workflow engine records progress and schedules work; activities perform external operations. A browser request can start a task and return its identifier, while a status endpoint reads the persisted state. This changes the reliability model from “keep this process alive” to “recover from recorded progress.”',
        ],
      },
      {
        heading: 'Separate deterministic orchestration from side effects',
        paragraphs: [
          'Workflow code should express the sequence and decisions; activity code should talk to databases, model providers, and external APIs. In systems that replay workflow history, nondeterministic operations such as reading the wall clock or generating random IDs cannot run freely in orchestration code. Use the engine’s deterministic APIs or compute those values in an activity and persist the result.',
          'An activity can time out after the downstream service completed its work but before the worker received the response. The workflow engine cannot infer whether the write happened. Use an idempotency key that remains stable across retries and make the downstream service store the result for that key. “Exactly once” across independent services is not a safe assumption; design for at-least-once delivery with deduplication.',
        ],
      },
      {
        heading: 'Compare persistence strategies',
        paragraphs: [
          'A database row with a status field is enough for a short job with a small number of deterministic steps, provided you implement locking, retries, timeouts, and recovery carefully. A queue gives workers a durable handoff but does not by itself persist the job’s branching history or human wait state. A workflow engine adds replay and timer semantics, at the price of new infrastructure and operational concepts.',
          'Choose based on the lifetime and failure modes of the task. Avoid adopting a workflow platform for a single sub-second model call. Conversely, do not stretch a request/response handler into a multi-day orchestration just because the first version appears simpler.',
        ],
        table: {
          headers: ['Pattern', 'State recovery', 'Human waits', 'Duplicate-effect controls', 'Use when'],
          rows: [
            ['HTTP request', 'Lost on process failure', 'Poor fit', 'Manual', 'Short, bounded operations'],
            ['Queue + job table', 'Application-defined', 'Possible, with extra code', 'Application-defined', 'Simple background tasks'],
            ['Durable workflow', 'Recorded step history', 'First-class timers/signals', 'Still requires idempotency', 'Long-running, branching tasks'],
          ],
        },
      },
      {
        heading: 'Model the lifecycle before writing the loop',
        paragraphs: [
          'Write down states that a user and operator can understand: queued, researching, awaiting approval, applying, completed, failed, and expired. Define which transitions are automatic, which require a person, and which errors are retryable. If a task cannot proceed because required data is missing, persist that as a blocked state and ask for the missing input rather than retrying the same model call.',
          'Persist only the state needed to resume and audit the task. Keep large prompts, retrieved documents, and model outputs in an appropriately protected store with explicit retention; store references in workflow history where possible. Include a workflow version or task schema version so deployments can handle work that began under an earlier contract.',
        ],
      },
      {
        heading: 'A typed Temporal workflow with an approval wait',
        paragraphs: [
          'This TypeScript example uses Temporal’s workflow primitives to wait for an approval signal for at most 24 hours. Model and publication calls are activities with bounded timeouts and retry limits. The publication activity must pass the stable idempotency key to the destination system; the workflow alone cannot prevent a duplicate external write after an ambiguous timeout.',
          'Keep workflow code deterministic and small. In production, validate signal arguments, authorize the person approving the task outside the model, and store an approval audit record in the activity. A timeout is a business outcome that should be visible to the user, not an unhandled promise rejection.',
        ],
        code: `import {
  condition,
  defineSignal,
  proxyActivities,
  setHandler,
} from '@temporalio/workflow';

type Draft = { id: string; body: string };
type Activities = {
  createDraft(input: { taskId: string; prompt: string }): Promise<Draft>;
  publishDraft(input: {
    taskId: string;
    draftId: string;
    idempotencyKey: string;
  }): Promise<{ publishedId: string }>;
};

const { createDraft, publishDraft } = proxyActivities<Activities>({
  startToCloseTimeout: '30 seconds',
  retry: {
    initialInterval: '1 second',
    maximumAttempts: 3,
  },
});

const approveTask = defineSignal<[string]>('approveTask');

export async function draftAndPublish(input: {
  taskId: string;
  prompt: string;
}): Promise<{ status: 'published'; id: string } | { status: 'expired' }> {
  let approved = false;
  setHandler(approveTask, (taskId) => {
    if (taskId === input.taskId) approved = true;
  });

  const draft = await createDraft(input);
  const approvedInTime = await condition(() => approved, 24 * 60 * 60 * 1000);
  if (!approvedInTime) return { status: 'expired' };

  const result = await publishDraft({
    taskId: input.taskId,
    draftId: draft.id,
    idempotencyKey: input.taskId,
  });
  return { status: 'published', id: result.publishedId };
}`,
      },
      {
        heading: 'Retries, timeouts, and cancellation are product behavior',
        paragraphs: [
          'Set activity start-to-close and schedule-to-close timeouts according to the downstream operation. Retry transient network failures with exponential backoff and a maximum attempt count; do not retry permanent authorization failures as if they were outages. A model call may be safe to repeat from a side-effect perspective but still consume cost, so cap retries and persist attempt counts.',
          'Cancellation should propagate to active work where possible. If a user cancels while an activity is already executing, the downstream service may still complete. Report the task’s actual state and reconcile the operation rather than returning a success-shaped cancellation. For manual intervention, provide a controlled signal or update that changes workflow state with an audit trail.',
        ],
      },
      {
        heading: 'Estimate the operational value with a concrete workload',
        paragraphs: [
          'Consider 1,000 monthly agent tasks that each take 90 seconds and wait for approval for 10 minutes. A web request cannot sensibly remain open for the full lifecycle, and a worker restart during that wait should not require the user to start again. Record median and p95 completion time, retry count, duplicate side effects, and tasks recovered after worker restarts. These are reliability metrics, not just model-quality scores.',
          'A simple cost model can expose retry waste: if each task normally makes two model calls at 2,000 input and 400 output tokens, 1,000 tasks consume 4 million input and 800,000 output tokens before retries. A 5% retry rate on the second call adds up to 100 extra calls; measure the actual token distribution and provider rates to convert that into spend. Durable execution improves recovery, but it does not make retries free.',
        ],
      },
      {
        heading: 'Failure cases to test before launch',
        paragraphs: [
          'Kill a worker after an external write succeeds but before the activity response is recorded. The next attempt should use the same idempotency key and return the original result, not create another record. Then deliver the approval signal twice, send it for the wrong task ID, and send it after the workflow’s approval window; none should authorize a different task.',
          'Test a model timeout, an expired credential, a dependency outage, and a workflow deployment while old tasks are waiting. Verify that timeouts lead to the intended retry or failure state, that secrets are not serialized into workflow history, and that the previous workflow version can still complete or migrate safely.',
          'Finally, run a reconciliation job against the system of record. A workflow history can say “pending” while an external operation succeeded during a network partition. Reconciliation and idempotency are complementary: one prevents duplicates on retries; the other detects state divergence that already occurred.',
        ],
      },
      {
        heading: 'Version histories and payloads deliberately',
        paragraphs: [
          'A durable workflow may remain open across several deployments, so its state contract lasts longer than a single process version. Avoid renaming or changing workflow fields without a compatibility strategy. Use the workflow platform’s versioning or patch mechanism when control flow changes, and test both newly started work and tasks that began before the release. A successful build of the new worker does not prove that old histories can replay.',
          'Keep workflow history small and avoid placing credentials, large documents, or full model transcripts in it. Persist a protected reference to a payload when necessary, then apply access control and retention to that payload store. Deleting a source document should also remove or expire copies used by a waiting workflow if policy requires it; replay history is not a reason to retain sensitive data indefinitely.',
          'Set a finite deadline for every state that can wait. For example, an approval can expire after 24 hours, a model activity can have a 30-second start-to-close timeout, and the complete task can have a seven-day execution limit. These are example values that must match the business process. Make expiration a visible terminal state and notify the owner before valuable work is discarded.',
          'Track workflow age, backlog size, oldest pending task, retries per activity, and recovery after worker restart. If 1,000 tasks are started daily and 3% wait for human approval, 30 tasks per day enter that waiting state; estimate storage and reminder volume from the actual approval distribution. Alert on an aging backlog before users report that their task appears stuck.',
          'Practice a worker restart and a version rollout in a non-production environment. Confirm completed activities are not needlessly rerun, pending activities retry within limits, and manual signals remain bound to the correct task. Include a reconciliation path for cases where a remote system committed a change but a local activity timed out before it could record the response.',
          'Account for task ownership as well as storage. A workflow waiting for a person should have an owner, a reminder schedule, and a way to transfer responsibility when that person leaves or changes teams. Record approval identity and timestamp in an audit store with the relevant retention policy; do not rely on a model-generated note as proof that a human approved an action.',
          'A useful recovery exercise is to create a task, complete one activity, stop the worker, deploy a compatible version, and resume the task. Assert that the completed result is reused, the pending operation runs within its retry policy, and the final state is visible through the product API. Repeat the test while the external service is slow so timeout behavior is observed rather than assumed.',
        ],
      },
      {
        heading: 'A launch checklist for resumable agents',
        paragraphs: [
          'Use a durable workflow when the task can outlive its worker, requires timers or approvals, or must resume from completed steps. Keep model calls and side effects in bounded activities, persist only necessary state, set retry and timeout limits, and use idempotency for every external mutation. Provide status, cancellation, and expiration behavior that a user can understand.',
          'For the surrounding control loop, read the reliable error handling and multi-agent system design guides. Use the LLM API Cost Calculator with measured retry counts when estimating inference spend. The official Temporal durable execution guide explains history replay and activity behavior in more depth.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Does a durable workflow make an external side effect exactly once?',
        answer:
          'No. A timeout can leave the result ambiguous. Make activities idempotent with a stable key and reconcile against the external system.',
      },
      {
        question: 'Should every agent call be a durable workflow?',
        answer:
          'No. Use ordinary request handling for short operations. Durable orchestration earns its complexity when work must survive restarts, wait for people, or resume across multiple steps.',
      },
    ],
    references: [
      { title: 'Temporal: What is Durable Execution?', url: 'https://docs.temporal.io/durable-execution' },
      { title: 'Temporal TypeScript SDK documentation', url: 'https://docs.temporal.io/develop/typescript' },
      { title: 'Temporal: Retry Policies', url: 'https://docs.temporal.io/encyclopedia/retry-policies' },
    ],
    related: [
      { title: 'Designing Reliable Error Handling for AI Agent Workflows', href: '/blog/reliable-ai-agent-error-handling' },
      { title: 'Designing Multi-Agent Systems', href: '/blog/designing-multi-agent-systems' },
      { title: 'LLM API Cost Calculator', href: '/tools/llm-cost-calculator' },
    ],
  },
  'model-routing-for-production-llm-apps': {
    takeaway:
      'Route by explicit task requirements and measured capability, not a model name embedded throughout the codebase. Start with one tested model per task class, set a budget and timeout, validate the result, and escalate only when a defined check fails and a second attempt is safe.',
    diagramCaption:
      'A routing policy chooses among approved models, validates the result, and records the reason for every escalation.',
    diagramSteps: [
      { title: 'Classify task', detail: 'risk + complexity' },
      { title: 'Select route', detail: 'approved model' },
      { title: 'Validate output', detail: 'schema + evals' },
      { title: 'Escalate safely', detail: 'budget + trace' },
    ],
    imageAlt:
      'A dark-background decision flow showing task classification, model selection, output validation, and bounded escalation for an LLM application.',
    imageCaption:
      'Routing is a versioned policy decision; record the reason and result so a quality or cost regression can be traced.',
    sections: [
      {
        heading: 'One global model default hides different workloads',
        paragraphs: [
          'A production application may summarize short messages, extract fields, answer questions over documents, and reason through a multi-step support case. One model can handle all of them, but it may be too expensive for routine work or too weak for the most complex cases. A model router can match a task to an approved capability tier, but a careless router creates a new source of silent quality regressions.',
          'Do not route from intuition alone. Define what each task needs, build a small evaluation set, and compare candidate models on the same examples. Record correctness, refusal behavior, latency, input and output tokens, and cost. Route to the least expensive option that meets the task’s acceptance criteria, then revisit the policy when models or prices change.',
        ],
      },
      {
        heading: 'Route on task contracts, not prompt length alone',
        paragraphs: [
          'Input length is a useful capacity signal, not a complete measure of difficulty. A short request that asks for an irreversible account change may need stronger validation and human approval than a long routine summary. Include task type, risk class, output schema, latency objective, and data policy in the routing decision. These fields should come from trusted application logic, not labels the model assigns to its own request.',
          'Keep routing separate from authorization. A high-capability model does not receive additional permissions, and a low-cost model does not get to skip a required check. If two models are approved for a task, they should still operate behind the same business rules and tool permissions.',
        ],
      },
      {
        heading: 'Compare routing strategies',
        paragraphs: [
          'A fixed model is easiest to test and operate. Rules-based routing is explainable and works well when task classes are known. A model-based router can classify ambiguous work, but it adds another call, another failure mode, and a decision that must be evaluated. Start with explicit rules; add a classifier only when measured errors show that hand-authored categories are not enough.',
          'Treat fallback as a policy, not a generic retry. A provider outage may justify a different approved endpoint, but a low-quality answer should only trigger escalation when the output can be safely repeated and the extra cost is bounded. Never route a sensitive request to a less restricted provider just because the preferred one timed out.',
        ],
        table: {
          headers: ['Strategy', 'Added latency', 'Explainability', 'Failure risk', 'Best fit'],
          rows: [
            ['Fixed model', 'None', 'High', 'One-size-fits-all cost or quality', 'Stable, narrow workload'],
            ['Rules by task', 'Low', 'High', 'Misclassified task metadata', 'Known task classes and SLOs'],
            ['Model-based router', 'One extra decision call', 'Medium to low', 'Router errors and cascading failure', 'Ambiguous tasks with measured benefit'],
          ],
        },
      },
      {
        heading: 'Implement a bounded, typed routing policy',
        paragraphs: [
          'Keep provider names and model IDs in configuration. The application should request a capability such as “extract” or “complex-analysis,” then map that capability to an approved model. This makes model migrations reviewable and prevents provider-specific identifiers from spreading through business logic. Log the selected route and policy version, but do not log the prompt as a routing diagnostic.',
          'The TypeScript example below demonstrates deterministic routing and one bounded escalation. The caller supplies a validator that represents an application requirement, not a vague quality score. A timeout or provider failure is not automatically a reason to retry on a different model; classify errors and keep the total attempt budget explicit.',
        ],
        code: `type Task = {
  kind: 'extract' | 'analyze';
  risk: 'routine' | 'sensitive';
  inputTokens: number;
};
type ModelResult = { value: unknown; model: string };
type Invoke = (model: string, task: Task, signal: AbortSignal) => Promise<ModelResult>;
type Validator = (task: Task, value: unknown) => boolean;

const routes = {
  extract: { primary: 'small-approved', fallback: 'quality-approved' },
  analyze: { primary: 'quality-approved', fallback: null },
} as const;

export async function runRoutedTask(
  task: Task,
  invoke: Invoke,
  validate: Validator,
): Promise<ModelResult> {
  if (task.risk === 'sensitive' && task.inputTokens > 20_000) {
    throw new Error('Sensitive task exceeds the approved context budget');
  }
  const route = routes[task.kind];
  const models = route.fallback ? [route.primary, route.fallback] : [route.primary];

  for (const [index, model] of models.entries()) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12_000);
    try {
      const result = await invoke(model, task, controller.signal);
      if (validate(task, result.value)) return result;
      if (index === models.length - 1) {
        throw new Error(\`No approved route produced a valid result for \${task.kind}\`);
      }
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error('Routing policy exhausted without a result');
}`,
      },
      {
        heading: 'Use a rate-card calculation, not a claimed universal saving',
        paragraphs: [
          'Suppose 1,000 requests each use 6,000 input and 1,000 output tokens. At illustrative rates of $0.15 per million input tokens and $0.60 per million output tokens, the lower-cost route is $0.90 + $0.60 = $1.50 per 1,000 calls. If a higher-capability route hypothetically costs $2 per million input and $8 per million output, the same traffic would cost $20. These are arithmetic examples, not current vendor prices.',
          'If 90% of requests meet the low-cost route’s evaluation threshold and 10% require the higher tier, the mixed total is 900 × $0.0015 + 100 × $0.02 = $3.35 per 1,000 requests. Compare that with the all-high-tier $20 example, then include router calls, retries, cache behavior, and human correction. A routing policy that saves tokens but increases rework may increase the actual cost per accepted outcome.',
        ],
      },
      {
        heading: 'Set quality and latency gates by task class',
        paragraphs: [
          'Build test cases for ordinary inputs, boundary lengths, ambiguous requests, malformed outputs, refusals, and examples where the task should not proceed. Measure each model by task class, not by a single aggregate score. For an extractor, exact field accuracy and invalid-schema rate matter. For a research answer, evidence support and citation accuracy may matter more than stylistic preference.',
          'Define a release rule such as: no increase in unauthorized actions, no more than a one-percentage-point regression in exact extraction on the holdout set, and p95 completion under the product’s stated limit. These values must come from the product’s risk tolerance; they are examples of measurable gates, not universal thresholds. Run the same set when changing the router, prompt, provider, or model version.',
        ],
      },
      {
        heading: 'Edge cases that make routers unsafe or uneconomic',
        paragraphs: [
          'A router can send a request to a model that cannot satisfy its structured-output or context requirement. Check capabilities before rollout and validate the returned shape in application code. If the validator fails, preserve the failure category and avoid sending the same request repeatedly until a model happens to pass.',
          'A second edge case is a retry storm: multiple layers each retry twice, turning one failed request into many paid calls during a provider incident. Give the complete workflow one attempt budget, respect `Retry-After` when applicable, use backoff with jitter, and enforce a total deadline. Another edge case is prompt injection in user content that tries to influence a model-based router; trusted task metadata and server-side policy must remain authoritative.',
          'Finally, model aliases can resolve to new versions without a source change. Record the resolved model and provider response metadata when available. Run a canary evaluation before shifting traffic, and keep a rollback mapping ready. Do not confuse a successfully completed HTTP request with an output that met the product contract.',
        ],
      },
      {
        heading: 'Canary routing changes and make rollback boring',
        paragraphs: [
          'A model change can alter refusal rates, output structure, latency, and token use even when the API contract stays the same. Begin with offline evaluation, then route a small, approved slice of traffic through the new policy while keeping the previous route available. Compare outcomes on the same task classes and inspect failures before increasing traffic. Do not send sensitive requests to a canary provider unless the data policy already permits it.',
          'A canary should have explicit stop conditions. As an example, pause a rollout if schema failures double from a 1% baseline, if p95 latency exceeds a 10-second objective, or if any prohibited action appears in the evaluation set. These are illustrative thresholds; choose thresholds from real baseline data and risk. Aggregate quality scores should not override a severe safety regression in one workflow.',
          'Keep denominators visible in every comparison. A 20% increase in errors can mean one additional failure out of five or one thousand additional failures out of five thousand; those need different responses. Report sample size, confidence or run-to-run variation when relevant, and break results down by task class, language, and input-length band so a popular easy task does not hide a regression in a less common workflow.',
          'Rollback needs a tested owner and a clear trigger. Decide who can switch the mapping, how quickly traffic stops, whether in-flight requests finish, and how the team will identify outputs created by the new model. A rollback should restore the prior approved route, not disable schema validation or bypass authorization to get the dashboard green.',
          'Record the routing-policy version, requested model, resolved model, provider, task class, and fallback reason in a trace. A stable decision record makes it possible to compare requests during a rollout without storing prompts. Keep the old mapping available as a fast rollback, and verify that the application can switch back without draining all traffic or changing authorization rules.',
          'Control the evaluation sample. Compare similar inputs, segment by language and input length, and use a holdout set that was not used to tune the router. If a model is nondeterministic, repeat a subset of tasks and report sample size and variation rather than presenting one run as a reliable average. Review the worst failures manually; a small but severe regression can disappear inside a large aggregate.',
          'Finally, treat router complexity as a cost. A separate classifier call adds latency and spend, and a chain of fallbacks can multiply both. Measure the percentage of requests that actually use each route. If a route almost never handles traffic or fails to improve accepted outcomes, remove it rather than keeping it because it looked useful in a design review.',
        ],
      },
      {
        heading: 'A practical routing checklist',
        paragraphs: [
          'Start with two or three task classes and explicit, version-controlled rules. Keep one primary route per class, add a fallback only for a documented and approved failure, and constrain total latency and spend. Save evaluation fixtures and track cost per accepted request alongside model quality, latency percentiles, retry rates, and fallback frequency.',
          'For price and token assumptions, use the LLM API Cost Calculator and Token Estimator, then replace estimates with measured traces. For workflow scoring and regression sets, see eval-driven development for AI agents. Provider guidance on model selection is a useful provider-specific reference, not a replacement for your own tests.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Should a model judge whether its own answer needs escalation?',
        answer:
          'Do not use self-reported confidence as the only gate. Prefer deterministic validators and task-specific evaluations; if a model grader is used, calibrate it against human-reviewed examples.',
      },
      {
        question: 'Should every timeout trigger a fallback model?',
        answer:
          'Not automatically. Check the task’s data policy, total deadline, retry budget, and whether the fallback endpoint is approved for that data.',
      },
    ],
    references: [
      {
        title: 'OpenAI API: Model selection',
        url: 'https://developers.openai.com/api/docs/guides/model-selection',
      },
      {
        title: 'OpenAI API: Models and providers for agents',
        url: 'https://developers.openai.com/api/docs/guides/agents/models',
      },
      {
        title: 'Anthropic: Prompt caching',
        url: 'https://platform.claude.com/docs/en/build-with-claude/prompt-caching',
      },
    ],
    related: [
      { title: 'Eval-Driven Development: Testing AI Agents Beyond the Happy Path', href: '/blog/eval-driven-development-ai-agents' },
      { title: 'RAG vs. Long Context', href: '/blog/rag-vs-long-context' },
      { title: 'LLM API Cost Calculator', href: '/tools/llm-cost-calculator' },
    ],
  },
};

export const productionArticleSlugs = Object.keys(productionArticles);

function FlowDiagram({ slug, caption, steps }: {
  slug: string;
  caption: string;
  steps: DiagramStep[];
}) {
  const titleId = `${slug}-flow-title`;
  const descriptionId = `${slug}-flow-description`;

  return (
    <figure className="my-8">
      <svg
        viewBox="0 0 1200 230"
        role="img"
        aria-labelledby={`${titleId} ${descriptionId}`}
        className="h-auto w-full rounded-xl"
      >
        <title id={titleId}>System flow for {slug.replace(/-/g, ' ')}</title>
        <desc id={descriptionId}>{caption}</desc>
        <rect width="1200" height="230" rx="18" fill="#0f172a" />
        {steps.map((step, index) => {
          const x = 20 + index * 300;
          return (
            <g key={step.title}>
              {index > 0 && (
                <>
                  <line x1={x - 34} y1="115" x2={x - 8} y2="115" stroke="#38bdf8" strokeWidth="3" />
                  <path d={`M ${x - 13} 108 L ${x - 5} 115 L ${x - 13} 122`} fill="none" stroke="#38bdf8" strokeWidth="3" />
                </>
              )}
              <rect x={x} y="61" width="260" height="108" rx="12" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
              <text x={x + 16} y="105" fill="#f8fafc" fontSize="21" fontWeight="700">{step.title}</text>
              <text x={x + 16} y="137" fill="#cbd5e1" fontSize="16">{step.detail}</text>
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-2 text-sm text-slate-600">{caption}</figcaption>
    </figure>
  );
}

export default function ProductionArticleBody({ slug }: { slug: string }): ReactNode {
  const content = productionArticles[slug];
  if (!content) return null;

  return (
    <div className="prose prose-lg prose-slate max-w-none prose-headings:font-bold prose-a:text-blue-600 prose-pre:bg-slate-900 prose-pre:text-slate-50">
      <div className="mb-10 rounded-xl border border-blue-100 bg-blue-50 p-5 text-slate-700">
        <strong className="text-blue-700">Quick answer — </strong>
        {content.takeaway}
      </div>
      <FlowDiagram slug={slug} caption={content.diagramCaption} steps={content.diagramSteps} />
      <figure className="my-8">
        <Image
          src={`/images/blog/${slug}/${slug}-field-guide.svg`}
          width={1200}
          height={675}
          alt={content.imageAlt}
        />
        <figcaption className="mt-2 text-sm text-slate-600">{content.imageCaption}</figcaption>
      </figure>
      {content.sections.map((section) => (
        <section key={section.heading}>
          <h2>{section.heading}</h2>
          {section.paragraphs.map((paragraph, index) => (
            <p key={`${section.heading}-${index}`}>{paragraph}</p>
          ))}
          {section.table && (
            <div className="my-6 overflow-x-auto">
              <table>
                <thead>
                  <tr>{section.table.headers.map((header) => <th key={header}>{header}</th>)}</tr>
                </thead>
                <tbody>
                  {section.table.rows.map((row) => (
                    <tr key={row[0]}>{row.map((cell, index) => <td key={`${row[0]}-${index}`}>{cell}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {section.bullets && (
            <ul>{section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
          )}
          {section.code && <pre><code>{section.code}</code></pre>}
        </section>
      ))}
      <h2>Frequently asked questions</h2>
      {content.faqs.map((faq) => (
        <section key={faq.question}>
          <h3>{faq.question}</h3>
          <p>{faq.answer}</p>
        </section>
      ))}
      <h2>Related reading and tools</h2>
      <ul>
        {content.related.map((article) => (
          <li key={article.href}><a href={article.href}>{article.title}</a></li>
        ))}
      </ul>
      <h2>References</h2>
      <ul>
        {content.references.map((reference) => (
          <li key={reference.url}>
            <a href={reference.url} target="_blank" rel="noopener noreferrer">{reference.title}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}
