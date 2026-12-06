import type { Metadata } from 'next';
import LlmCostCalculator from '@/components/tools/LlmCostCalculator';

export const metadata: Metadata = {
  title: 'Free Online LLM API Cost Calculator',
  description: 'Plan AI budgets with this free online LLM API cost calculator in your browser; compare estimated monthly input and output token costs using your own rates.',
  alternates: { canonical: '/tools/llm-cost-calculator' },
};

export default function LlmCostCalculatorPage() {
  return <LlmCostCalculator />;
}
