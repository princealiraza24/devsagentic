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
  image: string;
  imageAlt?: string;
};

export const tools: ToolDefinition[] = [
  {
    href: '/tools/token-estimator',
    title: 'LLM Token Estimator',
    description: 'Estimate characters, words, lines, and approximate tokens in a prompt.',
    icon: 'calculator',
    image: '/images/tools/llm-token-estimator.png',
  },
  {
    href: '/tools/llm-cost-calculator',
    title: 'LLM Cost Calculator',
    description: 'Compare estimated costs across current OpenAI, Anthropic, and Google models.',
    icon: 'circle-dollar-sign',
    image: '/images/tools/llm-cost-calculator.png',
  },
  {
    href: '/tools/mcp-config-generator',
    title: 'MCP Config Generator',
    description: 'Build valid, client-specific MCP server configuration JSON in your browser.',
    icon: 'server-cog',
    image: '/images/tools/mcp-config-generator.png',
  },
  {
    href: '/tools/agents-md-generator',
    title: 'AGENTS.md Generator',
    description: 'Generate a ready-to-commit AGENTS.md for your repo — presets for Next.js, FastAPI, and generic projects.',
    icon: 'file-json',
    image: '/images/tools/agents-md-generator.png',
    imageAlt: 'AGENTS.md Generator — create an AGENTS.md file in your browser',
  },
  {
    href: '/tools/context-window-planner',
    title: 'Context Window Planner',
    description: 'Allocate a model context budget across instructions, retrieval, history, and output.',
    icon: 'layers',
    image: '/images/tools/context-window-planner.png',
  },
  {
    href: '/tools/rag-chunk-visualizer',
    title: 'RAG Chunk Visualizer',
    description: 'Preview character-based chunks and overlap using your own sample text.',
    icon: 'scissors',
    image: '/images/tools/rag-chunk-visualizer.png',
  },
  {
    href: '/tools/json-formatter',
    title: 'JSON Formatter',
    description: 'Format, validate, and inspect JSON directly in your browser.',
    icon: 'braces',
    image: '/images/tools/json-formatter.png',
  },
  {
    href: '/tools/json-schema-generator',
    title: 'JSON Schema Generator',
    description: 'Infer a starting JSON Schema from a sample JSON value.',
    icon: 'file-json',
    image: '/images/tools/json-schema-generator.png',
  },
  {
    href: '/tools/tool-schema-validator',
    title: 'AI Tool Schema Validator',
    description: 'Review common structural issues in MCP and function-calling definitions.',
    icon: 'shield-check',
    image: '/images/tools/ai-tool-schema-validator.png',
  },
  {
    href: '/tools/jwt-decoder',
    title: 'JWT Decoder',
    description: 'Inspect a signed token’s header and claims without verifying its signature.',
    icon: 'key-round',
    image: '/images/tools/jwt-decoder.png',
  },
];
