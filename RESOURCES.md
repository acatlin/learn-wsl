# WSL and Claude Code Resources

## Knowledge

### WSL (Microsoft, primary)

- [Microsoft Learn: How to install Linux on Windows with WSL](https://learn.microsoft.com/en-us/windows/wsl/install)
  The official install guide, kept current by the WSL team. Use for: `wsl --install`, choosing a distro, `--web-download` when installs hang.
- [Microsoft Learn: Basic commands for WSL](https://learn.microsoft.com/en-us/windows/wsl/basic-commands)
  Every `wsl.exe` option with examples. Use for: listing, default distro, `--set-version`, `--shutdown`, `--export`/`--import`, `--unregister`.
- [Microsoft Learn: Set up a WSL development environment](https://learn.microsoft.com/en-us/windows/wsl/setup/environment)
  First-run walkthrough. Use for: Linux user name and password (and resetting it), keeping packages updated, Windows Terminal.
- [Microsoft Learn: Working across Windows and Linux file systems](https://learn.microsoft.com/en-us/windows/wsl/filesystems)
  How `/mnt/c` and `\\wsl$` work, and why projects belong in Linux. Use for: file sharing, interop, case sensitivity, `explorer.exe .`.
- [Microsoft Learn: Advanced settings configuration in WSL](https://learn.microsoft.com/en-us/windows/wsl/wsl-config)
  `.wslconfig` and `wsl.conf` reference. Use for: memory and processor limits, systemd, the 8-second rule, interop and default user settings.
- [Microsoft Learn: Accessing network applications with WSL](https://learn.microsoft.com/en-us/windows/wsl/networking)
  NAT and mirrored networking. Use for: reaching a Linux dev server from Windows on `localhost`.
- [Microsoft Learn: How to manage WSL disk space](https://learn.microsoft.com/en-us/windows/wsl/disk-space)
  The virtual disk and its size limit. Use for: "out of disk space" errors, finding the `.vhdx` file.
- [Microsoft Learn: Troubleshooting WSL](https://learn.microsoft.com/en-us/windows/wsl/troubleshooting)
  Known errors with fixes. Use for: installation failures, virtualization errors such as 0x80370102.
- [Microsoft Learn: Get started using Git on WSL](https://learn.microsoft.com/en-us/windows/wsl/tutorials/wsl-git)
  Git on both sides of the bridge. Use for: Git Credential Manager, line endings, `.gitattributes`.

### Claude Code (Anthropic, primary)

- [Claude Code: Advanced setup](https://code.claude.com/docs/en/setup)
  Install, verify, authenticate and update. Use for: system requirements, the WSL install note, `claude doctor`.
- [Claude Code: Troubleshoot installation and login](https://code.claude.com/docs/en/troubleshoot-install)
  Error-by-error fixes. Use for: `command not found`, PATH, WSL1 `Exec format error`, npm in WSL, login from WSL2.
- [Claude Code: Troubleshooting](https://code.claude.com/docs/en/troubleshooting)
  Runtime problems. Use for: slow or incomplete search results on WSL, getting more help.
- [Claude Code: Configure permissions](https://code.claude.com/docs/en/permissions)
  How prompts, modes and rules work. Use for: allow and deny rules, compound commands, what counts as read-only.
- [Claude Code: Settings files and precedence](https://code.claude.com/docs/en/settings)
  Where settings live and which wins. Use for: user, project and local settings, keeping secrets out of reach.
- [Claude Code: Interactive mode](https://code.claude.com/docs/en/interactive-mode) and [Terminal configuration](https://code.claude.com/docs/en/terminal-config)
  Keyboard shortcuts and terminal setup. Use for: `Alt+V` image paste on WSL, newlines in prompts, permission-mode cycling.
- [Claude Code: Tools reference](https://code.claude.com/docs/en/tools-reference) and [Environment variables](https://code.claude.com/docs/en/env-vars)
  How the Bash tool runs commands. Use for: which shell Claude uses, what it reads from `~/.bashrc`, `CLAUDE_CODE_SHELL`.
- [Claude Code: Output styles](https://code.claude.com/docs/en/output-styles) and [Skills](https://code.claude.com/docs/en/skills)
  Changing how Claude responds, and packaging instructions as commands. Use for: the Learning style, this course's `/tutor` skill.

### Shell, tools and Git

- [Ubuntu: The Linux command line for beginners](https://ubuntu.com/tutorials/command-line-for-beginners)
  Canonical's hands-on tutorial. Use for: first steps with paths, files, `sudo` and pipes.
- [William Shotts: _The Linux Command Line_ (free book)](https://linuxcommand.org/tlcl.php)
  Thorough, friendly book-length course. Use for: going deeper than this course on bash, permissions, scripting.
- [GNU Bash Reference Manual](https://www.gnu.org/software/bash/manual/html_node/index.html)
  The definitive reference. Use for: startup files, aliases, pipelines, lists, redirections, quoting, history keys.
- [GNU Coreutils manual](https://www.gnu.org/software/coreutils/manual/html_node/index.html) and [GNU sed manual](https://www.gnu.org/software/sed/manual/sed.html)
  The GNU versions of `ls`, `cp`, `sed` and friends that WSL uses. Use for: flags that differ from your Mac.
- [Apple open source: macOS `sed(1)`](https://github.com/apple-oss-distributions/text_cmds/blob/main/sed/sed.1)
  The BSD `sed` that ships with macOS. Use for: comparing `-i` behaviour with GNU sed.
- [Apple: Use zsh as the default shell on your Mac](https://support.apple.com/en-us/102360)
  Apple's note on zsh. Use for: why your Mac uses zsh while WSL uses bash.
- [explainshell.com](https://explainshell.com/)
  Paste a command and see each part matched to its manual page. Use for: decoding a command before you approve it.
- [ShellCheck](https://www.shellcheck.net/)
  Finds bugs in shell scripts. Use for: checking scripts you or Claude write.
- [Pro Git (free book)](https://git-scm.com/book/en/v2), [git-config](https://git-scm.com/docs/git-config) and [gitattributes](https://git-scm.com/docs/gitattributes)
  Git's own documentation. Use for: configuration, line-ending attributes, anything beyond the basics.
- [GitHub CLI manual](https://cli.github.com/manual/) and [Installing gh on Linux](https://github.com/cli/cli/blob/trunk/docs/install_linux.md)
  Official `gh` docs. Use for: `gh auth login`, `gh auth setup-git`, the apt repository.
- [Git Credential Manager: WSL](https://github.com/git-ecosystem/git-credential-manager/blob/main/docs/wsl.md)
  Sharing Windows credentials with Git in WSL. Use for: the GCM path and setup.

### Editor and terminal

- [VS Code: Developing in WSL](https://code.visualstudio.com/docs/remote/wsl) and [the WSL tutorial](https://code.visualstudio.com/docs/remote/wsl-tutorial)
  The WSL extension explained. Use for: `code .`, where extensions run, troubleshooting.
- [Windows Terminal documentation](https://learn.microsoft.com/en-us/windows/terminal/)
  Profiles, actions and settings. Use for: default profile, starting directory, copy and paste keys.

### Releases and learning science

- [Ubuntu release cycle](https://ubuntu.com/about/release-cycle)
  Support dates for each Ubuntu release. Use for: deciding whether a distro is too old.
- [Bjork Learning and Forgetting Lab: research](https://bjorklab.psych.ucla.edu/research/)
  Desirable difficulties, spacing and retrieval. Use for: why the course quizzes you from memory and spaces practice.

## Wisdom (Communities)

- [WSL on GitHub: Discussions](https://github.com/microsoft/WSL/discussions) and [Issues](https://github.com/microsoft/WSL/issues)
  Where the WSL team and users meet. Use for: searching an exact error code before anything else, and reporting bugs with `wsl --version` output.
- [Ask Ubuntu: questions tagged wsl](https://askubuntu.com/questions/tagged/wsl) and [Super User: windows-subsystem-for-linux](https://superuser.com/questions/tagged/windows-subsystem-for-linux)
  Moderated Q&A with voted answers. Use for: "how do I…" questions; search first, then ask with exact commands and output.
- [Unix & Linux Stack Exchange: bash](https://unix.stackexchange.com/questions/tagged/bash)
  Deep shell expertise. Use for: scripting and quoting questions that are not WSL-specific.
- [Claude Code on GitHub: Issues](https://github.com/anthropics/claude-code/issues)
  Anthropic's public tracker. Use for: checking whether a Claude Code problem is known, and reporting one (or run `/feedback` inside Claude Code).
- [Anthropic Discord](https://www.anthropic.com/discord)
  Anthropic's community server. Use for: asking other Claude Code users how they work.
- [r/ClaudeCode](https://www.reddit.com/r/ClaudeCode/) and [r/bashonubuntuonwindows](https://www.reddit.com/r/bashonubuntuonwindows/)
  Reddit communities for Claude Code and for WSL. Unofficial and less moderated: weigh advice against the docs. Use for: workflows, tips and "is this normal?" questions.

## Gaps

- No official page compares macOS and WSL side by side. This course's Mac vs WSL page fills it from primary sources for each side; check those links when something seems off.
- No official guide to clipboard helpers (`pbcopy`, `pbpaste`) in WSL. The aliases in Lesson 8 were tested on Windows 11; report problems on the course repository.
- WSL virtual machine start-up failures (for example `HCS_E_CONNECTION_TIMEOUT`) have no dedicated Microsoft page. The WSL issue tracker is the best source.
