'use client';

import { useMemo, useState } from 'react';

type Preset = 'nextjs' | 'fastapi' | 'generic';
type PackageManager = 'npm' | 'pnpm' | 'yarn' | 'bun' | 'pip' | 'poetry' | 'uv' | 'none';

type GeneratorValues = {
  projectName: string;
  projectDescription: string;
  techStack: string;
  packageManager: PackageManager;
  installCommand: string;
  devCommand: string;
  buildCommand: string;
  testCommand: string;
  lintCommand: string;
  codeStyleRules: string;
  doNotTouch: string;
  commitRules: string;
  requireTests: boolean;
  askBeforeDependencies: boolean;
};

const presets: Record<Preset, GeneratorValues> = {
  nextjs: {
    projectName: 'my-nextjs-app',
    projectDescription: 'A Next.js web application.',
    techStack: 'Next.js (App Router), TypeScript, Tailwind CSS',
    packageManager: 'npm',
    installCommand: 'npm install',
    devCommand: 'npm run dev',
    buildCommand: 'npm run build',
    testCommand: 'npm test',
    lintCommand: 'npm run lint',
    codeStyleRules: [
      'Use TypeScript strict mode; do not use `any` without a comment explaining why.',
      'Prefer Server Components; add "use client" only when interactivity requires it.',
      'Keep components small and colocate them with the route that uses them.',
      'Use the existing design system and utility classes; do not add new CSS frameworks.',
    ].join('\n'),
    doNotTouch: [
      '.env* — never read, edit, or commit environment files or secrets.',
      'public/ — do not modify static assets unless the task is about assets.',
      'Generated files (build output, lockfiles) — change them only through their tools.',
    ].join('\n'),
    commitRules: [
      'Keep changes focused: one feature or fix per commit.',
      'Write commit messages in the imperative mood (e.g. "Add login form validation").',
      'Do not commit or push unless explicitly asked.',
    ].join('\n'),
    requireTests: true,
    askBeforeDependencies: true,
  },
  fastapi: {
    projectName: 'my-fastapi-service',
    projectDescription: 'A FastAPI backend service.',
    techStack: 'Python 3.12, FastAPI, PostgreSQL, SQLAlchemy',
    packageManager: 'pip',
    installCommand: 'pip install -r requirements.txt',
    devCommand: 'uvicorn app.main:app --reload',
    buildCommand: '',
    testCommand: 'pytest',
    lintCommand: 'ruff check . && ruff format .',
    codeStyleRules: [
      'Use type hints on every function signature.',
      'Keep route handlers thin; put business logic in service modules.',
      'Validate all input with Pydantic models; never trust raw request data.',
      'Use async endpoints for I/O-bound work; do not block the event loop.',
    ].join('\n'),
    doNotTouch: [
      '.env* — never read, edit, or commit environment files or secrets.',
      'alembic/versions/ — never edit existing migrations; create a new one instead.',
      'Generated files and lockfiles — change them only through their tools.',
    ].join('\n'),
    commitRules: [
      'Keep changes focused: one feature or fix per commit.',
      'Write commit messages in the imperative mood (e.g. "Add user registration endpoint").',
      'Do not commit or push unless explicitly asked.',
    ].join('\n'),
    requireTests: true,
    askBeforeDependencies: true,
  },
  generic: {
    projectName: 'my-project',
    projectDescription: '',
    techStack: '',
    packageManager: 'none',
    installCommand: '',
    devCommand: '',
    buildCommand: '',
    testCommand: '',
    lintCommand: '',
    codeStyleRules: [
      'Follow the existing code style and naming conventions in the files you edit.',
      'Prefer small, focused changes over large refactors.',
      'Do not reformat code you are not otherwise changing.',
    ].join('\n'),
    doNotTouch: [
      '.env* — never read, edit, or commit environment files or secrets.',
      'Generated files and lockfiles — change them only through their tools.',
    ].join('\n'),
    commitRules: [
      'Keep changes focused: one feature or fix per commit.',
      'Do not commit or push unless explicitly asked.',
    ].join('\n'),
    requireTests: true,
    askBeforeDependencies: true,
  },
};

const packageManagers: PackageManager[] = [
  'npm',
  'pnpm',
  'yarn',
  'bun',
  'pip',
  'poetry',
  'uv',
  'none',
];

function bullets(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => `- ${line}`);
}

function generateMarkdown(values: GeneratorValues): string {
  const sections: string[] = [`# ${values.projectName.trim() || 'Project'}`];
  const description = values.projectDescription.trim();
  if (description) sections.push(description);

  const techStack = values.techStack.trim();
  if (techStack) {
    const packageManagerLine =
      values.packageManager === 'none'
        ? `${techStack}.`
        : `${techStack} with ${values.packageManager} as the package manager.`;
    sections.push(`## Tech stack\n\n${packageManagerLine}`);
  }

  const commands = [
    ['Install dependencies', values.installCommand],
    ['Run locally', values.devCommand],
    ['Build', values.buildCommand],
    ['Run tests', values.testCommand],
    ['Lint / format', values.lintCommand],
  ]
    .filter(([, command]) => command.trim())
    .map(([label, command]) => `# ${label}\n${command.trim()}`);
  if (commands.length) sections.push(`## Commands\n\n\`\`\`bash\n${commands.join('\n')}\n\`\`\``);

  const styleRules = bullets(values.codeStyleRules);
  if (styleRules.length) sections.push(`## Code style\n\n${styleRules.join('\n')}`);

  const doNotTouch = bullets(values.doNotTouch);
  if (doNotTouch.length) sections.push(`## Do not touch\n\n${doNotTouch.join('\n')}`);

  const workflow = [
    values.requireTests
      ? '- Run the test command and make sure it passes before declaring a task finished.'
      : '',
    values.askBeforeDependencies
      ? '- Ask before adding any new dependency; prefer solutions using existing packages.'
      : '',
  ].filter(Boolean);
  if (workflow.length) sections.push(`## Workflow\n\n${workflow.join('\n')}`);

  const commitRules = bullets(values.commitRules);
  if (commitRules.length) sections.push(`## Commit & PR rules\n\n${commitRules.join('\n')}`);

  return `${sections.join('\n\n')}\n`;
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
      />
    </label>
  );
}

function TextareaField({
  label,
  value,
  onChange,
  helper,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  helper?: string;
}) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={4}
        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
      />
      {helper && <span className="mt-1 block text-xs font-normal text-slate-500">{helper}</span>}
    </label>
  );
}

export default function AgentsMdGenerator() {
  const [preset, setPreset] = useState<Preset>('nextjs');
  const [values, setValues] = useState<GeneratorValues>(presets.nextjs);
  const [copyMessage, setCopyMessage] = useState('');
  const markdown = useMemo(() => generateMarkdown(values), [values]);

  function update<K extends keyof GeneratorValues>(key: K, value: GeneratorValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function copyMarkdown() {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopyMessage('Copied');
      window.setTimeout(() => setCopyMessage(''), 1800);
    } catch {
      setCopyMessage('Could not access the clipboard. Select and copy the preview instead.');
    }
  }

  function downloadMarkdown() {
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'AGENTS.md';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <header className="mb-8 text-center">
        <h1 className="mb-4 text-3xl font-extrabold text-slate-900">AGENTS.md Generator</h1>
        <p className="text-lg text-slate-600">
          Everything runs in your browser. Nothing you type is sent or stored anywhere.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" aria-label="AGENTS.md settings">
          <label className="block text-sm font-medium text-slate-700">
            Preset
            <select
              value={preset}
              onChange={(event) => {
                const nextPreset = event.target.value as Preset;
                setPreset(nextPreset);
                setValues({ ...presets[nextPreset] });
                setCopyMessage('');
              }}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
            >
              <option value="nextjs">Next.js</option>
              <option value="fastapi">Python / FastAPI</option>
              <option value="generic">Generic</option>
            </select>
          </label>

          <Field label="Project name" value={values.projectName} onChange={(value) => update('projectName', value)} placeholder="my-project" />
          <Field label="Project description" value={values.projectDescription} onChange={(value) => update('projectDescription', value)} />
          <Field label="Tech stack" value={values.techStack} onChange={(value) => update('techStack', value)} placeholder="Next.js, TypeScript, Tailwind CSS" />

          <label className="block text-sm font-medium text-slate-700">
            Package manager
            <select
              value={values.packageManager}
              onChange={(event) => update('packageManager', event.target.value as PackageManager)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
            >
              {packageManagers.map((manager) => <option key={manager} value={manager}>{manager}</option>)}
            </select>
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Install command" value={values.installCommand} onChange={(value) => update('installCommand', value)} />
            <Field label="Dev / run command" value={values.devCommand} onChange={(value) => update('devCommand', value)} />
            <Field label="Build command" value={values.buildCommand} onChange={(value) => update('buildCommand', value)} />
            <Field label="Test command" value={values.testCommand} onChange={(value) => update('testCommand', value)} />
          </div>
          <Field label="Lint / format command" value={values.lintCommand} onChange={(value) => update('lintCommand', value)} />

          <TextareaField label="Code style rules" value={values.codeStyleRules} onChange={(value) => update('codeStyleRules', value)} />
          <TextareaField
            label="Do not touch"
            value={values.doNotTouch}
            onChange={(value) => update('doNotTouch', value)}
            helper="Paths or files the agent must not edit, one per line."
          />
          <TextareaField label="Commit & PR rules" value={values.commitRules} onChange={(value) => update('commitRules', value)} />

          <div className="space-y-3">
            <label className="flex items-start gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={values.requireTests}
                onChange={(event) => update('requireTests', event.target.checked)}
                className="mt-1"
              />
              Require tests before finishing
            </label>
            <label className="flex items-start gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={values.askBeforeDependencies}
                onChange={(event) => update('askBeforeDependencies', event.target.checked)}
                className="mt-1"
              />
              Ask before adding dependencies
            </label>
          </div>
        </section>

        <section className="min-w-0" aria-label="Generated AGENTS.md preview">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-slate-900">Live Markdown preview</h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={copyMarkdown}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Copy AGENTS.md
              </button>
              <button
                type="button"
                onClick={downloadMarkdown}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Download AGENTS.md
              </button>
            </div>
          </div>
          {copyMessage && <p role="status" className="mb-2 text-sm text-slate-600">{copyMessage}</p>}
          <pre className="max-h-[80vh] min-h-96 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-slate-900 p-5 text-sm leading-relaxed text-slate-50">
            <code>{markdown}</code>
          </pre>
        </section>
      </div>
    </div>
  );
}
