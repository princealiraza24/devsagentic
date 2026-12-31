import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: {
    absolute: 'Best Open Source MCP Servers: A Practical List for Developers | DevAgentic',
  },
  description:
    'A practical list of the best open source MCP servers for developers — what each one does, when to use it, and how to connect it safely to your AI agent.',
  alternates: { canonical: '/mcp-servers' },
};

const serverGroups = [
  {
    title: 'Files and local data',
    servers: [
      {
        name: 'Filesystem server',
        description:
          'The reference server for local files. It lets an agent read, write, and search inside directories you explicitly allow, which makes it the starting point for coding assistants and document workflows. Scope it to one project folder, never your whole home directory.',
      },
      {
        name: 'Memory server',
        description:
          'A simple knowledge-graph store that lets an agent remember facts and relationships between sessions. Useful for personal assistants and long-running projects where the model needs continuity beyond one chat.',
      },
    ],
  },
  {
    title: 'Code and Git',
    servers: [
      {
        name: 'Git server',
        description:
          'Exposes repository operations such as status, diff, log, and commit history, so an agent can inspect changes and explain them in context. Pair it with confirmation prompts before allowing any write operation.',
      },
      {
        name: 'GitHub server',
        description:
          "GitHub's official MCP server connects agents to repositories, issues, and pull requests through the GitHub API. Use a token scoped to the repositories and permissions the task actually needs, not a broad personal token.",
      },
    ],
  },
  {
    title: 'Databases',
    servers: [
      {
        name: 'Postgres server',
        description:
          'Lets an agent inspect schemas and run queries against a PostgreSQL database. Prefer a read-only database user for exploration, and only grant write access for specific, reviewed tasks.',
      },
      {
        name: 'Supabase server',
        description:
          "Supabase's official MCP server connects agents to your Supabase project: tables, SQL, and project configuration. Scope access per project and review what the connection can change before using it on production data.",
      },
      {
        name: 'SQLite server',
        description:
          'A lightweight option for local SQLite databases, handy for prototypes, personal data, and offline analysis where running a full database server is overkill.',
      },
    ],
  },
  {
    title: 'Web, search, and browser',
    servers: [
      {
        name: 'Fetch server',
        description:
          'Retrieves a web page and converts it to markdown the model can read. A simple, predictable way to give an agent current documentation or reference material without a full browser.',
      },
      {
        name: 'Search servers',
        description:
          "Community and provider search servers (for example Brave Search) give agents live web results with citations. Check the provider's API key requirements and rate limits before depending on one.",
      },
      {
        name: 'Playwright server',
        description:
          "Microsoft's Playwright MCP server drives a real browser: navigating pages, clicking, filling forms, and reading page state. Powerful for testing and automation, and exactly the kind of server that deserves confirmation prompts, because it can act on logged-in sessions.",
      },
    ],
  },
  {
    title: 'Thinking and utilities',
    servers: [
      {
        name: 'Sequential Thinking server',
        description:
          'A reference server that gives the model a structured scratchpad for breaking hard problems into steps. It touches no external data, so it is one of the safest servers to try first.',
      },
      {
        name: 'Time server',
        description:
          'Answers time and timezone questions accurately instead of letting the model guess. Small, but it removes a whole class of silly errors in scheduling and log analysis.',
      },
    ],
  },
];

const faqs = [
  {
    question: 'What are the best open source MCP servers?',
    answer:
      'The best open source MCP servers are the ones that match your task with the least access: a filesystem server for local files, a database server scoped to one project, a fetch or search server for web content, and a Git or GitHub server for repositories. This list groups practical options by job so you can pick by use case instead of installing everything.',
  },
  {
    question: 'What is an MCP server?',
    answer:
      'An MCP server is a program that exposes tools, resources, and prompts to an AI application through the Model Context Protocol. The AI host connects to the server, discovers what it offers, and can then call its tools — for example, reading a file or querying a database — inside a conversation.',
  },
  {
    question: 'Are open source MCP servers safe to use?',
    answer:
      'Open source helps because you can inspect the code, but it is not a safety guarantee. Check the maintainer, recent activity, and the permissions the server requests. Run local servers with narrow filesystem access, use scoped or read-only credentials where possible, and keep confirmation prompts on for actions that write or delete.',
  },
  {
    question: 'How do I connect an MCP server to my AI agent?',
    answer:
      "Most MCP clients take a JSON configuration naming the server command or URL and its environment variables. Our free MCP Config Generator builds that configuration for common clients; you then paste it into your client's MCP settings and restart the client so it can discover the server's tools.",
  },
  {
    question: 'What is the difference between local and remote MCP servers?',
    answer:
      'A local MCP server runs on your machine, usually as a child process, and is a good fit for files and local tools. A remote MCP server runs over the network and suits shared services and APIs, but then authentication, endpoint identity, and data leaving your machine need extra care.',
  },
  {
    question: 'How many MCP servers should I connect at once?',
    answer:
      "Start with one or two that match the task. Every connected server adds tools to the model's context and more ways for it to pick the wrong one. Add servers deliberately, and remove ones you are not using.",
  },
];

export default function McpServersPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <header className="mb-10">
        <h1 className="mb-4 text-4xl font-extrabold text-slate-900">
          Best Open Source MCP Servers
        </h1>
        <p className="text-xl text-slate-600">
          Looking for the best MCP servers to connect your AI agent to real tools and data? This
          open source MCP servers list collects practical Model Context Protocol servers that
          developers actually use — for files, databases, code, search, and the browser — grouped
          by the job they do, with a short note on when each one is the right choice. Every server
          here is open source, so you can read the code, check its permissions, and run it locally
          before trusting it with your data. If you are new to the protocol, start with our guide
          to <Link href="/blog/mcp-explained-for-developers">MCP explained for developers</Link>,
          then come back here to pick a server and generate its configuration with the free{' '}
          <Link href="/tools/mcp-config-generator">MCP Config Generator</Link>.
        </p>
      </header>

      <div className="space-y-10">
        <section>
          <h2 className="mb-3 text-2xl font-bold text-slate-900">
            How we choose MCP servers for this list
          </h2>
          <p className="leading-relaxed text-slate-700">
            We favour MCP servers that are open source, actively maintained, narrow in scope, and
            clear about the permissions they need. A good MCP server does one job well: it exposes
            a small set of tools with clear names, validates its inputs, and does not ask for
            broader access than the task requires. This list is grouped by use case rather than
            ranked with scores, because the best server is the one that matches your task with the
            least access. Before connecting any server — open source or not — check who maintains
            it, what data it can reach, and whether it can write or delete, not just read.
          </p>
        </section>

        <div className="grid gap-6 md:grid-cols-2">
          {serverGroups.map((group) => (
            <section
              key={group.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <h2 className="mb-4 text-2xl font-bold text-slate-900">{group.title}</h2>
              <ul className="space-y-4">
                {group.servers.map((server) => (
                  <li key={server.name} className="leading-relaxed text-slate-700">
                    <strong className="text-slate-900">{server.name}</strong> — {server.description}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <section>
          <h2 className="mb-3 text-2xl font-bold text-slate-900">How to connect a server safely</h2>
          <p className="leading-relaxed text-slate-700">
            Most MCP clients take a JSON configuration naming the server command or URL and its
            environment variables. Generate that configuration with the free{' '}
            <Link href="/tools/mcp-config-generator">MCP Config Generator</Link>, paste it into
            your client&apos;s MCP settings, and restart the client so it can discover the
            server&apos;s tools. Then follow three rules: start with one or two servers that match
            the task, grant the narrowest access that works (one folder, one project, read-only
            where possible), and keep confirmation prompts on for anything that writes, deletes,
            or sends. When you are ready to build agents around these tools, see our overview of{' '}
            <Link href="/agents">AI agents</Link> and the{' '}
            <Link href="/frameworks">frameworks</Link> developers use to build them.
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
