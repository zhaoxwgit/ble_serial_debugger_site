#!/usr/bin/env bash
# Create the GitHub repo, push this site and enable GitHub Pages.
# Usage:
#   GITHUB_OWNER=<user> GITHUB_REPO=<repo> GITHUB_TOKEN=<PAT> bash scripts/publish.sh
# The token is used only for this run: it is never written to .git/config or any file.
set -euo pipefail

cd "$(dirname "$0")/.."

OWNER="${GITHUB_OWNER:-zhaoxw}"
REPO="${GITHUB_REPO:-ble_serial_debugger_site}"
BRANCH="${GITHUB_BRANCH:-main}"
TOKEN="${GITHUB_TOKEN:-${1:-}}"
API="https://api.github.com"
CLEAN_URL="https://github.com/${OWNER}/${REPO}.git"
PAGES_URL="https://${OWNER}.github.io/${REPO}/"

if [ -z "$TOKEN" ]; then
  echo "ERROR: a GitHub Personal Access Token with 'repo' scope is required." >&2
  echo "  GITHUB_TOKEN=<PAT> bash scripts/publish.sh" >&2
  exit 1
fi

AUTH=(-H "Authorization: Bearer ${TOKEN}" -H "Accept: application/vnd.github+json" -H "X-GitHub-Api-Version: 2022-11-28")
TMP="$(mktemp)"
trap 'rm -f "$TMP"' EXIT

echo "==> Checking token"
code=$(curl -sS -o "$TMP" -w '%{http_code}' "${AUTH[@]}" "$API/user")
if [ "$code" != "200" ]; then
  echo "ERROR: token check failed (HTTP $code)." >&2
  cat "$TMP" >&2
  exit 1
fi

echo "==> Creating public repository ${OWNER}/${REPO} (if needed)"
payload=$(printf '{"name":"%s","description":"Official site for BLE Serial Debugger: about, user guide and privacy policy (GitHub Pages)","homepage":"%s","private":false,"has_issues":true,"has_projects":false,"has_wiki":false}' "$REPO" "$PAGES_URL")
code=$(curl -sS -o "$TMP" -w '%{http_code}' -X POST "${AUTH[@]}" \
  -H "Content-Type: application/json" "$API/user/repos" -d "$payload")
case "$code" in
  201) echo "    created" ;;
  422) echo "    already exists, continuing" ;;
  *)  echo "ERROR: could not create repository (HTTP $code)." >&2; cat "$TMP" >&2; exit 1 ;;
esac

echo "==> Committing (if there are local changes)"
if ! git rev-parse --git-dir >/dev/null 2>&1; then
  git init -q
fi
git add -A
if ! git diff --cached --quiet; then
  git commit -q -m "Add bilingual app store support site (about, guide, privacy policy)"
fi
git branch -M "$BRANCH"

if git remote get-url origin >/dev/null 2>&1; then
  git remote set-url origin "$CLEAN_URL"
else
  git remote add origin "$CLEAN_URL"
fi

echo "==> Pushing to ${BRANCH}"
BASIC=$(printf 'x-access-token:%s' "$TOKEN" | base64 | tr -d '\n')
git -c "http.extraheader=AUTHORIZATION: basic ${BASIC}" \
  push "$CLEAN_URL" "HEAD:refs/heads/${BRANCH}"

echo "==> Enabling GitHub Pages (source: ${BRANCH} / root)"
code=$(curl -sS -o "$TMP" -w '%{http_code}' -X POST "${AUTH[@]}" \
  -H "Content-Type: application/json" "$API/repos/${OWNER}/${REPO}/pages" \
  -d "$(printf '{"source":{"branch":"%s","path":"/"}}' "$BRANCH")")
case "$code" in
  201|204) echo "    enabled" ;;
  409) echo "    already enabled" ;;
  *)  echo "    WARNING: HTTP $code — enable Pages manually in Settings -> Pages." >&2
      cat "$TMP" >&2 ;;
esac

echo
echo "Done. Pages may take ~1 minute to become available."
echo "Store submission URLs:"
echo "  Privacy Policy (ZH) : ${PAGES_URL}privacy.html"
echo "  Privacy Policy (EN) : ${PAGES_URL}en/privacy.html"
echo "  Support / About     : ${PAGES_URL}about.html"
echo "  User Guide          : ${PAGES_URL}guide.html"
echo "  Home                : ${PAGES_URL}index.html"
