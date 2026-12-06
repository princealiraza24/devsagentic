'use client';

import { useState } from 'react';

type JsonRecord = { [key: string]: unknown };

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function inferSchema(value: unknown): JsonRecord {
  if (value === null) return { type: 'null' };
  if (typeof value === 'string') return { type: 'string' };
  if (typeof value === 'boolean') return { type: 'boolean' };
  if (typeof value === 'number') return Number.isInteger(value) ? { type: 'integer' } : { type: 'number' };
  if (Array.isArray(value)) {
    const itemSchemas = value.map(inferSchema);
    const uniqueSchemas = new Map(itemSchemas.map((schema) => [JSON.stringify(schema), schema]));
    const schemas = Array.from(uniqueSchemas.values());
    return { type: 'array', items: schemas.length === 1 ? schemas[0] : schemas.length ? { anyOf: schemas } : {} };
  }
  if (isRecord(value)) {
    return {
      type: 'object',
      properties: Object.fromEntries(Object.entries(value).map(([key, child]) => [key, inferSchema(child)])),
      required: Object.keys(value),
      additionalProperties: false,
    };
  }
  return {};
}

const example = `{
  "name": "Ada",
  "active": true,
  "score": 98.5,
  "roles": ["author", "reviewer"],
  "profile": {
    "website": null
  }
}`;

export default function JsonSchemaGenerator() {
  const [sample, setSample] = useState(example);
  const [schema, setSchema] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  function generate() {
    try {
      const parsed: unknown = JSON.parse(sample);
      setSchema(JSON.stringify({
        $schema: 'https://json-schema.org/draft/2020-12/schema',
        ...inferSchema(parsed),
      }, null, 2));
      setError('');
      setCopied(false);
    } catch (reason) {
      setSchema('');
      setError(reason instanceof Error ? reason.message : 'The sample is not valid JSON.');
    }
  }

  async function copySchema() {
    if (!schema) return;
    try {
      await navigator.clipboard.writeText(schema);
      setCopied(true);
    } catch {
      setError('Could not access the clipboard. Select and copy the generated schema instead.');
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <header className="mb-10 text-center">
        <h1 className="mb-4 text-3xl font-extrabold text-slate-900">JSON Schema Generator</h1>
        <p className="text-lg text-slate-600">Infer a Draft 2020-12 JSON Schema from a sample JSON value, right in your browser.</p>
      </header>
      <div className="grid gap-6 lg:grid-cols-2">
        <label className="block text-sm font-medium text-slate-700">
          Sample JSON
          <textarea value={sample} onChange={(event) => setSample(event.target.value)} spellCheck={false} className="mt-2 min-h-80 w-full rounded-xl border border-slate-300 p-4 font-mono text-sm" />
        </label>
        <div>
          <label htmlFor="generated-schema" className="block text-sm font-medium text-slate-700">Generated schema</label>
          <textarea id="generated-schema" readOnly value={schema} placeholder="Your inferred JSON Schema will appear here." className="mt-2 min-h-80 w-full rounded-xl border border-slate-200 bg-slate-900 p-4 font-mono text-sm text-slate-100 placeholder:text-slate-400" />
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" onClick={generate} className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700">Generate schema</button>
        <button type="button" onClick={copySchema} disabled={!schema} className="rounded-lg border border-slate-200 px-5 py-3 font-medium text-slate-700 disabled:opacity-50">{copied ? 'Copied' : 'Copy schema'}</button>
      </div>
      {error && <p className="mt-4 rounded-lg bg-red-50 p-4 text-sm text-red-800" role="alert">{error}</p>}
      <p className="mt-5 rounded-lg bg-blue-50 p-4 text-sm text-blue-900">
        Local processing: your sample JSON stays in this browser. Review the inferred required fields and restrictions before using a schema in production.
      </p>
      <article className="prose prose-slate mt-10 max-w-none">
        <p>
          The free online JSON Schema generator helps developers create a Draft 2020-12 starting
          point from a representative JSON sample. Use the inferred structure to document or
          validate API payloads, then adjust fields and constraints to match your contract.
        </p>
        <h2>What this JSON Schema generator does</h2>
        <p>
          Paste one valid JSON value and generate a schema describing its observed structure.
          Object properties inherit their types from the sample, arrays infer their item type
          from the values present, and keys in the sample are marked required. The output uses
          JSON Schema Draft 2020-12 and can be copied into an API or validation project as a
          starting point.
        </p>
        <h2>Example and important limitations</h2>
        <p>
          A sample such as <code>{'{"name":"Ada","active":true}'}</code> produces an object schema
          with a string <code>name</code> and boolean <code>active</code>. One example cannot
          reveal optional properties, all allowed values, numeric limits, formats, or business
          rules. Add realistic samples, then edit the generated schema to express what is allowed
          rather than merely what appeared once.
        </p>
        <h2>Frequently asked questions</h2>
        <h3>Does this prove that my API payload is correct?</h3>
        <p>No. The generated schema is inferred from sample data and has not been tested against your API contract or application rules.</p>
        <h3>What happens with empty arrays?</h3>
        <p>An empty array has no item examples, so its generated <code>items</code> schema is left open. Define the intended item type yourself.</p>
        <h3>Are nested objects supported?</h3>
        <p>Yes. The generator recursively describes nested objects and arrays using the sample values.</p>
        <h2>Review required and optional properties</h2>
        <p>
          The generated schema marks every property in the sample as required because one
          observation cannot show which fields may be omitted. If an API accepts an optional
          property, remove that name from the object&apos;s <code>required</code> array. If a
          value can be null as well as a string, number, or object, make that alternative
          explicit in the schema rather than relying on a sample that happened to contain
          <code> null</code>. Likewise, a single numeric example cannot tell whether negative
          values, decimal values, or a particular range should be accepted.
        </p>
        <p>
          Arrays need representative examples too. A sample containing only strings does not
          establish whether mixed item types are valid; an empty array provides no evidence
          about its item type at all. The generator combines observed array item types, but you
          should compare those inferred alternatives with the application contract. Use several
          examples from normal and edge-case payloads, then add constraints such as
          <code> minimum</code>, <code>maxLength</code>, and <code>format</code> when they are
          actually part of the requirements. Validate the final schema using your application&apos;s
          chosen JSON Schema validator before depending on it.
        </p>
      </article>
    </div>
  );
}
