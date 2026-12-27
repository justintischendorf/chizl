# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.3.0] - 2026-12-27

### Features

- Ui polish (#49)
  - Remove "use client" directives
  - Liquid glass
  - Uniform thin glass border
  - Adjust space background hills
  - Rename edited panel to diff panel and update placeholders
  - Format
- Diff panel (#50)
  - File diff with syntax highlighting
  - Stash file diff
  - Glass welcome screen and new background

### Documentation

- Update screenshots

### Miscellaneous

- Prepare 1.3.0

## [1.2.0] - 2026-12-25

### Features

- Drag and drop to reorder repositories (#45)
- Show app logos if found (#46)

### Miscellaneous

- Prepare 1.2.0 (#47)

### Other

- Merge pull request #48 from justintischendorf/develop

## [1.1.0] - 2026-12-24

### Features

- Collapsed sidebar (#42)
  - Show collapsed sidebar icons
  - Add prune flag to sync remote branch deletions

### Bug Fixes

- Truncate overflow on rename and delete branch dialog (#41)

### Documentation

- Fix linux update and install notes (#40)

### CI

- Bump tauri-apps/tauri-action from 0 to 1 in the actions group (#39)

### Miscellaneous

- Prepare 1.1.0 (#43)
  - Update branches screenshot
  - Prepare 1.1.0

### Other

- Merge pull request #44 from justintischendorf/develop

## [1.0.0] - 2026-12-23

### Features

- App branding (#5)
  - Add app icon and branding
  - Show greeting from rust command
  - Generate changelog
  - Format
- Welcome screen (#8)
  - Button, input, separator ui
  - Title bar, welcome screen
  - Change app icon
- Clone repository via https (#9)
  - Add separator + toast ui
  - Clone repository using https
  - Format code
- Clone feedback (#11)
  - Add loading, toast, copy button ui
  - Implement clone repository feedback
  - Drop motion.create in text shimmer wave
- Add existing repository (#12)
  - Remove tauri version check
  - Target es2022
  - Add dialog component and theme tokens
  - Animate toasts and keep them clickable above dialogs
  - Add existing repository dialog
  - Add create repository dialog placeholder
  - Load repositories once and show window when ready
  - Update changelog
  - Format rust code
  - Add rust format scripts
- Create new repository (#14)
  - Change color theme
  - Change logo
  - Add label, checkbox and native select components
  - Store repositories with name and path
  - Create new repository
  - Accent colors
  - Increase window width
  - Show workspace once repositories exist
- Replace git2 with git cli (#15)
- Workspace sidebar (#16)
  - Add stars to app icon
  - Add workspace sidebar
- Workspace header (#17)
  - Show error when repositories fail to load
  - Update space background
  - Add new repository menu to workspace sidebar
  - List and switch repository branches
  - Add glass icons
  - Switch to lucide icons
  - Move repository dialogs to components
  - Rename repoPath and repoName to path and name
  - Load repositories with react query
  - Replace toast with base ui toast manager
  - Validate absolute repository paths
  - Show current branch for each repository
  - Create new branch
  - Open repository in visual studio code
  - Fetch origin
  - Publish branch
- Commit form (#20)
  - Remove glow from space background
  - Rename hooks without jsx to .ts
  - Show git errors written to stdout
  - Add command to commit changes
  - Share error toasts and branch refresh
  - Commit form in workspace
- Changes panel (#21)
  - Update changelog
  - Adjust checkbox colors and welcome eyes size
  - Select changed files to commit
- Publish repository (#22)
  - Coming soon placeholder
  - Check repository origin
  - Bump frontend dependencies
  - Remove redundant comments
  - Move rust types into models
  - Continue merge, rebase, cherry-pick and revert on commit
  - Clean up after failed repository creation
  - Unify dialogs and default exports
  - Improve accessibility labels and polish ui
  - Publish repository
  - Fix dependabot config
- Choose base branch by creating a new one (#23)
- Push, pull changes (#24)
- Bring changes option (#28)
  - Add refetch interval
  - Limit repository name length
  - Bring or leave changes when switching branch
  - Stash panel to stash and restore changes
  - Tweak button, checkbox and popover colors
  - Show current branch error
- Discard changes and stash (#29)
  - Split changes panel into tabs
  - Discard changes and stash
  - Adjust outline hover and xs button text size
- Remove repository (#31)
  - Close combobox after creating new branch
  - Ghost button variant in changes panel
  - Hidden macOS title
  - Remove repository
- Rename delete branch (#32)
  - Truncate repository name
  - Rename branch
  - Delete branch
- Settings (#34)
  - Clean up font style
  - Migrate dialog to base ui
  - Load current git profile and stored profiles
  - Settings dialog with git identities
  - Adjust ghost button, welcome screen and commit form
  - Switch profile toggle
- Updater (#36)

### Bug Fixes

- Make dialog comboboxes clickable and scrollable (#19)
- Layout and css variables (#35)
  - Define missing css variables
  - Responsive widths and header background

### Refactor

- Native title bar and theme (#30)
  - Use native title bar
  - Open vs code on windows and linux
  - Define all used colors in theme
  - Make background image themeable
  - Match outline buttons to inputs
  - Add vertical padding to changes panel
- Use mutation (#33)
  - Migrate to tanstack mutation
  - Turn off auto correct, auto capitalize and spell check on input field

### Dependencies

- Bump typescript from 6.0.3 to 7.0.2 (#4)
- Bump the minor-and-patch group with 6 updates (#6)
- Bump the minor-and-patch group with 3 updates (#13)
- Bump tauri in /src-tauri in the tauri group (#25)
- Bump the minor-and-patch group with 2 updates (#27)
- Bump tauri-build in /src-tauri in the minor-and-patch group (#26)

### CI

- Keep tauri js packages and rust crates in sync (#7)

### Miscellaneous

- Group changelog by commit type (#18)
- Prepare 1.0.0 (#37)
  - Nested remove repository button
  - Ad-hoc sign macos bundle
  - Readme with screenshots
  - Prepare v1.0.0
  - Update changelog

### Other

- Merge pull request #38 from justintischendorf/develop

## [0.1.0] - 2026-11-26

### CI

- Run ci only on pull requests (#3)

### Miscellaneous

- Init tauri + react app with tailwind, oxlint and oxfmt
- Git-cliff init, licence, security reports
- Set up ci, pr workflows, git-cliff and dependabot (#1)
  - Add ci, pr description workflows and dependabot
  - Rename LICENCE to LICENSE and format files
  - Add aggregate CI job for required status check

### Other

- Merge pull request #2 from justintischendorf/develop

[1.3.0]: https://github.com/justintischendorf/chizl/compare/v1.2.0..v1.3.0
[1.2.0]: https://github.com/justintischendorf/chizl/compare/v1.1.0..v1.2.0
[1.1.0]: https://github.com/justintischendorf/chizl/compare/v1.0.0..v1.1.0
[1.0.0]: https://github.com/justintischendorf/chizl/compare/v0.1.0..v1.0.0
[0.1.0]: https://github.com/justintischendorf/chizl/tree/v0.1.0

<!-- generated by git-cliff -->
