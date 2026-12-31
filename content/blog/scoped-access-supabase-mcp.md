---
title: "Scoped Access for Supabase MCP: Give AI Agents Only the Database Access They Need"
slug: "scoped-access-supabase-mcp"
description: "Supabase MCP scoped access explained: limit an AI agent to selected projects, keep it inside a user's role, and require confirmation before risky database changes."
date: "2026-12-25"
category: "AI Engineering"
image: "/images/scoped-access-supabase-mcp.png"
imageAlt: "Scoped Access for Supabase MCP: Give AI Agents Only the Database Access They Need"
---

# Scoped Access for Supabase MCP: Give AI Agents Only the Database Access They Need

![Scoped Access for Supabase MCP: Give AI Agents Only the Database Access They Need](/images/scoped-access-supabase-mcp.png)

Connecting an AI agent to your database through the Model Context Protocol (MCP) feels like a superpower. The agent can inspect tables, write queries, check row counts, and help you debug a production issue without you copying SQL back and forth. It is also one of the fastest ways to give a probabilistic system more power than you intended. If the connection can reach every project in your organisation with broad permissions, a single misunderstood instruction can modify or delete data you never meant to expose. "The agent probably won't do that" is not a security model.

That is why [Supabase's scoped access announcement](https://supabase.com/blog/scoped-access-for-supabase-mcp) matters. In Launch Week 16, Supabase announced **scoped access for Supabase MCP**, currently in public alpha. It is not a flashy feature, but it fixes the right problem: an agent should get the smallest useful slice of access, for the shortest useful time, with a human checkpoint before anything irreversible happens.

## The problem: one connection, too much power

Most MCP setups start as an experiment. You connect your editor or agent to a development project, it works well, and the same configuration quietly survives into real work. The risk is not that the model is malicious. The risk is ambiguity. "Clean up the old test users" can mean three different things. "Reset the staging data" is safe only if the agent is actually pointed at staging. A tool that can list projects, run SQL, and apply migrations collapses the distance between a vague sentence and a destructive action.

Traditional database access already solved this with roles, grants, and separate environments. Agent access needs the same discipline, plus one extra layer: because the caller is a language model, you also need confirmation and auditability around intent, not just permission.

## What scoped access actually gives you

Three ideas in the Supabase announcement are worth building your workflow around.

### 1. Scope to the projects you pick

The agent only sees the Supabase projects you explicitly allow, not everything in your organisation. This sounds obvious, but it changes the failure mode. If production is not in scope, the agent cannot accidentally select it, no matter how the prompt is phrased. Project scoping is a hard boundary rather than a polite instruction in a system prompt.

In practice, keep three tiers. A sandbox project can be fully open to experimentation. A staging project can be read-write with confirmation. Production should start read-only, or not connected at all, until you have a specific reason and a review process.

### 2. Stay inside the user's role

The agent acts within the permissions of the user it is acting for, instead of running with unrestricted access ([MCP with scoped OAuth access](https://supabase.com/docs/guides/integrations/build-a-supabase-oauth-integration/mcp-scoped-access)). This matters because "the agent did it" should never become a way to bypass your own access policy. If a developer cannot drop a table manually, their agent should not be able to drop it either.

It also makes auditing meaningful. Actions map back to a real identity and role, so you can answer who authorised a change and what they were allowed to do at the time.

### 3. Confirm before risky changes

Destructive or sensitive operations trigger a confirmation prompt, so a human approves before anything irreversible happens. Confirmation is most useful when it shows the actual operation: the project name, the SQL or migration summary, the affected tables, and an estimate of rows touched. A generic "Are you sure?" trains people to click yes. A specific preview trains them to read.

## A practical setup checklist

Before connecting any agent to Supabase, work through this list:

- Use a separate project, or at minimum a staging project, for agent experiments. Never learn on production.
- Scope the MCP connection to that one project only, and name it clearly so the environment is obvious in every prompt. For other agent connections, use [scoped personal access tokens](https://supabase.com/blog/scope-your-personal-access-tokens) to limit token permissions.
- Check which role the agent acts as, and remove permissions it does not need. Read-only is a perfectly good default for debugging.
- Keep confirmation prompts on for schema changes, deletes, and bulk updates.
- Prefer migrations checked into version control over ad-hoc SQL applied by an agent. The agent can draft the migration; a human reviews and merges it.
- Log what the agent did, including the prompt, tool calls, and results, so changes can be audited later.
- Remember this is public alpha. Expect behaviour and settings to change, and re-check your configuration after updates.

## Example: a safer agent workflow

Imagine you want an agent to investigate why sign-ups dropped. A safe workflow looks like this:

```text
1. Agent connects to the staging/read replica scope only.
2. Agent lists tables and runs SELECT queries to profile recent rows.
3. Agent proposes a hypothesis and the exact query that would test it.
4. Human reviews the query. No writes are needed, so no confirmation gate is hit.
5. If a fix requires a data change, the agent writes a migration file
   in the repo instead of applying it directly.
6. Human reviews the diff, runs it in staging, then promotes it.
```

Notice what the agent never gets: silent write access to production. It still does the tedious parts — exploring schema, drafting queries, spotting anomalies — while the irreversible step stays with a person and a version-controlled artefact.

You can encode part of this in your own tooling. For example, a small policy check before any write tool runs:

```ts
type AgentAction = {
  projectRef: string;
  operation: "select" | "insert" | "update" | "delete" | "ddl";
  sql: string;
};

const ALLOWED_PROJECTS = new Set(["staging-project-ref"]);
const WRITE_OPS = new Set(["insert", "update", "delete", "ddl"]);

export function checkAgentAction(action: AgentAction) {
  if (!ALLOWED_PROJECTS.has(action.projectRef)) {
    return { allowed: false, reason: "Project is outside the agent scope" };
  }
  if (WRITE_OPS.has(action.operation)) {
    return { allowed: true, requiresConfirmation: true, preview: action.sql };
  }
  return { allowed: true, requiresConfirmation: false };
}
```

This is deliberately boring code. Boring is good here. Policy checks should be deterministic, testable, and independent of what the model says it intends to do.

## Bonus: Storage versioning

The same Supabase update added versioning for Supabase Storage, also in public alpha. Turn it on for a bucket and Storage keeps the earlier version of a file that gets deleted or overwritten. For apps that store user documents, images, or reports, that is cheap insurance against accidental overwrites — including overwrites made by an automated workflow or an agent with file access. It pairs naturally with scoped access: limit what the agent can reach, confirm the risky actions, and keep an undo button for files.

## Common mistakes to avoid

The first mistake is connecting production "just to look" with a role that can also write. Looking and writing should be separate configurations. The second is relying on the prompt as a security boundary. Instructions like "never touch the payments table" are guidance, not enforcement; the model can forget, misread, or be manipulated by content it reads. The third is skipping logs because the experiment is temporary. Temporary setups have a habit of becoming permanent, and the first time you need an audit trail is usually after something went wrong.

Finally, do not treat alpha features as finished guarantees. Public alpha means the shape of the feature can change. Use it, give feedback, but keep your own guardrails — separate projects, least-privilege roles, reviewed migrations — so your safety does not depend on one vendor toggle.

## Bottom line

Agents are getting database access whether we plan for it or not, because the productivity gain is real. Scoped access, role limits, and confirmation prompts turn that access from an all-or-nothing gamble into something you can reason about. If you build with Supabase and MCP, reviewing your scoping settings is one of the highest-value half hours you can spend this month. Start with staging, default to read-only, confirm writes, and let the agent earn broader access through a track record you can audit.

## FAQ

### Is scoped access available for production use today?

It is in public alpha at the time of writing, so treat it as a strong guardrail rather than a finished compliance control. Check Supabase's blog for current status before relying on it in production.

### Should an agent ever have write access to production?

Rarely, and only for narrow, well-tested operations with confirmation and logging. For schema and data fixes, having the agent draft a reviewed migration is usually the better pattern.

### How is this different from normal database roles?

Roles limit what an identity can do. Scoping also limits which projects the agent can even see, and confirmation adds a human check on intent before risky operations run.

### What should I do first if my agent is already connected?

Check which projects are in scope and which role it acts as. Remove production from scope or switch it to read-only, then re-add access deliberately.

## Related reading

- [MCP Security for Developers: Trust Boundaries, Tools, and Tokens](/blog/mcp-security-for-developers) — the wider checklist this post builds on.
- [MCP Config Generator](/tools/mcp-config-generator) — draft a client-specific server config, then check its permissions before use.
- [Function Calling vs. MCP: How They Fit Together](/blog/function-calling-vs-mcp) — where MCP sits in the stack.
- [Sandboxing AI Coding Agents: A Practical Security Boundary](/blog/sandboxing-ai-coding-agents) — isolation patterns for agent tooling.

*Sources: Supabase December 2026 update (Launch Week 16). Scoped access and Storage versioning are in public alpha at the time of writing.*
