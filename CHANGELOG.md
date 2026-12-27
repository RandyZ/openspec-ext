# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.3.0] - 2026-12-27

### Added

- **Project-first multi-folder Workspace project switch (PR #35)**: When a window has two or more folders that contain `openspec/config.yaml`, **CURRENT PROJECT** in the Project-first sidebar becomes a selector so you can switch the active OpenSpec project without configuring a Workset. A single OpenSpec project stays plain text. Switching refreshes Changes, Specs, and workflow actions for the selected project, resets an explicit Planning Store from the previous project, and keeps the sidebar and the editor Project Dashboard on the same project. File-watcher parent-task completion stays on the watched project.

### Changed

- **OpenSpec 2.3.0 adaptation (PR #32)**: Core profile is **Propose-first**; the official **`/openspec`** router is a supplementary entry; configured **lifecycle** actions are shown read-only before you act (execution stays with the Agent).
- **Supported CLI floor**: This release requires **OpenSpec CLI 2.3.0**. Versions **1.17**, **2.0**, **2.1.0**, **2.1.1**, and **2.2.0** are below the minimum and are not supported for workflow actions. Support for the 1.17 compatibility path is removed.
- **Public pages and Marketplace copy (PR #34)**: README, Chinese README, user guides, Marketplace description, and publishing notes aligned to the OpenSpec 2.3.0 Propose-first narrative. Legacy Workset screenshots moved out of the Marketplace Details section.

### Fixed

- **§12 residuals (PR #33)**: Skills readiness no longer shows a bare `unknown`; undeclared scope and failed checks use readable labels. Long recoverable notifications are shortened in the toast, with the full text available from **Show full message**, **Copy full message**, and the **OpenSpec** log. The official `/openspec` router is prefilled or copied and is never auto-submitted (AC29).

### Release notes (draft — use on GitHub Release after Randy confirms publish)

> 本版要求 OpenSpec CLI 2.3.0 起，并以实际认证矩阵说明范围。1.17、2.0、2.1.0、2.1.1、2.2.0 不再属于本版工作流支持范围。升级扩展不会删除或重建现有 Changes、Specs 和归档；请先备份自定义技能，按官方指引人工升级 CLI、运行 `openspec update` 并审阅项目 update 与技能安装范围。若项目使用项目级技能，更新全局技能请在该项目外执行 `openspec update`。暂不升级可固定此前验证可用的扩展与 CLI 组合。扩展不会自动安装、迁移或改写项目配置。

## [0.2.5] - 2026-10-27

### Added

- **A-1 (#26)**: Marketplace and extension README narrative aligned to the design-approved **project-first OpenSpec Workflow workbench** story (`displayName` remains **OpenSpec Workflow**).
- **D3-1 (#27)**: Unregistered `references` entries surface as a **Warning** with a copyable recovery command and badge; they are not shown as a connected Store.
- **A-2 (#29)**: Project Dashboard **scan hierarchy** (priority → recent → teaching empty states); Workset open flows use CLI-backed `code` / `cursor` openers (not `vscode`).

### Changed

- **B (#28)**: Agent workbench **density** — clearer CTA vs Agent semantics, launch-feedback discipline regression fixes, honest empty states, and **260px** sidebar CTA wrap (no clipped labels).
- **A-3 (#30)**: zh-CN release debt **D1/D2/D10** — workflow hints use the real change name; Chinese action labels; sidebar and nav i18n polish.

## [0.2.4] - 2026-10-10

### Added

- Project sidebar **vertical navigation** (`data-project-nav-list`): **Project Dashboard** (open in editor), **Specs** (with count badge when &gt; 0), **Workset Projects**; tooltips and i18n (`navProjectDashboard`, `navWorksetProjects`).
- **Changes (N)** section title action (**Open in editor**, `data-open-changes-in-editor`) to open the bound Changes explorer from the sidebar.
- **Changes explorer** manual **refresh** control; explorer panel titles localized (`explorer.changesPanelTitle`, specs panel).
- Relative **timestamps** on Project Dashboard (calendar-relative dates, clock-skew clamp); zh-CN calendar wording.
- VSIX packaging check: `scripts/verify-vsix-webview.js` validates webview markers, `./index.ttf` in CSS, and font file inside the package.

### Changed

- Removed the **All Changes** tile from the project sidebar header; navigation and open-in-editor entry points replace it.
- **Project Dashboard** recent updates and **priority change** cards: names and CTAs navigate to change detail; priority row layout tuned for narrow sidebar (260px).
- **Priority card CTA** at 260px: drop `max-w-[55%]` / `truncate`; use `flex-wrap`, `min-w-[7rem]` on the name, and `shrink-0` on the button so full CTA labels wrap instead of clipping.
- Rebuild project sidebar change list from dashboard refresh payloads; wire dashboard click targets (recent updates, priority names) to change detail.
- zh-CN: **项目仪表盘** for project dashboard title; explorer and sidebar copy polish.

### Fixed

- **Auto-refresh** when changes are added/removed or updated externally: sidebar list reconciles from refresh payloads; publish explorer snapshots on sidebar merge/reload so open **Changes** panels update without stale data.
- **Codicon** icons in the webview: Vite `base: './'`, relative `url(./index.ttf)` in CSS, CSP `font-src` and font preload in webview HTML; fixes square glyph boxes in sidebar and dashboard.
- **ChangeCard** **APPLYING** lifecycle badge contrast in light theme (uses button foreground/background tokens).
- Typecheck: cast explorer snapshot changes at `publishChangesExplorerSnapshots` to stay within CI baseline.

## [0.2.5-agent-panel.7] - 2026-10-09

### Fixed

- CI: resolve ESLint `no-useless-assignment` in tasks.md reconcile helpers (`dataManager.ts`).

## [0.2.5-agent-panel.6] - 2026-10-09

### Fixed

- Detail task progress: match `changeTaskProgressPatch` by OpenSpec root + change name (project-bound `scopeId` no longer drops watcher patches); tasks-only watcher events send background `artifactInvalidated` safety net.
- Lifecycle after tasks.md: debounced single-change `getChangeStatus` when file counts cross a lifecycle boundary; empty/deleted `tasks.md` immediately publishes 0/0; ordinary checkbox edits stay CLI-free.

## [0.2.5-agent-panel.5] - 2026-10-09

### Fixed

- Detail page: `tasks.md` edits push `changeTaskProgressPatch` (counts + content) without `artifactInvalidated` / loading flash; tasks artifact reads skip CLI list/status; tasks-only watcher events no longer trigger full dashboard CLI refresh.
- V&A hints: `agentAutoSubmit` included in executor launch presentation and refreshed on settings change; labels use host-effective mode (`never` / `readOnly` / `always`).
- Optional missing artifacts log at debug instead of error.
- zh-CN: keep **Dashboard** product label; lowercase **change** consistently.
- Typecheck gate: fail on abnormal tsc exit (≥128) or missing `Found N error(s)` summary even when partial `error TS` lines exist.

## [0.2.5-agent-panel.4] - 2026-10-09

### Fixed

- Typecheck gate: fail when `tsc` exits non-zero but emits zero `error TS` lines; baseline lowered to **12**.
- zh-CN: Needs Attention filter/badge, lifecycle empty states, archive verify dialog, Proposal Why, V&A intro wording, and remaining English UI fragments.

## [0.2.5-agent-panel.3] - 2026-10-09

### Fixed

- Typecheck: narrow `changeTaskProgressPatch` messages in Change Detail; accept `readonly` change lists in task-progress patch helper.
- CI typecheck gate: `check-typecheck-baseline.sh` counts errors with `grep` (no `rg` dependency); fails loudly on missing tools or unparseable output.
- zh-CN: localized sidebar card action summaries, lifecycle labels, New Change, and Verify & Archive intro copy (slash commands unchanged).

## [0.2.5-agent-panel.2] - 2026-10-09

### Fixed

- **BLOCKER:** Removed post–`composer.createNew` `composer.openComposer` / focus calls that broke Cursor 3.21.16 Agent tabs; restored 0.2.4-agent-panel.18 launch behavior.
- Task progress: OpenSpec CLI–aligned checkbox counting (`ws2-zeta-markers` 3/8); immediate `changeTaskProgressPatch` to sidebar and detail on `tasks.md` edits; project-first sidebar no longer CLI-reloads on every dashboard refresh.
- Prefill hint at most once per activation; Verify/Archive hints follow `agentAutoSubmit`; prefill launches receipt status `prefilled` / 「已预填」.

## [0.2.5-agent-panel.1] - 2026-10-09

### Changed

- `openspec.agentAutoSubmit` now applies to VS Code Chat (`workbench.action.chat.open` with `isPartialQuery: false` to submit) as well as Cursor; prefill-only launches show a one-shot hint with a link to the setting.
- Dashboard task counts are derived from `tasks.md` parsing (CLI-aligned) for faster updates after edits; sidebar receives immediate patches on file watch.
- Localized workflow action labels in zh-CN; copy/command hints use the current change name instead of `my-change`.
- Dedupe toast uses “just launched” semantics; Agent panel button wording clarified.

### Fixed

- Cursor: best-effort focus on new composer after `composer.createNew` (see `docs/CURSOR_COMPOSER_FOCUS.md`).

## [0.2.5-agent-panel.0] - 2026-10-08

### Changed

- Workflow actions (Apply, Verify, Archive, Continue, etc.) now launch through a unified IDE Agent panel path on Cursor and VS Code instead of opening an editor-area `agent` terminal by default.
- Cursor hosts use runtime command detection with layered fallback: `composer.createNew` → `workbench.action.chat.open` + `composerMode.agent` → deeplink → clipboard.
- Added `openspec.agentAutoSubmit` (`never` / `readOnly` / `always`, default `readOnly`). Auto-send applies only when `composer.createNew` succeeds.
- Legacy `openspec.cursorLaunchMode` values `deeplink` and `chatCommand` migrate to `agentPanel`. Dashboard Ready to Verify CTA label is now **Run Verify** (action matches label).

## [0.2.3] - 2026-09-22

### Added

- P0-1: CLI discovery and first-screen recovery (diagnostic card; Retry primary; Settings / Copy Diagnostics / Docs).
- P0-2: Default executable strategy (Launch vs copy-only; do not default to agentCli on Cursor; degrade to copy with visible feedback when launch fails).
- P0-3: Change detail Tasks row Next/Copy; dependency blocked shows reason; Executor dropdown drives row/header labels (Clipboard→Copy, Cursor→Next).

### Changed

- Marketplace display name aligned to OpenSpec Workflow.

## [0.2.2] - 2026-09-08

### Fixed

- Show a lightweight dashboard with an Open Folder action when OpenSpec starts without a workspace folder.
- Keep OpenSpec commands available in empty windows and guide users to the native folder picker without starting project services.

## [0.2.1] - 2026-09-04

### Added

- Workset list, detail, and creation flows for saved multi-folder workspaces that contain the current project.
- Project switching from Workset members, with a validated path back to the original project.
- Whole-Workset opening through the saved opener, plus an optional one-time opener override that does not change the saved Workset.
- Trusted Store members in Workset detail, clearly separated from project members and available as validated planning-root targets.

### Changed

- Store and Workset actions now preserve the current project, planning root, watcher, and visible data until fresh CLI validation succeeds.
- Workset creation uses the official selector-free OpenSpec CLI flow and includes the current project as a required member.

### Fixed

- Windows OpenSpec launcher resolution now passes arguments without shell expansion, including values containing `%VAR%` patterns.

### Documentation

- Add bilingual user guides with a direct plugin-interface entry point, plus public Workset list, detail, and creation screenshots in the Marketplace READMEs.

## [0.2.0] - 2026-08-26

### Added

- Project-first sidebar navigation with fixed Changes, Specs, Worksets, and Dashboard cards.
- Workset and root/store management flows, with Worksets remaining visibly disabled when no trusted membership is available.
- Recommended Actions rail with mutually exclusive Needs Attention, Ready to Verify, and Recommended priorities, capped at three actions.
- Dashboard change lifecycle model: Planning, Ready to Apply, Applying, Ready to Verify, and Archived (first-class, read-only).
- Lifecycle status filter UI (Editor segments + Sidebar compact selector), Needs Attention orthogonal filter, sort controls, and pagination.
- Host-published `lifecycleStatus` and `changeStatusCounts` on dashboard payloads; Root-scoped view state for filters/search/sort/page size.
- Review-first archive flow: Dashboard Verify/Archive entries open the bound Verify & Archive detail, where `Review & Archive` remains interactive and resolver-gated `Archive Now` is the explicit direct path.

### Changed

- Change list processing order is filter → search → sort → paginate (status filters apply before pagination).
- User-facing status labels use the lifecycle vocabulary above (not Draft / In Progress / Merged).

### Fixed

- Archive refresh ordering, archive-scope result preservation, detail-state refresh, and duplicate refresh guards.

## [0.1.4] - 2026-05-20

### Added

- Resolve OpenSpec CLI path using the user login shell (`SHELL`), so `openspec` on `PATH` from shell profiles is found when VS Code inherits a minimal environment.
- Dashboard responsiveness improvements and search-related UX updates.
- Render inline Markdown (e.g. bold, links) in task labels within the webview.
- Retry and settings action buttons when the OpenSpec CLI is missing.
- Chinese localization for project documentation (`README.zh-CN.md`).

### Changed

- Updated OpenSpec / related dependency alignment (`update openspec`).

### Fixed

- Spawn OpenSpec CLI with shell execution on Windows to avoid `ENOENT` command errors.
- Support parsing `tasks.md` files containing Windows CRLF line endings.

## [0.1.3] - 2026-03-29

### Added

- Internationalization: English (`en`) and Chinese (`zh-cn`), `t()`-based strings across extension host and webview; i18n unit tests.
- Executor adapters: VS Code Copilot Chat (pre-filled chat), Claude Code, OpenCode.
- Superpowers skill library for Cursor, Claude Code, and OpenCode.
- Workflow state model, step indicator, dynamic action bar, and fill-chat integration in change detail views.

### Changed

- Prompts simplified to short `/opsx:<action> <change-name>` commands; change ID included consistently.
- Removed redundant dedicated “Copy /opsx:ff” and “Copy /opsx:apply” controls where workflow bar covers the flow.

### Fixed

- Specs panel: show main specs after archive; render in webview correctly.
- Spec preview panel timing; sidebar requirement tree + editor preview layout.
- Webview locale detection.
- Spec document tabs: reuse existing tab when opening the same spec again.

### Documentation

- `AGENTS.md`: i18n, adapter priority, workflow commands, CLI setup notes.

## [0.1.2] - 2026-02-22

### Added

- VS Code extension scaffold and activation when `openspec/config.yaml` is present.
- OpenSpec CLI service with retry, timeout, and integration for list/status/new/archive-style flows.
- File manager for artifacts and tasks; data cache and debounced file watcher.
- Dashboard webview: changes with progress, specs, empty states, quick actions.
- Change detail: tabs (Proposal, Specs, Design, Tasks), markdown artifact viewer with highlighting, task list with checkboxes, action bar.
- UI primitives (Button, Card, Tabs, Progress, LoadingSpinner, ErrorBoundary, Tooltip, Badge, EmptyState, ConfirmDialog).
- Unit tests for CLI service and file manager.
- Documentation: README, TESTING.md, ARCHITECTURE.md; marketplace / OVSX publish flow work.

### Configuration

- `openspec.focusSidebarViewWhenOpeningChangeDetail`
- `openspec.focusSidebarViewWhenOpeningDashboard`

### Fixed

- Workspace and bundled path resolution for extension resources.

[Unreleased]: https://github.com/RandyZ/openspec-ext/compare/v0.3.0...HEAD
[0.3.0]: https://github.com/RandyZ/openspec-ext/compare/v0.2.5...v0.3.0
[0.2.5]: https://github.com/RandyZ/openspec-ext/compare/v0.2.4...v0.2.5
[0.2.4]: https://github.com/RandyZ/openspec-ext/compare/v0.2.3...v0.2.4
[0.2.3]: https://github.com/RandyZ/openspec-ext/compare/v0.2.2...v0.2.3
[0.2.2]: https://github.com/RandyZ/openspec-ext/compare/v0.2.1...v0.2.2
[0.2.1]: https://github.com/RandyZ/openspec-ext/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/RandyZ/openspec-ext/compare/v0.1.4...v0.2.0
[0.1.4]: https://github.com/RandyZ/openspec-ext/compare/v0.1.3...v0.1.4
[0.1.3]: https://github.com/RandyZ/openspec-ext/compare/v0.1.2...v0.1.3
[0.1.2]: https://github.com/RandyZ/openspec-ext/releases/tag/v0.1.2
