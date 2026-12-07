import type { Lesson, ReferenceDoc } from "./types.ts";

export const SITE_TITLE = "Learn WSL";
export const SITE_TAGLINE = "Claude Code in bash on Windows, the way it works on your Mac";
export const REPO_URL = "https://github.com/acatlin/learn-wsl";
export const SITE_URL = "https://acatlin.github.io/learn-wsl/";

/** The lessons, in teaching order. Each file lives in lessons/<file>.html. */
export const LESSONS: Lesson[] = [
  {
    id: "0001",
    file: "0001-install-wsl",
    title: "Get WSL 2 and a modern Ubuntu",
    summary: "Install or repair WSL, pick a supported Ubuntu, and run your first sudo command.",
    minutes: 15,
  },
  {
    id: "0002",
    file: "0002-shell-survival",
    title: "Find your way around the shell",
    summary: "Read the prompt, move between folders, and make, copy and remove files.",
    minutes: 15,
  },
  {
    id: "0003",
    file: "0003-windows-linux-files",
    title: "Share files between Windows and Linux",
    summary: "Reach C: from Linux, reach Linux from File Explorer, and keep projects in the fast place.",
    minutes: 12,
  },
  {
    id: "0004",
    file: "0004-git-and-github",
    title: "Connect Git and GitHub inside WSL",
    summary: "Configure Git, sign in to GitHub with gh, and keep line endings sane.",
    minutes: 15,
  },
  {
    id: "0005",
    file: "0005-install-claude-code",
    title: "Install and run Claude Code in WSL",
    summary: "Install the native Linux build, sign in from WSL, and run claude doctor.",
    minutes: 12,
  },
  {
    id: "0006",
    file: "0006-editor-and-terminal",
    title: "Wire up Windows Terminal and VS Code",
    summary: "Open Ubuntu by default, copy and paste, and edit WSL files from VS Code.",
    minutes: 10,
  },
  {
    id: "0007",
    file: "0007-read-before-you-approve",
    title: "Read a command before you approve it",
    summary: "Decode pipes, redirects and flags so you can judge what Claude wants to run.",
    minutes: 15,
  },
  {
    id: "0008",
    file: "0008-feel-like-your-mac",
    title: "Close the gaps with your Mac",
    summary: "zsh versus bash, BSD versus GNU tools, and small aliases that feel like home.",
    minutes: 12,
  },
  {
    id: "0009",
    file: "0009-keep-wsl-healthy",
    title: "Maintain, back up and fix WSL",
    summary: "Shut down, update, limit memory, back up a distro, and recover a lost password.",
    minutes: 12,
  },
];

/** Reference documents, for quick lookup and printing. Each lives in reference/<file>.html. */
export const REFERENCES: ReferenceDoc[] = [
  { file: "cheat-sheet", title: "Cheat sheet", summary: "Bash, WSL and Claude Code commands on two printable pages." },
  { file: "setup-checklist", title: "Setup checklist", summary: "Every setup step in order, with the check that proves it worked." },
  { file: "mac-vs-wsl", title: "Mac vs WSL", summary: "What you do on your Mac, and the WSL way to do it." },
  { file: "troubleshooting", title: "Troubleshooting", summary: "Symptoms and fixes for the problems you are most likely to hit." },
  { file: "glossary", title: "Glossary", summary: "The words this course uses, defined once." },
];

export function lessonById(id: string): Lesson | undefined {
  return LESSONS.find((lesson) => lesson.id === id);
}
