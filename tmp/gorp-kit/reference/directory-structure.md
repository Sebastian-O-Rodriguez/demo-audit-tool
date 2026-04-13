# Directory Structure

The full repo tree with annotations. Adapt paths to the new project's stack.

---

## Core Structure

```
<project>/
│
├── CLAUDE.md                          # Project brain — always read first
│
├── .claude/                           # Claude Code configuration
│   ├── settings.json                  # Hooks: auto-format, block destructive git
│   ├── settings.local.json            # Local permissions (gitignored)
│   └── agents/                        # Agent personas
│       ├── robo/
│       │   └── AGENT.md               # Sprint orchestrator (opus)
│       ├── architect/
│       │   └── AGENT.md               # System design (sonnet)
│       ├── backend/
│       │   └── AGENT.md               # Server implementation (sonnet)
│       ├── frontend/
│       │   └── AGENT.md               # UI implementation (sonnet)
│       └── qa/
│           └── AGENT.md               # Testing & review (sonnet)
│
├── .gorp/                             # Operational control plane
│   ├── plans/
│   │   ├── current-sprint.md          # Active sprint tasks
│   │   ├── roadmap.md                 # Pointer to canonical roadmap
│   │   └── sprints/                   # Archived sprint docs
│   ├── process/
│   │   ├── conventions.md             # Git, commits, sprint format
│   │   ├── agent-protocol.md          # Dispatch & reporting rules
│   │   ├── approval-matrix.md         # Permission tiers
│   │   └── gotchas.md                 # Situational knowledge
│   ├── prompts/
│   │   └── dispatch.md.tmpl           # Task dispatch template
│   └── journal/                       # Agent daily log files
│       └── (empty initially)          # e.g., backend-2026-03-28.md
│
├── scripts/
│   ├── quality-gate.sh                # All-in-one QA runner
│   └── dispatch.sh                    # Agent task dispatcher
│
├── apps/
│   ├── api/                           # Backend application
│   │   ├── src/                       # Source code
│   │   ├── test/                      # Test files
│   │   └── Dockerfile                 # Container build
│   └── web/                           # Frontend application
│       ├── src/ or app/               # Source code
│       ├── public/                    # Static assets
│       └── Dockerfile                 # Container build
│
├── packages/                          # Shared libraries
│   ├── types/                         # Canonical schemas + API bindings
│   └── db/                            # Database client wrapper
│
├── docs/
│   ├── roadmap/
│   │   └── launch-roadmap.md          # Canonical planning reference
│   └── architecture/                  # Architecture docs
│
├── .github/
│   └── workflows/
│       ├── ci.yml                     # CI pipeline
│       └── cd.yml                     # CD pipeline
│
├── docker-compose.yml                 # Local dev stack
├── .env.example                       # Environment template
├── package.json                       # Root workspace config
├── pnpm-workspace.yaml                # Workspace definition
├── turbo.json                         # Turborepo task graph
├── tsconfig.base.json                 # Shared TypeScript config
└── .gitignore
```

---

## Key Principles

- **`CLAUDE.md` is the entry point.** Every agent reads it first. It's the source of truth for project context.
- **`.claude/` is config.** Hooks and agent personas. `settings.json` is committed; `settings.local.json` is gitignored.
- **`.gorp/` is the control plane.** Plans, process, prompts, and logs. Agents read from and write to it.
- **`scripts/` is automation.** Quality gates and dispatch. Keep scripts simple and composable.
- **`apps/` is application code.** One directory per deployable. Agents are scoped to their app.
- **`packages/` is shared code.** Types, DB client, utilities. Cross-cutting concerns live here.
- **`docs/` is product context.** Roadmap, architecture, patterns. Read-only for agents (owner-maintained).

---

## .gitignore Additions

Ensure these are in `.gitignore` (beyond the standard Next.js ignores):

```
# Claude Code local settings
.claude/settings.local.json

# Agent journals (optional — some teams commit these)
# .gorp/journal/

# Environment files
.env
.env.local
.env.compose
```
