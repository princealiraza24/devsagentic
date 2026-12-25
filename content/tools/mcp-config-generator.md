# Free MCP Config Generator — Claude Code, Cursor & VS Code

Generate a valid Model Context Protocol (MCP) server configuration in seconds. Pick a server, fill in its options, and copy ready-to-paste JSON for Claude Code, Cursor, VS Code, or Claude Desktop — no hand-editing brackets, no trailing-comma errors. Everything runs in your browser; nothing you type is sent anywhere.

## What is an MCP config?

MCP (Model Context Protocol) is the open standard that lets AI clients — Claude Code, Cursor, VS Code, Claude Desktop — connect to external tools and data through MCP servers: your filesystem, GitHub, a database, a browser, and hundreds more. The client reads a JSON config file that lists each server, the command that starts it, its arguments, and any environment variables it needs. Get one comma wrong and the server silently fails to start, which is why a generator beats hand-written JSON.

A typical entry looks like this:

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "/path/to/project"]
    }
  }
}
```

## How to use this generator

1. **Choose your client** — Claude Code, Cursor, VS Code, or Claude Desktop. The JSON shape is similar, but file locations and a few keys differ.
2. **Pick a server** from the presets (filesystem, GitHub, Postgres, Brave Search, fetch, memory, sequential thinking, and more) or choose "custom" and enter any command.
3. **Fill in the options** — paths, connection strings, and API keys go into args or env fields. Use placeholders for secrets if you plan to share the config; never commit real keys to git.
4. **Copy the JSON** and paste it into the right file (locations below), then restart your client. The server's tools should appear in the client's tool list.

## Where does the config file go?

- **Claude Code:** `.mcp.json` in your project root (shared with your team), or user scope via `claude mcp add`.
- **Cursor:** `.cursor/mcp.json` in the project, or `~/.cursor/mcp.json` for all projects.
- **VS Code:** `.vscode/mcp.json` in the workspace uses the editor-managed `servers` format. Current native Copilot configuration uses `mcpServers` in `.mcp.json`; check the [VS Code configuration reference](https://code.visualstudio.com/docs/agents/reference/mcp-configuration) for the distinction.
- **Claude Desktop:** `claude_desktop_config.json` in the app's config folder, then fully restart the app.

## Security tips that matter

MCP servers run with your permissions. A filesystem server scoped to one project folder is safe; one scoped to your whole home directory is not. Scope every server to the smallest directory, repository, or database role that does the job. Treat API keys in env blocks like passwords: keep them out of version control, prefer environment-variable references where your client supports them, and rotate any key you have pasted into a shared file. Finally, only install servers from sources you trust — a malicious server can exfiltrate anything it can read. Our guides on [MCP security](/blog/mcp-security-for-developers) and [scoped access](/blog/scoped-access-supabase-mcp) go deeper.

## Troubleshooting

If a server does not appear: validate the JSON (this tool's output is always valid), confirm `npx` or the server binary is on your PATH, check the client logs for the server's stderr, and make sure you restarted the client after editing. On Windows, wrap `npx` commands with `cmd /c` if the client cannot spawn them directly.

## FAQ

**Is this MCP config generator free?**
Yes, completely free, no sign-up. It runs entirely in your browser.

**Does it send my API keys anywhere?**
No. Generation is client-side JavaScript. Still, avoid pasting production secrets into any web page as a habit — use placeholders and fill keys in locally.

**Which clients are supported?**
Claude Code, Cursor, VS Code, and Claude Desktop presets, plus a generic `mcpServers` output that works with most MCP hosts.

**Can I add multiple servers?**
Yes — add as many as you need and the generator merges them into one config object.

**What is the difference between stdio and HTTP MCP servers?**
Stdio servers run as a local process your client launches (the `command`/`args` form). Remote servers are reached over HTTP/SSE with a URL. This generator covers stdio presets and lets you add a URL-based server manually.

**Why does VS Code use a different key?**
The `.vscode/mcp.json` editor-managed format uses `servers`, while current native Copilot configuration uses `mcpServers`. Pick VS Code here for the editor-managed workspace file, and confirm the exact destination and format in the [VS Code MCP configuration reference](https://code.visualstudio.com/docs/agents/reference/mcp-configuration).
