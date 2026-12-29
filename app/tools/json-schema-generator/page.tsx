import type { Metadata } from 'next';
import JsonSchemaGenerator from '@/components/tools/JsonSchemaGenerator';

export const metadata: Metadata = {
  title: 'Free Online JSON Schema Generator',
  description: 'Create a starting schema with this free online JSON Schema generator in your browser from a sample JSON value, then review required fields and constraints.',
  alternates: { canonical: '/tools/json-schema-generator' },
  openGraph: {
    title: 'Free Online JSON Schema Generator',
    description: 'Create a starting JSON Schema from a sample JSON value in your browser.',
    url: '/tools/json-schema-generator',
    images: [{ url: '/images/tools/json-schema-generator.png', width: 1200, height: 630, alt: 'JSON Schema Generator' }],
  },
  twitter: { card: 'summary_large_image', images: ['/images/tools/json-schema-generator.png'] },
};

export default function JsonSchemaGeneratorPage() {
  return <JsonSchemaGenerator />;
}
