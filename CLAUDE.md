# AI Business Audit Tool

Interactive AI-powered business audit demo — input business context, get structured gaps, quick wins, impact analysis, and system recommendations.

**Owner:** Sebastian Rodriguez, CTO, Guava AI
**Updated:** 2026-04-13

---

## Product

A single-page web app that takes minimal business input (description, optional website, optional audience) and returns a structured AI-generated audit. The audit surfaces automation gaps, quick wins, estimated impact, and a suggested system. Built as an external-facing demo for portfolio and sales — not an internal tool, not a chatbot, not a generic content generator.

## Stack

| Layer | Tech |
|-------|------|
| App | Next.js 16 (App Router) |
| Language | TypeScript (strict) |
| UI | shadcn/ui v4 + Tailwind v4 |
| AI | OpenAI API (GPT-4o) |
| Deploy | Vercel |

**No** database, auth, background jobs, queues, microservices, separate backends.

## Architecture

- One Next.js app, server actions for AI calls
- Single `src/` directory (not monorepo)
- No ORM, no database
- No auth system
- Vercel deployment

## Codebase

| Path | Purpose | Status |
|------|---------|--------|
| `src/app/` | App Router pages and layouts | Active |
| `src/components/` | UI components (form, results, ui) | Active |
| `src/actions/` | Server actions (audit generation) | Active |
| `src/lib/` | Types, AI integration, mock data, validation | Active |

## Workspace Layout

```
demo-audit-tool/              <- YOU ARE HERE (git root)
├── CLAUDE.md                 <- Start here, always
├── Justfile                  <- CLI entry point: just <target>
├── .claude/                  <- Agent definitions + hooks
│   ├── settings.json         <- Hooks (format-on-save, block destructive git, scope enforcement)
│   └── agents/               <- robo, architect, backend, frontend, qa
├── .gorp/                    <- Plans, process docs, prompts, journal
│   ├── plans/                <- current-sprint.md, roadmap.md, sprints/
│   ├── process/              <- conventions, agent-protocol, approval-matrix
│   ├── prompts/              <- dispatch.md.tmpl
│   └── journal/              <- Per-agent daily logs + dispatch logs
├── scripts/                  <- dispatch.sh, quality-gate.sh, validate-journal.sh
├── src/
│   ├── app/                  <- Pages, layouts, global styles
│   ├── components/           <- Form, results, ui (shadcn)
│   ├── actions/              <- Server actions
│   └── lib/                  <- Types, AI, mock, validation
└── public/                   <- Static assets
```

## Data Model

No database. All data flows through typed objects:

```
AuditInput    { businessDescription, websiteUrl?, businessType? }
AuditOutput   { gaps[], quickWins[], impacts[], systemRecommendation, generatedAt }
GapItem       { title, description, severity, category }
QuickWinItem  { title, description, estimatedImpact, effort }
ImpactItem    { area, currentState, potentialState, metric }
SystemRecommendation { title, description, components[], estimatedTimeline, priority }
```

## Views (v1)

1. **Audit Page** — Hero + form + results (single page, the entire app)

## UX Rules

- 1 screen, 1 main CTA
- Low input friction (1 required field, 2 optional)
- Result in under ~10 seconds
- Structured output, not essay — card-based sections
- Immediate "so what" value
- Output legible in under 30 seconds
- Desktop-first, mobile-usable
- Dark theme compatible

## Non-Goals

No: auth, user accounts, saved history, dashboards, admin panel, multi-step wizard, web scraping, PDF export, payments, animations, complex scoring, industry specialization, long-form reports, chat interface, ops/task management.

---

## Key Documents

| Doc | Path | Purpose |
|-----|------|---------|
| Launch roadmap | `.gorp/plans/roadmap.md` | Canonical planning reference |
| Conventions | `.gorp/process/conventions.md` | Git, commits, push, sprint format |
| Agent protocol | `.gorp/process/agent-protocol.md` | Dispatch/report format for agents |
| Approval matrix | `.gorp/process/approval-matrix.md` | What agents can auto-approve vs owner-required |
| Current sprint | `.gorp/plans/current-sprint.md` | Active tasks |
| Gotchas | `.gorp/process/gotchas.md` | Situational issues |

---

## Agent System

This repo uses Claude Code multiagent orchestration. Agents live in `.claude/agents/`.

| Agent | Model | Role | Scope |
|-------|-------|------|-------|
| **robo** | opus | Sprint orchestrator, dispatches others | Plans, coordination |
| **architect** | sonnet | Data contracts, system design | Types, contracts |
| **backend** | sonnet | Server actions, AI integration | `src/actions/`, `src/lib/ai/` |
| **frontend** | sonnet | Components, pages, styling | `src/components/`, `src/app/` |
| **qa** | sonnet | Testing, coverage, validation | Matches code under review |

### The Build Loop

```
PLAN → APPROVE → DISPATCH (waves) → EXECUTE → VERIFY → LOG → REPLAN
```

1. Owner sets direction in the roadmap
2. `just sprint-plan` — Robo proposes a sprint breakdown
3. `just sprint-approve <name>` — Owner approves (tags in git)
4. `just sprint-run <name>` — Dispatches agents in dependency-ordered waves
5. Agents work in isolated git worktrees, write journal entries
6. Dispatch script validates results (exit codes, journal entries, status)
7. Failed/blocked tasks skip downstream dependents
8. QA validates against acceptance criteria
9. If failures exist, Robo is auto-dispatched for replanning
10. `just status` — View sprint results

### Dispatch

```bash
just sprint-plan              # Interactive orchestrator
just sprint-approve phase-1   # Approve a sprint
just sprint-run phase-1       # Full wave-based dispatch
just agent backend            # Single agent interactive
just dispatch backend "task"  # Headless dispatch
just status                   # Check results
```

---

## Prerequisites

- [just](https://github.com/casey/just) — task runner (`brew install just`)
- pnpm — package manager
- Node.js 20+

## Local Development

```bash
pnpm install    # Install deps
pnpm dev        # Dev server at localhost:3000
```

---

## Quality Gates

All must pass before merge. Run `just gate` or individually:

| Gate | How |
|------|-----|
| Type check | `pnpm tsc --noEmit` |
| Lint | `pnpm lint` |
| Format | `npx prettier --check .` |
| Build | `pnpm build` |

---

## Conventions

- **Commits**: `type(scope): description` — scopes: app, ui, ai, types, infra, docs
- **Author**: `--author="Gorp, Guava AI <gorp@guava.ai>"`
- **Co-Author**: `Co-Authored-By: Gorp, Guava AI <gorp@guava.ai>`
- **Branches**: `feat/`, `fix/`, `chore/`
- **Sprint tracking**: `.gorp/plans/current-sprint.md`
- **Roadmap**: `.gorp/plans/roadmap.md` (CTO-maintained, agents never modify)
- **Journal**: `.gorp/journal/<agent>-<date>.md`

## Approval Matrix

| Action | Who |
|--------|-----|
| Write code, run tests, create branches | Auto (agents) |
| Task re-prioritization within sprint | Robo |
| Roadmap changes, new deps, scope changes, deploy | CTO (Sebastian) |

---

## Rules

- **Agents are proposal engines.** They generate diffs and reports under owner supervision.
- **Every task gets an agent.** No cowboy coding. See conventions.
- **Every plan includes agent breakdown.** Sprint proposals must have a task table with agent assignments.
- **Keep docs short.** If a topic exceeds ~100 lines, split into its own doc and link.
- **Roadmap is canonical.** All planning references `.gorp/plans/roadmap.md`.

## Operating Principles

1. **Propose, don't execute.** Agents generate diffs under owner supervision.
2. **Ask, don't assume.** Query the orchestrator before large-scope changes.
3. **Stay within scope.** Edit only assigned directories.
4. **Respect security boundaries.** Never read/modify `.env` or production credentials.
5. **Immutable contracts.** Type/API changes require owner approval.

For change policy and approval tiers, see `.gorp/process/approval-matrix.md`.

---

## Launch Status

| Phase | Milestone | Status |
|:-----:|-----------|--------|
| 1 | Foundation — repo, scaffold, types, mock UI | In Progress |
| 2 | Core Feature — AI integration, submit flow | Pending |
| 3 | Polish + Deploy | Pending |
