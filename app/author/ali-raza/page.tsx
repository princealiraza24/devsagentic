import type { Metadata } from 'next';
import { existsSync } from 'node:fs';
import path from 'node:path';
import Image from 'next/image';
import Link from 'next/link';
import { articles } from '@/lib/articles';

export const metadata: Metadata = {
  title: 'Ali Raza, Author',
  description: 'Learn about Ali Raza, the author and maintainer of DevAgentic.',
  alternates: { canonical: '/author/ali-raza' },
};

export default function AliRazaAuthorPage() {
  const authorPhotoExists = existsSync(path.join(process.cwd(), 'public', 'images', 'author-ali-raza.jpg'));

  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <div className="mb-8 flex items-center gap-5">
        {authorPhotoExists ? (
          <Image
            src="/images/author-ali-raza.jpg"
            alt="Ali Raza, author at DevAgentic"
            width={96}
            height={96}
            className="h-24 w-24 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-blue-600 text-3xl font-bold text-white">
            AR
          </div>
        )}
        <div>
          <h1 className="mb-2 text-4xl font-extrabold text-slate-900">Ali Raza</h1>
          <p className="text-slate-600">
            AI Backend Engineer in training · Founder, Ionix Growth · Author, DevAgentic
          </p>
        </div>
      </div>
      <div className="prose prose-slate max-w-none">
        <p>
          I&apos;m Ali Raza, a BS Software Engineering student at Riphah International
          University in Faisalabad, Pakistan, and the founder of Ionix Growth, a digital
          marketing and AI automation studio for local businesses.
        </p>
        <p>
          My current focus is AI backend engineering: Python, FastAPI, PostgreSQL, RAG
          systems, and AI agents. I learn by building. DevAgentic is where I document
          that process in public — practical guides on AI engineering, MCP, RAG, and
          agent tooling, plus free browser-based developer tools.
        </p>
        <p>
          Alongside my studies I build real products. EduMatrix is a school management
          system I&apos;m developing for Pakistani schools, which doubles as my university
          project. FinMarket AI is a financial market analysis and risk management
          system. Building the same thing to two standards — one that has to pass a
          course, and one that has to survive real users — is teaching me faster than
          either one alone.
        </p>
        <p>
          A note on how I write: some DevAgentic guides come from hands-on experiments
          with code I ran myself, and others are researched explainers based on official
          documentation. Where a claim comes from a vendor announcement or docs, I link
          to the original source so you can verify it. I&apos;m still a student, not a
          senior engineer, and I write from that perspective — what I tried, what broke,
          and what actually worked.
        </p>
        <ul>
          <li><strong>GitHub:</strong> <a href="https://github.com/princealiraza24">https://github.com/princealiraza24</a></li>
          <li><strong>LinkedIn:</strong> <a href="https://www.linkedin.com/in/ali-raza-290792407/">https://www.linkedin.com/in/ali-raza-290792407/</a></li>
          <li><strong>Ionix Growth:</strong> <a href="https://ionixgrowth.com">https://ionixgrowth.com</a></li>
        </ul>
        <h2>Projects</h2>
        <ul>
          <li><strong>EduMatrix</strong> — School management SaaS for Pakistani schools, built as both a university project and a commercial product.</li>
          <li><strong>FinMarket AI</strong> — AI-based real-time financial market analysis and risk management system (Python, FastAPI, PostgreSQL, React).</li>
          <li><strong>DevAgentic</strong> — This site: AI engineering articles and free developer tools, built with Next.js.</li>
          <li><strong>Ionix Growth</strong> — AI voice agents, automation and CRM, and performance marketing for local businesses. <a href="https://ionixgrowth.com">https://ionixgrowth.com</a></li>
        </ul>
        <h2>Articles by Ali</h2>
        <ul>
          {articles.map((article) => (
            <li key={article.slug}>
              <Link href={article.path}>{article.title}</Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
