import type { Metadata } from 'next';
import JsonSchemaGenerator from '@/components/tools/JsonSchemaGenerator';

export const metadata: Metadata = {
  title: 'JSON Schema Generator',
  description: 'Infer a JSON Schema Draft 2020-12 from a sample JSON value locally in your browser.',
  alternates: { canonical: '/tools/json-schema-generator' },
};

export default function JsonSchemaGeneratorPage() {
  return <JsonSchemaGenerator />;
}
