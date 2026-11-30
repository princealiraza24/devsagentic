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
