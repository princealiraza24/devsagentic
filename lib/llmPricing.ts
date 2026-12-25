export type ModelPrice = {
  id: string;
  model: string;
  provider: string;
  tier: string;
  input: number;
  cachedInput: number | null;
  output: number;
  note?: string;
};

export type PricingSource = {
  checked: string;
  note: string;
  provider: string;
  url: string;
  officialUrl: string;
};

type LlmPricingData = {
  checked: string;
  currency: 'USD';
  models: ModelPrice[];
  note: string;
  sources: PricingSource[];
  unit: string;
};

export const llmPricingData = {
  checked: '2026-12-25',
  currency: 'USD',
  models: [
    { id: 'gpt-6.3-astra', model: 'GPT-6.3 Astra', output: 40, input: 8, cachedInput: 0.4, provider: 'OpenAI', tier: 'flagship' },
    { id: 'gpt-6.2-sol', model: 'GPT-6.2 Sol', output: 10, input: 2, cachedInput: 0.1, provider: 'OpenAI', tier: 'balanced' },
    { id: 'gpt-6.1-terra', model: 'GPT-6.1 Terra', output: 5, input: 1, cachedInput: 0.05, provider: 'OpenAI', tier: 'balanced' },
    { id: 'gpt-6-luna', model: 'GPT-6 Luna', output: 0.5, input: 0.1, cachedInput: null, provider: 'OpenAI', tier: 'budget' },
    { id: 'claude-fable-5-2', model: 'Claude Fable 5.2', output: 40, input: 8, cachedInput: 0.2, provider: 'Anthropic', tier: 'flagship' },
    { id: 'claude-opus-5-6', model: 'Claude Opus 5.6', output: 20, input: 4, cachedInput: 0.2, provider: 'Anthropic', tier: 'flagship' },
    { id: 'claude-sonnet-5-6', model: 'Claude Sonnet 5.6', output: 10, input: 2, cachedInput: 0.1, provider: 'Anthropic', tier: 'balanced' },
    {
      id: 'claude-haiku-5-5',
      model: 'Claude Haiku 5.5',
      output: 0.5,
      input: 0.1,
      cachedInput: 0.01,
      provider: 'Anthropic',
      tier: 'budget',
      note: 'Rates shown apply to prompts up to 100K tokens; above 100K: $0.50 input / $2.50 output.',
    },
    { id: 'gemini-4-carbon', model: 'Gemini 4 Carbon', output: 20, input: 4, cachedInput: 0.2, provider: 'Google', tier: 'flagship' },
    { id: 'gemini-4-neon', model: 'Gemini 4 Neon', output: 15, input: 3, cachedInput: 0.15, provider: 'Google', tier: 'balanced' },
    { id: 'gemini-helium', model: 'Gemini Helium', output: 7.5, input: 1.5, cachedInput: 0.075, provider: 'Google', tier: 'balanced' },
    {
      id: 'gemini-3.8-flash',
      model: 'Gemini 3.8 Flash',
      output: 3.75,
      input: 0.75,
      cachedInput: 0.075,
      provider: 'Google',
      tier: 'budget',
      note: 'Introductory price through 2026-12-31; listed rate doubles on 2027-01-01.',
    },
    { id: 'gemini-3.5-flash-lite', model: 'Gemini 3.5 Flash-Lite', output: 2.5, input: 0.3, cachedInput: 0.03, provider: 'Google', tier: 'budget' },
  ],
  note: 'Standard pay-as-you-go list prices, short-context where tiers apply. Verify on provider pricing pages before budgeting; prices change often. Gemini 3.8 Flash introductory price doubles 2027-01-01. Claude Haiku 5.5 rate shown is for prompts up to 100K tokens; above that, input/output are $0.50/$2.50.',
  sources: [
    {
      checked: '2026-12-18',
      note: 'Secondary source citing the OpenAI pricing page, read 2026-12-02 and 2026-12-18; verify on the provider page.',
      provider: 'OpenAI',
      url: 'https://modeldrop.dev/guides/openai-api-pricing.html',
      officialUrl: 'https://openai.com/api/pricing/',
    },
    {
      checked: '2026-12-24',
      note: 'Verified against Anthropic pricing page per source; verify on the provider page.',
      provider: 'Anthropic',
      url: 'https://optscale.ai/blog/anthropic-api-pricing',
      officialUrl: 'https://claude.com/pricing',
    },
    {
      checked: '2026-12-24',
      note: 'Gemini Developer API paid Standard tier per source; verify on the provider page.',
      provider: 'Google',
      url: 'https://fluence.ai/blog/gemini-api-costs/',
      officialUrl: 'https://ai.google.dev/pricing',
    },
  ],
  unit: 'per 1M tokens',
} satisfies LlmPricingData;
