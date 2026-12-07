# Notes

Working notes for whoever teaches from this workspace (a person, or an agent such as Claude Code). Preferences first, then decisions.

## Learner preferences

- Wants explicit, step-by-step instructions: name the shell for every command (PowerShell on Windows or bash in Ubuntu) and explain each part of a command.
- Comes from macOS and wants parity with it: compare with the Mac whenever behaviour differs.
- Wants a printable cheat sheet, testing (quizzes and drills), an AI tutor prompt, and links to learning resources.
- Wants the course published as a public GitHub Pages site, and every working session to end with a push to `main`.

## Teaching decisions

- **Ground every claim.** Facts come from the sources in `RESOURCES.md` and are cited inline. Commands were checked against current official docs (Microsoft Learn, Claude Code docs, GNU manuals, GitHub CLI) in December 2026. Re-check before changing a lesson.
- **Glossary seeded up front.** `GLOSSARY.md` was written with the first lessons as the course's shared vocabulary, because the learner asked for explicit definitions and the site is public. `learning-records/` is where demonstrated understanding is tracked; the glossary is not evidence of it.
- **bash, not zsh, in WSL.** The learner asked for bash. Lesson 8 shows how to switch to zsh but the course assumes bash.
- **`gh` as the primary GitHub login** (same tool and commands as on the Mac, and Claude Code uses it). Git Credential Manager is documented as the alternative.
- **Projects live in `~/code`.** The course's own repository is cloned to `~/code/learn-wsl`.
- **Known machine state at the start (December 2026):** WSL was installed with an Ubuntu 18.04 distro as the default plus a newer Ubuntu distro; 18.04 is below Claude Code's minimum. Starting a distro failed with `HCS_E_CONNECTION_TIMEOUT`, so Lesson 1 starts with diagnosis and includes the restart, update and reboot sequence. The live WSL steps could not be run from this machine while the VM failed to start.
- **Tested on Windows (outside WSL):** CRLF detection with `file` and the `sed` fix; the `pbcopy`/`pbpaste` aliases, through the same `clip.exe` and `powershell.exe` that WSL calls.

## Publishing

- Site: https://acatlin.github.io/learn-wsl/ (GitHub Pages, built by `.github/workflows/ci.yml` from `main`).
- `npm run check` must pass before pushing: typecheck, build, tests and HTML validation. CI runs the same and fails if the built files are stale.
- End of every working session: commit and push to `main` (see `CLAUDE.md`). The opt-in `SessionEnd` hook in `.claude/settings.json` pushes for anyone who sets `git config learnwsl.autopush true` in their clone.
