import type { Metadata } from 'next';
import ContextWindowPlanner from '@/components/tools/ContextWindowPlanner';

export const metadata: Metadata = {
  title: 'Free Online LLM Context Window Planner',
  description: 'Plan model input with this free online LLM context window planner in your browser; allocate tokens to instructions, retrieval, history, tools, and output.',
  alternates: { canonical: '/tools/context-window-planner' },
  openGraph: {
    title: 'Free Online LLM Context Window Planner',
    description: 'Plan model input with this free online LLM context window planner in your browser.',
    url: '/tools/context-window-planner',
    images: [{ url: '/images/tools/context-window-planner.png', width: 1200, height: 630, alt: 'LLM Context Window Planner' }],
  },
  twitter: { card: 'summary_large_image', images: ['/images/tools/context-window-planner.png'] },
};

export default function ContextWindowPlannerPage() {
  return <ContextWindowPlanner />;
}
