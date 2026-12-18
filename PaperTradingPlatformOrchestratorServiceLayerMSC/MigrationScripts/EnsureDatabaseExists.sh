#!/bin/bash

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
ENV_FILE="$BACKEND_DIR/.env"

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
Usage: ./MigrationScripts/EnsureDatabaseExists.sh [OPTIONS]

Checks if the PostgreSQL database configured in .env exists, and creates it if missing.

Options:
  -v, --verbose    Show detailed PostgreSQL connection & query output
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

cleanup() {
    if [ -t 1 ]; then
        tput cnorm 2>/dev/null || true
    fi
}
trap cleanup EXIT INT TERM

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
DB_MAINTENANCE_NAME="${DB_MAINTENANCE_NAME:-postgres}"

if [ -z "$DB_USER" ] || [ -z "$DB_NAME" ]; then
    echo "  ${RED}${BOLD}✖ Invalid .env:${RESET} DB_USER and DB_NAME must be set in $ENV_FILE" >&2
    exit 1
fi

if [ "$EMBEDDED" = false ]; then
    echo ""
    echo "  ${MAGENTA}${BOLD}PAPER TRADING PLATFORM${RESET}  ${GRAY}│${RESET}  ${CYAN}${BOLD}Database Migration${RESET}"
    echo "  ${DIVIDER}"
    echo "  ${CYAN}HOST${RESET}       : ${DB_HOST}:${DB_PORT}"
    echo "  ${CYAN}USER${RESET}       : ${DB_USER}"
    echo "  ${CYAN}DATABASE${RESET}   : ${DB_NAME}"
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

# ------------------------------------------------------------------------------
# 3. Check if PostgreSQL server is running
# ------------------------------------------------------------------------------
if command -v pg_isready >/dev/null 2>&1; then
    if ! pg_isready -h "$DB_HOST" -p "$DB_PORT" -q; then
        echo "  ${RED}${BOLD}✖ PostgreSQL is not accepting connections${RESET} ${GRAY}(${DB_HOST}:${DB_PORT})${RESET}" >&2
        echo "  ${YELLOW}▸${RESET} Start it with: ${CYAN}brew services start postgresql@19${RESET}" >&2
        echo "" >&2
        exit 1
    fi
fi

# ------------------------------------------------------------------------------
# 4. Check & create database
# ------------------------------------------------------------------------------
export PGPASSWORD="$DB_PASSWORD"

run_psql() {
    local target_db="$1"
    local sql="$2"
    psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$target_db" \
        -v ON_ERROR_STOP=1 -tAc "$sql"
}

STEP_START=$(date +%s)
CHECK_OUT=""
CHECK_ERR="$(mktemp -t pg_check.XXXXXX)"

if [ "$VERBOSE" = true ]; then
    echo "  ${CYAN}▸${RESET} Checking if database '${BOLD}${DB_NAME}${RESET}' exists..."
fi

if ! CHECK_OUT=$(run_psql "$DB_MAINTENANCE_NAME" \
    "SELECT 1 FROM pg_database WHERE datname = '$(printf "%s" "$DB_NAME" | sed "s/'/''/g")';" 2>"$CHECK_ERR"); then
    echo "  ${RED}${BOLD}✖ Failed to query PostgreSQL${RESET}" >&2
    sed 's/^/  /' "$CHECK_ERR" >&2
    rm -f "$CHECK_ERR"
    exit 1
fi
rm -f "$CHECK_ERR"

if [ "$CHECK_OUT" = "1" ]; then
    ELAPSED=$(( $(date +%s) - STEP_START ))
    echo "  ${GREEN}${BOLD}✔${RESET} Database ${BOLD}'${DB_NAME}'${RESET} already exists ${GRAY}(${ELAPSED}s)${RESET}"
    if [ "$EMBEDDED" = false ]; then
        echo ""
    fi
    exit 0
fi

# Database does not exist -> create it
CREATE_ERR="$(mktemp -t pg_create.XXXXXX)"
ESCAPED_IDENT="\"$(printf "%s" "$DB_NAME" | sed 's/"/""/g')\""

if [ -t 1 ] && [ "$VERBOSE" = false ]; then
    printf "  ${YELLOW}▸${RESET} Creating database ${BOLD}'%s'${RESET}..." "$DB_NAME"
fi

if run_psql "$DB_MAINTENANCE_NAME" "CREATE DATABASE ${ESCAPED_IDENT};" >/dev/null 2>"$CREATE_ERR"; then
    ELAPSED=$(( $(date +%s) - STEP_START ))
    if [ -t 1 ] && [ "$VERBOSE" = false ]; then
        printf "\r\033[K"
    fi
    echo "  ${GREEN}${BOLD}✔${RESET} Created database ${BOLD}'${DB_NAME}'${RESET} ${GRAY}(${ELAPSED}s)${RESET}"
    rm -f "$CREATE_ERR"
    if [ "$EMBEDDED" = false ]; then
        echo ""
    fi
    exit 0
else
    ELAPSED=$(( $(date +%s) - STEP_START ))
    if [ -t 1 ] && [ "$VERBOSE" = false ]; then
        printf "\r\033[K"
    fi
    echo "  ${RED}${BOLD}✖${RESET} Failed to create database ${BOLD}'${DB_NAME}'${RESET} ${GRAY}(${ELAPSED}s)${RESET}" >&2
    sed 's/^/  /' "$CREATE_ERR" >&2
    rm -f "$CREATE_ERR"
    exit 1
fi
