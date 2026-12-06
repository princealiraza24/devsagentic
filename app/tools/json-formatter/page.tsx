'use client';

import { useState } from 'react';
import { Braces, Copy, RotateCcw } from 'lucide-react';

export default function JsonFormatterPage() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  function formatJson() {
    try {
      const parsed: unknown = JSON.parse(input);
      setOutput(JSON.stringify(parsed, null, 2));
      setError('');
      setCopied(false);
    } catch (reason) {
      setOutput('');
      setError(reason instanceof Error ? reason.message : 'The input is not valid JSON.');
    }
  }

  async function copyOutput() {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  function reset() {
    setInput('');
    setOutput('');
    setError('');
    setCopied(false);
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <header className="mb-10 text-center">
        <Braces className="mx-auto mb-5 h-12 w-12 text-blue-600" />
        <h1 className="mb-4 text-3xl font-extrabold text-slate-900">JSON Formatter and Validator</h1>
        <p className="text-lg text-slate-600">
          Format JSON and catch syntax errors without sending your data to a server.
        </p>
      </header>
      <div className="grid gap-6 lg:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Input JSON</span>
          <textarea
            value={input}
            onChange={(event) => {
              setInput(event.target.value);
              setError('');
            }}
            placeholder='{"name":"DevsAgentic"}'
            className="min-h-80 w-full resize-y rounded-xl border border-slate-300 p-4 font-mono text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
            spellCheck={false}
          />
        </label>
        <div>
          <span className="mb-2 block text-sm font-medium text-slate-700">Formatted output</span>
          <pre className="min-h-80 overflow-auto rounded-xl border border-slate-200 bg-slate-900 p-4 text-sm text-slate-100">
            {output || 'Formatted JSON will appear here.'}
          </pre>
        </div>
      </div>
      {error && (
        <p className="mt-4 rounded-lg bg-red-50 p-4 text-sm text-red-800" role="alert">
          Invalid JSON: {error}
        </p>
      )}
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" onClick={formatJson} className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700">
          Format JSON
        </button>
        <button type="button" onClick={copyOutput} disabled={!output} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-5 py-3 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50">
          <Copy className="h-4 w-4" /> {copied ? 'Copied' : 'Copy output'}
        </button>
        <button type="button" onClick={reset} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-5 py-3 font-medium text-slate-700 hover:bg-slate-50">
          <RotateCcw className="h-4 w-4" /> Reset
        </button>
      </div>
      <p className="mt-6 text-sm text-slate-500">
        Privacy note: formatting happens locally in your browser. This tool does not upload or store
        the JSON you enter.
      </p>
      <article className="prose prose-slate mt-12 max-w-none">
        <p>
          The free online JSON formatter and validator helps developers, analysts, and students
          make JSON easier to read and catch syntax errors. Paste data to format it locally in
          your browser before reviewing API responses or configuration files.
        </p>
        <h2>How to format JSON</h2>
        <p>
          Paste a JSON value into the input and select <strong>Format JSON</strong>. The formatter
          parses the text and displays it with consistent two-space indentation. If the text
          cannot be parsed, the tool shows a syntax error instead of producing output. For
          ordinary values, formatting makes the structure easier to read; however, parsing and
          re-serializing can normalize some values, so verify unusual large numbers or duplicate
          object keys before relying on the output.
        </p>
        <pre><code>{`{"service":"search","enabled":true,"retries":[1,2,3]}`}</code></pre>
        <p>Formatted output:</p>
        <pre><code>{`{
  "service": "search",
  "enabled": true,
  "retries": [
    1,
    2,
    3
  ]
}`}</code></pre>

        <h2>What this validator checks</h2>
        <p>
          This tool checks whether your input follows JSON syntax by using the browser&apos;s
          <code> JSON.parse()</code> implementation. It does not check whether the value matches
          an API contract, JSON Schema, database model, or application-specific rules. For
          example, <code>{'{"count":"three"}'}</code> is valid JSON even if an API expects
          <code> count</code> to be a number.
        </p>

        <h2>Common JSON syntax mistakes</h2>
        <ul>
          <li>
            <strong>Single quotes:</strong> JSON strings and property names require double quotes,
            so use <code>{'{"name":"Ada"}'}</code>, not <code>{"{'name':'Ada'}"}</code>.
          </li>
          <li>
            <strong>Trailing commas:</strong> the final item in an object or array cannot have a
            comma after it.
          </li>
          <li>
            <strong>Unquoted property names:</strong> write <code>{'{"active":true}'}</code>, not
            <code>{'{active:true}'}</code>.
          </li>
          <li>
            <strong>Comments:</strong> JSON does not support <code>{'//'}</code> or
            <code>{'/* ... */'}</code> comments.
          </li>
          <li>
            <strong>Unsupported JavaScript values:</strong> values such as <code>undefined</code>,
            functions, and <code>NaN</code> are not valid JSON values.
          </li>
        </ul>

        <h2>Privacy and practical limits</h2>
        <p>
          Formatting and parsing happen in this page&apos;s browser code; the JSON input is not
          submitted to a DevsAgentic API. Avoid pasting secrets into any online tool unless you
          have reviewed how that service handles data. Very large documents may use significant
          memory in your browser, so for sensitive or unusually large files, use a trusted local
          editor.
        </p>
        <p>
          After formatting, use <strong>Copy output</strong> to copy the result or
          <strong> Reset</strong> to clear the input and output. For the exact JSON syntax rules,
          see <a href="https://www.rfc-editor.org/rfc/rfc8259" target="_blank" rel="noopener noreferrer">RFC 8259</a>.
        </p>
        <h2>Frequently asked questions</h2>
        <h3>Does the formatter upload my JSON?</h3>
        <p>No. Parsing and formatting run in your browser; this tool does not upload or store the input.</p>
        <h3>Does valid JSON mean it matches my API schema?</h3>
        <p>No. The tool checks JSON syntax only, not whether the data meets an API contract or JSON Schema.</p>
        <h3>Can it format large JSON files?</h3>
        <p>It can format JSON that fits your browser&apos;s available memory; very large inputs may be slow.</p>
      </article>
    </div>
  );
}
