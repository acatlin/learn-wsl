# Learn WSL

**A short course for Mac users: set up WSL 2 on Windows so Claude Code runs in bash the way it does on your Mac.**

Read it at **https://acatlin.github.io/learn-wsl/**

Nine short lessons, each ending in one concrete win on your own PC:

1. Get WSL 2 and a modern Ubuntu
2. Find your way around the shell
3. Share files between Windows and Linux
4. Connect Git and GitHub inside WSL
5. Install and run Claude Code in WSL
6. Wire up Windows Terminal and VS Code
7. Read a command before you approve it
8. Close the gaps with your Mac
9. Maintain, back up and fix WSL

Plus a printable cheat sheet, a setup checklist, a Mac vs WSL comparison, troubleshooting, a glossary, spaced-repetition practice, an AI tutor prompt, and a curated list of sources and communities. Every claim links to the official documentation it comes from.

## Use it from WSL

Once WSL and Git are set up (Lessons 1 to 4), clone the course into your Linux home and check your setup:

```bash
mkdir -p ~/code && cd ~/code
git clone https://github.com/acatlin/learn-wsl.git
cd learn-wsl
bash scripts/check-setup.sh
```

`check-setup.sh` only reads your setup and reports PASS, WARN or FAIL, with the lesson that fixes each item. Inside the clone, start `claude` and type `/tutor` to get a tutor that knows the course.

## How it is built

Plain HTML pages with one shared stylesheet (`assets/css/course.css`) and one script bundled from TypeScript (`src/` to `assets/js/course.js`). The repository is the site: GitHub Actions publishes it to GitHub Pages from `main`.

```bash
npm ci
npm run check   # typecheck, build, tests, HTML validation
```

| Path | What it holds |
| - | - |
| `lessons/`, `reference/` | The lessons and reference pages |
| `src/data/` | Course manifest, quiz questions, typed drills |
| `src/lib/`, `src/main.ts` | Quiz, drill and spaced-practice logic for the browser |
| `tools/build.ts` | Bundles the script, writes shared page parts, renders the glossary and resources |
| `tests/` | Quiz-bank rules, drill answers, scheduling, links, anchors and page structure |
| `MISSION.md`, `NOTES.md`, `RESOURCES.md`, `GLOSSARY.md`, `learning-records/` | The teaching workspace the lessons are written from |
| `.claude/` | The `/tutor` skill and an opt-in hook that pushes unpushed commits when a Claude Code session ends |

To turn the push-at-session-end hook on in your own clone: `git config learnwsl.autopush true`.

Found a mistake, or a step that no longer matches the docs? Open an issue.
