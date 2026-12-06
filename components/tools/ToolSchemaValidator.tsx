'use client';

import { useMemo, useState } from 'react';

type JsonRecord = { [key: string]: unknown };
type Finding = { level: 'error' | 'warning' | 'info'; message: string };

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

const example = `{
  "name": "search_documents",
  "description": "Search the current user's documentation by query.",
  "inputSchema": {
    "type": "object",
    "properties": {
      "query": { "type": "string", "description": "Text to search for." },
      "limit": { "type": "integer", "description": "Maximum number of results." }
    },
    "required": ["query"],
    "additionalProperties": false
  }
}`;

function inspectTool(input: string): Finding[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(input);
  } catch (reason) {
    return [{ level: 'error', message: reason instanceof Error ? reason.message : 'Invalid JSON.' }];
  }
  if (!isRecord(parsed)) return [{ level: 'error', message: 'Expected a JSON object at the root.' }];

  let name = parsed.name;
  let description = parsed.description;
  let parameters = parsed.inputSchema;
  let format = 'MCP tool';

  if (parsed.type === 'function' && isRecord(parsed.function)) {
    format = 'OpenAI function tool';
    name = parsed.function.name;
    description = parsed.function.description;
    parameters = parsed.function.parameters;
  } else if (isRecord(parsed.function)) {
    format = 'Function definition';
    name = parsed.function.name;
    description = parsed.function.description;
    parameters = parsed.function.parameters;
  }

  const findings: Finding[] = [];
  if (typeof name !== 'string' || name.trim().length === 0) {
    findings.push({ level: 'error', message: 'Tool name is missing or is not a non-empty string.' });
  } else if (/^(tool|function|execute|run|call|process|action)$/i.test(name.trim())) {
    findings.push({ level: 'warning', message: `The name "${name}" is generic; prefer a specific verb and object, such as "search_documents".` });
  } else if (!/^[a-zA-Z0-9_-]+$/.test(name)) {
    findings.push({ level: 'warning', message: 'Tool names commonly use letters, numbers, underscores, or hyphens; check your target platform requirements.' });
  } else {
    findings.push({ level: 'info', message: `Detected ${format}: "${name}".` });
  }

  if (typeof description !== 'string' || description.trim().length === 0) {
    findings.push({ level: 'warning', message: 'Add a description that explains the tool purpose, required inputs, and any side effects.' });
  } else if (description.trim().length < 24) {
    findings.push({ level: 'warning', message: 'The description is very short; clarify when the tool should be used and what it changes.' });
  }

  if (!isRecord(parameters)) {
    findings.push({ level: 'error', message: 'Parameters/inputSchema must be a JSON Schema object.' });
    return findings;
  }
  if (parameters.type !== 'object') {
    findings.push({ level: 'error', message: 'Tool arguments should use a JSON Schema with type "object".' });
  }
  if (parameters.type === 'object' && !isRecord(parameters.properties)) {
    findings.push({ level: 'warning', message: 'Add a properties object, even when the tool takes no arguments.' });
  }

  const properties = isRecord(parameters.properties) ? parameters.properties : {};
  const required = Array.isArray(parameters.required) ? parameters.required : [];
  if (parameters.required !== undefined && !Array.isArray(parameters.required)) {
    findings.push({ level: 'error', message: 'The required field must be an array of property names.' });
  }
  for (const field of required) {
    if (typeof field !== 'string' || !Object.prototype.hasOwnProperty.call(properties, field)) {
      findings.push({ level: 'error', message: `Required entry "${String(field)}" does not match a declared property.` });
    }
  }
  for (const [field, schema] of Object.entries(properties)) {
    if (!isRecord(schema)) {
      findings.push({ level: 'error', message: `Property "${field}" must have a JSON Schema object.` });
      continue;
    }
    if (typeof schema.type !== 'string') {
      findings.push({ level: 'warning', message: `Property "${field}" has no explicit type.` });
    }
    if (typeof schema.description !== 'string' || schema.description.trim().length === 0) {
      findings.push({ level: 'warning', message: `Add a description for property "${field}".` });
    }
  }
  if (parameters.additionalProperties !== false) {
    findings.push({ level: 'warning', message: 'Consider additionalProperties: false to reject undeclared arguments when compatible with your schema and provider.' });
  }
  if (!findings.some((finding) => finding.level === 'error')) {
    findings.push({ level: 'info', message: 'Basic structural checks passed. This is not a security audit or complete JSON Schema validation.' });
  }
  return findings;
}

export default function ToolSchemaValidator() {
  const [input, setInput] = useState(example);
  const findings = useMemo(() => inspectTool(input), [input]);

  const colors = {
    error: 'border-red-200 bg-red-50 text-red-900',
    warning: 'border-amber-200 bg-amber-50 text-amber-900',
    info: 'border-blue-200 bg-blue-50 text-blue-900',
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <header className="mb-10 text-center">
        <h1 className="mb-4 text-3xl font-extrabold text-slate-900">AI Tool Schema Validator</h1>
        <p className="text-lg text-slate-600">Check the basic structure and clarity of an MCP or function-calling tool definition.</p>
      </header>
      <label className="block text-sm font-medium text-slate-700">
        Tool definition (JSON)
        <textarea value={input} onChange={(event) => setInput(event.target.value)} spellCheck={false} className="mt-2 min-h-80 w-full rounded-xl border border-slate-300 p-4 font-mono text-sm" />
      </label>
      <section className="mt-6 space-y-3" aria-live="polite">
        <h2 className="text-xl font-bold text-slate-900">Review findings</h2>
        {findings.map((finding, index) => (
          <p key={`${finding.level}-${index}`} className={`rounded-lg border p-4 text-sm ${colors[finding.level]}`}>
            <strong className="mr-2 uppercase">{finding.level}:</strong>{finding.message}
          </p>
        ))}
      </section>
      <p className="mt-6 rounded-lg bg-slate-100 p-4 text-sm text-slate-700">
        The JSON is checked locally. Findings are guidance, not proof that a tool is safe, authorized, or valid for every provider.
      </p>
      <article className="prose prose-slate mt-10 max-w-none">
        <p>
          The free online AI tool schema validator helps AI developers review MCP and
          function-calling JSON definitions before integration. It highlights basic structural
          issues and description gaps so you can refine the interface without uploading schema
          data.
        </p>
        <h2>What the validator checks</h2>
        <p>
          Paste an MCP tool definition with <code>name</code>, <code>description</code>, and
          <code> inputSchema</code>, or a function-calling definition with a function name,
          description, and parameters schema. The checker parses the JSON, checks for an object
          argument schema, verifies required fields against declared properties, and points out
          missing descriptions or permissive unknown fields.
        </p>
        <h2>Example: make tools easier to use safely</h2>
        <p>
          A tool named <code>run</code> with a field called <code>input</code> gives a model little
          guidance. A name such as <code>search_documents</code>, a clear explanation of the
          read-only search, and a typed <code>query</code> field describe the capability more
          precisely. Separate a search action from a destructive update instead of hiding both
          behind one broad action parameter.
        </p>
        <h2>Frequently asked questions</h2>
        <h3>Does a passing result mean the tool is secure?</h3>
        <p>No. The checker does not verify authorization, implementation behavior, token handling, prompt-injection resistance, or full provider-specific schema compliance.</p>
        <h3>Why does it recommend additionalProperties: false?</h3>
        <p>Rejecting undeclared arguments can make a schema stricter, but provider requirements differ. Treat the suggestion as a review prompt and confirm compatibility with your integration.</p>
        <h3>Are MCP and function-calling schemas identical?</h3>
        <p>No. This tool recognizes common outer shapes and checks basic JSON Schema structure; consult the target protocol and provider documentation for exact requirements.</p>
        <h2>Improve the tool contract before connecting it</h2>
        <p>
          A tool schema is the interface a model uses to understand an action, but it does not
          describe every important operational rule. Tell the model which requests are suitable
          for the tool and whether it reads data or changes state. Keep arguments narrow, give
          fields meaningful names, and state limits in descriptions where a person needs to
          understand them. For an operation that can change or delete data, explain the effect
          and design a separate confirmation or approval step in the application.
        </p>
        <p>
          Then validate the server implementation independently. It should authenticate the
          caller, authorize access to the requested resource, validate input again, and handle
          tool errors without returning secrets. A passing schema review cannot prove these
          server-side checks exist. For more background on trust boundaries, see the{' '}
          <a href="/blog/mcp-security-for-developers">MCP security guide</a>. Use this page as a
          quick linting aid during development, not as a release approval or security
          certification.
        </p>
      </article>
    </div>
  );
}
