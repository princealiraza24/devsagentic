import type { Metadata } from 'next';
import RagChunkVisualizer from '@/components/tools/RagChunkVisualizer';

export const metadata: Metadata = {
  title: 'Free Online RAG Chunk Size Visualizer',
  description: 'Preview text splits with this free online RAG chunk size visualizer in your browser; adjust chunk size and overlap to explore retrieval settings locally.',
  alternates: { canonical: '/tools/rag-chunk-visualizer' },
};

export default function RagChunkVisualizerPage() {
  return <RagChunkVisualizer />;
}
