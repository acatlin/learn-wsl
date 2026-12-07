#!/usr/bin/env bash
# Claude Code SessionEnd hook: push commits on main that are not on GitHub yet.
# Opt-in per clone, so people who fork or clone the course are unaffected:
#   git config learnwsl.autopush true      (turn on)
#   git config --unset learnwsl.autopush   (turn off)
# It never commits; it only pushes commits you already made. It always exits 0.

set -u
cd "${CLAUDE_PROJECT_DIR:-.}" 2>/dev/null || exit 0
[ "$(git config --bool learnwsl.autopush 2>/dev/null)" = "true" ] || exit 0
[ "$(git symbolic-ref --quiet --short HEAD 2>/dev/null)" = "main" ] || exit 0
git rev-parse --verify --quiet '@{upstream}' >/dev/null || exit 0
ahead=$(git rev-list --count '@{upstream}..HEAD' 2>/dev/null || echo 0)
[ "${ahead:-0}" -gt 0 ] || exit 0
if git push --quiet origin main 2>/dev/null; then
  echo "learn-wsl: pushed $ahead commit(s) to origin/main" >&2
else
  echo "learn-wsl: automatic push failed; run git push yourself" >&2
fi
exit 0
