import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Free Online LLM Token Estimator',
  description: 'Estimate prompt length with this free online LLM token estimator in your browser before sending text to an AI model or planning context and API usage.',
  alternates: { canonical: '/tools/token-estimator' },
};

export default function TokenEstimatorLayout({ children }: { children: React.ReactNode }) {
  return children;
}
