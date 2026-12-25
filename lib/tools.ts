export type ToolIconName =
  | 'calculator'
  | 'circle-dollar-sign'
  | 'layers'
  | 'scissors'
  | 'braces'
  | 'file-json'
  | 'shield-check'
  | 'key-round'
  | 'server-cog';

export type ToolDefinition = {
  href: string;
  title: string;
  description: string;
  icon: ToolIconName;
};

export const tools: ToolDefinition[] = [
  {
    href: '/tools/token-estimator',
    title: 'LLM Token Estimator',
    description: 'Estimate characters, words, lines, and approximate tokens in a prompt.',
    icon: 'calculator',
  },
  {
    href: '/tools/llm-cost-calculator',
    title: 'LLM Cost Calculator',
    description: 'Compare estimated costs across current OpenAI, Anthropic, and Google models.',
    icon: 'circle-dollar-sign',
  },
  {
    href: '/tools/mcp-config-generator',
    title: 'MCP Config Generator',
    description: 'Build valid, client-specific MCP server configuration JSON in your browser.',
    icon: 'server-cog',
  },
  {
    href: '/tools/context-window-planner',
    title: 'Context Window Planner',
    description: 'Allocate a model context budget across instructions, retrieval, history, and output.',
    icon: 'layers',
  },
  {
    href: '/tools/rag-chunk-visualizer',
    title: 'RAG Chunk Visualizer',
    description: 'Preview character-based chunks and overlap using your own sample text.',
    icon: 'scissors',
  },
  {
    href: '/tools/json-formatter',
    title: 'JSON Formatter',
    description: 'Format, validate, and inspect JSON directly in your browser.',
    icon: 'braces',
  },
  {
    href: '/tools/json-schema-generator',
    title: 'JSON Schema Generator',
    description: 'Infer a starting JSON Schema from a sample JSON value.',
    icon: 'file-json',
  },
  {
    href: '/tools/tool-schema-validator',
    title: 'AI Tool Schema Validator',
    description: 'Review common structural issues in MCP and function-calling definitions.',
    icon: 'shield-check',
  },
  {
    href: '/tools/jwt-decoder',
    title: 'JWT Decoder',
    description: 'Inspect a signed token’s header and claims without verifying its signature.',
    icon: 'key-round',
  },
];
