import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'JSON Formatter and Validator',
  description: 'Format JSON and check its syntax locally in your browser, with examples of common errors and troubleshooting tips.',
  alternates: { canonical: '/tools/json-formatter' },
};

export default function JsonFormatterLayout({ children }: { children: React.ReactNode }) {
  return children;
}
