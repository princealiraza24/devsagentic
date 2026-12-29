import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Free Online LLM Token Estimator',
  description: 'Estimate prompt length with this free online LLM token estimator in your browser before sending text to an AI model or planning context and API usage.',
  alternates: { canonical: '/tools/token-estimator' },
  openGraph: {
    title: 'Free Online LLM Token Estimator',
    description: 'Estimate prompt length with this free online LLM token estimator in your browser.',
    url: '/tools/token-estimator',
    images: [{ url: '/images/tools/llm-token-estimator.png', width: 1200, height: 630, alt: 'LLM Token Estimator' }],
  },
  twitter: { card: 'summary_large_image', images: ['/images/tools/llm-token-estimator.png'] },
};

export default function TokenEstimatorLayout({ children }: { children: React.ReactNode }) {
  return children;
}
