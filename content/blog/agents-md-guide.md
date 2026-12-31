---
title: "AGENTS.md Explained: How to Guide AI Coding Agents in Your Repo"
slug: "agents-md-guide"
description: "AGENTS.md is the open Markdown format coding agents read before working in your repo. What to put in it, a full example, how it compares to README and .cursorrules, and best practices."
category: "AI Engineering"
date: "2026-12-31"
author: "Ali Raza"
thumbnail: "/images/blog/agents-md-guide.png"
---

Every developer who works with a coding agent has had the same session: the agent guesses the wrong test command, reformats files it should not have touched, adds a dependency you did not want, and finishes by declaring success without running anything. Then you paste the same corrections into the next session, and the one after that. The fix is not a better prompt. It is giving the agent standing instructions it loads before it starts — and the file the ecosystem has converged on for that is `AGENTS.md`.

## What is AGENTS.md?

AGENTS.md is a simple, open Markdown format for guiding AI coding agents, documented at [agents.md](https://agents.md/) with its source in the [agentsmd/agents.md](https://github.com/agentsmd/agents.md) repository. The project describes it as "a README for agents": a dedicated, predictable place to provide the context and instructions an agent needs to work on your project well.

You place the file in the root of your repository. When a supporting agent — OpenAI Codex, GitHub Copilot, Cursor, Google Jules, and a growing list of others — starts a session in that repo, it reads AGENTS.md first and treats it as standing guidance for everything it does there: which commands install, run, build, and test the project, which conventions to follow, and which parts of the codebase are off-limits.

Two properties make the format work. First, it is deliberately plain: standard Markdown, no required fields, no schema, no frontmatter to validate. The official FAQ is explicit — use any headings you like; the agent simply parses the text you provide. Second, it is vendor-neutral. Instead of maintaining `.cursorrules` for one tool, `.github/muse-instructions.md` for another, and a `CLAUDE.md` for a third, you write one file that any supporting agent can read.

## Why coding agents need it

An agent dropped into an unfamiliar repo has to infer everything: the package manager, the test command, where new files belong, whether it may edit generated code. Inference from config files gets it partway there, but the things that actually cause damage are usually written down nowhere — "never edit existing migrations", "the build must pass before you say you are done", "ask before adding dependencies". Those rules live in your head and in code review comments. AGENTS.md moves them into the repo, where every agent session — yours, a teammate's, or a CI agent's — starts from the same instructions.

It also compounds. Every correction you would otherwise repeat in chat becomes a line in the file, and the file improves with the project. That is the same reason teams adopted [agent skills](/skills) for reusable know-how: standing context beats re-prompting. AGENTS.md is the always-on layer; skills and tools, covered in our [AI agents overview](/agents), build on top of it.

## The format: sections that earn their place

There is no required structure, but effective files converge on the same sections:

- **Project overview** — one or two sentences on what the project is and its stack.
- **Commands** — the exact install, dev, build, test, and lint commands. Exact matters: an agent that runs `npm test` in a pnpm repo, or invents a build script that does not exist, burns turns and trust.
- **Code style** — conventions the agent cannot infer reliably: TypeScript strictness, component patterns, where business logic belongs.
- **Do not touch** — environment files, secrets, migrations, generated code, vendored directories. This is the highest-value section in most files.
- **Workflow** — how a task should end: run the tests, run the build, do not declare success on a red suite, ask before adding dependencies.
- **Commit & PR rules** — message style, change size, and whether the agent may commit or push at all.

You can also nest files: an AGENTS.md in a subdirectory applies to that area, and the file closest to the code being edited takes precedence. A monorepo might keep a short root file plus specific files in `apps/web/` and `services/api/`.

## A complete example

Here is a realistic file for a Next.js project — the same output our free [AGENTS.md Generator](/tools/agents-md-generator) produces from its Next.js preset:

````markdown
# my-nextjs-app

A Next.js web application.

## Tech stack

Next.js (App Router), TypeScript, Tailwind CSS with npm as the package manager.

## Commands

```bash
# Install dependencies
npm install
# Run locally
npm run dev
# Build
npm run build
# Run tests
npm test
# Lint / format
npm run lint
```

## Code style

- Use TypeScript strict mode; do not use `any` without a comment explaining why.
- Prefer Server Components; add "use client" only when interactivity requires it.
- Keep components small and colocate them with the route that uses them.

## Do not touch

- .env* — never read, edit, or commit environment files or secrets.
- Generated files (build output, lockfiles) — change them only through their tools.

## Workflow

- Run the test command and make sure it passes before declaring a task finished.
- Ask before adding any new dependency; prefer solutions using existing packages.

## Commit & PR rules

- Keep changes focused: one feature or fix per commit.
- Do not commit or push unless explicitly asked.
````

Notice what is not in there: no architecture essay, no copy of the README, nothing the agent can read from `package.json`. Every line either prevents a known failure or saves a round-trip.

## AGENTS.md vs README vs tool-specific files

| File | Audience | Purpose |
|------|----------|---------|
| `README.md` | Humans | What the project is, how to use it, how to contribute |
| `AGENTS.md` | Any supporting coding agent | Commands, conventions, boundaries for working in the repo |
| `.cursorrules` / `.cursor/rules` | Cursor only | The same idea, scoped to one tool |
| `.github/muse-instructions.md` | GitHub Copilot only | The same idea, scoped to one tool |
| `CLAUDE.md` | Claude Code | The same idea, scoped to one tool |

These are not competitors so much as layers. Keep the README for humans, put operational detail in AGENTS.md, and only add tool-specific files when a tool needs something the shared file cannot express. If you already have a good `.cursorrules` or Copilot instructions file, its content is an excellent first draft for AGENTS.md — move the shared rules over and keep the tool file thin or delete it.

## Best practices

**Be specific, not aspirational.** "Run `pytest -q` before finishing" works. "Write high-quality code" does not. Agents follow checkable instructions; they improvise around vague ones.

**Keep it short.** The file is loaded into context every session, so length costs tokens and dilutes the rules that matter. A focused 40-line file outperforms a 300-line policy document. Delete rules that stop applying.

**Write the boundaries down.** The do-not-touch list — secrets, migrations, generated files, production config — prevents the failures that are expensive rather than merely annoying. Pair it with least-privilege tool access: our [MCP servers list](/mcp-servers) and [MCP Config Generator](/tools/mcp-config-generator) help you scope what an agent can reach in the first place.

**Treat it as living documentation.** When an agent makes the same mistake twice, that is a missing line in AGENTS.md. When the stack changes, update the commands the same day. Review the file in pull requests like any other code, because it changes how every future change gets made.

**Do not put secrets in it.** AGENTS.md is committed to the repo and read by tools. Reference environment variable names if needed, never values.

## Generate yours in a minute

Writing the first version from a blank page is the only hard part, so we built a free [AGENTS.md Generator](/tools/agents-md-generator): pick a preset (Next.js, Python/FastAPI, or generic), adjust the stack, commands, and rules, then copy or download the file and commit it to your repo root. It runs entirely in your browser. Start from the generated draft, trim it to the rules your project actually lives by, and let it grow one correction at a time.

## FAQ

**Where does AGENTS.md go?** In the root of your repository, next to the README. Additional AGENTS.md files in subdirectories apply to those areas, with the closest file to the edited code taking precedence.

**Which coding agents support AGENTS.md?** A growing list, including OpenAI Codex, GitHub Copilot, Cursor, and Google Jules. The [official site](https://agents.md/) maintains the current list of supporting tools.

**Are there required fields or a schema?** No. AGENTS.md is standard Markdown with no required fields and nothing to validate. Use the headings that fit your project; the sections in this guide are a proven starting point, not a specification.

**How long should AGENTS.md be?** As short as it can be while covering commands, conventions, and boundaries — for most projects, 30 to 80 lines. Longer files cost context on every session and bury the important rules.

**Does AGENTS.md replace README or .cursorrules?** No. README stays the human-facing document. Tool-specific files like `.cursorrules` or `.github/muse-instructions.md` can shrink to tool-only details once the shared rules live in AGENTS.md, which any supporting agent reads.

## Sources

- [agents.md — the AGENTS.md format](https://agents.md/)
- [agentsmd/agents.md on GitHub](https://github.com/agentsmd/agents.md)
