'use client';

import { useState } from 'react';

const sections = [
  { key: 'system', label: 'System and developer instructions', color: 'bg-indigo-500' },
  { key: 'retrieval', label: 'Retrieved context', color: 'bg-blue-500' },
  { key: 'history', label: 'Conversation history', color: 'bg-emerald-500' },
  { key: 'tools', label: 'Tool definitions and other input', color: 'bg-amber-500' },
] as const;

type SectionKey = typeof sections[number]['key'];

export default function ContextWindowPlanner() {
  const [windowSize, setWindowSize] = useState('128000');
  const [outputReserve, setOutputReserve] = useState('8000');
  const [values, setValues] = useState<Record<SectionKey, string>>({
    system: '4000',
    retrieval: '24000',
    history: '16000',
    tools: '4000',
  });

  const capacity = Number(windowSize);
  const output = Number(outputReserve);
  const inputs = sections.map((section) => ({ ...section, tokens: Number(values[section.key]) || 0 }));
  const inputTotal = inputs.reduce((total, section) => total + section.tokens, 0);
  const totalPlanned = inputTotal + output;
  const remaining = capacity - totalPlanned;
  const validCapacity = Number.isFinite(capacity) && capacity > 0;
  const validAllocations = [outputReserve, ...sections.map((section) => values[section.key])]
    .every((value) => value !== '' && Number.isFinite(Number(value)) && Number(value) >= 0);
  const overBudget = validCapacity && validAllocations && remaining < 0;

  function updateSection(key: SectionKey, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <header className="mb-10 text-center">
        <h1 className="mb-4 text-3xl font-extrabold text-slate-900">LLM Context Window Planner</h1>
        <p className="text-lg text-slate-600">Plan a token budget for instructions, retrieved content, history, tools, and output.</p>
      </header>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 grid gap-5 sm:grid-cols-2">
          <label className="text-sm font-medium text-slate-700">
            Model context window (tokens)
            <input type="number" min="1" value={windowSize} onChange={(event) => setWindowSize(event.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2" />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Reserve for model output (tokens)
            <input type="number" min="0" value={outputReserve} onChange={(event) => setOutputReserve(event.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2" />
          </label>
        </div>
        <div className="space-y-4">
          {sections.map((section) => (
            <label key={section.key} className="grid gap-2 text-sm font-medium text-slate-700 sm:grid-cols-[1fr_180px] sm:items-center">
              {section.label}
              <input type="number" min="0" value={values[section.key]} onChange={(event) => updateSection(section.key, event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
            </label>
          ))}
        </div>
        <div className={`mt-6 rounded-xl p-5 ${!validCapacity ? 'bg-slate-100' : overBudget || !validAllocations ? 'bg-red-50' : 'bg-blue-50'}`} aria-live="polite">
          <p className="text-sm text-slate-600">Planned total including output reserve</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{totalPlanned.toLocaleString()} / {validCapacity ? capacity.toLocaleString() : '—'} tokens</p>
          <p className={`mt-1 text-sm font-medium ${overBudget || !validAllocations ? 'text-red-700' : 'text-blue-800'}`}>
            {!validCapacity ? 'Enter a context window greater than zero.' : !validAllocations ? 'Enter non-negative token counts for every allocation.' : overBudget ? `${Math.abs(remaining).toLocaleString()} tokens over budget` : `${remaining.toLocaleString()} tokens unallocated`}
          </p>
        </div>
        <div className="mt-5">
          <div className="flex h-6 overflow-hidden rounded-full bg-slate-100" role="img" aria-label={`Planned usage: ${totalPlanned.toLocaleString()} of ${capacity.toLocaleString()} tokens`}>
            {validCapacity && validAllocations && inputs.map((section) => (
              <div key={section.key} title={`${section.label}: ${section.tokens.toLocaleString()} tokens`} className={section.color} style={{ width: `${Math.min(section.tokens / capacity * 100, 100)}%` }} />
            ))}
            {validCapacity && validAllocations && <div title={`Output reserve: ${output.toLocaleString()} tokens`} className="bg-violet-500" style={{ width: `${Math.min(output / capacity * 100, 100)}%` }} />}
          </div>
          <ul className="mt-4 grid gap-2 text-xs text-slate-600 sm:grid-cols-2">
            {sections.map((section) => <li key={section.key} className="flex items-center gap-2"><span className={`h-3 w-3 rounded-sm ${section.color}`} />{section.label}: {((Number(values[section.key]) || 0)).toLocaleString()}</li>)}
            <li className="flex items-center gap-2"><span className="h-3 w-3 rounded-sm bg-violet-500" />Output reserve: {(Number(outputReserve) || 0).toLocaleString()}</li>
          </ul>
        </div>
      </section>
      <p className="mt-5 rounded-lg bg-blue-50 p-4 text-sm text-blue-900">
        Budget only: token counts are your estimates. Actual tokenization, hidden provider overhead, tool schemas, and model-specific limits may differ. No input is uploaded.
      </p>
      <article className="prose prose-slate mt-10 max-w-none">
        <p>
          The free online LLM context window planner helps prompt engineers and AI developers
          budget tokens across instructions, retrieval, history, tools, and output. Enter
          estimates to see whether a request fits a model&apos;s stated capacity and how much
          room remains.
        </p>
        <h2>How to plan an LLM context window</h2>
        <p>
          Enter the context capacity documented for your selected model, then estimate how many
          tokens each part of a request uses. Reserve room for the generated answer before
          allocating the rest to instructions, retrieved passages, conversation history, and
          tool definitions. The bar shows the planned distribution; remaining capacity is
          intentionally left unallocated rather than silently treated as prompt content.
        </p>
        <h2>Example budget</h2>
        <p>
          For a 128,000-token window, a plan with 4,000 instruction tokens, 24,000 retrieved
          tokens, 16,000 history tokens, 4,000 tool tokens, and an 8,000-token output reserve
          uses 56,000 tokens. The remaining 72,000 tokens are available for additional context
          or safety margin. Use measurements from your own provider and workload when possible.
        </p>
        <h2>Frequently asked questions</h2>
        <h3>Does the entire context window belong to the prompt?</h3>
        <p>No. Model output also uses capacity, and providers may apply additional limits or internal overhead.</p>
        <h3>Are these counts exact?</h3>
        <p>No. The planner adds numbers you provide; it does not tokenize text. Use a provider-specific tokenizer or usage metrics for precise counts.</p>
        <h3>What is an unallocated budget for?</h3>
        <p>It gives room for formatting, tool-call overhead, retrieved material that varies, and estimation error.</p>
        <h2>Measure before tuning your prompt</h2>
        <p>
          Token usage is affected by the exact model tokenizer and by how the provider serializes
          messages and tool definitions. A prompt that appears short as plain text can use more
          tokens once role markers, structured arguments, and response-format settings are
          included. Measure representative requests with provider usage data or the tokenizer
          intended for your model, then enter those measurements here as planning estimates.
          Revisit the budget when you add a tool, change a system instruction, or increase the
          number of conversation turns retained.
        </p>
        <p>
          Retrieved context is often the easiest allocation to accidentally grow. Set a
          retrieval limit, remove duplicate passages, and check whether each selected chunk helps
          answer a representative question. Conversation history may need a summarization policy
          rather than an ever-growing window. Keep output room large enough for the expected
          answer, and check your provider&apos;s maximum generation setting separately: reserving
          tokens here does not configure the API request. For a character-level view of text
          splitting, try the <a href="/tools/rag-chunk-visualizer">RAG Chunk Visualizer</a>.
        </p>
      </article>
    </div>
  );
}
