'use client';

import { useState } from 'react';
import { llmPricingData, type ModelPrice } from '@/lib/llmPricing';

const workloads = [
  { name: 'Support chat', input: 3000, output: 500 },
  { name: 'Coding agent', input: 40000, output: 2000 },
  { name: 'Classification', input: 800, output: 50 },
  { name: 'RAG Q&A', input: 6000, output: 600 },
];

const providers = ['All providers', ...new Set(llmPricingData.models.map((model) => model.provider))];
const tiers = ['All tiers', ...new Set(llmPricingData.models.map((model) => model.tier))];
const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 4,
  maximumFractionDigits: 6,
});
const priceCurrency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 4,
});

function isValidNonNegative(value: string) {
  return value.trim() !== '' && Number.isFinite(Number(value)) && Number(value) >= 0;
}

export default function LlmCostCalculator() {
  const [inputTokens, setInputTokens] = useState('3000');
  const [outputTokens, setOutputTokens] = useState('500');
  const [requestsPerDay, setRequestsPerDay] = useState('1000');
  const [cacheRate, setCacheRate] = useState(0);
  const [daysPerMonth, setDaysPerMonth] = useState('30');
  const [provider, setProvider] = useState('All providers');
  const [tier, setTier] = useState('All tiers');
  const [monthlySort, setMonthlySort] = useState<'ascending' | 'descending'>('ascending');

  const inputsValid = [inputTokens, outputTokens, requestsPerDay, daysPerMonth].every(isValidNonNegative);
  const input = Number(inputTokens);
  const output = Number(outputTokens);
  const dailyRequests = Number(requestsPerDay);
  const days = Number(daysPerMonth);
  const cacheFraction = cacheRate / 100;

  const estimateFor = (model: ModelPrice) => {
    const cachedRate = model.cachedInput ?? model.input;
    const requestCost = (
      input * (1 - cacheFraction) * model.input
      + input * cacheFraction * cachedRate
      + output * model.output
    ) / 1_000_000;

    return {
      requestCost,
      dailyCost: requestCost * dailyRequests,
      monthlyCost: requestCost * dailyRequests * days,
    };
  };

  const visibleModels = llmPricingData.models
    .filter((model) =>
      (provider === 'All providers' || model.provider === provider)
      && (tier === 'All tiers' || model.tier === tier),
    )
    .sort((a, b) => {
      const difference = estimateFor(a).monthlyCost - estimateFor(b).monthlyCost;
      return monthlySort === 'ascending' ? difference : -difference;
    });

  const cheapestId = inputsValid ? visibleModels[0]?.id : undefined;

  function applyWorkload(workload: (typeof workloads)[number]) {
    setInputTokens(String(workload.input));
    setOutputTokens(String(workload.output));
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <header className="mb-10 text-center">
        <h1 className="mb-4 text-3xl font-extrabold text-slate-900">
          Multi-model LLM Cost Calculator
        </h1>
        <p className="text-lg text-slate-600">
          Compare estimated input, cached-input, and output costs across model providers.
        </p>
        <p className="mt-3 text-sm font-medium text-amber-800" role="note">
          Prices checked {llmPricingData.checked} — verify on provider pricing pages
        </p>
      </header>

      <section
        className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        aria-labelledby="usage-heading"
      >
        <h2 id="usage-heading" className="mb-5 text-xl font-bold text-slate-900">Workload assumptions</h2>
        <div className="mb-5 flex flex-wrap gap-2" aria-label="Preset workloads">
          {workloads.map((workload) => (
            <button
              key={workload.name}
              type="button"
              onClick={() => applyWorkload(workload)}
              className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-medium text-blue-800 hover:bg-blue-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              {workload.name}
            </button>
          ))}
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <label className="text-sm font-medium text-slate-700">
            Input tokens per request
            <input
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              value={inputTokens}
              onChange={(event) => setInputTokens(event.target.value)}
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Output tokens per request
            <input
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              value={outputTokens}
              onChange={(event) => setOutputTokens(event.target.value)}
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Requests per day
            <input
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              value={requestsPerDay}
              onChange={(event) => setRequestsPerDay(event.target.value)}
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Days per month
            <input
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              value={daysPerMonth}
              onChange={(event) => setDaysPerMonth(event.target.value)}
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>
        </div>

        <label className="mt-6 block text-sm font-medium text-slate-700">
          Cache hit rate: {cacheRate}%
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={cacheRate}
            onChange={(event) => setCacheRate(Number(event.target.value))}
            className="mt-2 block w-full accent-blue-600"
          />
          <span className="mt-1 flex justify-between text-xs text-slate-500">
            <span>0% cached input</span>
            <span>100% cached input</span>
          </span>
        </label>
        {!inputsValid && (
          <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">
            Enter valid, non-negative numbers for each workload field.
          </p>
        )}
      </section>

      <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" aria-label="Model cost comparison">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Estimated model costs</h2>
            <p className="mt-1 text-sm text-slate-600">
              Prices are USD per 1 million tokens. These estimates exclude provider-specific fees and discounts.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-medium text-slate-700">
              Provider
              <select
                value={provider}
                onChange={(event) => setProvider(event.target.value)}
                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
              >
                {providers.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <label className="text-sm font-medium text-slate-700">
              Tier
              <select
                value={tier}
                onChange={(event) => setTier(event.target.value)}
                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
              >
                {tiers.map((item) => (
                  <option key={item} value={item}>
                    {item === 'All tiers' ? item : `${item[0].toUpperCase()}${item.slice(1)}`}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div
          className="overflow-x-auto rounded-lg border border-slate-200"
          role="region"
          aria-label="Scrollable model cost results"
          tabIndex={0}
        >
          <table className="min-w-[1150px] w-full border-collapse text-left text-sm">
            <caption className="sr-only">Estimated costs and token prices for available models</caption>
            <thead className="bg-slate-100 text-xs uppercase tracking-wide text-slate-600">
              <tr>
                <th scope="col" className="px-3 py-3">Model</th>
                <th scope="col" className="px-3 py-3">Provider</th>
                <th scope="col" className="px-3 py-3">Tier</th>
                <th scope="col" className="px-3 py-3">Input / 1M</th>
                <th scope="col" className="px-3 py-3">Cached / 1M</th>
                <th scope="col" className="px-3 py-3">Output / 1M</th>
                <th scope="col" className="px-3 py-3">Cost / request</th>
                <th scope="col" className="px-3 py-3">Cost / day</th>
                <th
                  scope="col"
                  aria-sort={monthlySort === 'ascending' ? 'ascending' : 'descending'}
                  className="px-3 py-3"
                >
                  <button
                    type="button"
                    onClick={() => setMonthlySort((sort) => sort === 'ascending' ? 'descending' : 'ascending')}
                    className="font-bold hover:text-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
                    aria-label={`Sort by monthly cost ${monthlySort === 'ascending' ? 'descending' : 'ascending'}`}
                  >
                    Cost / month {monthlySort === 'ascending' ? '↑' : '↓'}
                  </button>
                </th>
                <th scope="col" className="px-3 py-3">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {visibleModels.map((model) => {
                const estimates = estimateFor(model);
                const isCheapest = model.id === cheapestId;
                return (
                  <tr key={model.id} className={isCheapest ? 'bg-emerald-50' : 'bg-white'}>
                    <th scope="row" className="px-3 py-3 font-semibold text-slate-900">
                      {model.model}
                      {isCheapest && <span className="ml-2 rounded-full bg-emerald-100 px-2 py-1 text-xs text-emerald-800">Cheapest</span>}
                    </th>
                    <td className="px-3 py-3">{model.provider}</td>
                    <td className="px-3 py-3 capitalize">{model.tier}</td>
                    <td className="px-3 py-3">{priceCurrency.format(model.input)}</td>
                    <td className="px-3 py-3">
                      {model.cachedInput === null ? (
                        <span>Same as input<sup aria-label="See cached input note">*</sup></span>
                      ) : priceCurrency.format(model.cachedInput)}
                    </td>
                    <td className="px-3 py-3">{priceCurrency.format(model.output)}</td>
                    <td className="px-3 py-3">{inputsValid ? currency.format(estimates.requestCost) : '—'}</td>
                    <td className="px-3 py-3">{inputsValid ? currency.format(estimates.dailyCost) : '—'}</td>
                    <td className="px-3 py-3 font-semibold">{inputsValid ? currency.format(estimates.monthlyCost) : '—'}</td>
                    <td className="max-w-64 px-3 py-3 text-xs text-slate-600">{model.note ?? '—'}</td>
                  </tr>
                );
              })}
              {visibleModels.length === 0 && (
                <tr><td colSpan={10} className="px-3 py-6 text-center text-slate-600">No models match these filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-4 space-y-2 text-sm text-slate-600">
          <p>
            * No separate cached-input price is listed for this model, so cached tokens are estimated at its standard input rate.
          </p>
          <p>{llmPricingData.note}</p>
          <ul className="list-disc space-y-1 pl-5">
            {llmPricingData.sources.map((source) => (
              <li key={source.provider}>
                {source.provider} pricing source (checked {source.checked}):{' '}
                <a href={source.url} target="_blank" rel="noopener noreferrer" className="text-blue-700 underline">
                  source details
                </a>
                {' · '}
                <a href={source.officialUrl} target="_blank" rel="noopener noreferrer" className="text-blue-700 underline">
                  official pricing page
                </a>
                {' — '}{source.note}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <article className="prose prose-slate max-w-none">
        <p>
          This free LLM cost calculator compares estimated token spend across OpenAI, Anthropic,
          and Google models. Adjust your workload assumptions and cache hit rate to compare costs
          per request, day, and month before choosing a model or setting a budget.
        </p>
        <h2>Frequently asked questions</h2>
        <h3>Are the prices guaranteed to be current?</h3>
        <p>
          No. Prices were checked on {llmPricingData.checked} using the sources listed above. Providers
          can change rates, tiers, or model availability; verify prices on their pricing pages
          before making a budget decision.
        </p>
        <h3>How does the cached-input estimate work?</h3>
        <p>
          The cache hit rate is applied to the input tokens in each request. When a model has a
          listed cached-input rate, that rate is used for the cached portion. If no cached rate
          is listed, the calculator uses the standard input rate and notes that assumption.
        </p>
        <h3>Why is Claude Haiku 5.5 marked with a context note?</h3>
        <p>
          The listed rate applies to prompts up to 100K tokens. The supplied pricing data notes
          higher input and output rates for longer prompts; check Anthropic&apos;s current terms
          for your exact request size.
        </p>
        <h3>Are batch discounts and tool fees included?</h3>
        <p>
          No. The comparison uses standard pay-as-you-go token prices and excludes batch
          discounts, priority tiers, long-context pricing, cache writes or storage, search fees,
          and other provider-specific charges.
        </p>
        <h3>How can I estimate my token counts?</h3>
        <p>
          Use the <a href="/tools/token-estimator">LLM Token Estimator</a> for a rough character-based
          estimate, then use measured provider usage for production budgeting.
        </p>
      </article>
    </div>
  );
}
