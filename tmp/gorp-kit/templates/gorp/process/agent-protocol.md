# Agent Communication Protocol

## Execution Loop

```
PLAN → APPROVE → DISPATCH (waves) → EXECUTE → VERIFY → LOG → REPLAN
```

The dispatch script (`dispatch.sh`) enforces this loop:
1. Checks sprint approval status before dispatching
2. Parses task dependencies and builds execution waves
3. Dispatches each wave in parallel, waits for completion
4. Validates results (exit codes, journal entries, status)
5. Failed/blocked tasks cascade to skip downstream dependents
6. Logs all events to `.gorp/journal/dispatch-<sprint>-<date>.log`
7. Auto-dispatches Robo for replanning if failures occur

## Dispatch (Robo -> Agent)

Robo dispatches work by running agents via Claude Code CLI:

```bash
# Plan a sprint
just sprint-plan

# Approve a sprint
just sprint-approve <name>

# Full wave-based dispatch
just sprint-run <name>

# Interactive single agent
just agent <name>

# Headless single-task dispatch
just dispatch <name> "<task>"
```

### Dispatch Prompt Structure

```
## Task
ID: [from sprint table]
Title: [task title]
Agent: [agent name]

## Scope
Files to modify: [list]
Files to read first: [list]

## Acceptance Criteria
- [ ] criterion 1
- [ ] criterion 2

## Rules
- Only modify files within scope
- Don't touch CLAUDE.md, .gorp/plans/roadmap.md
- Conventional commits with scope
- Author flag: --author="Gorp, Guava AI <gorp@guava.ai>"
- Write journal entry when done
```

## Report (Agent -> Robo)

Agents write reports to `.gorp/journal/<agent>-YYYY-MM-DD.md`:

```markdown
## Task [ID] — [Title]
Status: done | in-progress | blocked
Files: modified file list
Tests: X passing, Y% coverage
Summary: what was done
Blockers: issues encountered (if any)
```

## Blocker Escalation

```markdown
## BLOCKED — [one-line summary]
Severity: low | medium | high | critical
Affected tasks: [IDs]
Context: what was tried, what failed
Suggested fix: best guess
```

Robo surfaces blockers to CTO immediately for high/critical.

## Agent Work Loop

1. **Read dispatch** — load prompt + context files (skip missing files)
2. **For each task:**
   a. Set task status to `in-progress` in `current-sprint.md`
   b. Implement within declared scope
   c. Run quality gates
   d. Commit with conventions
   e. Set task status to `done` (or `blocked`)
   f. Update any docs that reference changed code
3. **Write journal entry** with task results

## Doc Update Rule

Agents MUST update docs when their changes affect documented behavior:

- **`current-sprint.md`** — update task statuses (always)
- **`CLAUDE.md`** — if you add/change codebase patterns or gotchas
- **Inline code docs** — if you change API endpoints, update swagger decorators

## Journal

One file per agent per day. Append-only during the day.
Format: `.gorp/journal/<agent>-YYYY-MM-DD.md`

### Journal Validation

Journal entries are validated by `./scripts/validate-journal.sh` (or `just journal-validate`).

Required fields for all tasks:
- `Status:` — `done`, `in-progress`, or `blocked`
- `Files:` — list of modified files
- `Summary:` — what was done

Additional fields when `Status: done`:
- `Tests:` — test results

Additional fields when `Status: blocked`:
- `Severity:` — `low`, `medium`, `high`, or `critical`
- `Context:` — what was tried and what failed

### Scope Enforcement

When agents are dispatched via `dispatch.sh`, the `GORP_AGENT` and `GORP_SCOPE` environment variables are set. A `PreToolUse` hook in `settings.json` blocks file edits outside the agent's declared scope. Agents can always edit:
- `.gorp/journal/*` (journal entries)
- `.gorp/plans/current-sprint.md` (status updates)

### Dispatch Logging

All dispatch events are logged to `.gorp/journal/dispatch-<sprint>-<date>.log` with ISO timestamps, task IDs, agent names, statuses, and durations. View with `just log <sprint>`.
