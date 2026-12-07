# WSL and Claude Code Glossary

The words this course uses for running Linux on Windows with WSL 2 and working in it with bash and Claude Code. Each term is defined once; the lessons use these words and avoid the alternatives listed.

## WSL and Windows

**WSL**:
The Windows Subsystem for Linux: the Windows feature that runs Linux distros and their command-line tools on Windows. In this course "WSL" means WSL 2 unless it says WSL 1.
_Avoid_: Bash on Windows, the Linux subsystem

**WSL 2**:
The version of WSL that runs a real Linux kernel in a lightweight virtual machine that Windows starts and stops for you. Claude Code's sandboxing needs it.
_Avoid_: WSL VM (except when talking about the virtual machine itself)

**Distro**:
One installed Linux distribution in WSL, such as `Ubuntu-24.04`, with its own files, users and software. One distro is the default.
_Avoid_: instance, image, VM

**Default distro**:
The distro that a plain `wsl` command opens, marked with `*` in `wsl --list --verbose`.
_Avoid_: main distro, primary distro

**PowerShell**:
The Windows command-line shell. In this course, commands in blue boxes run here, not in Ubuntu.
_Avoid_: the Windows terminal, cmd (CMD is a different, older shell)

**Windows Terminal**:
The Windows app that hosts shells in tabs and panes, one profile per shell or distro. It is the window; PowerShell and bash are the shells inside it.
_Avoid_: console, command prompt

**Interop**:
WSL's ability to run Windows programs from bash (such as `explorer.exe`) and Linux programs from PowerShell (such as `wsl ls`).
_Avoid_: bridging, integration

**.wslconfig**:
The settings file in your Windows user folder that configures the WSL 2 virtual machine for all distros, such as its memory limit.
_Avoid_: WSL settings (ambiguous with wsl.conf)

**wsl.conf**:
The settings file at `/etc/wsl.conf` inside one distro that configures only that distro, such as systemd or its default user.
_Avoid_: distro settings

## Files and paths

**File system**:
The way a drive organizes files. Windows drives use NTFS; each WSL 2 distro has its own ext4 file system on a virtual disk.
_Avoid_: filesystem drive, partition

**ext4**:
The Linux file system each WSL 2 distro uses, stored in a virtual hard disk (`.vhdx`) file on Windows. Linux tools and Claude Code run fastest on it.
_Avoid_: the Linux drive

**/mnt/c**:
The path where WSL mounts the Windows `C:` drive inside Linux, so `C:\Users` is `/mnt/c/Users`.
_Avoid_: the C mount, Windows folder

**\\\\wsl.localhost**:
The network path where Windows sees each distro's files, as in `\\wsl.localhost\Ubuntu\home\ada`. Microsoft's docs also use `\\wsl$` for the same place; `\\wsl$` on its own lists every distro.
_Avoid_: WSL share, network drive

**Home folder**:
Your personal folder in Linux, `/home/<user>`, written `~` for short. Projects live under `~/code`.
_Avoid_: home directory (fine, but this course says folder), user folder

**Absolute path**:
A path that starts at the root `/`, such as `/home/ada/code`, and means the same thing from anywhere.
_Avoid_: full path

**Relative path**:
A path that starts from the current folder, such as `code/sandbox` or `../notes`.
_Avoid_: short path

**Line endings**:
The invisible characters that end each line of text: LF in Linux and macOS, CRLF in Windows. A CRLF shell script fails in bash.
_Avoid_: newlines (ambiguous), carriage returns

## The shell

**Shell**:
The program that reads the commands you type and runs them. WSL's Ubuntu uses bash; current macOS uses zsh.
_Avoid_: terminal (the terminal is the window), console

**Prompt**:
The text the shell prints when it is ready for a command, such as `ada@laptop:~/code$`. Do not type the `$`.
_Avoid_: command line (the line you type on), cursor

**PATH**:
The list of folders the shell searches, in order, to find a program when you type its name. WSL adds your Windows folders to the end of it by default.
_Avoid_: path (lowercase means a file location)

**sudo**:
A command that runs one other command as the superuser (root), after asking for your password.
_Avoid_: admin mode, root mode

**Package manager**:
The tool that installs and updates software: `apt` on Ubuntu, Homebrew on your Mac.
_Avoid_: app store, installer

**Pipe**:
The `|` symbol, which sends one command's output into the next command as input.
_Avoid_: chain (a chain is `&&`), redirect

**Redirect**:
`>` writes a command's output to a file, replacing it; `>>` appends to it; `<` feeds a file in as input.
_Avoid_: pipe, output to

**Alias**:
A short name the shell expands into a longer command, defined with `alias name='command'`, usually in `~/.bashrc`.
_Avoid_: shortcut, macro

**~/.bashrc**:
The settings file bash reads when it starts an interactive shell that is not a login shell. Claude Code also reads it for aliases and functions.
_Avoid_: bash profile (that is a different file)

**GNU tools**:
The Linux versions of core commands such as `ls`, `sed` and `grep`. Your Mac has BSD versions, whose flags sometimes differ.
_Avoid_: Linux commands (too broad)

## Git and GitHub

**gh**:
The GitHub CLI, GitHub's official command-line tool, used to sign Git in to GitHub and to work with pull requests and issues.
_Avoid_: GitHub client, hub

**Credential helper**:
A program Git asks for your GitHub login, such as `gh` or Git Credential Manager, so you are not asked for a password each time.
_Avoid_: keychain, password manager

**.gitattributes**:
A file in a repository that tells Git how to treat files, including which line endings to use when checking them out.
_Avoid_: git config (that is a different file)

## Claude Code

**Claude Code**:
Anthropic's coding agent that runs in your terminal, reads your project, and runs commands and edits files with your permission.
_Avoid_: Claude CLI, the agent

**Permission prompt**:
The question Claude Code asks before an action that needs approval, such as running a shell command, showing the exact command.
_Avoid_: popup, confirmation

**Permission rule**:
An `allow`, `ask` or `deny` entry in a Claude Code settings file that answers a permission prompt in advance, such as `Read(./.env)` under `deny`.
_Avoid_: whitelist, blacklist

**Permission mode**:
How Claude Code handles approvals for a whole session, such as Manual (the default), accept-edits or Plan. `Shift+Tab` cycles them.
_Avoid_: safety level

**Skill**:
A folder with a `SKILL.md` file that gives Claude Code instructions for a task, available as a `/name` command. This course ships `/tutor`.
_Avoid_: plugin (a plugin can contain skills), custom command

**Output style**:
A setting that changes how Claude Code responds, such as Learning, where it explains its choices and leaves small pieces for you to write.
_Avoid_: persona, mode
