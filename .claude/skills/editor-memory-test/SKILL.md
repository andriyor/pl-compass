---
name: editor-memory-test
description: "Re-run my editor memory test on macOS and update the vault and the Editors tab: Zed vs WebStorm with 1, 5 and 10 TypeScript projects open. Use when asked to repeat or refresh the editor memory test, or to test another editor (VS Code, Cursor...) the same way."
---

# Editor memory test

Memory is the macOS **footprint** of the app and every process it starts (what Activity Monitor shows), summed with `footprint -p <pid> ...`.
Take only the `Summary Footprint` line, or per-process lines when you need a breakdown; a regex matching both double-counts.

The script is `scripts/editors.py`. It prints one JSON line per measurement: tee it to a file. A run takes ~8 minutes for Zed and up to ~17 for WebStorm: run in the background.

## Editors (`editors.py`)

`python3 scripts/editors.py zed` or `... webstorm`; `MAX=5` stops after the 5-project step. Projects are the 10 TypeScript repos in `PROJECTS` under `$PROJECTS_DIR` (default `~/git/personal`); each must have `node_modules`. One window per project with one `.ts` file open.

- Zed uses **Zed Preview** so the user's own Zed stays untouched. Measured 90 s and 150 s after each batch, still falling at 150 s.
- WebStorm is the Toolbox install at `~/Applications/WebStorm.app`; its main process command line ends with the project path, hence the `( |$)` in the pattern. Measured 240 s and 300 s after each batch (indexing). Its heap is `-Xmx` in `~/Library/Application Support/JetBrains/WebStorm*/webstorm.vmoptions`.
- WebStorm reopens the last session's projects: quit it (`osascript -e 'tell application id "com.jetbrains.WebStorm" to quit'`) and check it starts with one window before trusting the 1-project number.
- Close the editors afterwards.

## Where results go

1. **Vault**: `~/git/personal/md/personal-notes/programs_tools/editors/editors.md` → `## ram` → `### projects memory test`. A table plus bullets; date, versions and setup in the first line.
2. **Site** (hand-written, not synced): `PROJECT_MEMORY` in `src/editors/editors.ts`. Update the comment's date and the section text in `EditorsPage.tsx` if the conclusion changes.
3. `pnpm test && pnpm build && pnpm lint`. Commit only when asked.

Round to 0.1 GB, say "one run each" and note any app that wasn't settled when measured.
