import type { Metadata } from 'next';
import RagChunkVisualizer from '@/components/tools/RagChunkVisualizer';

export const metadata: Metadata = {
  title: 'Free Online RAG Chunk Size Visualizer',
  description: 'Preview text splits with this free online RAG chunk size visualizer in your browser; adjust chunk size and overlap to explore retrieval settings locally.',
  alternates: { canonical: '/tools/rag-chunk-visualizer' },
  openGraph: {
    title: 'Free Online RAG Chunk Size Visualizer',
    description: 'Preview text splits with this free online RAG chunk size visualizer in your browser.',
    url: '/tools/rag-chunk-visualizer',
    images: [{ url: '/images/tools/rag-chunk-visualizer.png', width: 1200, height: 630, alt: 'RAG Chunk Visualizer' }],
  },
  twitter: { card: 'summary_large_image', images: ['/images/tools/rag-chunk-visualizer.png'] },
};

export default function RagChunkVisualizerPage() {
  return <RagChunkVisualizer />;
}
