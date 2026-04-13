#!/usr/bin/env bash
set -euo pipefail

##
# validate-journal.sh
#
# Validates that an agent's journal entry meets the required format and content.
#
# Usage:
#   ./scripts/validate-journal.sh <agent> <task-id> [date]
#
# Exit codes:
#   0 - valid
#   1 - journal file missing
#   2 - task section missing or malformed (required fields missing)
#   3 - status-specific validation failed
##

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

usage() {
  echo "Usage: $0 <agent> <task-id> [date]" >&2
  echo "  agent   : agent name (e.g., backend, frontend, architect, qa)" >&2
  echo "  task-id : task ID from sprint table (e.g., 1A, 2B)" >&2
  echo "  date    : optional, defaults to today (YYYY-MM-DD)" >&2
  exit 1
}

err() {
  echo "ERROR: $1" >&2
}

# Extract the text block for a given task section from the journal.
# Captures everything from "## Task <id>" up to the next "## " or end of file.
extract_task_section() {
  local file="$1"
  local task_id="$2"

  sed -n "/^## Task ${task_id}$/,/^## /p" "$file" | sed '${ /^## /d }'
}

# Read a field value from the section text (passed via stdin).
# Returns the trimmed value after "FieldName:" on the same line.
read_field() {
  local field_name="$1"
  local section="$2"

  echo "$section" | grep -m1 "^${field_name}:" | sed "s/^${field_name}:[[:space:]]*//"
}

# Check that a field exists and is non-empty in the section.
require_field() {
  local field_name="$1"
  local section="$2"
  local value

  value="$(read_field "$field_name" "$section")"
  if [[ -z "$value" ]]; then
    return 1
  fi
  echo "$value"
}

# ---------------------------------------------------------------------------
# Validation functions
# ---------------------------------------------------------------------------

validate_file_exists() {
  local file="$1"
  if [[ ! -f "$file" ]]; then
    err "Journal file not found: ${file}"
    exit 1
  fi
}

validate_task_section() {
  local file="$1"
  local task_id="$2"

  if ! grep -q "^## Task ${task_id}$" "$file"; then
    err "Task section '## Task ${task_id}' not found in ${file}"
    exit 2
  fi
}

validate_required_fields() {
  local section="$1"
  local task_id="$2"

  # Status must be present and one of the allowed values
  local status
  status="$(require_field "Status" "$section")" || {
    err "Missing required field 'Status' in task ${task_id}"
    exit 2
  }

  if [[ "$status" != "done" && "$status" != "in-progress" && "$status" != "blocked" ]]; then
    err "Invalid Status '${status}' in task ${task_id}. Must be done, in-progress, or blocked."
    exit 2
  fi

  # Files must be present and non-empty
  require_field "Files" "$section" > /dev/null || {
    err "Missing or empty required field 'Files' in task ${task_id}"
    exit 2
  }

  # Summary must be present and non-empty
  require_field "Summary" "$section" > /dev/null || {
    err "Missing or empty required field 'Summary' in task ${task_id}"
    exit 2
  }

  echo "$status"
}

validate_done_fields() {
  local section="$1"
  local task_id="$2"

  if ! echo "$section" | grep -q "^Tests:"; then
    err "Status is 'done' but 'Tests' field is missing in task ${task_id}"
    exit 3
  fi
}

validate_blocked_fields() {
  local section="$1"
  local task_id="$2"

  # Severity is required with specific allowed values
  local severity
  severity="$(require_field "Severity" "$section")" || {
    err "Status is 'blocked' but 'Severity' field is missing in task ${task_id}"
    exit 3
  }

  if [[ "$severity" != "low" && "$severity" != "medium" && "$severity" != "high" && "$severity" != "critical" ]]; then
    err "Invalid Severity '${severity}' in task ${task_id}. Must be low, medium, high, or critical."
    exit 3
  fi

  # Context should be present
  if ! echo "$section" | grep -q "^Context:"; then
    err "Status is 'blocked' but 'Context' field is missing in task ${task_id}"
    exit 3
  fi
}

# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

main() {
  if [[ $# -lt 2 || $# -gt 3 ]]; then
    usage
  fi

  local agent="$1"
  local task_id="$2"
  local date="${3:-$(date +%Y-%m-%d)}"

  local journal_file=".gorp/journal/${agent}-${date}.md"

  # 1. File exists
  validate_file_exists "$journal_file"

  # 2. Task section present
  validate_task_section "$journal_file" "$task_id"

  # 3. Extract section content
  local section
  section="$(extract_task_section "$journal_file" "$task_id")"

  # 4. Required fields
  local status
  status="$(validate_required_fields "$section" "$task_id")"

  # 5. Status-specific checks
  case "$status" in
    done)
      validate_done_fields "$section" "$task_id"
      ;;
    blocked)
      validate_blocked_fields "$section" "$task_id"
      ;;
    in-progress)
      # No additional fields required
      ;;
  esac

  echo "VALID: ${agent} ${task_id} status=${status}"
  exit 0
}

main "$@"
