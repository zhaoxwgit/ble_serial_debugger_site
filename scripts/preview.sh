#!/usr/bin/env bash
# Serve the site locally so the message form can actually be tested.
#
# Opening index.html / message.html straight from disk uses the file:// scheme,
# and FormSubmit rejects those requests outright:
#   "Make sure you open this page through a web server, FormSubmit will not
#    work in pages browsed as HTML files."
#
# Usage: bash scripts/preview.sh          (defaults to port 8000)
#        PORT=5500 bash scripts/preview.sh
set -euo pipefail
cd "$(dirname "$0")/.."

PORT="${PORT:-8000}"
PY="$(command -v python3 || command -v python || true)"

if [ -z "$PY" ]; then
  echo "Python not found. Serve this directory with any static server on port ${PORT}." >&2
  exit 1
fi

echo "Serving http://localhost:${PORT}/"
echo "  Home    : http://localhost:${PORT}/"
echo "  Message : http://localhost:${PORT}/message.html"
echo "  English : http://localhost:${PORT}/en/message.html"
echo "Press Ctrl+C to stop."
echo
exec "$PY" -m http.server "$PORT"
