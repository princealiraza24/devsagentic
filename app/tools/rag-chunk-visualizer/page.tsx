import type { Metadata } from 'next';
import RagChunkVisualizer from '@/components/tools/RagChunkVisualizer';

export const metadata: Metadata = {
  title: 'RAG Chunk Size Visualizer',
  description: 'Preview character-based RAG text chunks and overlap locally with adjustable settings.',
  alternates: { canonical: '/tools/rag-chunk-visualizer' },
};

export default function RagChunkVisualizerPage() {
  return <RagChunkVisualizer />;
}
