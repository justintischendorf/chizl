<div align="center">
  <img src="assets/app-icon.svg" alt="Chizl" width="112" height="112" />

  <h1>Chizl</h1>

  <p><strong>A fast, focused Git client for your desktop.</strong></p>

  <p>
    <a href="https://github.com/justintischendorf/chizl/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/justintischendorf/chizl?style=flat-square&color=7c3aed" /></a>
    <img alt="Platforms" src="https://img.shields.io/badge/platform-macOS%20%7C%20Windows%20%7C%20Linux-informational?style=flat-square" />
    <a href="LICENSE"><img alt="License" src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" /></a>
  </p>

  <p>
    <a href="https://github.com/justintischendorf/chizl/releases/latest"><strong>Download</strong></a>
    ·
    <a href="#features">Features</a>
    ·
    <a href="#roadmap">Roadmap</a>
    ·
    <a href="CHANGELOG.md">Changelog</a>
  </p>

  <img src="docs/screenshots/welcome.png" alt="Chizl welcome screen" width="860" />
</div>

## Features

| Feature            | What you can do                                                                     |
| ------------------ | ----------------------------------------------------------------------------------- |
| **Repositories**   | Clone via HTTPS, add existing ones, create new ones and publish them to a remote    |
| **Branches**       | Create, switch, rename, delete and publish branches, pick a base branch             |
| **Commits**        | Select changed files and commit them with a summary and description                 |
| **Sync**           | Fetch, pull and push with one click                                                 |
| **Stash**          | Stash changes, restore or discard them, or bring them along when switching branches |
| **Discard**        | Throw away changes you don't need                                                   |
| **Git identities** | Keep multiple author profiles and switch between them                               |
| **Editor**         | Open any repository in Visual Studio Code                                           |
| **Auto updates**   | Chizl tells you when a new version is out and installs it in one click              |

<table>
  <tr>
    <td><img src="docs/screenshots/changes.png" alt="Selecting changed files, reviewing the diff and writing a commit" /></td>
    <td><img src="docs/screenshots/branches.png" alt="Switching branches" /></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/create-repository.png" alt="Creating a new repository" /></td>
    <td><img src="docs/screenshots/settings.png" alt="Managing Git identities in the settings" /></td>
  </tr>
</table>

## Download

Open the **[latest release](https://github.com/justintischendorf/chizl/releases/latest)**, scroll down to **Assets** and download the file for your system.

| System                              | File                             | How to install                                       |
| ----------------------------------- | -------------------------------- | ---------------------------------------------------- |
| macOS (Apple Silicon, M1 and newer) | `Chizl_<version>_aarch64.dmg`    | Open it and drag Chizl into **Applications**         |
| macOS (Intel)                       | `Chizl_<version>_x64.dmg`        | Open it and drag Chizl into **Applications**         |
| Windows                             | `Chizl_<version>_x64-setup.exe`  | Run it and follow the installer                      |
| Linux (most distributions)          | `Chizl_<version>_amd64.AppImage` | Make it executable with `chmod +x`, then run it      |
| Ubuntu, Debian                      | `Chizl_<version>_amd64.deb`      | `sudo apt install ./Chizl_<version>_amd64.deb`       |
| Fedora                              | `Chizl-<version>-1.x86_64.rpm`   | `sudo dnf install ./Chizl-<version>-1.x86_64.rpm`    |
| openSUSE                            | `Chizl-<version>-1.x86_64.rpm`   | `sudo zypper install ./Chizl-<version>-1.x86_64.rpm` |

Not sure which Mac you have? Open the **Apple menu → About This Mac**. If it says **Chip: Apple M…**, take Apple Silicon, otherwise Intel.

You can ignore the other files in the list: `.tar.gz`, `.sig` and `latest.json` are used by the built-in updater, the `.msi` is an alternative Windows installer for admins, and the source code archives are not the app.

Chizl needs [Git](https://git-scm.com/downloads) to be installed.

### First launch

Chizl is not signed with a paid Apple or Microsoft certificate yet, so your system asks once before opening it.

- **macOS:** open Chizl, close the warning, then go to **System Settings → Privacy & Security** and click **Open Anyway**.
- **Windows:** click **More info → Run anyway** in the SmartScreen dialog.
- **Linux:** nothing to do.

After that, updates install from inside the app. On Linux with the `.deb` or `.rpm`, you'll be asked for your password.

## Roadmap

- [ ] **Commit History**: browse past commits of a branch with author, date and message
- [ ] **Diff Viewer**: see what changed line by line before you commit
- [ ] **Custom Themes**: make Chizl look the way you like

## Built with

<p>
  <a href="https://tauri.app"><img alt="Tauri" src="https://img.shields.io/badge/Tauri_2-24C8D8?style=flat-square&logo=tauri&logoColor=white" /></a>
  <a href="https://www.rust-lang.org"><img alt="Rust" src="https://img.shields.io/badge/Rust-000000?style=flat-square&logo=rust&logoColor=white" /></a>
  <a href="https://react.dev"><img alt="React" src="https://img.shields.io/badge/React_19-149ECA?style=flat-square&logo=react&logoColor=white" /></a>
  <a href="https://www.typescriptlang.org"><img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" /></a>
  <a href="https://tailwindcss.com"><img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" /></a>
  <a href="https://tanstack.com/query"><img alt="TanStack Query" src="https://img.shields.io/badge/TanStack_Query-FF4154?style=flat-square&logo=reactquery&logoColor=white" /></a>
  <a href="https://vite.dev"><img alt="Vite" src="https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white" /></a>
  <a href="https://bun.sh"><img alt="Bun" src="https://img.shields.io/badge/Bun-000000?style=flat-square&logo=bun&logoColor=white" /></a>
</p>

Under the hood Chizl talks to the Git CLI from Rust, while the interface is built with React, Base UI and Motion.

## License

[MIT](LICENSE) © Justin Tischendorf
