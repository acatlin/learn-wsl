#!/usr/bin/env bash
# Learn WSL setup checker: reads your setup and reports PASS, WARN or FAIL for each
# item, with the lesson that fixes it. It changes nothing on your system.
#   bash scripts/check-setup.sh
# Course: https://acatlin.github.io/learn-wsl/

set -u

pass=0
warn=0
fail=0

say() { printf '%-5s %s\n' "$1" "$2"; }
ok() { say "PASS" "$1"; pass=$((pass + 1)); }
warning() { say "WARN" "$1"; warn=$((warn + 1)); }
bad() { say "FAIL" "$1"; fail=$((fail + 1)); }
has() { command -v "$1" >/dev/null 2>&1; }

echo "Learn WSL setup check ($(date '+%Y-%m-%d %H:%M'))"
echo

# --- WSL and Ubuntu (Lesson 1)
kernel=$(uname -r 2>/dev/null || echo unknown)
case "$kernel" in
  *WSL2*) ok "Running in WSL 2 (kernel $kernel)" ;;
  *[Mm]icrosoft*) warning "This looks like WSL 1 (kernel $kernel). Convert with: wsl --set-version <distro> 2 (Lesson 1)" ;;
  *) bad "Not running inside WSL (kernel $kernel). Run this from your Ubuntu distro (Lesson 1)" ;;
esac

if [ -r /etc/os-release ]; then
  # shellcheck disable=SC1091
  . /etc/os-release
  name="${PRETTY_NAME:-${NAME:-unknown}}"
  if [ "${ID:-}" = "ubuntu" ]; then
    major="${VERSION_ID%%.*}"
    if [ "${major:-0}" -ge 22 ] 2>/dev/null; then
      ok "$name"
    elif [ "${major:-0}" -ge 20 ] 2>/dev/null; then
      warning "$name meets Claude Code's minimum but is out of standard support. Install 24.04 (Lesson 1)"
    else
      bad "$name is too old for Claude Code (needs 20.04+). Install a current Ubuntu (Lesson 1)"
    fi
  else
    warning "$name is not Ubuntu; this course assumes Ubuntu (Lesson 1)"
  fi
else
  bad "Cannot read /etc/os-release (Lesson 1)"
fi

mem_kb=$(awk '/^MemTotal:/ {print $2}' /proc/meminfo 2>/dev/null || echo 0)
mem_gb=$(( ${mem_kb:-0} / 1024 / 1024 ))
if [ "$mem_gb" -ge 4 ]; then
  ok "Memory available to WSL: about ${mem_gb} GB"
else
  warning "Memory available to WSL: about ${mem_gb} GB; Claude Code needs 4 GB+ (.wslconfig, Lesson 9)"
fi

# --- Files (Lesson 3)
if has explorer.exe; then
  ok "Windows interop works (explorer.exe found)"
else
  warning "explorer.exe not found: Windows interop or PATH import is off (Lesson 3)"
fi
case "$PWD" in
  /mnt/*) warning "You are on the Windows file system ($PWD). Keep projects in ~/code (Lesson 3)" ;;
  *) ok "Current folder is on the Linux file system ($PWD)" ;;
esac

# --- Git and GitHub (Lesson 4)
if has git; then
  ok "$(git --version)"
  if [ -n "$(git config --global user.name 2>/dev/null)" ] && [ -n "$(git config --global user.email 2>/dev/null)" ]; then
    ok "Git user.name and user.email are set"
  else
    bad "Git user.name or user.email is missing (Lesson 4)"
  fi
else
  bad "git is not installed: sudo apt install git (Lesson 4)"
fi
if has gh; then
  if gh auth status >/dev/null 2>&1; then
    ok "gh is installed and signed in"
  else
    warning "gh is installed but not signed in: gh auth login (Lesson 4)"
  fi
else
  warning "gh (GitHub CLI) is not installed (Lesson 4)"
fi

# --- Claude Code (Lesson 5)
case ":$PATH:" in
  *":$HOME/.local/bin:"*) ok "Your PATH includes ~/.local/bin" ;;
  *) warning "Your PATH does not include ~/.local/bin (Lesson 5)" ;;
esac
if has claude; then
  claude_path=$(command -v claude)
  case "$claude_path" in
    /mnt/*) bad "claude runs from Windows ($claude_path). Install it inside WSL (Lesson 5)" ;;
    *) ok "claude found at $claude_path" ;;
  esac
else
  bad "claude is not installed in WSL (Lesson 5)"
fi
if has node; then
  case "$(command -v node)" in
    /mnt/*) warning "node comes from Windows ($(command -v node)); install Linux Node if you need it (Lesson 5)" ;;
    *) ok "node is a Linux install ($(command -v node))" ;;
  esac
fi

# --- Mac habits (Lesson 8)
if [ -f "$HOME/.bashrc" ] && grep -Eq "^[[:space:]]*alias[[:space:]]+(open|pbcopy|pbpaste)=" "$HOME/.bashrc"; then
  ok "Mac-style aliases found in ~/.bashrc"
else
  warning "No open/pbcopy/pbpaste aliases in ~/.bashrc yet (Lesson 8)"
fi
case "${SHELL:-}" in
  */bash) ok "Login shell is bash (${SHELL})" ;;
  */zsh) warning "Login shell is zsh (${SHELL}); this course assumes bash (Lesson 8)" ;;
  *) warning "Login shell is ${SHELL:-unknown} (Lesson 8)" ;;
esac

echo
echo "Summary: PASS $pass · WARN $warn · FAIL $fail"
[ "$fail" -eq 0 ]
