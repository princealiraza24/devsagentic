import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Braces,
  Calculator,
  CircleDollarSign,
  FileJson2,
  KeyRound,
  Layers,
  Scissors,
  ShieldCheck,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Developer Tools',
  description: 'Free browser-based tools for AI engineers and web developers.',
  alternates: { canonical: '/tools' },
};

const tools = [
  {
    href: '/tools/token-estimator',
    title: 'LLM Token Estimator',
    description: 'Estimate characters, words, lines, and approximate tokens in a prompt.',
    icon: Calculator,
  },
  {
    href: '/tools/llm-cost-calculator',
    title: 'LLM API Cost Calculator',
    description: 'Compare monthly token costs with your current input and output prices.',
    icon: CircleDollarSign,
  },
  {
    href: '/tools/context-window-planner',
    title: 'Context Window Planner',
    description: 'Allocate a model context budget across instructions, retrieval, history, and output.',
    icon: Layers,
  },
  {
    href: '/tools/rag-chunk-visualizer',
    title: 'RAG Chunk Visualizer',
    description: 'Preview character-based chunks and overlap using your own sample text.',
    icon: Scissors,
  },
  {
    href: '/tools/json-formatter',
    title: 'JSON Formatter',
    description: 'Format, validate, and inspect JSON directly in your browser.',
    icon: Braces,
  },
  {
    href: '/tools/json-schema-generator',
    title: 'JSON Schema Generator',
    description: 'Infer a starting JSON Schema from a sample JSON value.',
    icon: FileJson2,
  },
  {
    href: '/tools/tool-schema-validator',
    title: 'AI Tool Schema Validator',
    description: 'Review common structural issues in MCP and function-calling definitions.',
    icon: ShieldCheck,
  },
  {
    href: '/tools/jwt-decoder',
    title: 'JWT Decoder',
    description: 'Inspect a signed token’s header and claims without verifying its signature.',
    icon: KeyRound,
  },
];

export default function ToolsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <header className="mb-10">
        <h1 className="mb-4 text-4xl font-extrabold text-slate-900">Developer Tools</h1>
        <p className="text-xl text-slate-600">
          Small, privacy-conscious tools for AI engineering and modern web development.
        </p>
      </header>
      <div className="grid gap-6 md:grid-cols-2">
        {tools.map(({ href, title, description, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
          >
            <Icon className="mb-5 h-8 w-8 text-blue-600" />
            <h2 className="mb-2 text-2xl font-bold text-slate-900">{title}</h2>
            <p className="text-slate-600">{description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
