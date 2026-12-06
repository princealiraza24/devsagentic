import type { Metadata } from 'next';
import ToolSchemaValidator from '@/components/tools/ToolSchemaValidator';

export const metadata: Metadata = {
  title: 'Free Online AI Tool Schema Validator',
  description: 'Review MCP and function-calling JSON with this free online AI tool schema validator in your browser; spot missing names, descriptions, and schema issues.',
  alternates: { canonical: '/tools/tool-schema-validator' },
};

export default function ToolSchemaValidatorPage() {
  return <ToolSchemaValidator />;
}
