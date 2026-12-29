import type { Metadata } from 'next';
import LlmCostCalculator from '@/components/tools/LlmCostCalculator';
import ToolGuide from '@/components/tools/ToolGuide';

const title = 'Free LLM Cost Calculator — Compare GPT, Claude & Gemini | DevAgentic';
const description = 'Compare estimated input, cached-input, and output costs across OpenAI, Claude, and Gemini models with a free browser-based LLM cost calculator.';
const image = '/images/tools/llm-cost-calculator.png';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: '/tools/llm-cost-calculator' },
  openGraph: {
    title,
    description,
    type: 'website',
    url: '/tools/llm-cost-calculator',
    images: [{ url: image, width: 1200, height: 630, alt: title }],
  },
  twitter: { card: 'summary_large_image', title, description, images: [image] },
};

export default function LlmCostCalculatorPage() {
  return (
    <>
      <LlmCostCalculator />
      <div className="mx-auto max-w-5xl px-4 pb-12 sm:px-6">
        <ToolGuide slug="llm-cost-calculator" />
      </div>
    </>
  );
}
