'use client';

import { useMemo, useState } from 'react';

type Chunk = { index: number; text: string; start: number; end: number };

function splitIntoChunks(text: string, size: number, overlap: number): Chunk[] {
  const chunks: Chunk[] = [];
  let start = 0;
  while (start < text.length) {
    let end = Math.min(start + size, text.length);
    if (end < text.length) {
      const paragraphBoundary = text.lastIndexOf('\n\n', end);
      const wordBoundary = text.lastIndexOf(' ', end);
      const boundary = Math.max(paragraphBoundary > start + size * 0.6 ? paragraphBoundary : -1, wordBoundary);
      if (boundary > start + size * 0.6) end = boundary;
    }
    const chunkText = text.slice(start, end).trim();
    if (chunkText) chunks.push({ index: chunks.length + 1, text: chunkText, start, end });
    if (end >= text.length) break;
    start = Math.max(start + 1, end - overlap);
    const boundary = text.slice(start, end).search(/\s/);
    if (boundary >= 0) start += boundary + 1;
  }
  return chunks;
}

const sampleText = `Retrieval-augmented generation gives a language model selected evidence from an external knowledge base. The quality of that evidence depends on how documents are divided into chunks and how relevant passages are retrieved.

Chunk size is a practical trade-off. Small chunks can make a precise fact easier to retrieve, but they may lose the surrounding explanation. Large chunks preserve more context, but can include irrelevant details and use more of the model's input budget.

Overlap repeats some text between adjacent chunks. It can help preserve sentences that cross a boundary, but excessive overlap increases index size and can return duplicate information. Evaluate chunking choices using representative questions from your application.`;

export default function RagChunkVisualizer() {
  const [text, setText] = useState(sampleText);
  const [chunkSize, setChunkSize] = useState('400');
  const [overlap, setOverlap] = useState('60');
  const parsedSize = Number(chunkSize);
  const parsedOverlap = Number(overlap);
  const error = !Number.isInteger(parsedSize) || parsedSize < 50
    ? 'Chunk size must be a whole number of at least 50 characters.'
    : !Number.isInteger(parsedOverlap) || parsedOverlap < 0 || parsedOverlap >= parsedSize
      ? 'Overlap must be a whole number from zero up to (but not including) the chunk size.'
      : '';
  const chunks = useMemo(
    () => error ? [] : splitIntoChunks(text, parsedSize, parsedOverlap),
    [text, parsedSize, parsedOverlap, error],
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <header className="mb-10 text-center">
        <h1 className="mb-4 text-3xl font-extrabold text-slate-900">RAG Chunk Size Visualizer</h1>
        <p className="text-lg text-slate-600">Preview character-based text chunks and overlap before designing a retrieval pipeline.</p>
      </header>
      <label htmlFor="chunk-source" className="block text-sm font-medium text-slate-700">Source text</label>
      <textarea id="chunk-source" value={text} onChange={(event) => setText(event.target.value)} maxLength={50000} className="mt-2 min-h-56 w-full rounded-xl border border-slate-300 p-4 text-sm" />
      <p className="mt-1 text-right text-xs text-slate-500">{text.length.toLocaleString()} / 50,000 characters</p>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <label className="text-sm font-medium text-slate-700">
          Target chunk size (characters)
          <input type="number" min="50" value={chunkSize} onChange={(event) => setChunkSize(event.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2" />
        </label>
        <label className="text-sm font-medium text-slate-700">
          Overlap (characters)
          <input type="number" min="0" value={overlap} onChange={(event) => setOverlap(event.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2" />
        </label>
      </div>
      {error ? <p className="mt-5 rounded-lg bg-red-50 p-4 text-sm text-red-800" role="alert">{error}</p> : (
        <section className="mt-8 space-y-4" aria-live="polite">
          <h2 className="text-xl font-bold text-slate-900">{chunks.length} chunks</h2>
          {chunks.length === 0 && <p className="rounded-lg bg-slate-100 p-4 text-sm text-slate-700">Enter text to see a chunk preview.</p>}
          {chunks.map((chunk) => (
            <article key={chunk.index} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <header className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold text-slate-900">Chunk {chunk.index}</h3>
                <span className="text-xs text-slate-500">{chunk.text.length} chars · source offsets {chunk.start}–{chunk.end}</span>
              </header>
              <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700">{chunk.text}</p>
            </article>
          ))}
        </section>
      )}
      <p className="mt-6 rounded-lg bg-blue-50 p-4 text-sm text-blue-900">
        This is a local character-based preview, not a tokenizer or a production RAG pipeline. Text stays in your browser.
      </p>
      <article className="prose prose-slate mt-10 max-w-none">
        <p>
          The free online RAG chunk size visualizer helps developers experiment with
          character-based chunk boundaries and overlap using sample text. Compare previews when
          tuning retrieval settings, then evaluate the choices with representative queries and
          a provider-specific tokenizer.
        </p>
        <h2>How chunk size and overlap work</h2>
        <p>
          Paste text or use the sample, then adjust the target size and overlap. The visualizer
          measures characters and tries to end chunks at whitespace or paragraph boundaries
          near the target size. Each later chunk starts before the previous chunk ends to repeat
          the configured overlap. This makes it easier to see how a split may preserve or divide
          a passage.
        </p>
        <h2>Choosing values for a RAG experiment</h2>
        <p>
          Smaller chunks can focus retrieval on a specific fact but may omit context needed to
          interpret it. Larger chunks preserve more surrounding material but can carry unrelated
          sentences into the prompt. Overlap can retain text near a boundary, while too much
          overlap duplicates content and can increase indexing and generation costs. There is no
          universal best size; evaluate several settings with real questions and judged source
          relevance.
        </p>
        <h2>Frequently asked questions</h2>
        <h3>Are character counts the same as tokens?</h3>
        <p>No. Token counts depend on the tokenizer, language, and content. Use a provider-specific tokenizer when you need token-based limits.</p>
        <h3>Does this understand Markdown or code structure?</h3>
        <p>It only prefers paragraph and whitespace boundaries. It does not parse Markdown, syntax trees, tables, or document semantics.</p>
        <h3>Does the text leave my browser?</h3>
        <p>No. Chunking is performed in the browser, and this tool does not send the text to a DevsAgentic API.</p>
        <h2>How to interpret the preview</h2>
        <p>
          Each card shows the trimmed preview text, its measured character count, and offsets
          into the original input. Adjust the target size to see where a longer passage is split,
          then increase overlap to observe repeated text across neighboring chunks. The splitter
          prefers whitespace and paragraph boundaries when they are close to the target, but it
          cannot understand which sentences belong together or whether a table row needs its
          header. Inspect the results with your own documents rather than assuming the configured
          size is a strict semantic boundary.
        </p>
        <p>
          A useful experiment is to choose a few questions your application should answer and
          inspect whether each resulting chunk contains enough context to support a response.
          Compare several sizes and overlap settings, then measure retrieval relevance and answer
          quality in an evaluation set. Character counts are only a convenient visualization:
          code, punctuation, and different languages tokenize differently. The{' '}
          <a href="/tools/context-window-planner">Context Window Planner</a> helps estimate how
          retrieved chunks fit into a broader model request. Do not paste confidential source
          material unless your local handling policy permits it.
        </p>
      </article>
    </div>
  );
}
