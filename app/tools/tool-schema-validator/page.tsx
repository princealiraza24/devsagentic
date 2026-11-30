import type { Metadata } from 'next';
import ToolSchemaValidator from '@/components/tools/ToolSchemaValidator';

export const metadata: Metadata = {
  title: 'AI Tool Schema Validator',
  description: 'Check the structure and descriptions of MCP and function-calling JSON tool schemas.',
  alternates: { canonical: '/tools/tool-schema-validator' },
};

export default function ToolSchemaValidatorPage() {
  return <ToolSchemaValidator />;
}
