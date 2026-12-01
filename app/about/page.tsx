import type { Metadata } from 'next';
import Link from 'next/link';
import {siteConfig} from '@/lib/site';

export const metadata: Metadata = {
  title: 'About DevsAgentic',
  description: 'Learn who maintains DevsAgentic and why we publish practical AI and web engineering content.',
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-16">
      <h1 className="text-4xl font-extrabold text-slate-900 mb-8">About DevsAgentic</h1>
      
      <div className="prose prose-slate prose-lg max-w-none">
        <p>
          Welcome to <strong>DevsAgentic</strong>. We are a technical blog and resource hub dedicated to exploring the frontier of web development and artificial intelligence.
        </p>
        
        <p>
          Our mission is to help developers navigate the rapidly evolving landscape of AI agents, automated workflows, and modern full-stack architectures. We believe that the future of software engineering lies in the seamless integration of intelligent systems with robust web platforms.
        </p>
        
        <h2>What We Cover</h2>
        <ul>
          <li><strong>AI Agents and AI Engineering:</strong> Architecture, retrieval, model evaluation, and practical agent workflows.</li>
          <li><strong>Developer Technologies:</strong> MCP, APIs, structured outputs, and software integration patterns.</li>
          <li><strong>Modern Web Development:</strong> Deep technical guides on Next.js, React, TypeScript, and serverless architectures.</li>
        </ul>

        <h2>Who We Are</h2>
        <p>
          DevsAgentic is maintained by Ali Raza, a software engineering student and founder of
          Ionix Growth. The site documents practical experiments, implementation lessons, and
          engineering decisions from real-world web and AI projects.
        </p>
        <p>
          We aim to publish accurate, useful material for developers. Articles are reviewed for
          technical clarity, explain important trade-offs and limitations, and link to primary
          documentation where appropriate. For code examples, we explain important assumptions
          and distinguish illustrative snippets from code verified against a named environment.
          We update articles when relevant technical details change.
        </p>
        <h2>Tools and tutorials</h2>
        <p>
          Tutorials explain the concepts and decisions behind an implementation; our{' '}
          <Link href="/tools">developer tools</Link> let readers try common tasks such as
          formatting JSON, estimating token use, planning a context budget, and inspecting a JWT.
          Start with the <Link href="/blog">engineering blog</Link> for guides, or browse the tools
          for quick, practical checks.
        </p>
        <h2>Contact and ownership</h2>
        <p>
          For corrections, collaboration requests, or questions about this site, use our{' '}
          <Link href="/contact">Contact page</Link>. For privacy questions, email {siteConfig.privacyEmail}.
        </p>
      </div>
    </div>
  );
}
