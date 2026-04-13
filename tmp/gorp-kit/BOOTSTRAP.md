# Bootstrap — Scaffolding a New Gorp Project

Follow these steps in order. Each step builds on the previous one.

## Prerequisites

- Node.js 20+
- pnpm (preferred) or npm
- Git initialized repo
- Claude Code CLI installed

---

## Step 1: Write CLAUDE.md

This is the single most important file. Every agent reads it first. It defines:

- **Product vision** — what you're building, for whom, why
- **Stack** — exact technologies, no ambiguity
- **Architecture constraints** — what you will NOT do (as important as what you will)
- **Data model** — tables, fields, relationships
- **Views/Features** — what ships in v1
- **UX rules** — interaction constraints
- **Non-goals** — explicit scope boundaries
- **Agent system** — which agents exist, their roles
- **Conventions** — commit format, branch naming, file structure
- **Quality gates** — what passes before merge
- **Approval matrix** — who can do what

Use `templates/CLAUDE.md.tmpl` as your starting point. Replace all `{{PLACEHOLDERS}}`.

**Key principle:** Be opinionated. Vague specs create vague code. State your constraints clearly.

---

## Step 2: Create Agent Personas

Create `.claude/agents/<name>/AGENT.md` for each agent.

The standard five-agent setup:

| Agent | Model | Role |
|-------|-------|------|
| `robo` | opus | Orchestrator — plans, dispatches, monitors, reports |
| `architect` | sonnet | Schema, API contracts, component structure |
| `backend` | sonnet | Server actions, queries, data logic |
| `frontend` | sonnet | React components, pages, styling |
| `qa` | sonnet | Testing, review, quality validation |

Each AGENT.md needs:
1. **YAML frontmatter** — name, description, model, tools
2. **Identity** — who they are, their role
3. **Responsibilities** — what they own
4. **Context files** — what to read first
5. **Patterns** — code examples for their domain
6. **Boundaries** — what they must NOT do
7. **Report format** — how they communicate results

Use `templates/agents/*.md` as starting points.

**Critical:** Only Robo gets the `Agent` tool. This is what makes Robo the hub.

---

## Step 3: Create `.gorp/` Workflow Structure

```
.gorp/
├── plans/
│   ├── roadmap.md          ← CTO-maintained phases (agents never modify)
│   ├── current-sprint.md   ← Active sprint task table
│   └── sprints/            ← Archived sprint docs
├── process/
│   ├── conventions.md      ← Git, code, and sprint standards
│   ├── agent-protocol.md   ← Dispatch/report/blocker formats
│   ├── approval-matrix.md  ← Permission tiers
│   └── gotchas.md          ← Situational knowledge (populate over time)
├── prompts/
│   └── dispatch.md.tmpl    ← Agent dispatch template
├── journal/                ← Agent activity logs (auto-populated)
└── reports/                ← Aggregated reports (auto-populated)
```

Use `templates/gorp/` for all these files.

**Roadmap rules:**
- Write it yourself (CTO/owner only)
- Break into phases, each with clear deliverables
- Mark what's done with `[x]`, what's pending with `[ ]`
- Agents read it for context but NEVER modify it

---

## Step 4: Add Scripts

Copy from `templates/scripts/`:

- `scripts/dispatch.sh` — Reads current-sprint.md, finds pending tasks, dispatches agents in parallel
- `scripts/quality-gate.sh` — Runs all quality checks (types, lint, format, build, test)

Make them executable:
```bash
chmod +x scripts/*.sh
```

Adapt the quality gate commands to your stack.

---

## Step 5: Configure Claude Code Hooks

Create `.claude/settings.json` from `templates/config/settings.json` with:

1. **PostToolUse hook** — Auto-format files after Edit/Write operations
2. **PreToolUse hook** — Block destructive git commands (force push, hard reset, etc.)

Create `.claude/settings.local.json` from `templates/config/settings.local.json` (gitignored):
- Local bash command permissions for your dev machine

Adjust the formatter command to match your stack.

---

## Step 6: Set Up CI/CD

Copy from `templates/ci/`:

- `.github/workflows/ci.yml` — Lint, test, build on every push and PR
- `.github/workflows/cd.yml` — Build, deploy staging, smoke test, deploy production

Adapt for your infrastructure (Vercel, AWS, GCP, Azure, etc.).

---

## Step 7: Set Up Docker (if applicable)

Copy from `templates/docker/`:

- `docker-compose.yml` — Local dev stack (db, api, web with health checks)
- `scripts/preflight-compose.sh` — Validates .env.compose before starting

Adapt services and ports to your stack.

---

## Step 8: Initialize the App

This depends on your stack. For a Next.js + Prisma project:

```bash
pnpm create next-app . --typescript --tailwind --app --src-dir
pnpm add prisma @prisma/client
npx prisma init
npx shadcn@latest init
```

Then set up your config files:
- `tsconfig.json` — strict mode, path aliases
- `eslint.config.mjs` — your lint rules
- `postcss.config.mjs` — Tailwind plugin
- `.gitignore` — from `templates/config/gitignore`
- `.npmrc` — from `templates/config/npmrc`
- `.env.example` — from `templates/config/env.example`

---

## Step 9: Write the Roadmap

Fill in `.gorp/plans/roadmap.md` with your phases:

```markdown
# [Project] Launch Roadmap

> CTO-maintained. Agents never modify this file.

## Phase 1 — Foundation (Sprint 1)
- [ ] Repo structure + agent system
- [ ] App scaffold
- [ ] Database schema + setup
- [ ] Core CRUD actions
- [ ] First view

## Phase 2 — Core Features (Sprint 2-3)
- [ ] Remaining views
- [ ] Business logic
- [ ] Charts/visualization

## Phase 3 — Polish + Deploy (Sprint 4)
- [ ] UI refinement
- [ ] Deployment
- [ ] Quality gates passing

## Launch Definition
[Project] is launched when: [concrete criteria]
```

---

## Step 10: Run Your First Sprint

```bash
# Start the orchestrator
claude --agent robo

# Tell it:
# "Read the roadmap and plan Sprint 1. Focus on Phase 1 foundation tasks."
```

Robo will:
1. Read CLAUDE.md + roadmap
2. Propose a sprint breakdown
3. Ask for your approval
4. Dispatch agents
5. Monitor progress
6. Report results

---

## File Creation Checklist

```
[ ] CLAUDE.md
[ ] .claude/agents/robo/AGENT.md
[ ] .claude/agents/architect/AGENT.md
[ ] .claude/agents/backend/AGENT.md
[ ] .claude/agents/frontend/AGENT.md
[ ] .claude/agents/qa/AGENT.md
[ ] .claude/settings.json
[ ] .claude/settings.local.json          (gitignored)
[ ] .gorp/plans/roadmap.md
[ ] .gorp/plans/current-sprint.md
[ ] .gorp/plans/sprints/                 (empty dir)
[ ] .gorp/process/conventions.md
[ ] .gorp/process/agent-protocol.md
[ ] .gorp/process/approval-matrix.md
[ ] .gorp/process/gotchas.md
[ ] .gorp/prompts/dispatch.md.tmpl
[ ] .gorp/journal/                       (empty dir)
[ ] .gorp/reports/                       (empty dir)
[ ] scripts/dispatch.sh
[ ] scripts/quality-gate.sh
[ ] .github/workflows/ci.yml
[ ] .github/workflows/cd.yml
[ ] docker-compose.yml                   (if applicable)
[ ] .gitignore
[ ] .npmrc
[ ] .env.example
```

## Customization Points

The agent should adapt these based on the new project's needs:

- **Stack**: Agent definitions reference specific tech. Swap for whatever the new project uses.
- **Quality gates**: Adjust `quality-gate.sh` commands for the project's tooling.
- **CI/CD**: Adapt workflows for the project's infra.
- **Docker**: Swap services for the project's dependencies.
- **Agent scopes**: Map agent directory scopes to the new project's workspace layout.
- **Gotchas**: Start empty — populate as the team discovers issues.
