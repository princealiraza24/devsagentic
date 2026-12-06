import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Free Online JSON Formatter and Validator',
  description: 'Format and validate JSON with this free online JSON formatter and validator in your browser; inspect output and catch syntax errors without uploading data.',
  alternates: { canonical: '/tools/json-formatter' },
};

export default function JsonFormatterLayout({ children }: { children: React.ReactNode }) {
  return children;
}
