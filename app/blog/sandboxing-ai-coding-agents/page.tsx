import type { Metadata } from 'next';
import ArticleShell from '@/components/ArticleShell';
import { getArticle } from '@/lib/articles';

const article = getArticle('sandboxing-ai-coding-agents')!;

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

export default function SandboxingAgentsArticle() {
  return (
    <ArticleShell article={article}>
      <div className="mb-10 rounded-xl border border-blue-100 bg-blue-50 p-5 text-slate-700">
        <strong className="text-blue-700">TL;DR — </strong>
        An AI coding agent that can run shell commands may also reach files, credentials, and
        networks available to that process. Give it a disposable workspace, narrow filesystem
        and network permissions, no production secrets, and a review gate before changes leave
        the sandbox. Isolation reduces the blast radius; it does not make untrusted code safe by
        itself.
      </div>

      <div className="prose prose-lg prose-slate max-w-none prose-headings:font-bold prose-a:text-blue-600 prose-pre:bg-slate-900 prose-pre:text-slate-50">
        <h2>Why coding agents need an execution boundary</h2>
        <p>
          A coding agent can inspect a repository, edit files, run tests, and call developer
          tools. Those abilities make it useful—and make its execution environment important. A
          malicious dependency, a compromised prompt source, or a mistaken command can cause harm
          if the process has broad access to the developer’s home directory, tokens, private
          network, or production systems.
        </p>
        <p>
          The relevant question is not only “Can the model be trusted?” It is “What can any
          command started by this agent reach?” Treat generated code and repository instructions
          as inputs to a system that may make mistakes. Apply the same least-privilege thinking
          you would use for a CI runner processing an untrusted pull request.
        </p>

        <h2>Make the workspace disposable</h2>
        <p>
          Run the agent against a worktree, container, or temporary checkout that contains only
          the source and fixtures needed for the task. Avoid mounting the full home directory or
          unrelated repositories. Make the intended source path writable and keep credentials,
          deployment files, and production data outside the workspace unless the task truly
          needs them.
        </p>
        <p>
          A disposable environment makes reset and review easier. It also lets a team preserve
          the human’s current working tree while the agent experiments. Before accepting changes,
          inspect the patch, run the project’s checks, and decide explicitly which files should
          be copied or merged back.
        </p>

        <h2>Restrict filesystem and network access</h2>
        <p>
          Filesystem policy should distinguish read access from write access. Source files and
          test fixtures may need to be readable; only the task’s working tree may need to be
          writable. Exclude SSH keys, cloud credentials, browser profiles, package-manager
          secrets, and other unrelated paths. On platforms that support it, make the workspace
          read-only except for an explicit output directory.
        </p>
        <p>
          Network access should also be deliberate. Package installation and documentation
          lookup may need outbound access, but unrestricted network access can allow data
          exfiltration or arbitrary downloads. Start with network disabled or limited to known
          hosts, then add narrow exceptions when a reproducible task needs them. A local
          sandbox does not automatically isolate remote services or remote MCP servers.
        </p>

        <h2>Keep credentials out of the agent’s reach</h2>
        <p>
          Prefer short-lived, narrowly scoped credentials that are injected only into the step
          that needs them. Do not place an administrator token in an environment shared with
          arbitrary shell commands. For routine coding tasks, the agent usually needs no
          production credential at all. If it needs to publish or deploy, separate that action
          into a human-reviewed pipeline after the code has passed checks.
        </p>
        <p>
          Scrub secrets from logs and artifacts. A sandbox can limit where commands run, but it
          cannot undo a credential that was copied into a prompt, printed in a test log, or
          committed to the branch. Secret scanning and least-privilege access remain necessary
          controls.
        </p>

        <h2>Use a staged workflow instead of one large permission grant</h2>
        <ol>
          <li>Let the agent inspect the relevant code with read-only access.</li>
          <li>Allow edits only in a disposable worktree.</li>
          <li>Run tests and static checks in the isolated environment.</li>
          <li>Review the diff and generated files before granting any additional access.</li>
          <li>Run deployment or data-changing steps through a separate approved process.</li>
        </ol>
        <p>
          This sequence avoids giving broad permissions just to save a confirmation step. If an
          agent needs new access, ask what operation requires it, whether a narrower capability
          would work, and how the output will be reviewed.
        </p>

        <h2>Know what the sandbox does not guarantee</h2>
        <p>
          A container is not automatically a strong security boundary. Its isolation depends on
          the host kernel, runtime configuration, mounted paths, capabilities, and network
          policy. Do not expose a privileged Docker socket or mount sensitive host directories
          into an untrusted workload. For high-risk code execution, use a platform designed for
          isolation and follow its threat model rather than treating a default container as
          equivalent to a separate machine.
        </p>
        <p>
          Sandbox failures are also possible. Verify that the policy is enabled, inspect the
          actual permissions, and test denied operations. Some developer tools may run outside
          the sandbox or have their own network and credential access. Review those integrations
          separately instead of assuming they inherit the same restrictions.
        </p>

        <h2>Use the same boundary in continuous integration</h2>
        <p>
          If an agent opens a pull request or runs in a CI job, apply the same scrutiny to the
          runner. Give each job a clean environment, avoid reusing writable workspaces between
          unrelated tasks, and limit which secrets are available to code from an untrusted
          branch. A test command can execute repository scripts, package lifecycle hooks, or
          generated binaries; it should not receive deployment credentials simply because the
          job needs to compile the project.
        </p>
        <p>
          Separate the ability to propose a change from the ability to merge or release it. Use
          branch protection, required checks, and human review for sensitive repositories. If
          automation needs to publish an artifact, prefer a narrowly scoped identity and a
          distinct release job that runs only after the source and build have passed the
          organization’s checks.
        </p>

        <h2>Test with an explicit permission matrix</h2>
        <p>
          Write down what the agent should be able to read, change, and contact. Then test both
          allowed and denied cases: read a source file, write in the worktree, attempt to read a
          secret path, reach an unapproved host, and start a command outside the allowed
          directory. A useful policy is one whose boundaries can be demonstrated, not just
          described in a settings file.
        </p>
        <p>
          Record the sandbox configuration alongside the task, tool versions, and test results.
          That makes a successful run more reproducible and helps diagnose why the same agent
          behaves differently on a developer laptop and a CI runner.
        </p>

        <h2>Start with low-risk tasks</h2>
        <p>
          Begin with documentation fixes, isolated tests, or small changes that need no
          credentials or network. Increase access only when a specific workflow demonstrates a
          need. In November 2026, Gartner identified agent sandboxing as a strategic software
          engineering trend; the practical lesson for a small project is not to build an
          elaborate platform immediately, but to stop treating an agent’s shell as harmless.
        </p>
        <p>
          A secure coding-agent setup combines isolation, narrow permissions, review, and
          recovery. None of those replaces the others. If the agent makes an unsafe change, the
          environment should limit what it can affect and make the result easy to detect and
          discard.
        </p>

        <h2>References</h2>
        <ul>
          <li>
            <a href="https://docs.github.com/copilot/concepts/security-governance-and-network-settings/about-cloud-and-local-sandboxes" target="_blank" rel="noopener noreferrer">
              GitHub Docs: Cloud and local sandboxes for Copilot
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
