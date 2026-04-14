# AI Business Audit Tool — CLI entry point
# Usage: just <target> [args...]

SPRINT_FILE  := ".gorp/plans/current-sprint.md"
JOURNAL_DIR  := ".gorp/journal"
DATE         := `date +%Y-%m-%d`

# Sprint lifecycle

sprint-plan:
    claude --agent robo

sprint-approve NAME:
    sed -i '' 's/Status: Planning/Status: Approved/' {{SPRINT_FILE}}
    git add {{SPRINT_FILE}}
    git commit -m "sprint({{NAME}}): approved on {{DATE}}"
    git tag "sprint/{{NAME}}/approved"

sprint-run NAME:
    ./scripts/dispatch.sh {{NAME}}

sprint-status:
    grep -A 100 '| Task' {{SPRINT_FILE}} | grep '|'

# Quality gates

gate TARGET='all':
    ./scripts/quality-gate.sh {{TARGET}}

types: (gate "types")
lint: (gate "lint")
format: (gate "format")
build: (gate "build")
test: (gate "test")

# Agent operations

agent NAME:
    claude --agent {{NAME}}

dispatch AGENT TASK:
    claude --agent {{AGENT}} --print "{{TASK}}"

# Journal / monitoring

journal AGENT:
    cat "$(ls -t {{JOURNAL_DIR}}/{{AGENT}}-*.md | head -1)"

journal-validate AGENT TASK_ID:
    ./scripts/validate-journal.sh {{AGENT}} {{TASK_ID}}

status: sprint-status

log SPRINT:
    cat {{JOURNAL_DIR}}/dispatch-{{SPRINT}}-*.log

# Utilities

clean:
    rm -f {{JOURNAL_DIR}}/*.json

help:
    @just --list
