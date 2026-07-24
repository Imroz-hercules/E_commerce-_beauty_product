#!/usr/bin/env bash
# BeautyStore — one-command database setup (macOS / Linux)
#
# Prerequisites:
#   1. PostgreSQL is installed and running
#   2. backend/.env exists (copy from .env.example and set DATABASE_URL)
#
# Usage:
#   bash backend/scripts/setup_database.sh
#   cd backend && bash scripts/setup_database.sh

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
cd "${BACKEND_ROOT}"

echo "Backend root: ${BACKEND_ROOT}"

PYTHON="python3"
if [[ -x "${BACKEND_ROOT}/.venv/bin/python" ]]; then
  PYTHON="${BACKEND_ROOT}/.venv/bin/python"
  echo "Using venv: ${PYTHON}"
else
  echo "No .venv found — using system python3. Create one with:"
  echo "  python3 -m venv .venv && source .venv/bin/activate && pip install -r requirements.txt"
fi

if [[ ! -f "${BACKEND_ROOT}/.env" ]]; then
  if [[ -f "${BACKEND_ROOT}/.env.example" ]]; then
    cp "${BACKEND_ROOT}/.env.example" "${BACKEND_ROOT}/.env"
    echo "Created .env from .env.example — edit DATABASE_URL before relying on defaults."
  else
    echo "Missing .env and .env.example in ${BACKEND_ROOT}" >&2
    exit 1
  fi
fi

"${PYTHON}" -m pip install -q -r "${BACKEND_ROOT}/requirements.txt"
"${PYTHON}" "${BACKEND_ROOT}/scripts/setup_database.py" "$@"
