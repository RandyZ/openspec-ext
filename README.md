# OpenSpec Workflow

> Project-first OpenSpec workbench for VS Code: start changes with Propose, hand off to your IDE Agent, and archive safely. Requires OpenSpec CLI 2.3.0.

English | [简体中文](README.zh-CN.md)

## Overview

OpenSpec Workflow is a **project-first workbench** for the OpenSpec change lifecycle—not a CodeLens companion that only stuffs context into Chat.

- See what needs attention across Changes, Specs, Stores, and Worksets
- In the core profile, **Propose** hands planning to your **IDE Agent**; adapter mode opens Chat or copies the skill invocation for you to paste
- Safe defaults: confirm before Archive; CLI stays the source of truth behind the UI

Requires [OpenSpec CLI](https://github.com/Fission-AI/OpenSpec#quick-start) **2.3.0**. See [CHANGELOG.md](CHANGELOG.md) for release history.

### Highlights

- **Project-first sidebar**: Fixed Changes, Specs, Worksets, and Dashboard entry points, with clear active, focus, and unavailable states.
- **Multi-folder Workspace switching**: When a window contains two or more folders with `openspec/config.yaml`, **CURRENT PROJECT** becomes a selector so you can switch the active OpenSpec project without configuring a Workset. A single OpenSpec project stays plain text. Switching refreshes Changes, Specs, and actions for the selected project.
- **Stores and Worksets**: Select a registered Store as a planning root; browse and open machine-local Workset member folders from the sidebar (CLI-backed, not a full environment orchestration loop).
- **Recommended actions**: A compact, resolver-backed action rail surfaces up to three next steps by priority: Needs Attention, Ready to Verify, then Recommended.
- **Change detail**: Proposal, Specs, Design, Tasks, and Verify & Archive tabs with markdown rendering, task progress, and workflow controls.
- **Propose-first**: In the **core** profile, **Propose with Agent** starts a new change; the **custom** profile keeps **Continue planning** and **FF**. High-impact archive actions stay confirmation-protected.
- **Supplementary `/openspec`**: The official OpenSpec router is available when you need status or next-step guidance (not the primary change path).
- **Read-only lifecycle**: When your project configures `lifecycle:`, the workbench shows configured actions (title and mode) before you act; the **Agent** executes them.
- **CLI integration**: OpenSpec CLI list, status, new, archive, Store, and Workset flows with retry, timeout, and `openspec.cliPath` fallback.
- **Editor-native**: Uses VS Code theme tokens, Codicons, keyboard-accessible controls, and narrow-sidebar-friendly layouts.

## Screenshots

### Project dashboard sidebar

<img src="docs/images/openspec-dashboard.png" alt="OpenSpec project dashboard sidebar with navigation cards and recommended actions" width="430" />

The sidebar keeps project navigation and the next recommended workflow actions in one compact surface. The screenshot uses a public demo workspace and contains no private paths, credentials, or runtime logs.

### Change detail and task actions

<img src="docs/images/openspec-change-detail.png" alt="OpenSpec change detail with tasks and workflow actions" width="759" />

The detail view keeps artifacts, task progress, and workflow actions together. Verify and Archive remain separate from ordinary task execution so the safe route is explicit. In the **core** profile, **Propose** is the primary planning action.

## Installation

- **VS Code Marketplace**: Install **OpenSpec Workflow** (publisher `randysss`) from [Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=randysss.openspec-workflow).
- **Open VSX**: Install **OpenSpec Workflow** from [Open VSX](https://open-vsx.org/extension/randysss/openspec-workflow) — also works in VSCodium and other Open VSX–compatible editors.
- **Requirements**: [OpenSpec CLI](https://github.com/Fission-AI/OpenSpec#quick-start) **2.3.0**; a workspace that contains (or will contain) `openspec/config.yaml`. The extension activates when it finds an OpenSpec workspace. If the CLI is older than 2.3.0, the workbench shows an upgrade notice and does not start workflow actions.

If Cursor or VS Code cannot see the CLI that works in your terminal, set `openspec.cliPath` to the absolute executable path, for example `/opt/homebrew/bin/openspec` or `/usr/local/bin/openspec`.

### CLI version gate

<img src="docs/images/openspec-version-gate.png" alt="Upgrade notice shown when the OpenSpec CLI is older than 2.3.0, with an Install Instructions button" width="759" />

If the CLI is older than 2.3.0, VS Code shows this upgrade notice and the workbench does not start workflow actions.

## Usage

### Quick start

1. Open a workspace that contains `openspec/config.yaml`.
2. Run **OpenSpec: Open Dashboard**.
3. Check the active **Root**, then select **Propose with Agent** (core profile) to start a new change with your Agent. Creating a skeleton alone does not finish planning.
4. In the **custom** profile, **Continue planning** and **FF** remain available on the change detail page when you need them.
5. Review **Proposal**, **Specs**, **Design**, and **Tasks**, then hand off implementation with **Launch · Apply** or **Copy Apply** (VS Code defaults to copy-only unless you choose adapter launch mode).
6. In **Verify & Archive**, run **Run Verify** first, then use **Review & Archive** as needed.

Workflow buttons build **OpenSpec skill invocations** for your selected adapter. Choose **Copy command only (safe)** in `openspec.workflowLaunchMode` when you only want the invocation copied to the clipboard.

**Review & Archive** is the recommended Agent-assisted path. **Archive Now** is a direct CLI path that requires explicit confirmation and is available only when the workflow is complete.

### Stores and Worksets

A **Store** is a writable planning **Root** for Changes and Specs. Use the Root controls to select or create one; the extension switches the binding only after CLI validation. Store Git operations remain your responsibility.

A **Workset** is a machine-local named group of folders. From **Worksets**, you can browse the local list and member roles, switch the sidebar Project or planning Root, and open members as a workspace. This is local browsing and opening—not member reminders, candidate selection, or managed multi-window recovery. See the [user guide](docs/USER_GUIDE.md#stores-and-worksets) for Store and Workset walkthroughs.

### Complete user guide

- [English user guide](https://github.com/RandyZ/openspec-ext/blob/main/docs/USER_GUIDE.md)
- [Plugin interface](https://github.com/RandyZ/openspec-ext/blob/main/docs/USER_GUIDE.md#plugin-interface)
- [简体中文使用指南](https://github.com/RandyZ/openspec-ext/blob/main/docs/USER_GUIDE.zh-CN.md)

### Commands

Open Command Palette (`Cmd+Shift+P` / `Ctrl+Shift+P`):

| Command | Description |
|---------|-------------|
| **OpenSpec: Open Dashboard** | Open visual dashboard (sidebar or editor) |
| **OpenSpec: Refresh Data** | Manually refresh from CLI |
| **OpenSpec: Create New Change** | Create new change (with validation) |
| **OpenSpec: Archive Change** | Archive completed change |

### Keyboard shortcuts

- `Cmd+Shift+P` (Mac) / `Ctrl+Shift+P` (Windows/Linux): Command Palette — then type "OpenSpec" to run any command.
- No default keybindings; you can assign them in Keyboard Shortcuts (e.g. for "OpenSpec: Open Dashboard").

### Configuration

| Setting | Default | Description |
|--------|---------|-------------|
| `openspec.focusSidebarViewWhenOpeningChangeDetail` | `false` | Focus OpenSpec sidebar when opening change detail |
| `openspec.focusSidebarViewWhenOpeningDashboard` | `false` | Focus OpenSpec sidebar when opening dashboard |
| `openspec.cliPath` | `""` | Optional absolute path to OpenSpec CLI; empty = auto-detect from PATH and login shell |
| `openspec.taskExecutionMode` | `fillChat` | When clicking task execute: `auto` = run via adapter; `fillChat` = fill chat or copy to clipboard |
| `openspec.workflowLaunchMode` | `clipboard` (VS Code) / smart launch in Cursor | **Launch with adapter (recommended)** or **Copy command only (safe)**. In Cursor with unset settings, defaults to launch mode. |
| `openspec.preferredAgentAdapter` | `clipboard` (VS Code) / `cursor` in Cursor launch mode | Preferred agent executor when launch mode is adapter: `clipboard`, `cursor`, `vscode-copilot`, `claude-code`, or `opencode` |
| `openspec.agentAutoSubmit` | `readOnly` | Auto-send in Cursor Agent panel: `never`, `readOnly` (explore/verify only), or `always` (composer layer only) |
| `openspec.cursorLaunchMode` | `clipboard` (stored default) / `agentPanel` in Cursor launch mode | `agentPanel` (IDE Agent with fallback), `clipboard`, or explicit `agentCli` (**may modify workspace files**) |
| `openspec.taskDependencyPolicy` | `block` | When preceding tasks are incomplete: `block` = prevent execution; `warn` = show warning and allow proceed |
| `openspec.cursorAgentModel` | `auto` | Cursor Agent CLI model for explicit Agent CLI execution. Use `auto` or a specific model name |
| `openspec.agentModel` | `auto` | Legacy Cursor Agent CLI model setting; prefer `openspec.cursorAgentModel` |
| `openspec.debug` | `false` | Enable debug: Verify tab and full prompt in Output when executing tasks |

**Task execution & Adapters**

- **Clipboard** (`clipboard`): Always available. Select **Copy command only (safe)** when you only want the current workflow skill invocation copied.
- **Cursor** (`cursor`): In Cursor, defaults to the Agent panel (`agentPanel`) with runtime fallback (composer → chat → deeplink → clipboard). `agentCli` is opt-in and may modify workspace files.
- **OpenCode** (`opencode`): Routes skill invocations through the OpenCode adapter when launch mode is adapter.
- In Cursor, unset workflow settings smart-default to launch mode with the Cursor adapter. Choose **Copy command only (safe)** in settings to restore copy-only behavior. If launch fails, the extension falls back to clipboard with a visible notice.
- Verify and Archive use the same Agent panel launch path as Apply and Continue. The **Verify & Archive** tab also offers **Archive Now** (direct filesystem archive) when the workflow is complete.

### Dashboard

- Filter by Host-derived lifecycle status: **All**, **Planning**, **Ready to Apply**, **Applying**, **Ready to Verify**, and **Archived**.
- **Needs Attention** is an orthogonal filter (not a lifecycle value) for changes that need review.
- Pipeline order is always **filter → search → sort → paginate**; status filters apply before pagination.
- **Archived** is a first-class, read-only lifecycle status (no write workflow actions).
- View state (filters, search, sort, page size) is scoped per OpenSpec Root (Local / Store).
- Search changes by name, status, artifact, or Proposal Why text.
- Review progress, lifecycle badges, artifact badges, and Proposal Why summaries.
- Open change details with Proposal / Specs / Design / Tasks / Verify & Archive tabs.
- Execute tasks through the selected adapter, or fill/copy workflow commands into chat.
- Toggle task completion only after confirming in the webview dialog.

### Viewing Logs

1. Open Output panel: `View > Output` or `Cmd+Shift+U`
2. Select **"OpenSpec"** from dropdown
3. View timestamped logs (INFO, WARN, ERROR, DEBUG)

### Troubleshooting

- **Extension doesn’t activate**: Open a folder that contains (or will contain) an OpenSpec workspace (`openspec/config.yaml`). The extension only activates in OpenSpec workspaces.
- **"OpenSpec CLI not found"**: Install [OpenSpec CLI](https://github.com/Fission-AI/OpenSpec#quick-start) and ensure it’s on your PATH.
- **Dashboard empty**: Run **OpenSpec: Refresh Data**; check the **OpenSpec** output channel for errors.
- **CLI diagnostic card shown in Dashboard**: When the OpenSpec CLI cannot be launched from the VS Code/Cursor Extension Host, the Dashboard shows a diagnostic card with safe details and recovery actions. Use **Retry** after fixing PATH or `openspec.cliPath`, **Open Settings** to set the CLI path, and **Copy Diagnostics** when reporting an issue. The copied diagnostic omits full PATH values, home directory paths, and secrets.
- **Windows `.cmd` or shim launch failures**: If the diagnostic mentions `spawn-failed` or `ENOENT`, set `openspec.cliPath` to the absolute OpenSpec executable or shim path, then click **Retry**.
- **Retry does not modify your configuration**: The **Retry** button only re-runs CLI detection. It does not install the CLI, modify your shell configuration, or change `openspec.cliPath`.

---
<!-- Below: development/contributing only; above: user-facing (packaged as extension README) -->

[![Version](https://img.shields.io/badge/version-0.3.0-blue)](CHANGELOG.md)
[![Open VSX](https://img.shields.io/badge/Open%20VSX-available-green)](https://open-vsx.org/extension/randysss/openspec-workflow)

## 🏗️ Architecture

```
Extension Host (Node.js)          Webview (React)
├── DataManager                   ├── Dashboard
│   ├── OpenSpecCliService        ├── Change detail
│   ├── FileManagerService        └── Shared UI components
│   └── FileWatcherService
├── CommandManager
└── DashboardProvider
```

**Design Decisions:**

- Data Source: Hybrid (CLI + FileWatcher + Direct reads)
- Backend: OpenSpec CLI via `child_process`
- Frontend: React + Tailwind CSS + Radix UI
- Build: esbuild + Vite
- Package Manager: pnpm

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for details.

***

## 🛠️ Development

### Prerequisites

- **Node.js** 18.0.0+
- **pnpm** 8.0.0+ (`npm install -g pnpm`)
- **VSCode** 1.85.0+
- **OpenSpec CLI** 2.3.0 ([installation](https://github.com/Fission-AI/OpenSpec#quick-start))

### Development Setup

```bash
# Clone and install
git clone <repo-url>
cd openspce-ui
pnpm install

# Build
pnpm run compile    # One-time build
pnpm run watch      # Watch mode

# Debug
# Press F5 in VSCode to launch Extension Development Host
```

### Publishing

**0.3.0** is prepared in-repo; **0.2.5** is the current registry release. Registry publish (Open VSX / VS Code Marketplace) follows merge and tag after Randy confirms — see **[docs/PUBLISHING.md](docs/PUBLISHING.md)** for publisher setup, tokens, and release steps.

### Workset screenshots (GitHub only)

Legacy Workset UI captures below are **not** packaged into Marketplace Details (see `scripts/extract-readme-marketplace.js`). They illustrate local list/detail/create flows only—not Store/Workset environment orchestration.

<img src="docs/images/openspec-worksets-list.png" alt="Local Workset list (illustrative)" width="430" />

<img src="docs/images/openspec-workset-detail.png" alt="Workset member roles (illustrative)" width="430" />

<img src="docs/images/openspec-workset-create.png" alt="Create Workset form (illustrative)" width="430" />

### Project Structure

```
openspce-ui/
├── src/
│   ├── extension/              # Extension host (Node.js)
│   │   ├── services/           # CLI, FileManager, DataManager
│   │   ├── commands/           # Command handlers
│   │   ├── providers/          # Webview providers
│   │   └── utils/              # Logger, helpers
│   └── webview/                # React app
├── openspec/                   # OpenSpec workspace
│   ├── changes/
│   │   └── vscode-extension-mvp/  # This project
│   ├── specs/
│   └── config.yaml
├── .vscode/
│   ├── launch.json             # Debug config
│   └── tasks.json              # Build tasks
├── esbuild.js                  # Extension bundler
├── vite.config.ts              # Webview bundler
└── package.json
```

### Scripts

```bash
pnpm run compile       # Build extension + webview once
pnpm run watch         # Watch extension changes
pnpm run build         # Same as compile (extension + webview)
pnpm test              # Run unit tests (Vitest)
```

### Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | TypeScript, Node.js, VSCode API |
| Frontend | React 19, Tailwind CSS, Radix UI |
| Build | esbuild (extension), Vite (webview) |
| Tools | pnpm, ESLint, Prettier |

***

## 📊 Progress

**Current**: v0.3.0 — prepared in-repo (OpenSpec CLI 2.3.0 adaptation, public-page alignment, and Project-first multi-folder Workspace project switching). Not tagged or published.

See [CHANGELOG.md](CHANGELOG.md) for release history. Historical MVP planning artifacts live under [openspec/changes/archive/2026-02-11-vscode-extension-mvp/](openspec/changes/archive/2026-02-11-vscode-extension-mvp/).

***

## 🐛 Known Issues & Troubleshooting

### Troubleshooting

- **Extension doesn’t activate**  
  Ensure the workspace root contains `openspec/config.yaml`. Check Output → Extension Host.

- **Dashboard or webview blank**  
  Run `pnpm run build` and ensure `dist/webview/` exists. In Extension Development Host, use "Developer: Toggle Developer Tools" and check the webview iframe console.

- **OpenSpec CLI not found**  
  Install [OpenSpec CLI](https://github.com/Fission-AI/OpenSpec#quick-start) and ensure `openspec` is on PATH in the environment where VSCode is launched.

- **CLI diagnostic card shown in Dashboard**  
  When the OpenSpec CLI cannot be launched from the VS Code/Cursor Extension Host, the Dashboard shows a diagnostic card with safe details and recovery actions. Use **Retry** after fixing PATH or `openspec.cliPath`, **Open Settings** to set the CLI path, and **Copy Diagnostics** when reporting an issue. The copied diagnostic omits full PATH values, home directory paths, and secrets.

- **Windows `.cmd` or shim launch failures**  
  If the diagnostic mentions `spawn-failed` or `ENOENT`, set `openspec.cliPath` to the absolute OpenSpec executable or shim path, then click **Retry**.

- **Tasks don’t update on disk**  
  Ensure the workspace has write access to `openspec/changes/<name>/tasks.md`. Check Output → OpenSpec for errors.

- **Build or test failures**  
  `rm -rf dist node_modules && pnpm install && pnpm run build && pnpm test`

### Fixed

- ✅ JSON parse error with "No specs found" (v0.1.0)

***

## 📚 Documentation

| Document | Description |
|----------|-------------|
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | High-level architecture |
| [CHANGELOG.md](CHANGELOG.md) | Release history |
| [docs/PUBLISHING.md](docs/PUBLISHING.md) | Package and publish to Open VSX / VS Marketplace |
| [docs/USER_GUIDE.md](docs/USER_GUIDE.md) | End-user guide |

***

## 🤝 Contributing

Contributions welcome. Open an issue or pull request on GitHub.

**To contribute:**

1. Review [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
2. Run `pnpm install`, `pnpm run build`, and `pnpm test` before submitting
3. Follow code style (ESLint + Prettier)

***

## 📄 License

MIT — see [LICENSE](LICENSE)

***

## 🙏 Acknowledgments

- [OpenSpec](https://github.com/Fission-AI/OpenSpec) - Spec-driven workflow tool
- [VSCode Extension Samples](https://github.com/microsoft/vscode-extension-samples)

***

**Version**: 0.3.0  
**Last Updated**: 2026-12  
**Status**: 🟡 0.3.0 prepared in-repo; tag and registry publish wait for Randy confirmation
