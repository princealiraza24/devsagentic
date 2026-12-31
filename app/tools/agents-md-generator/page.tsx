import type { Metadata } from 'next';
import AgentsMdGenerator from '@/components/tools/AgentsMdGenerator';
import ToolGuide from '@/components/tools/ToolGuide';

const title = 'Free AGENTS.md Generator — Guide AI Coding Agents | DevAgentic';
const description =
  'Generate an AGENTS.md file for Codex, Copilot, Cursor, and other coding agents. Pick a preset, fill in your stack and commands, then copy or download. Free, runs in your browser.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: '/tools/agents-md-generator' },
  openGraph: {
    title,
    description,
    type: 'website',
    url: '/tools/agents-md-generator',
    images: [
      {
        url: '/images/tools/agents-md-generator.png',
        width: 1200,
        height: 630,
        alt: 'AGENTS.md Generator — create an AGENTS.md file in your browser',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: ['/images/tools/agents-md-generator.png'],
  },
};

export default function AgentsMdGeneratorPage() {
  return (
    <>
      <AgentsMdGenerator />
      <div className="mx-auto max-w-5xl px-4 pb-12 sm:px-6">
        <ToolGuide slug="agents-md-generator" />
      </div>
    </>
  );
}
