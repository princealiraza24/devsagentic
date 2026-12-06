import type { Metadata } from 'next';
import ContextWindowPlanner from '@/components/tools/ContextWindowPlanner';

export const metadata: Metadata = {
  title: 'Free Online LLM Context Window Planner',
  description: 'Plan model input with this free online LLM context window planner in your browser; allocate tokens to instructions, retrieval, history, tools, and output.',
  alternates: { canonical: '/tools/context-window-planner' },
};

export default function ContextWindowPlannerPage() {
  return <ContextWindowPlanner />;
}
