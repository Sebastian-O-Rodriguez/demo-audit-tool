#!/bin/bash
# Validate that an agent's journal entry exists and contains required fields
# Usage: ./scripts/validate-journal.sh <agent> <task_id>

set -euo pipefail

AGENT="${1:?Usage: validate-journal.sh <agent> <task_id>}"
TASK_ID="${2:?Usage: validate-journal.sh <agent> <task_id>}"
JOURNAL_DIR=".gorp/journal"
DATE=$(date +%Y-%m-%d)
JOURNAL_FILE="$JOURNAL_DIR/$AGENT-$DATE.md"

echo "=== Journal Validation ==="
echo "Agent: $AGENT"
echo "Task:  $TASK_ID"
echo "File:  $JOURNAL_FILE"
echo ""

# Check file exists
if [ ! -f "$JOURNAL_FILE" ]; then
  echo "FAIL: Journal file not found: $JOURNAL_FILE"
  exit 1
fi

echo "  File exists... pass"

# Check task ID is mentioned
if ! grep -q "$TASK_ID" "$JOURNAL_FILE"; then
  echo "  Task ID ($TASK_ID) mentioned... FAIL"
  exit 1
fi
echo "  Task ID ($TASK_ID) mentioned... pass"

# Check required fields
REQUIRED_FIELDS=("Status:" "Files:" "Summary:")
for field in "${REQUIRED_FIELDS[@]}"; do
  if grep -q "$field" "$JOURNAL_FILE"; then
    echo "  Field '$field' present... pass"
  else
    echo "  Field '$field' present... FAIL"
    exit 1
  fi
done

# Check status value
STATUS=$(grep "Status:" "$JOURNAL_FILE" | head -1 | sed 's/.*Status: *//')
case "$STATUS" in
  done|blocked|in-progress)
    echo "  Status value '$STATUS'... pass"
    ;;
  *)
    echo "  Status value '$STATUS'... FAIL (expected: done|blocked|in-progress)"
    exit 1
    ;;
esac

echo ""
echo "Journal validation passed."
