import type { Metadata } from 'next';
import JsonSchemaGenerator from '@/components/tools/JsonSchemaGenerator';

export const metadata: Metadata = {
  title: 'Free Online JSON Schema Generator',
  description: 'Create a starting schema with this free online JSON Schema generator in your browser from a sample JSON value, then review required fields and constraints.',
  alternates: { canonical: '/tools/json-schema-generator' },
};

export default function JsonSchemaGeneratorPage() {
  return <JsonSchemaGenerator />;
}
