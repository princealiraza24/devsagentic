Generate a ready-to-commit `AGENTS.md` for your repository in seconds. Pick a preset, adjust the stack, commands, and rules to match your project, then copy or download the file and place it in your repo root. Coding agents such as Codex, GitHub Copilot, Cursor, and Jules read it before they start work, so they build, test, and edit your project the way your team expects — no repeated prompting, no guessed commands. Everything runs in your browser; nothing you type is sent anywhere.

## What is AGENTS.md?

AGENTS.md is a simple, open Markdown format for guiding AI coding agents, documented at [agents.md](https://agents.md/). Think of it as a README written for agents instead of humans: a dedicated, predictable place for the context an agent needs — how to install and run the project, which commands build and test it, the code style to follow, and the paths it must never touch. There are no required fields and no schema to validate against; it is standard Markdown, and the agent simply reads the text you provide. Because it is vendor-neutral, one file works across the agents that support the format instead of maintaining a separate instruction file per tool. Our full guide, [AGENTS.md explained](/blog/agents-md-guide), covers the format in depth.

## How to use this generator

1. **Pick a preset** — Next.js, Python / FastAPI, or Generic. The form fills with sensible defaults for that stack.
2. **Make it yours** — set your project name, stack, and the exact install, dev, build, test, and lint commands your repo actually uses. Wrong commands are the number one reason agents waste turns.
3. **Set the boundaries** — list code style rules, paths the agent must not touch (environment files, migrations, generated code), and your commit rules, one per line.
4. **Copy or download** — save the result as `AGENTS.md` in your repository root and commit it. The next agent session in that repo starts with your rules already loaded.

## What makes a good AGENTS.md?

The best files are short, specific, and honest. Name the exact commands instead of describing them ("run `npm run build`", not "build the project"). State the conventions an agent cannot infer from the code alone — where new files belong, which patterns to prefer, what is off-limits. Skip anything the agent can read from your config files, and delete rules that no longer apply; a stale instruction is worse than none. If your project has distinct areas (a frontend and an API, for example), you can also place additional AGENTS.md files in subdirectories — agents use the file closest to the code they are editing. For reusable know-how that goes beyond standing rules, see our pages on [agent skills](/skills) and [AI agents](/agents); to connect an agent to external tools, start with the [MCP servers list](/mcp-servers) and the [MCP Config Generator](/tools/mcp-config-generator).

## FAQ

**Is this AGENTS.md generator free?** Yes, completely free, no sign-up. It runs entirely in your browser.

**Does it send my project details anywhere?** No. Generation is client-side JavaScript. Your project name, commands, and rules never leave your device.

**Where does the AGENTS.md file go?** In the root of your repository, next to your README. You can add extra AGENTS.md files in subdirectories for area-specific rules; the closest file to the edited code takes precedence.

**Which coding agents read AGENTS.md?** The format is supported by a growing list of agents, including OpenAI Codex, GitHub Copilot, Cursor, and Google Jules. Check the [official site](https://agents.md/) for the current list, since support keeps expanding.

**How is AGENTS.md different from README or .cursorrules?** README is written for humans evaluating and using the project. Files like `.cursorrules` or `.github/muse-instructions.md` instruct one specific tool. AGENTS.md is the vendor-neutral equivalent: one file that any supporting agent reads. Many teams keep a short README for humans and put the operational detail in AGENTS.md.

**Can I edit the generated file afterwards?** Yes — and you should. Treat the output as a strong first draft, then trim it to the rules your project actually lives by. Shorter, accurate files work better than long, generic ones.
