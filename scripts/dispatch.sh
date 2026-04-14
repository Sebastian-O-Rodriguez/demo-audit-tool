#!/bin/bash
# Wave-based agent dispatch for Gorp multiagent system
# Usage: ./scripts/dispatch.sh <sprint-name>
#
# This script:
# 1. Validates sprint approval status
# 2. Parses tasks and dependencies from current-sprint.md
# 3. Builds execution waves (parallel groups respecting dependencies)
# 4. Dispatches agents per wave, waits for completion
# 5. Validates results and cascades failures
# 6. Logs all events to .gorp/journal/dispatch-<sprint>-<date>.log

set -euo pipefail

SPRINT="${1:?Usage: dispatch.sh <sprint-name>}"
SPRINT_FILE=".gorp/plans/current-sprint.md"
JOURNAL_DIR=".gorp/journal"
DATE=$(date +%Y-%m-%d)
LOG_FILE="$JOURNAL_DIR/dispatch-$SPRINT-$DATE.log"
TEMPLATE=".gorp/prompts/dispatch.md.tmpl"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# ─── Logging ──────────────────────────────────────────────

log() {
  local level="$1"
  shift
  local msg="$*"
  local ts
  ts=$(date -u +"%Y-%m-%dT%H:%M:%SZ")
  echo "[$ts] [$level] $msg" >> "$LOG_FILE"

  case "$level" in
    INFO)  echo -e "${BLUE}[$level]${NC} $msg" ;;
    OK)    echo -e "${GREEN}[$level]${NC} $msg" ;;
    WARN)  echo -e "${YELLOW}[$level]${NC} $msg" ;;
    ERROR) echo -e "${RED}[$level]${NC} $msg" ;;
    *)     echo "[$level] $msg" ;;
  esac
}

# ─── Preflight ────────────────────────────────────────────

mkdir -p "$JOURNAL_DIR"
touch "$LOG_FILE"

log INFO "=== Dispatch: $SPRINT ==="
log INFO "Date: $DATE"
log INFO "Sprint file: $SPRINT_FILE"

# Check sprint file exists
if [ ! -f "$SPRINT_FILE" ]; then
  log ERROR "Sprint file not found: $SPRINT_FILE"
  exit 1
fi

# Check sprint approval status
STATUS=$(grep -E "^Status:" "$SPRINT_FILE" | head -1 | sed 's/Status: *//' || echo "")
if [ -z "$STATUS" ]; then
  # Try alternate format
  STATUS=$(grep -E "^\*\*Status:\*\*" "$SPRINT_FILE" | head -1 | sed 's/\*\*Status:\*\* *//' || echo "")
fi

case "$STATUS" in
  Approved|"In Progress")
    log OK "Sprint status: $STATUS"
    ;;
  Planning)
    log ERROR "Sprint not yet approved. Run: just sprint-approve $SPRINT"
    exit 1
    ;;
  *)
    log WARN "Could not determine sprint status (got: '$STATUS'). Proceeding with caution."
    ;;
esac

# Update status to In Progress
if [ "$STATUS" = "Approved" ]; then
  sed -i '' 's/Status: Approved/Status: In Progress/' "$SPRINT_FILE" 2>/dev/null || \
  sed -i 's/Status: Approved/Status: In Progress/' "$SPRINT_FILE" 2>/dev/null || true
  log INFO "Updated sprint status to: In Progress"
fi

# ─── Parse Tasks ──────────────────────────────────────────

declare -a TASK_IDS=()
declare -A TASK_AGENTS=()
declare -A TASK_TITLES=()
declare -A TASK_STATUSES=()
declare -A TASK_CRITERIA=()
declare -A TASK_DEPS=()

log INFO "Parsing tasks from sprint file..."

# Parse task table rows: | ID | Agent | Task | Status | Acceptance Criteria |
while IFS='|' read -r _ id agent task status criteria _; do
  id=$(echo "$id" | xargs)
  agent=$(echo "$agent" | xargs)
  task=$(echo "$task" | xargs)
  status=$(echo "$status" | xargs)
  criteria=$(echo "$criteria" | xargs)

  # Skip header and separator rows
  [[ "$id" == "ID" ]] && continue
  [[ "$id" == -* ]] && continue
  [[ -z "$id" ]] && continue

  TASK_IDS+=("$id")
  TASK_AGENTS["$id"]="$agent"
  TASK_TITLES["$id"]="$task"
  TASK_STATUSES["$id"]="$status"
  TASK_CRITERIA["$id"]="$criteria"
  TASK_DEPS["$id"]=""

  log INFO "  Task $id: agent=$agent, status=$status, title='$task'"
done < <(grep -E '^\|[^-]' "$SPRINT_FILE" | tail -n +2)

if [ ${#TASK_IDS[@]} -eq 0 ]; then
  log ERROR "No tasks found in sprint file"
  exit 1
fi

log INFO "Found ${#TASK_IDS[@]} tasks"

# ─── Parse Dependencies ──────────────────────────────────

log INFO "Parsing dependencies..."

while IFS= read -r line; do
  # Match: "- 1B depends on 1A" or "- 1D depends on 1B + 1C"
  if [[ "$line" =~ ^-[[:space:]]+([A-Za-z0-9]+)[[:space:]]+depends[[:space:]]+on[[:space:]]+(.+)$ ]]; then
    task="${BASH_REMATCH[1]}"
    deps_raw="${BASH_REMATCH[2]}"
    # Split on + or ,
    deps=$(echo "$deps_raw" | tr '+,' '\n' | xargs -I{} echo -n "{} ")
    TASK_DEPS["$task"]="$deps"
    log INFO "  $task depends on: $deps"
  fi
done < <(sed -n '/## Dependencies/,/^##/p' "$SPRINT_FILE")

# ─── Build Waves ─────────────────────────────────────────

declare -a WAVES=()
declare -A SCHEDULED=()

build_waves() {
  local remaining=("${TASK_IDS[@]}")
  local wave_num=0

  while [ ${#remaining[@]} -gt 0 ]; do
    local wave=()
    local next_remaining=()

    for task_id in "${remaining[@]}"; do
      # Skip already completed tasks
      if [ "${TASK_STATUSES[$task_id]}" = "done" ]; then
        SCHEDULED["$task_id"]=1
        continue
      fi

      # Check if all deps are scheduled
      local deps_met=true
      if [ -n "${TASK_DEPS[$task_id]:-}" ]; then
        for dep in ${TASK_DEPS[$task_id]}; do
          dep=$(echo "$dep" | xargs)
          [ -z "$dep" ] && continue
          if [ -z "${SCHEDULED[$dep]:-}" ]; then
            deps_met=false
            break
          fi
        done
      fi

      if $deps_met; then
        wave+=("$task_id")
      else
        next_remaining+=("$task_id")
      fi
    done

    if [ ${#wave[@]} -eq 0 ] && [ ${#next_remaining[@]} -gt 0 ]; then
      log ERROR "Circular dependency detected. Remaining: ${next_remaining[*]}"
      exit 1
    fi

    if [ ${#wave[@]} -gt 0 ]; then
      WAVES+=("$(IFS=,; echo "${wave[*]}")")
      for task_id in "${wave[@]}"; do
        SCHEDULED["$task_id"]=1
      done
      ((wave_num++))
    fi

    remaining=("${next_remaining[@]}")
  done
}

build_waves

log INFO "Built ${#WAVES[@]} execution waves:"
for i in "${!WAVES[@]}"; do
  log INFO "  Wave $((i+1)): ${WAVES[$i]}"
done

# ─── Dispatch Functions ──────────────────────────────────

dispatch_task() {
  local task_id="$1"
  local agent="${TASK_AGENTS[$task_id]}"
  local title="${TASK_TITLES[$task_id]}"
  local criteria="${TASK_CRITERIA[$task_id]}"
  local start_time
  start_time=$(date +%s)

  log INFO "Dispatching $task_id to $agent: $title"

  # Build prompt from template
  local prompt
  prompt=$(cat "$TEMPLATE" 2>/dev/null || echo "")
  if [ -n "$prompt" ]; then
    prompt=$(echo "$prompt" | sed "s/{{TASK_ID}}/$task_id/g")
    prompt=$(echo "$prompt" | sed "s/{{TASK_TITLE}}/$title/g")
    prompt=$(echo "$prompt" | sed "s/{{AGENT}}/$agent/g")
    prompt=$(echo "$prompt" | sed "s/{{SPRINT}}/$SPRINT/g")
    prompt=$(echo "$prompt" | sed "s/{{DATE}}/$DATE/g")
    prompt=$(echo "$prompt" | sed "s/{{CRITERIA}}/$criteria/g")
  else
    prompt="Task $task_id: $title. Acceptance criteria: $criteria"
  fi

  # Set scope env vars
  export GORP_AGENT="$agent"
  export GORP_SCOPE="src/,CLAUDE.md,.gorp/journal/"

  # Dispatch via Claude CLI
  local exit_code=0
  claude --agent "$agent" --print "$prompt" >> "$LOG_FILE" 2>&1 || exit_code=$?

  local end_time
  end_time=$(date +%s)
  local duration=$((end_time - start_time))

  if [ $exit_code -eq 0 ]; then
    log OK "Task $task_id completed by $agent (${duration}s)"
    # Update status in sprint file
    sed -i '' "s/| $task_id |.*| pending |/| $task_id | $agent | $title | done | $criteria |/" "$SPRINT_FILE" 2>/dev/null || \
    sed -i "s/| $task_id |.*| pending |/| $task_id | $agent | $title | done | $criteria |/" "$SPRINT_FILE" 2>/dev/null || true
    return 0
  else
    log ERROR "Task $task_id FAILED (exit $exit_code, ${duration}s)"
    sed -i '' "s/| $task_id |.*| pending |/| $task_id | $agent | $title | blocked | $criteria |/" "$SPRINT_FILE" 2>/dev/null || \
    sed -i "s/| $task_id |.*| pending |/| $task_id | $agent | $title | blocked | $criteria |/" "$SPRINT_FILE" 2>/dev/null || true
    return 1
  fi
}

# ─── Execute Waves ────────────────────────────────────────

FAILED_TASKS=()
SKIPPED_TASKS=()

is_downstream_of_failure() {
  local task_id="$1"
  if [ -z "${TASK_DEPS[$task_id]:-}" ]; then
    return 1
  fi
  for dep in ${TASK_DEPS[$task_id]}; do
    dep=$(echo "$dep" | xargs)
    [ -z "$dep" ] && continue
    for failed in "${FAILED_TASKS[@]}"; do
      if [ "$dep" = "$failed" ]; then
        return 0
      fi
    done
    for skipped in "${SKIPPED_TASKS[@]}"; do
      if [ "$dep" = "$skipped" ]; then
        return 0
      fi
    done
  done
  return 1
}

for wave_idx in "${!WAVES[@]}"; do
  wave_num=$((wave_idx + 1))
  IFS=',' read -ra wave_tasks <<< "${WAVES[$wave_idx]}"

  log INFO ""
  log INFO "═══ Wave $wave_num ═══"

  # Filter out tasks downstream of failures
  dispatch_tasks=()
  for task_id in "${wave_tasks[@]}"; do
    if is_downstream_of_failure "$task_id"; then
      log WARN "Skipping $task_id — upstream dependency failed"
      SKIPPED_TASKS+=("$task_id")
    else
      dispatch_tasks+=("$task_id")
    fi
  done

  if [ ${#dispatch_tasks[@]} -eq 0 ]; then
    log WARN "No tasks to dispatch in wave $wave_num"
    continue
  fi

  # Dispatch all tasks in wave in parallel
  pids=()
  for task_id in "${dispatch_tasks[@]}"; do
    dispatch_task "$task_id" &
    pids+=($!)
  done

  # Wait for all tasks in wave
  for i in "${!pids[@]}"; do
    task_id="${dispatch_tasks[$i]}"
    if ! wait "${pids[$i]}"; then
      FAILED_TASKS+=("$task_id")
    fi
  done
done

# ─── Summary ─────────────────────────────────────────────

log INFO ""
log INFO "═══ Dispatch Summary ═══"
log INFO "Total tasks: ${#TASK_IDS[@]}"
log INFO "Failed: ${#FAILED_TASKS[@]}"
log INFO "Skipped: ${#SKIPPED_TASKS[@]}"

if [ ${#FAILED_TASKS[@]} -gt 0 ]; then
  log WARN "Failed tasks: ${FAILED_TASKS[*]}"
  log INFO "Triggering Robo for replanning..."
  claude --agent robo --print "Sprint $SPRINT had failures. Failed tasks: ${FAILED_TASKS[*]}. Skipped tasks: ${SKIPPED_TASKS[*]}. Review journal and replan." >> "$LOG_FILE" 2>&1 || true
  exit 1
fi

if [ ${#SKIPPED_TASKS[@]} -gt 0 ]; then
  log WARN "Skipped tasks: ${SKIPPED_TASKS[*]}"
  exit 1
fi

log OK "All tasks completed successfully"
exit 0
