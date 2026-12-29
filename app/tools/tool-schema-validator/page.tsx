import type { Metadata } from 'next';
import ToolSchemaValidator from '@/components/tools/ToolSchemaValidator';

export const metadata: Metadata = {
  title: 'Free Online AI Tool Schema Validator',
  description: 'Review MCP and function-calling JSON with this free online AI tool schema validator in your browser; spot missing names, descriptions, and schema issues.',
  alternates: { canonical: '/tools/tool-schema-validator' },
  openGraph: {
    title: 'Free Online AI Tool Schema Validator',
    description: 'Review MCP and function-calling JSON in your browser.',
    url: '/tools/tool-schema-validator',
    images: [{ url: '/images/tools/ai-tool-schema-validator.png', width: 1200, height: 630, alt: 'AI Tool Schema Validator' }],
  },
  twitter: { card: 'summary_large_image', images: ['/images/tools/ai-tool-schema-validator.png'] },
};

export default function ToolSchemaValidatorPage() {
  return <ToolSchemaValidator />;
}
