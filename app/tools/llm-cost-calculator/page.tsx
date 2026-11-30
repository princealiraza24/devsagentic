import type { Metadata } from 'next';
import LlmCostCalculator from '@/components/tools/LlmCostCalculator';

export const metadata: Metadata = {
  title: 'LLM API Cost Calculator',
  description: 'Estimate monthly AI API token costs and compare model prices using your own current rates.',
  alternates: { canonical: '/tools/llm-cost-calculator' },
};

export default function LlmCostCalculatorPage() {
  return <LlmCostCalculator />;
}
