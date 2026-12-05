# QA: custom profile without touching global OpenSpec config

Continue / FF buttons appear only when `openspec config list --json` reports `profile: custom`. Do **not** rely on Randy's private stores or a global `openspec config set profile custom` on a shared machine.

## Isolated option (recommended)

1. Use a fixture workspace that ships project-local skills under `.cursor/skills` or the OpenSpec skills directory expected by the CLI.
2. Point VS Code **only for that window** at a dedicated CLI via `openspec.cliPath` (User or Workspace setting), or use a wrapper script in the fixture repo that sets `OPENSPEC_*` env vars if your CLI build supports profile overrides.
3. Verify in the terminal **from that workspace root**:

   ```bash
   openspec config list --json
   ```

   Expect `"profile": "custom"` before asserting Continue/FF in the dashboard or change detail.

## demo-plans / fixture-store

For store-scoped QA, use the repository's `demo-plans` or `fixture-store` examples—not `aihelp-planning-store` or other private Store IDs on Randy's machine.

## Core vs custom spot-check

| Profile | Expected primary actions |
| --- | --- |
| `core` | Propose, Apply, Archive router; no Continue/FF/Verify skill buttons |
| `custom` | Continue, FF, Verify (when resolver allows) |

The dashboard **ScopeBar** and change-detail header show `CLI · profile · skills` from readiness; lifecycle banners show configured hooks or invalid-config reasons before launch.