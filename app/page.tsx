import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
} from 'lucide-react';
import { articles } from '@/lib/articles';
import { tools } from '@/lib/tools';
import ArticleThumbnail from '@/components/ArticleThumbnail';
const popularToolTitles = [
  'MCP Config Generator',
  'LLM Cost Calculator',
  'LLM Token Estimator',
  'Context Window Planner',
  'RAG Chunk Visualizer',
  'JSON Formatter',
];
const popularTools = popularToolTitles
  .map((title) => tools.find((tool) => tool.title === title))
  .filter((tool) => tool !== undefined);

export const metadata = {
  title: 'DevAgentic — Dev Agentic AI Engineering Guides and Free Tools',
  description: 'DevAgentic (dev agentic) is a practical AI engineering site: guides on MCP servers, RAG, and AI agents, plus free browser tools for LLM developers.',
  alternates: { canonical: '/' },
};

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="py-24 px-4 text-center bg-gradient-to-b from-blue-50 to-white">
        <div className="max-w-4xl mx-auto space-y-6">
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-slate-900">
            Architecting the Future of <br className="hidden md:block"/> 
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Agentic Workflows</span>
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            DevAgentic is where dev agentic engineering gets practical: deep guides on MCP servers, RAG, and AI agents, plus free tools for building AI-powered applications.
          </p>
          <div className="flex justify-center gap-4 pt-6">
            <Link href="/blog" className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors">
              Read Articles
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/tools" className="inline-flex items-center gap-2 bg-white text-slate-700 border border-slate-200 px-6 py-3 rounded-lg font-medium hover:bg-slate-50 transition-colors">
              Try Tools
            </Link>
          </div>
          <div className="grid max-w-2xl grid-cols-3 gap-3 pt-8 mx-auto">
            <div className="rounded-xl border border-slate-200 bg-white/90 px-3 py-4 shadow-sm">
              <strong className="block text-2xl text-slate-900">{articles.length}</strong>
              <span className="text-sm text-slate-600">Articles</span>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white/90 px-3 py-4 shadow-sm">
              <strong className="block text-2xl text-slate-900">{tools.length}</strong>
              <span className="text-sm text-slate-600">Free Tools</span>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white/90 px-3 py-4 shadow-sm">
              <strong className="block text-2xl text-slate-900">100%</strong>
              <span className="text-sm text-slate-600">Free</span>
            </div>
          </div>
        </div>
      </section>

      {/* Featured content */}
      <section className="py-20 px-4 max-w-6xl mx-auto w-full">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-blue-600">From the blog</p>
            <h2 className="text-3xl font-bold text-slate-900">Practical engineering guides</h2>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/agents" className="text-sm font-semibold text-blue-600 hover:underline">
              AI agents
            </Link>
            <Link href="/frameworks" className="text-sm font-semibold text-blue-600 hover:underline">
              agent frameworks
            </Link>
            <Link href="/blog" className="hidden items-center gap-2 text-sm font-semibold text-blue-600 hover:underline sm:inline-flex">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {articles.slice(0, 3).map((article) => (
            <Link key={article.slug} href={article.path} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
              <ArticleThumbnail article={article} />
              <div className="p-6 md:p-8">
                <span className="text-xs font-semibold uppercase tracking-wide text-blue-600">{article.category}</span>
                <h3 className="mt-3 text-xl font-bold text-slate-900 group-hover:text-blue-600">{article.title}</h3>
                <p className="mt-3 line-clamp-3 leading-relaxed text-slate-600">{article.description}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-600">
                  Read guide <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
        <div className="mt-16 mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-blue-600">Popular tools</p>
            <h2 className="text-3xl font-bold text-slate-900">Popular Tools</h2>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/mcp-servers" className="text-sm font-semibold text-blue-600 hover:underline">
              MCP servers list
            </Link>
            <Link href="/tools" className="hidden items-center gap-2 text-sm font-semibold text-blue-600 hover:underline sm:inline-flex">
              View all tools <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {popularTools.map((tool) => (
            <Link key={tool!.href} href={tool!.href} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
              <Image
                src={tool!.image}
                alt=""
                width={1200}
                height={630}
                className="aspect-[1200/630] w-full object-cover"
              />
              <div className="p-6">
                <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-600">{tool!.title}</h3>
                <p className="mt-2 text-slate-600">{tool!.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
