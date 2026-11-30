import type { Metadata } from 'next';
import ContextWindowPlanner from '@/components/tools/ContextWindowPlanner';

export const metadata: Metadata = {
  title: 'LLM Context Window Planner',
  description: 'Plan an LLM token budget for instructions, retrieved context, history, tools, and output.',
  alternates: { canonical: '/tools/context-window-planner' },
};

export default function ContextWindowPlannerPage() {
  return <ContextWindowPlanner />;
}
