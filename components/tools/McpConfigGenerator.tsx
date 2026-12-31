'use client';

import { useMemo, useState } from 'react';
import { Check, Copy, Download, Plus, Trash2 } from 'lucide-react';
import Link from 'next/link';

const clients = [
  'Claude Code',
  'Cursor',
  'VS Code',
  'Claude Desktop',
  'Generic',
] as const;

type Client = (typeof clients)[number];
type PresetId =
  | 'filesystem'
  | 'github'
  | 'postgres'
  | 'brave-search'
  | 'fetch'
  | 'memory'
  | 'sequential-thinking'
  | 'custom';

type ServerRow = {
  id: number;
  preset: PresetId;
  name: string;
  command: string;
  argsText: string;
  envText: string;
};

type ServerConfig = {
  command: string;
  args: string[];
  env?: Record<string, string>;
  type?: 'stdio';
};

const presetOptions: { id: PresetId; label: string }[] = [
  { id: 'filesystem', label: 'Filesystem' },
  { id: 'github', label: 'GitHub' },
  { id: 'postgres', label: 'Postgres' },
  { id: 'brave-search', label: 'Brave Search' },
  { id: 'fetch', label: 'Fetch' },
  { id: 'memory', label: 'Memory' },
  { id: 'sequential-thinking', label: 'Sequential Thinking' },
  { id: 'custom', label: 'Custom' },
];

const clientHints: Record<Client, string> = {
  'Claude Code': 'Save as .mcp.json in your project root.',
  Cursor: 'Save as .cursor/mcp.json in your project.',
  'VS Code': 'Save as .vscode/mcp.json in your workspace (editor-managed format).',
  'Claude Desktop': 'Add this JSON to claude_desktop_config.json, then restart Claude Desktop.',
  Generic: 'Save to the MCP configuration file used by your host; this uses the mcpServers key.',
};

function createServer(preset: PresetId, id: number): ServerRow {
  const defaults: Record<PresetId, Omit<ServerRow, 'id' | 'preset'>> = {
    filesystem: {
      name: 'filesystem',
      command: 'npx',
      argsText: '-y\n@modelcontextprotocol/server-filesystem\n/path/to/allowed/directory',
      envText: '',
    },
    github: {
      name: 'github',
      command: 'npx',
      argsText: '-y\n@modelcontextprotocol/server-github',
      envText: 'GITHUB_PERSONAL_ACCESS_TOKEN=<YOUR_GITHUB_PERSONAL_ACCESS_TOKEN>',
    },
    postgres: {
      name: 'postgres',
      command: 'npx',
      argsText: '-y\n@modelcontextprotocol/server-postgres\npostgresql://user:password@localhost:5432/database',
      envText: '',
    },
    'brave-search': {
      name: 'brave-search',
      command: 'npx',
      argsText: '-y\n@modelcontextprotocol/server-brave-search',
      envText: 'BRAVE_API_KEY=<YOUR_BRAVE_API_KEY>',
    },
    fetch: {
      name: 'fetch',
      command: 'uvx',
      argsText: 'mcp-server-fetch',
      envText: '',
    },
    memory: {
      name: 'memory',
      command: 'npx',
      argsText: '-y\n@modelcontextprotocol/server-memory',
      envText: '',
    },
    'sequential-thinking': {
      name: 'sequential-thinking',
      command: 'npx',
      argsText: '-y\n@modelcontextprotocol/server-sequential-thinking',
      envText: '',
    },
    custom: {
      name: '',
      command: '',
      argsText: '',
      envText: '',
    },
  };

  return { id, preset, ...defaults[preset] };
}

function parseEnvironment(text: string) {
  const values = Object.create(null) as Record<string, string>;
  const errors: string[] = [];

  text.split(/\r?\n/).forEach((line, index) => {
    const entry = line.trim();
    if (!entry) return;
    const separator = entry.indexOf('=');
    if (separator <= 0) {
      errors.push(`Environment line ${index + 1} must use KEY=VALUE format.`);
      return;
    }

    const key = entry.slice(0, separator).trim();
    const value = entry.slice(separator + 1).trim();
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) {
      errors.push(`Environment line ${index + 1} has an invalid key.`);
    } else if (Object.hasOwn(values, key)) {
      errors.push(`Environment key "${key}" is duplicated.`);
    } else {
      values[key] = value;
    }
  });

  return { values, errors };
}

export default function McpConfigGenerator() {
  const [client, setClient] = useState<Client>('Claude Code');
  const [servers, setServers] = useState<ServerRow[]>([]);
  const [nextId, setNextId] = useState(1);
  const [newPreset, setNewPreset] = useState<PresetId>('filesystem');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const errors = useMemo(() => {
    const validationErrors: string[] = [];
    const names = new Set<string>();

    servers.forEach((server, index) => {
      const name = server.name.trim();
      if (!name) {
        validationErrors.push(`Server ${index + 1} needs a non-empty name.`);
      } else if (names.has(name)) {
        validationErrors.push(`Server name "${name}" must be unique.`);
      } else {
        names.add(name);
      }

      if (!server.command.trim()) {
        validationErrors.push(`Server "${name || index + 1}" needs a command.`);
      }
      validationErrors.push(...parseEnvironment(server.envText).errors);
    });

    return validationErrors;
  }, [servers]);

  const configuration = useMemo(() => {
    if (errors.length > 0) return '';

    const entries = servers.map((server) => {
      const environment = parseEnvironment(server.envText).values;
      const definition: ServerConfig = {
        command: server.command.trim(),
        args: server.argsText.split(/\r?\n/).map((arg) => arg.trim()).filter(Boolean),
        ...(Object.keys(environment).length > 0 ? { env: environment } : {}),
      };

      // VS Code's .vscode/mcp.json editor-managed configuration uses a top-level
      // "servers" object and a stdio type. See:
      // https://code.visualstudio.com/docs/agents/reference/mcp-configuration
      if (client === 'VS Code') definition.type = 'stdio';
      return [server.name.trim(), definition] as const;
    });
    const serverObject = Object.fromEntries(entries);
    const key = client === 'VS Code' ? 'servers' : 'mcpServers';
    return JSON.stringify({ [key]: serverObject }, null, 2);
  }, [client, errors, servers]);

  function updateServer(id: number, patch: Partial<ServerRow>) {
    setServers((current) => current.map((server) => server.id === id ? { ...server, ...patch } : server));
    setMessage('');
    setCopied(false);
  }

  function addServer(preset: PresetId) {
    setServers((current) => [...current, createServer(preset, nextId)]);
    setNextId((current) => current + 1);
    setMessage('');
  }

  function removeServer(id: number) {
    setServers((current) => current.filter((server) => server.id !== id));
    setMessage('');
  }

  async function copyConfiguration() {
    if (!configuration) return;
    try {
      await navigator.clipboard.writeText(configuration);
      setCopied(true);
      setMessage('Configuration copied.');
    } catch {
      setCopied(false);
      setMessage('Could not access the clipboard. Select and copy the JSON preview instead.');
    }
  }

  function downloadConfiguration() {
    if (!configuration) return;
    const file = new Blob([configuration], { type: 'application/json' });
    const url = URL.createObjectURL(file);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `mcp-config-${client.toLowerCase().replaceAll(' ', '-')}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setMessage('Configuration downloaded.');
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <header className="mb-10 text-center">
        <h1 className="mb-4 text-3xl font-extrabold text-slate-900">MCP Config Generator</h1>
        <p className="text-lg text-slate-600">
          Create a ready-to-edit Model Context Protocol server configuration for your client.
        </p>
        <p className="mt-3 text-sm font-semibold text-blue-600 hover:underline">
          <Link href="/mcp-servers">browse MCP servers</Link>
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-6" aria-label="MCP configuration builder">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <label htmlFor="mcp-client" className="mb-2 block text-sm font-semibold text-slate-800">
              MCP client
            </label>
            <select
              id="mcp-client"
              value={client}
              onChange={(event) => {
                setClient(event.target.value as Client);
                setMessage('');
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
            >
              {clients.map((item) => <option key={item}>{item}</option>)}
            </select>
            <p className="mt-3 text-sm text-slate-600">{clientHints[client]}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">MCP servers</h2>
                <p className="mt-1 text-sm text-slate-600">Add multiple servers to one configuration.</p>
              </div>
              <div className="flex items-end gap-2">
                <label htmlFor="add-server-preset" className="text-sm font-medium text-slate-700">
                  Preset
                  <select
                    id="add-server-preset"
                      value={newPreset}
                      onChange={(event) => setNewPreset(event.target.value as PresetId)}
                    className="mt-1 block rounded-lg border border-slate-300 bg-white px-2 py-2"
                  >
                    {presetOptions.map((preset) => (
                      <option key={preset.id} value={preset.id}>{preset.label}</option>
                    ))}
                  </select>
                </label>
                <button
                  type="button"
                  onClick={() => addServer(newPreset)}
                  className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-2 text-white hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" /> Add
                </button>
              </div>
            </div>

            {servers.length === 0 ? (
              <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
                No servers yet. Choose a preset and add one to start building your config.
              </p>
            ) : (
              <div className="space-y-5">
                {servers.map((server, index) => (
                  <fieldset key={server.id} className="space-y-4 rounded-xl border border-slate-200 p-4">
                    <legend className="px-2 font-semibold text-slate-900">Server {index + 1}</legend>
                    <div className="flex items-end gap-3">
                      <label className="min-w-0 flex-1 text-sm font-medium text-slate-700">
                        Preset
                        <select
                          value={server.preset}
                          onChange={(event) => {
                            const replacement = createServer(event.target.value as PresetId, server.id);
                            updateServer(server.id, replacement);
                          }}
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                        >
                          {presetOptions.map((preset) => (
                            <option key={preset.id} value={preset.id}>{preset.label}</option>
                          ))}
                        </select>
                      </label>
                      <button
                        type="button"
                        onClick={() => removeServer(server.id)}
                        aria-label={`Remove server ${server.name || index + 1}`}
                        className="rounded-lg border border-red-200 p-2 text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-5 w-5" aria-hidden="true" />
                      </button>
                    </div>
                    <label className="block text-sm font-medium text-slate-700">
                      Server name
                      <input
                        value={server.name}
                        onChange={(event) => updateServer(server.id, { name: event.target.value })}
                        autoComplete="off"
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                      />
                    </label>
                    <label className="block text-sm font-medium text-slate-700">
                      Command
                      <input
                        value={server.command}
                        onChange={(event) => updateServer(server.id, { command: event.target.value })}
                        autoComplete="off"
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                      />
                    </label>
                    <label className="block text-sm font-medium text-slate-700">
                      Arguments <span className="font-normal text-slate-500">(one per line)</span>
                      <textarea
                        value={server.argsText}
                        onChange={(event) => updateServer(server.id, { argsText: event.target.value })}
                        rows={3}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                      />
                    </label>
                    <label className="block text-sm font-medium text-slate-700">
                      Environment variables <span className="font-normal text-slate-500">(KEY=VALUE, one per line)</span>
                      <textarea
                        value={server.envText}
                        onChange={(event) => updateServer(server.id, { envText: event.target.value })}
                        rows={2}
                        placeholder="API_KEY=<YOUR_API_KEY>"
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                      />
                    </label>
                  </fieldset>
                ))}
              </div>
            )}
          </div>
          <p className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900" role="note">
            Use placeholders while generating a config. Never commit real API keys or other secrets to source control.
            This tool runs entirely in your browser and does not send or store your configuration.
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" aria-labelledby="json-preview-heading">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 id="json-preview-heading" className="text-xl font-bold text-slate-900">JSON preview</h2>
              <p className="mt-1 text-sm text-slate-600">{clientHints[client]}</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={copyConfiguration}
                disabled={!configuration}
                className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-medium text-blue-800 hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <button
                type="button"
                onClick={downloadConfiguration}
                disabled={!configuration}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Download className="h-4 w-4" aria-hidden="true" /> Download .json
              </button>
            </div>
          </div>
          {errors.length > 0 && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
              <p className="font-semibold">Fix these issues before copying or downloading:</p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                {errors.map((error) => <li key={error}>{error}</li>)}
              </ul>
            </div>
          )}
          {message && <p className="mb-3 text-sm text-slate-700" role="status">{message}</p>}
          <pre className="min-h-72 overflow-x-auto rounded-xl bg-slate-950 p-4 text-sm leading-6 text-emerald-100">
            <code>{configuration || (errors.length > 0 ? 'Correct the validation errors to preview valid JSON.' : 'Add a server to preview the configuration.')}</code>
          </pre>
        </section>
      </div>
    </div>
  );
}
