export type Article = {
  slug: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  author: string;
  publishedAt: string;
  updatedAt: string;
  readingTime: string;
  path: string;
};

export const articles: Article[] = [
  {
    slug: 'model-routing-for-production-llm-apps',
    title: 'Model Routing for Production LLM Apps: Cost, Latency, and Quality',
    description:
      'Build a measurable model-routing policy for LLM applications, with explicit escalation rules, budget limits, and safeguards against silent quality regressions.',
    category: 'AI Engineering',
    tags: ['LLMs', 'Model Routing', 'AI Engineering', 'Cost Optimization'],
    author: 'Ali Raza',
    publishedAt: '2026-12-02',
    updatedAt: '2026-12-02',
    readingTime: '11 min read',
    path: '/blog/model-routing-for-production-llm-apps',
  },
  {
    slug: 'durable-execution-for-ai-agents',
    title: 'Durable Execution for AI Agents: Resume Work Without Repeating Side Effects',
    description:
      'Design long-running agent workflows that survive worker restarts, human approval waits, and transient service failures without duplicating external actions.',
    category: 'Agentic Workflows',
    tags: ['AI Agents', 'Durable Workflows', 'Reliability', 'Orchestration'],
    author: 'Ali Raza',
    publishedAt: '2026-12-01',
    updatedAt: '2026-12-01',
    readingTime: '11 min read',
    path: '/blog/durable-execution-for-ai-agents',
  },
  {
    slug: 'opentelemetry-for-ai-agent-observability',
    title: 'OpenTelemetry for AI Agents: Trace Decisions Without Logging Secrets',
    description:
      'Instrument model calls, tools, retries, and policy decisions as one trace while controlling sensitive payloads, high-cardinality attributes, and telemetry cost.',
    category: 'Agentic Workflows',
    tags: ['AI Agents', 'OpenTelemetry', 'Observability', 'Privacy'],
    author: 'Ali Raza',
    publishedAt: '2026-11-30',
    updatedAt: '2026-11-30',
    readingTime: '11 min read',
    path: '/blog/opentelemetry-for-ai-agent-observability',
  },
  {
    slug: 'local-llm-inference-vs-hosted-apis',
    title: 'Local LLM Inference vs. Hosted APIs: A Production Decision Guide',
    description:
      'Compare self-hosted inference and provider APIs using workload shape, utilization, privacy, operational ownership, and an auditable cost model.',
    category: 'AI Engineering',
    tags: ['LLMs', 'Local AI', 'Inference', 'System Design'],
    author: 'Ali Raza',
    publishedAt: '2026-11-29',
    updatedAt: '2026-11-29',
    readingTime: '11 min read',
    path: '/blog/local-llm-inference-vs-hosted-apis',
  },
  {
    slug: 'harness-engineering-for-ai-coding-agents',
    title: 'Harness Engineering for AI Coding Agents: Context, Controls, and Verification',
    description:
      'Build the repository context, narrow permissions, and deterministic feedback loop that let coding agents make reviewable changes instead of relying on prompt wording alone.',
    category: 'Developer Workflows',
    tags: ['AI Agents', 'Coding Agents', 'Harness Engineering', 'Developer Workflows'],
    author: 'Ali Raza',
    publishedAt: '2026-11-28',
    updatedAt: '2026-11-28',
    readingTime: '12 min read',
    path: '/blog/harness-engineering-for-ai-coding-agents',
  },
  {
    slug: 'structured-outputs-for-llm-apis',
    title: 'Structured Outputs for LLM APIs: Reliable JSON by Design',
    description:
      'Learn how schema-constrained model responses differ from ordinary JSON prompting, how to validate returned data, and where application checks still matter.',
    category: 'Developer Technologies',
    tags: ['LLMs', 'Structured Outputs', 'JSON Schema', 'API Integration'],
    author: 'Ali Raza',
    publishedAt: '2026-10-27',
    updatedAt: '2026-12-01',
    readingTime: '8 min read',
    path: '/blog/structured-outputs-for-llm-apis',
  },
  {
    slug: 'designing-multi-agent-systems',
    title: 'Designing Multi-Agent Systems: When to Split the Work',
    description:
      'Explore coordinator, handoff, and parallel-work patterns, plus the costs and failure modes to consider before adding more agents.',
    category: 'AI Agent Architecture',
    tags: ['AI Agents', 'Multi-Agent Systems', 'Orchestration', 'Reliability'],
    author: 'Ali Raza',
    publishedAt: '2026-10-20',
    updatedAt: '2026-12-01',
    readingTime: '9 min read',
    path: '/blog/designing-multi-agent-systems',
  },
  {
    slug: 'function-calling-vs-mcp',
    title: 'Function Calling vs. MCP: How They Fit Together',
    description:
      'Understand the difference between model-directed tool calls and the protocol that connects AI applications to reusable tools and context.',
    category: 'Developer Technologies',
    tags: ['MCP', 'Function Calling', 'AI Agents', 'API Integration'],
    author: 'Ali Raza',
    publishedAt: '2026-10-13',
    updatedAt: '2026-12-01',
    readingTime: '8 min read',
    path: '/blog/function-calling-vs-mcp',
  },
  {
    slug: 'building-a-rag-pipeline',
    title: 'Build a Practical RAG Pipeline: Ingestion, Retrieval, and Evaluation',
    description:
      'Follow the lifecycle of a retrieval-augmented generation system, from preparing source documents to measuring whether retrieved context helps.',
    category: 'AI Engineering',
    tags: ['RAG', 'Embeddings', 'Retrieval', 'Evaluation'],
    author: 'Ali Raza',
    publishedAt: '2026-10-06',
    updatedAt: '2026-12-01',
    readingTime: '10 min read',
    path: '/blog/building-a-rag-pipeline',
  },
  {
    slug: 'embeddings-for-semantic-search',
    title: 'Embeddings for Semantic Search: A Developer’s Guide',
    description:
      'Learn what text embeddings represent, how query and document vectors are compared, and how to evaluate semantic search beyond a demo.',
    category: 'AI Engineering',
    tags: ['Embeddings', 'Semantic Search', 'Vector Search', 'LLMs'],
    author: 'Ali Raza',
    publishedAt: '2026-09-29',
    updatedAt: '2026-12-01',
    readingTime: '8 min read',
    path: '/blog/embeddings-for-semantic-search',
  },
  {
    slug: 'ai-agent-memory-explained',
    title: 'AI Agent Memory Explained: Working, Short-Term, and Long-Term',
    description:
      'Separate the context assembled for one model call from session state and persistent memory, then choose storage and privacy boundaries deliberately.',
    category: 'AI Agent Architecture',
    tags: ['AI Agents', 'Agent Memory', 'Context Engineering', 'Privacy'],
    author: 'Ali Raza',
    publishedAt: '2026-09-22',
    updatedAt: '2026-12-01',
    readingTime: '8 min read',
    path: '/blog/ai-agent-memory-explained',
  },
  {
    slug: 'how-vector-databases-work',
    title: 'How Vector Databases Work in AI Applications',
    description:
      'A practical introduction to vector records, similarity metrics, approximate nearest-neighbor indexes, metadata filters, and retrieval trade-offs.',
    category: 'AI Engineering',
    tags: ['Vector Databases', 'Vector Search', 'Embeddings', 'RAG'],
    author: 'Ali Raza',
    publishedAt: '2026-09-15',
    updatedAt: '2026-12-01',
    readingTime: '9 min read',
    path: '/blog/how-vector-databases-work',
  },
  {
    slug: 'rag-vs-fine-tuning',
    title: 'RAG vs. Fine-Tuning: Choosing the Right LLM Adaptation',
    description:
      'Compare retrieval-augmented generation and fine-tuning by the problem each solves, data lifecycle, evaluation needs, cost, and operational risk.',
    category: 'AI Engineering',
    tags: ['RAG', 'Fine-Tuning', 'LLMs', 'Model Evaluation'],
    author: 'Ali Raza',
    publishedAt: '2026-09-08',
    updatedAt: '2026-12-01',
    readingTime: '8 min read',
    path: '/blog/rag-vs-fine-tuning',
  },
  {
    slug: 'mcp-explained-for-developers',
    title: 'MCP Explained: A Developer’s Guide to Tools and Context',
    description:
      'Understand MCP hosts, clients, and servers, the capabilities they exchange, and the practical steps for connecting an AI app to an MCP server.',
    category: 'Developer Technologies',
    tags: ['MCP', 'AI Agents', 'Developer Tools', 'Integrations'],
    author: 'Ali Raza',
    publishedAt: '2026-09-01',
    updatedAt: '2026-12-01',
    readingTime: '9 min read',
    path: '/blog/mcp-explained-for-developers',
  },
  {
    slug: 'what-are-ai-agents',
    title: 'What Are AI Agents? Architecture, Components, and How They Work',
    description:
      'A grounded introduction to AI agents, including the model, tools, control loop, state, guardrails, and when a simpler workflow is a better fit.',
    category: 'AI Agent Architecture',
    tags: ['AI Agents', 'Agent Architecture', 'Tools', 'Workflows'],
    author: 'Ali Raza',
    publishedAt: '2026-08-25',
    updatedAt: '2026-12-01',
    readingTime: '9 min read',
    path: '/blog/what-are-ai-agents',
  },
  {
    slug: 'spec-driven-development-ai-coding-agents',
    title: 'Spec-Driven Development for AI Coding Agents',
    description:
      'Turn a broad coding prompt into a small, testable specification that gives AI agents clear scope, repository context, and verifiable acceptance criteria.',
    category: 'Developer Workflows',
    tags: ['AI Agents', 'Coding Agents', 'Specifications', 'Testing'],
    author: 'Ali Raza',
    publishedAt: '2026-11-01',
    updatedAt: '2026-11-29',
    readingTime: '8 min read',
    path: '/blog/spec-driven-development-ai-coding-agents',
  },
  {
    slug: 'mcp-security-for-developers',
    title: 'MCP Security for Developers: Trust Boundaries, Tools, and Tokens',
    description:
      'A practical security checklist for Model Context Protocol integrations, from server trust and least privilege to token validation and human approval.',
    category: 'AI Engineering',
    tags: ['MCP', 'AI Agents', 'Security', 'Tool Calling'],
    author: 'Ali Raza',
    publishedAt: '2026-11-08',
    updatedAt: '2026-11-29',
    readingTime: '8 min read',
    path: '/blog/mcp-security-for-developers',
  },
  {
    slug: 'eval-driven-development-ai-agents',
    title: 'Eval-Driven Development: Testing AI Agents Beyond the Happy Path',
    description:
      'Build a practical evaluation loop for AI agents with representative cases, trace review, deterministic checks, and regression thresholds.',
    category: 'Agentic Workflows',
    tags: ['AI Agents', 'Evaluation', 'Testing', 'Reliability'],
    author: 'Ali Raza',
    publishedAt: '2026-11-15',
    updatedAt: '2026-11-29',
    readingTime: '8 min read',
    path: '/blog/eval-driven-development-ai-agents',
  },
  {
    slug: 'sandboxing-ai-coding-agents',
    title: 'Sandboxing AI Coding Agents: A Practical Security Boundary',
    description:
      'Learn how to isolate AI coding agents with scoped filesystem access, restricted networking, short-lived credentials, and reviewable changes.',
    category: 'Agentic Workflows',
    tags: ['AI Agents', 'Sandboxing', 'Security', 'Developer Tools'],
    author: 'Ali Raza',
    publishedAt: '2026-11-22',
    updatedAt: '2026-11-29',
    readingTime: '8 min read',
    path: '/blog/sandboxing-ai-coding-agents',
  },
  {
    slug: 'rag-vs-long-context',
    title: 'RAG vs. Long Context: Choosing the Right Knowledge Strategy',
    description:
      'Compare retrieval-augmented generation with long-context prompts and learn how to choose, evaluate, and secure a knowledge pipeline.',
    category: 'AI Engineering',
    tags: ['RAG', 'LLMs', 'AI Engineering', 'Evaluation'],
    author: 'Ali Raza',
    publishedAt: '2026-11-29',
    updatedAt: '2026-11-29',
    readingTime: '8 min read',
    path: '/blog/rag-vs-long-context',
  },
  {
    slug: 'migrating-ai-dashboards-vite-to-nextjs',
    title: 'Why Client-Side Rendering Can Be Bad for SEO — and How Next.js Can Help',
    description:
      'Learn how client-side rendering and SPA architecture create search indexing challenges, and how Next.js Server Components and ISR help solve them.',
    category: 'Frontend Architecture',
    tags: ['Next.js', 'SEO', 'React', 'Frontend Architecture'],
    author: 'Ali Raza',
    publishedAt: '2026-09-12',
    updatedAt: '2026-11-04',
    readingTime: '8 min read',
    path: '/blog/migrating-ai-dashboards-vite-to-nextjs',
  },
  {
    slug: 'nextjs-server-components-explained',
    title: 'Next.js Server Components Explained: When to Use Them',
    description:
      'A practical guide to Server Components, Client Components, data fetching, and choosing the right boundary in a Next.js application.',
    category: 'Frontend Architecture',
    tags: ['Next.js', 'React', 'Server Components'],
    author: 'Ali Raza',
    publishedAt: '2026-11-04',
    updatedAt: '2026-11-04',
    readingTime: '12 min read',
    path: '/blog/nextjs-server-components-explained',
  },
  {
    slug: 'reliable-ai-agent-error-handling',
    title: 'Designing Reliable Error Handling for AI Agent Workflows',
    description:
      'Practical patterns for retries, validation, timeouts, fallbacks, and observable failures in tool-using AI agents.',
    category: 'Agentic Workflows',
    tags: ['AI Agents', 'Reliability', 'Agentic Workflows'],
    author: 'Ali Raza',
    publishedAt: '2026-11-04',
    updatedAt: '2026-11-04',
    readingTime: '13 min read',
    path: '/blog/reliable-ai-agent-error-handling',
  },
];

export function getArticle(slug: string): Article | undefined {
  return articles.find((article) => article.slug === slug);
}

export function getRelatedArticles(slug: string, limit = 3): Article[] {
  const article = getArticle(slug);
  if (!article) return [];

  return articles
    .filter((candidate) => candidate.slug !== slug)
    .sort((a, b) => {
      const aMatches = a.tags.filter((tag) => article.tags.includes(tag)).length;
      const bMatches = b.tags.filter((tag) => article.tags.includes(tag)).length;
      return bMatches - aMatches;
    })
    .slice(0, limit);
}
