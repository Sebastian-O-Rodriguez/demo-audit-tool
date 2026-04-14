# Conventions

## Git

- **Branches**: `feat/`, `fix/`, `chore/`, `docs/`, `refactor/`, `test/`
- **Branch format**: `<prefix>/<sprint>-<agent>-<task-slug>` (e.g. `feat/phase1-backend-audit-action`)
- **Commits**: Conventional format — `type(scope): description`
- **Scopes**: app, ui, ai, types, infra, docs
- **Author flag**: `--author="Gorp, Guava AI <gorp@guava.ai>"`
- **Co-Author tag**: `Co-Authored-By: Gorp, Guava AI <gorp@guava.ai>`
- **Never push directly to main** — feature branches + PRs

## Push & PR Convention

- Agents push their branch when task is complete
- One PR per task group (not per individual task)
- PR title: `[Phase-X/<Agent>] <group description>`
- Robo or owner merges after QA sign-off

## Sprint

- `.gorp/plans/roadmap.md` — CTO-maintained, agents never modify
- `.gorp/plans/current-sprint.md` — active task breakdown
- `.gorp/plans/sprints/` — archived sprint docs
- `.gorp/journal/` — one file per agent per day
- Sprint tasks must have: ID, agent, title, status, acceptance criteria

### Sprint Structure

```
# Sprint: <Name>

**Status:** Planning | Approved | In Progress | Complete
**Phase:** <roadmap phase>
**Owner:** Robo

## Goal
<one sentence>

## Wave N — <name>

| ID | Task | Persona | Critical | Status |
|----|------|---------|----------|--------|

Task statuses: `pending`, `in-progress`, `blocked`, `review`, `done`
```

## Code

- TypeScript strict mode
- No `any` types
- Server actions in `src/actions/`
- AI integration in `src/lib/ai/`
- Components follow shadcn/ui patterns
- Dark theme compatible

## Doc Convention

- Max ~100 lines per doc. If longer, split and link.

## Task Runner

All project operations go through the `Justfile`. Run `just help` to see all targets.

Key commands:
```bash
just sprint-plan          # Plan with Robo
just sprint-approve NAME  # Approve sprint
just sprint-run NAME      # Wave-based dispatch
just gate                 # Run all quality gates
just status               # Sprint status
just journal AGENT        # View agent journal
just log SPRINT           # View dispatch log
```

## Quality

Run before every PR via `just gate` or individually:
```bash
just types    # pnpm tsc --noEmit
just lint     # pnpm lint
just format   # npx prettier --check .
just build    # pnpm build
just test     # pnpm test
```
