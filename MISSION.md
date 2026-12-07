# Mission: WSL for Claude Code

## Why
Use a Windows PC for real work with Claude Code running in bash inside WSL, so that habits, scripts and settings carry over from the Mac without a second way of working.

## Success looks like
- A supported Ubuntu on WSL 2 is the default distro, kept updated and backed up.
- Claude Code runs from `~/.local/bin` inside WSL, signed in, on projects stored in the Linux file system.
- Files move between Windows and Linux on purpose (`/mnt/c`, `\\wsl.localhost`, `explorer.exe`, `wslpath`), without line-ending or speed surprises.
- Git and `gh` work in WSL with the same identity as on the Mac.
- Shell commands in Claude Code's permission prompts can be read and judged before approving them.
- The Mac's everyday commands (`open`, `pbcopy`, `pbpaste`) work in WSL, and the GNU vs BSD differences that bite (`sed -i`) are known.

## Constraints
- UNIX skills are rusty: every step says which shell it runs in, and every command is explained.
- The course is a public GitHub Pages site, so these workspace files hold no personal details.
- Practice should fit in short sessions: quizzes, typed drills and spaced review in the browser.

## Out of scope
- Linux system administration beyond what a developer workstation needs.
- Docker and containers, GPU and machine-learning setup in WSL.
- Running Claude Code natively on Windows (PowerShell or Git Bash).
