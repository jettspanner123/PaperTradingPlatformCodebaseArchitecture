#!/bin/bash

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
ENV_FILE="$BACKEND_DIR/.env"
MIGRATIONS_DIR="$SCRIPT_DIR/TableClassMigrationScripts"

VERBOSE=false
EMBEDDED=false

# ANSI colors matching ApplicationStartupService.h & BuildOrhestratorProject.sh
if [ -t 1 ]; then
    RESET=$'\033[0m'
    BOLD=$'\033[1m'
    CYAN=$'\033[36m'
    GREEN=$'\033[32m'
    MAGENTA=$'\033[35m'
    RED=$'\033[31m'
    YELLOW=$'\033[33m'
    GRAY=$'\033[90m'
else
    RESET="" BOLD="" CYAN="" GREEN="" MAGENTA="" RED="" YELLOW="" GRAY=""
fi

DIVIDER="${GRAY}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${RESET}"

usage() {
    cat <<EOF
Usage: ./MigrationScripts/RunTableMigrations.sh [OPTIONS]

Runs all *.sql files in MigrationScripts/TableClassMigrationScripts/ against the database in .env.

Options:
  -v, --verbose    Show full psql output for each migration file
  -e, --embedded   Skip the top banner (used when called from BuildOrhestratorProject.sh)
  -h, --help       Show this help message
EOF
}

while [ $# -gt 0 ]; do
    case "$1" in
        -v|--verbose)  VERBOSE=true ;;
        -e|--embedded) EMBEDDED=true ;;
        -h|--help)     usage; exit 0 ;;
        *)
            echo "${RED}${BOLD}✖ Unknown option:${RESET} $1" >&2
            usage >&2
            exit 1
            ;;
    esac
    shift
done

# ------------------------------------------------------------------------------
# 1. Load .env
# ------------------------------------------------------------------------------
if [ ! -f "$ENV_FILE" ]; then
    echo "  ${RED}${BOLD}✖ Missing .env file:${RESET} $ENV_FILE" >&2
    exit 1
fi

set -a
# shellcheck disable=SC1090
source "$ENV_FILE"
set +a

DB_HOST="${DB_HOST:-127.0.0.1}"
DB_PORT="${DB_PORT:-5432}"
DB_USER="${DB_USER:-}"
DB_PASSWORD="${DB_PASSWORD:-}"
DB_NAME="${DB_NAME:-}"

if [ -z "$DB_USER" ] || [ -z "$DB_NAME" ]; then
    echo "  ${RED}${BOLD}✖ Invalid .env:${RESET} DB_USER and DB_NAME must be set in $ENV_FILE" >&2
    exit 1
fi

if [ "$EMBEDDED" = false ]; then
    echo ""
    echo "  ${MAGENTA}${BOLD}PAPER TRADING PLATFORM${RESET}  ${GRAY}│${RESET}  ${CYAN}${BOLD}Table Migrations${RESET}"
    echo "  ${DIVIDER}"
    echo "  ${CYAN}DATABASE${RESET}   : ${DB_NAME} (${DB_HOST}:${DB_PORT})"
    echo "  ${CYAN}SOURCE${RESET}     : MigrationScripts/TableClassMigrationScripts"
    echo "  ${DIVIDER}"
    echo ""
fi

# ------------------------------------------------------------------------------
# 2. Locate PostgreSQL CLI tools (PATH + Homebrew keg-only paths)
# ------------------------------------------------------------------------------
for candidate in \
    "/opt/homebrew/opt/postgresql@19/bin" \
    "/opt/homebrew/opt/postgresql/bin" \
    "/opt/homebrew/opt/libpq/bin" \
    "/usr/local/opt/postgresql@19/bin" \
    "/usr/local/opt/postgresql/bin" \
    "/usr/local/opt/libpq/bin"
do
    if [ -d "$candidate" ]; then
        export PATH="$candidate:$PATH"
    fi
done

if ! command -v psql >/dev/null 2>&1; then
    echo "  ${RED}${BOLD}✖ psql not found${RESET}" >&2
    echo "  ${GRAY}Install PostgreSQL or libpq via Homebrew:${RESET} ${CYAN}brew install libpq${RESET}" >&2
    exit 1
fi

if command -v pg_isready >/dev/null 2>&1; then
    if ! pg_isready -h "$DB_HOST" -p "$DB_PORT" -q; then
        echo "  ${RED}${BOLD}✖ PostgreSQL is not accepting connections${RESET} ${GRAY}(${DB_HOST}:${DB_PORT})${RESET}" >&2
        echo "  ${YELLOW}▸${RESET} Start it with: ${CYAN}brew services start postgresql@19${RESET}" >&2
        echo "" >&2
        exit 1
    fi
fi

# ------------------------------------------------------------------------------
# 3. Collect and run *.sql files in sorted order
# ------------------------------------------------------------------------------
if [ ! -d "$MIGRATIONS_DIR" ]; then
    echo "  ${YELLOW}▸${RESET} No TableClassMigrationScripts directory found; skipping."
    exit 0
fi

SQL_FILES=()
while IFS= read -r file; do
    SQL_FILES+=("$file")
done < <(find "$MIGRATIONS_DIR" -maxdepth 1 -type f -name '*.sql' | sort)

if [ ${#SQL_FILES[@]} -eq 0 ]; then
    echo "  ${YELLOW}▸${RESET} No .sql migration files found."
    if [ "$EMBEDDED" = false ]; then
        echo ""
    fi
    exit 0
fi

export PGPASSWORD="$DB_PASSWORD"
TOTAL_START=$(date +%s)
APPLIED_COUNT=0

for sql_file in "${SQL_FILES[@]}"; do
    file_name="$(basename "$sql_file")"
    step_start=$(date +%s)

    if [ ! -s "$sql_file" ]; then
        echo "  ${YELLOW}▸${RESET} ${GRAY}${file_name}${RESET} ${GRAY}(empty, skipped)${RESET}"
        continue
    fi

    if [ "$VERBOSE" = true ]; then
        echo "  ${CYAN}▸${RESET} Applying ${BOLD}${file_name}${RESET}..."
        psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" \
            -v ON_ERROR_STOP=1 -f "$sql_file"
        elapsed=$(( $(date +%s) - step_start ))
        echo "  ${GREEN}${BOLD}✔${RESET} Applied ${BOLD}${file_name}${RESET} ${GRAY}(${elapsed}s)${RESET}"
        APPLIED_COUNT=$((APPLIED_COUNT + 1))
    else
        err_log="$(mktemp -t pg_migrate.XXXXXX)"
        if psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" \
            -v ON_ERROR_STOP=1 -q -f "$sql_file" >/dev/null 2>"$err_log"; then
            elapsed=$(( $(date +%s) - step_start ))
            echo "  ${GREEN}${BOLD}✔${RESET} Applied ${BOLD}${file_name}${RESET} ${GRAY}(${elapsed}s)${RESET}"
            rm -f "$err_log"
            APPLIED_COUNT=$((APPLIED_COUNT + 1))
        else
            elapsed=$(( $(date +%s) - step_start ))
            echo "  ${RED}${BOLD}✖${RESET} Failed ${BOLD}${file_name}${RESET} ${GRAY}(${elapsed}s)${RESET}" >&2
            sed 's/^/  /' "$err_log" >&2
            rm -f "$err_log"
            exit 1
        fi
    fi
done

TOTAL_ELAPSED=$(( $(date +%s) - TOTAL_START ))
if [ "$EMBEDDED" = false ]; then
    echo ""
    echo "  ${DIVIDER}"
    echo "  ${GREEN}${BOLD}✔ Table migrations complete${RESET} ${GRAY}(${APPLIED_COUNT} applied in ${TOTAL_ELAPSED}s)${RESET}"
    echo "  ${DIVIDER}"
    echo ""
fi
