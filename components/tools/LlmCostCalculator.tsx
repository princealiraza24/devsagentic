'use client';

import { useState } from 'react';

type ModelPrice = {
  id: number;
  name: string;
  inputRate: string;
  outputRate: string;
};

const initialModels: ModelPrice[] = [
  { id: 1, name: 'Model A', inputRate: '', outputRate: '' },
  { id: 2, name: 'Model B', inputRate: '', outputRate: '' },
  { id: 3, name: 'Model C', inputRate: '', outputRate: '' },
];

export default function LlmCostCalculator() {
  const [requestsPerDay, setRequestsPerDay] = useState('1000');
  const [inputTokens, setInputTokens] = useState('1000');
  const [outputTokens, setOutputTokens] = useState('500');
  const [models, setModels] = useState(initialModels);

  const dailyRequests = Number(requestsPerDay);
  const monthlyRequests = dailyRequests * 30;
  const inputPerMonth = monthlyRequests * Number(inputTokens);
  const outputPerMonth = monthlyRequests * Number(outputTokens);
  const usageFields = [requestsPerDay, inputTokens, outputTokens];
  const validUsage = usageFields.every((value) => value !== '' && Number.isFinite(Number(value)) && Number(value) >= 0);

  function updateModel(id: number, field: 'name' | 'inputRate' | 'outputRate', value: string) {
    setModels((current) => current.map((model) => model.id === id ? { ...model, [field]: value } : model));
  }

  function addModel() {
    setModels((current) => current.length >= 6 ? current : [
      ...current,
      { id: Date.now(), name: `Model ${String.fromCharCode(65 + current.length)}`, inputRate: '', outputRate: '' },
    ]);
  }

  function removeModel(id: number) {
    setModels((current) => current.filter((model) => model.id !== id));
  }

  const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <header className="mb-10 text-center">
        <h1 className="mb-4 text-3xl font-extrabold text-slate-900">LLM API Cost Calculator</h1>
        <p className="text-lg text-slate-600">Estimate monthly token costs and compare model prices using rates you provide.</p>
      </header>

      <section className="mb-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" aria-label="Usage assumptions">
        <h2 className="mb-5 text-xl font-bold text-slate-900">Expected usage</h2>
        <div className="grid gap-5 sm:grid-cols-3">
          <label className="text-sm font-medium text-slate-700">
            Requests per day
            <input type="number" min="0" value={requestsPerDay} onChange={(event) => setRequestsPerDay(event.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2" />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Average input tokens per request
            <input type="number" min="0" value={inputTokens} onChange={(event) => setInputTokens(event.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2" />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Average output tokens per request
            <input type="number" min="0" value={outputTokens} onChange={(event) => setOutputTokens(event.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2" />
          </label>
        </div>
        <p className="mt-4 text-sm text-slate-500">
          Estimate uses a 30-day month and the same average usage for every request. Enter rates in USD per one million tokens.
        </p>
      </section>

      <section className="mb-10 space-y-4" aria-label="Model prices">
        <h2 className="text-xl font-bold text-slate-900">Compare model rates</h2>
        {models.map((model) => {
          const inputRate = Number(model.inputRate);
          const outputRate = Number(model.outputRate);
          const hasEnteredRates = model.inputRate !== '' || model.outputRate !== '';
          const hasPrices = model.inputRate !== '' && model.outputRate !== ''
            && Number.isFinite(inputRate) && Number.isFinite(outputRate)
            && inputRate >= 0 && outputRate >= 0;
          const estimate = hasPrices && validUsage
            ? (inputPerMonth * inputRate + outputPerMonth * outputRate) / 1_000_000
            : null;

          return (
            <div key={model.id} className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
              <label className="text-sm font-medium text-slate-700">
                Model name
                <input value={model.name} onChange={(event) => updateModel(model.id, 'name', event.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2" />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Input $ / 1M tokens
                <input type="number" min="0" step="any" value={model.inputRate} onChange={(event) => updateModel(model.id, 'inputRate', event.target.value)} placeholder="e.g. 0.50" className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2" />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Output $ / 1M tokens
                <input type="number" min="0" step="any" value={model.outputRate} onChange={(event) => updateModel(model.id, 'outputRate', event.target.value)} placeholder="e.g. 2.00" className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2" />
              </label>
              <div className="flex items-center justify-between gap-4 sm:block sm:text-right">
                <p className="text-sm text-slate-500">Est. monthly</p>
                <p className="text-xl font-bold text-blue-700">{estimate === null ? !validUsage ? 'Check usage' : hasEnteredRates && !hasPrices ? 'Check rates' : 'Enter rates' : money.format(estimate)}</p>
                {models.length > 1 && (
                  <button type="button" onClick={() => removeModel(model.id)} className="text-sm text-slate-500 underline sm:mt-2">Remove</button>
                )}
              </div>
            </div>
          );
        })}
        <button type="button" onClick={addModel} disabled={models.length >= 6} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50">
          Add model (up to 6)
        </button>
      </section>
      {!validUsage && <p className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-800" role="alert">Enter non-negative values for all usage assumptions.</p>}

      <p className="mb-10 rounded-lg bg-blue-50 p-4 text-sm text-blue-900" role="note">
        Estimates exclude discounts, cached-input rates, batching, image/audio charges, taxes, and provider-specific minimums. Check each provider&apos;s current pricing before budgeting. All calculations run in this browser; no rates or usage data are uploaded.
      </p>

      <article className="prose prose-slate max-w-none">
        <p>
          The free online LLM API cost calculator helps AI developers and product teams estimate
          monthly token spend across models. Enter request volume and current provider rates to
          compare input and output costs before choosing a budget.
        </p>
        <h2>How to estimate LLM API costs</h2>
        <p>
          Enter your expected requests per day and the average input and output tokens for one
          request. Then add each provider&apos;s current input and output prices per million
          tokens. The calculator multiplies the daily request count by 30 to estimate monthly
          volume and applies each rate separately. Different input and output rates matter:
          generated answers can cost more per token than the prompt sent to a model.
        </p>
        <h2>Example calculation</h2>
        <p>
          At 1,000 requests per day, with 1,000 input tokens and 500 output tokens per request,
          a 30-day month contains about 30 million input tokens and 15 million output tokens.
          At rates of $0.50 and $2.00 per million, respectively, the estimated total is
          (30 × $0.50) + (15 × $2.00) = $45. Change the example assumptions and prices above
          to match your workload.
        </p>
        <h2>Frequently asked questions</h2>
        <h3>Are model prices filled in automatically?</h3>
        <p>No. Provider rates can change and vary by model, region, and usage tier, so enter verified current prices rather than relying on stale presets.</p>
        <h3>Is the estimate an invoice prediction?</h3>
        <p>No. It is a simple token-based estimate. Tool calls, caching, discounts, multimodal inputs, retries, and other billable units may change your actual bill.</p>
        <h3>Is my usage data uploaded?</h3>
        <p>No. The calculator performs its estimates in your browser and does not upload usage or price data.</p>
        <h2>Make the estimate closer to your workload</h2>
        <p>
          If requests vary widely, estimate separate common and peak scenarios instead of
          treating one average as a guarantee. A customer-support assistant might have a short
          single-turn question, while an agent workflow may include a large conversation history,
          retrieved documents, and several tool calls. Count the tokens sent on each model call,
          not just the original user message. If your application summarizes history or calls a
          model repeatedly, those tokens contribute to the total as well.
        </p>
        <p>
          Providers may price cached input, batch jobs, audio, images, and reasoning tokens
          differently or expose separate rates for them. This calculator intentionally uses one
          input rate and one output rate so the arithmetic is easy to review. Break a complex
          workload into separate calculations when it has multiple models or pricing tiers, and
          compare the result with provider usage reports after a pilot. The{' '}
          <a href="/tools/context-window-planner">Context Window Planner</a> can help reason
          about how much context a single request is expected to contain.
        </p>
      </article>
    </div>
  );
}
