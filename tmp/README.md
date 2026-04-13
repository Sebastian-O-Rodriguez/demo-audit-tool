# Gorp Kit — Claude Code Multiagent Project Scaffolding

A portable kit for spinning up new projects with Claude Code's multiagent orchestration system. Give this directory to an agent and it can scaffold a complete repo from scratch.

## What's Inside

| File | Purpose |
|------|---------|
| `BOOTSTRAP.md` | **Start here.** Step-by-step instructions for the scaffolding agent |
| `templates/CLAUDE.md.tmpl` | Product spec template — the anchor for the whole system |
| `templates/agents/` | Agent persona definitions (robo, architect, backend, frontend, qa) |
| `templates/gorp/` | Workflow files — plans, process docs, dispatch templates |
| `templates/scripts/` | Shell scripts — dispatch + quality gates |
| `templates/config/` | Claude Code hooks, local permissions, gitignore, npmrc, env example |
| `templates/ci/` | GitHub Actions workflows (CI + CD) |
| `templates/docker/` | Docker Compose + preflight script for local dev |
| `reference/architecture.md` | How the system works — agent roles, communication, boundaries |
| `reference/directory-structure.md` | Full annotated repo tree for the target project |
| `reference/patterns.md` | Code patterns for common stacks (Next.js, Prisma, etc.) |

## Usage

### Option A: Give to an agent
```bash
claude -p "Read gorp-kit/BOOTSTRAP.md and scaffold a new project for [YOUR PRODUCT DESCRIPTION]"
```

### Option B: Manual setup
1. Read `BOOTSTRAP.md` for the full checklist
2. Copy templates, fill in `{{PLACEHOLDERS}}`
3. Customize agent personas to your stack

## Philosophy

- **CLAUDE.md is the anchor** — every agent reads it first, everything derives from it
- **Agents are role-specific** — architect designs, backend implements, frontend builds UI, QA validates
- **Robo is the hub** — only the orchestrator can spawn other agents
- **`.gorp/` is the workflow engine** — all coordination happens in plain markdown
- **Boundaries are explicit** — each agent knows what it can and cannot touch
