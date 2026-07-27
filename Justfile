# AI Business Audit Tool — CLI entry point
# Usage: just <target> [args...]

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

# Journal / monitoring

# Utilities

clean:

help:
    @just --list
