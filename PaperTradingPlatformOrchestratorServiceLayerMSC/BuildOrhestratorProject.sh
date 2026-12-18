#!/bin/bash

set -euo pipefail

PROJECT_NAME="PaperTradingPlatformOrchestratorServiceLayerMSC"
BUILD_DIR="OrchestratorBuilds"
JOBS="$(sysctl -n hw.ncpu 2>/dev/null || nproc 2>/dev/null || echo 4)"

VERBOSE=false
CLEAN=false
BUILD_ONLY=false
SKIP_DB=false

# ANSI colors matching ApplicationStartupService.h
if [ -t 1 ]; then
    RESET=$'\033[0m'
    BOLD=$'\033[1m'
    DIM=$'\033[2m'
    CYAN=$'\033[36m'
    GREEN=$'\033[32m'
    MAGENTA=$'\033[35m'
    RED=$'\033[31m'
    YELLOW=$'\033[33m'
    GRAY=$'\033[90m'
else
    RESET="" BOLD="" DIM="" CYAN="" GREEN="" MAGENTA="" RED="" YELLOW="" GRAY=""
fi

DIVIDER="${GRAY}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${RESET}"

usage() {
    cat <<EOF
Usage: ./BuildOrhestratorProject.sh [OPTIONS]

Options:
  -v, --verbose      Stream full CMake and compiler output
  -c, --clean        Remove '$BUILD_DIR' before configuring
  -b, --build-only   Configure and compile without starting the server
  -s, --skip-db      Skip the PostgreSQL database existence check
  -h, --help         Show this help message
EOF
}

while [ $# -gt 0 ]; do
    case "$1" in
        -v|--verbose)    VERBOSE=true ;;
        -c|--clean)      CLEAN=true ;;
        -b|--build-only) BUILD_ONLY=true ;;
        -s|--skip-db)    SKIP_DB=true ;;
        -h|--help)       usage; exit 0 ;;
        *)
            echo "${RED}${BOLD}✖ Unknown option:${RESET} $1" >&2
            usage >&2
            exit 1
            ;;
    esac
    shift
done

LOG_FILE=""
cleanup() {
    if [ -t 1 ]; then
        tput cnorm 2>/dev/null || true
    fi
    if [ -n "$LOG_FILE" ] && [ -f "$LOG_FILE" ]; then
        rm -f "$LOG_FILE"
    fi
}
trap cleanup EXIT INT TERM

print_header() {
    echo ""
    echo "  ${MAGENTA}${BOLD}PAPER TRADING PLATFORM${RESET}  ${GRAY}│${RESET}  ${CYAN}${BOLD}Orchestrator Build${RESET}"
    echo "  ${DIVIDER}"
    echo "  ${CYAN}TARGET${RESET}     : ${PROJECT_NAME}"
    echo "  ${CYAN}BUILD DIR${RESET}  : ${BUILD_DIR}"
    echo "  ${CYAN}PARALLEL${RESET}   : ${JOBS} cores"
    echo "  ${DIVIDER}"
    echo ""
}

# Run a build step with an animated spinner (or streamed output when --verbose is set).
run_step() {
    local step_label="$1"
    local description="$2"
    shift 2

    local start_ts
    start_ts=$(date +%s)

    if [ "$VERBOSE" = true ]; then
        echo "  ${CYAN}${BOLD}▸ [${step_label}]${RESET} ${BOLD}${description}${RESET}"
        echo "  ${GRAY}────────────────────────────────────────────────────────────${RESET}"
        if "$@"; then
            local elapsed=$(( $(date +%s) - start_ts ))
            echo "  ${GREEN}${BOLD}✔ [${step_label}]${RESET} ${description} ${GRAY}(${elapsed}s)${RESET}"
            echo ""
            return 0
        else
            local exit_code=$?
            local elapsed=$(( $(date +%s) - start_ts ))
            echo "  ${RED}${BOLD}✖ [${step_label}]${RESET} ${description} failed ${GRAY}(${elapsed}s)${RESET}"
            return $exit_code
        fi
    fi

    LOG_FILE="$(mktemp -t orchestrator_build.XXXXXX)"
    "$@" >"$LOG_FILE" 2>&1 &
    local pid=$!

    local frames=('⠋' '⠙' '⠹' '⠸' '⠼' '⠴' '⠦' '⠧' '⠇' '⠏')
    local i=0

    if [ -t 1 ]; then
        tput civis 2>/dev/null || true
        while kill -0 "$pid" 2>/dev/null; do
            local elapsed=$(( $(date +%s) - start_ts ))
            printf "\r  ${CYAN}${frames[$i]}${RESET} ${GRAY}[%s]${RESET} %s ${GRAY}(%ss)${RESET}  " \
                "$step_label" "$description" "$elapsed"
            i=$(( (i + 1) % ${#frames[@]} ))
            sleep 0.1
        done
        tput cnorm 2>/dev/null || true
        printf "\r\033[K"
    else
        echo "  ▸ [$step_label] $description..."
    fi

    local exit_code=0
    wait "$pid" || exit_code=$?
    local elapsed=$(( $(date +%s) - start_ts ))

    if [ "$exit_code" -eq 0 ]; then
        printf "  ${GREEN}${BOLD}✔${RESET} ${GRAY}[%s]${RESET} %-32s ${GRAY}(%ss)${RESET}\n" \
            "$step_label" "$description" "$elapsed"
        rm -f "$LOG_FILE"
        LOG_FILE=""
        return 0
    else
        printf "  ${RED}${BOLD}✖${RESET} ${GRAY}[%s]${RESET} %-32s ${RED}failed${RESET} ${GRAY}(%ss)${RESET}\n\n" \
            "$step_label" "$description" "$elapsed"
        echo "  ${RED}${BOLD}Build Log:${RESET}"
        echo "  ${DIVIDER}"
        sed 's/^/  /' "$LOG_FILE" >&2
        echo "  ${DIVIDER}"
        rm -f "$LOG_FILE"
        LOG_FILE=""
        return "$exit_code"
    fi
}

TOTAL_START=$(date +%s)
if [ "$BUILD_ONLY" = true ]; then
    TOTAL_STEPS=2
elif [ "$SKIP_DB" = true ]; then
    TOTAL_STEPS=3
else
    TOTAL_STEPS=5
fi

print_header

if [ "$CLEAN" = true ] && [ -d "$BUILD_DIR" ]; then
    echo "  ${YELLOW}▸${RESET} Cleaning ${BOLD}${BUILD_DIR}${RESET}..."
    rm -rf "$BUILD_DIR"
fi

run_step "1/$TOTAL_STEPS" "Configuring CMake project" \
    cmake -S . -B "$BUILD_DIR"

run_step "2/$TOTAL_STEPS" "Compiling target" \
    cmake --build "$BUILD_DIR" -j"$JOBS"

TOTAL_ELAPSED=$(( $(date +%s) - TOTAL_START ))
echo ""
echo "  ${DIVIDER}"
echo "  ${GREEN}${BOLD}✔ Build succeeded${RESET} ${GRAY}in ${TOTAL_ELAPSED}s${RESET}"

if [ "$BUILD_ONLY" = true ]; then
    echo "  ${GRAY}Binary ready at ${BUILD_DIR}/${PROJECT_NAME}${RESET}"
    echo "  ${DIVIDER}"
    echo ""
    exit 0
fi

if [ "$SKIP_DB" = false ]; then
    DB_ARGS=("--embedded")
    if [ "$VERBOSE" = true ]; then
        DB_ARGS+=("--verbose")
    fi

    DB_SCRIPT="./MigrationScripts/EnsureDatabaseExists.sh"
    if [ -x "$DB_SCRIPT" ]; then
        run_step "3/$TOTAL_STEPS" "Ensuring PostgreSQL database" \
            "$DB_SCRIPT" "${DB_ARGS[@]}"
    fi

    MIGRATE_SCRIPT="./MigrationScripts/RunTableMigrations.sh"
    if [ -x "$MIGRATE_SCRIPT" ]; then
        run_step "4/$TOTAL_STEPS" "Running table migrations" \
            "$MIGRATE_SCRIPT" "${DB_ARGS[@]}"
    fi
fi

echo "  ${CYAN}${BOLD}▸ [$TOTAL_STEPS/$TOTAL_STEPS]${RESET} Launching ${BOLD}${PROJECT_NAME}${RESET}..."
echo "  ${DIVIDER}"
echo ""

exec "$BUILD_DIR/$PROJECT_NAME"
