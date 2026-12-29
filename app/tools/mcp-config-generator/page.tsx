import type { Metadata } from 'next';
import McpConfigGenerator from '@/components/tools/McpConfigGenerator';
import ToolGuide from '@/components/tools/ToolGuide';

const title = 'Free MCP Config Generator — Claude Code, Cursor & VS Code | DevAgentic';
const description = 'Generate valid MCP server configuration JSON for Claude Code, Cursor, VS Code, Claude Desktop, or a generic MCP host. Runs entirely in your browser.';
const image = '/images/tools/mcp-config-generator.png';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: '/tools/mcp-config-generator' },
  openGraph: {
    title,
    description,
    type: 'website',
    url: '/tools/mcp-config-generator',
    images: [{ url: image, width: 1200, height: 630, alt: title }],
  },
  twitter: { card: 'summary_large_image', title, description, images: [image] },
};

export default function McpConfigGeneratorPage() {
  return (
    <>
      <McpConfigGenerator />
      <div className="mx-auto max-w-5xl px-4 pb-12 sm:px-6">
        <ToolGuide slug="mcp-config-generator" />
      </div>
    </>
  );
}
