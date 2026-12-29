import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Free Online JSON Formatter and Validator',
  description: 'Format and validate JSON with this free online JSON formatter and validator in your browser; inspect output and catch syntax errors without uploading data.',
  alternates: { canonical: '/tools/json-formatter' },
  openGraph: {
    title: 'Free Online JSON Formatter and Validator',
    description: 'Format and validate JSON in your browser.',
    url: '/tools/json-formatter',
    images: [{ url: '/images/tools/json-formatter.png', width: 1200, height: 630, alt: 'JSON Formatter' }],
  },
  twitter: { card: 'summary_large_image', images: ['/images/tools/json-formatter.png'] },
};

export default function JsonFormatterLayout({ children }: { children: React.ReactNode }) {
  return children;
}
