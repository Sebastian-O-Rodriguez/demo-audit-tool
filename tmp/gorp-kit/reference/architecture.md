# Gorp System Architecture

How the multiagent orchestration system works, why it's designed this way, and how to customize it.

## The Five Agents

```
                    +-----------+
                    |   CTO     |  (You — roadmap, approvals, deploys)
                    +-----+-----+
                          |
                    +-----v-----+
                    |   Robo    |  opus — orchestrator
                    +-----+-----+
                          |
          +-------+-------+-------+-------+
          |       |       |       |       |
     +----v--+ +-v----+ +v-----+ +--v---+
     |Archi- | |Back- | |Front-| | QA   |
     |tect   | |end   | |end   | |      |
     +-------+ +------+ +------+ +------+
      sonnet    sonnet    sonnet   sonnet
```

### Why This Structure

- **Robo is the only agent with the `Agent` tool.** This creates a single coordination point. Without this, agents would spawn sub-agents chaotically.
- **Architect runs before implementation.** Schema and contract decisions happen first, preventing rework.
- **Backend and Frontend are separate.** They can run in parallel on different files without conflicts.
- **QA runs last.** It validates the combined output of all other agents.

### Model Selection

- **Robo gets opus** — orchestration requires stronger reasoning for planning, dependency analysis, and blocker resolution.
- **All others get sonnet** — implementation tasks are well-scoped and sonnet handles them efficiently at lower cost.

## Communication Flow

Agents don't talk to each other directly. All communication is async via files:

```
Robo dispatches -> Agent reads CLAUDE.md + sprint -> Agent works -> Agent writes journal -> Robo reads journal
```

### Journal Files

Each agent writes to `.gorp/journal/<agent>-YYYY-MM-DD.md`. These are append-only logs that Robo monitors. Format:

```markdown
## Task [ID] — [Title]
Status: done | in-progress | blocked
Files: list of modified files
Summary: what was done
Blockers: issues (if any)
```

### Blocker Escalation

When an agent is blocked, it writes a blocker entry to its journal with severity. Robo escalates high/critical blockers to the CTO immediately.

## The `.gorp/` Directory

```
.gorp/
├── plans/           — What to build
│   ├── roadmap.md   — CTO-only, phases/milestones
│   └── current-sprint.md — Active task table (Robo manages)
├── process/         — How to build
│   ├── conventions.md — Git/code standards
│   ├── agent-protocol.md — Communication format
│   └── approval-matrix.md — Permission tiers
├── prompts/         — Templates
│   └── dispatch.md.tmpl — Agent dispatch template
├── journal/         — Agent activity logs
└── reports/         — Aggregated reports
```

### Why Plain Markdown

- Agents can read/write it natively — no tooling required
- Human-readable — you can review everything in your editor
- Git-trackable — full history of decisions and changes
- No vendor lock-in — works with any AI coding tool

## CLAUDE.md — The Anchor

Every agent reads `CLAUDE.md` first. It's the single source of truth for:
- What the product is
- What tech to use
- What NOT to do
- How agents work together
- What quality means

If CLAUDE.md is vague, agents will be vague. If it's contradictory, agents will contradict each other. Write it with precision.

## Sprint Lifecycle

```
1. CTO writes roadmap     -> .gorp/plans/roadmap.md
2. Robo plans sprint      -> .gorp/plans/current-sprint.md
3. CTO approves sprint    -> (verbal/chat confirmation)
4. Robo dispatches Wave 1 -> architect tasks
5. Architect completes    -> journal entry
6. Robo dispatches Wave 2 -> backend + frontend (parallel)
7. Agents complete        -> journal entries
8. Robo dispatches Wave 3 -> QA
9. QA validates           -> pass/fail report
10. Robo reports to CTO   -> sprint summary
```

## Dispatch Modes

### Interactive (recommended for first sprints)
```bash
claude --agent robo
# Then chat with Robo to plan and execute
```

### Headless (for well-defined tasks)
```bash
claude -p "Implement X" --agent backend --output-format json
```

### Parallel (for full sprint execution)
```bash
./scripts/dispatch.sh sprint-1
```

### Worktree Isolation (for risky changes)
```bash
claude --worktree feat/new-thing --agent frontend
```

## Approval Matrix

Three tiers prevent scope creep:

| Tier | Who | What |
|------|-----|------|
| Auto | Any agent | Write code, run tests, create branches, write journals |
| Robo | Orchestrator | Re-prioritize tasks, reassign agents, update sprint status |
| CTO | You | Roadmap changes, new deps, schema changes, deploy, env vars |

## Hooks

`.claude/settings.json` contains two safety hooks:

1. **PostToolUse (Edit|Write)** — Auto-formats `.ts/.tsx/.js/.jsx` files with Prettier after every edit. Prevents style drift.
2. **PreToolUse (Bash)** — Blocks destructive git commands (`push --force`, `reset --hard`, `clean -f`, `checkout .`, `restore .`). Prevents accidental data loss.

## Customization Guide

### Adding a New Agent

1. Create `.claude/agents/<name>/AGENT.md`
2. Add YAML frontmatter (name, description, model, tools)
3. Define responsibilities, context, patterns, boundaries
4. Add to the agent table in `CLAUDE.md`
5. Update `valid_agents` in `scripts/dispatch.sh`

### Removing an Agent

If your project doesn't need all five (e.g., no separate architect for a simple app):
1. Delete the agent directory
2. Remove from CLAUDE.md agent table
3. Redistribute responsibilities to remaining agents

### Changing the Stack

The agent personas reference stack-specific patterns. When changing stacks:
1. Update CLAUDE.md stack table and architecture section
2. Update backend agent patterns (ORM, server actions, etc.)
3. Update frontend agent patterns (UI library, component style)
4. Update quality gate commands in `scripts/quality-gate.sh`
5. Update conventions in `.gorp/process/conventions.md`
