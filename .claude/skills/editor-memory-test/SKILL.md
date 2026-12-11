---
name: editor-memory-test
description: "Re-run my editor memory test on macOS and update the vault and the Editors tab: Zed, WebStorm, VS Code and VS Code Insiders with 1, 5 and 10 TypeScript projects open. Use when asked to repeat or refresh the editor memory test, or to test another editor (Cursor, OpenIDEA...) the same way."
---

# Editor memory test

Memory is the macOS **footprint** of the app and every process it starts (what Activity Monitor shows), summed with `footprint -p <pid> ...`.
Take only the `Summary Footprint` line, or per-process lines when you need a breakdown; a regex matching both double-counts.

The script is `scripts/editors.py`. It prints one JSON line per measurement: tee it to a file. A run takes ~8 minutes for Zed, ~15 for VS Code and up to ~20 for WebStorm: run in the background.

## Editors (`editors.py`)

`python3 scripts/editors.py zed` (or `webstorm`, `vscode`, `insiders`); `MAX=5` stops after the 5-project step. Projects are the 10 TypeScript repos in `PROJECTS` under `$PROJECTS_DIR` (default `~/git/personal`); each must have `node_modules`. One window per project with one `.ts` file open.

- Zed uses **Zed Preview** so the user's own Zed stays untouched. Measured 90 s and 150 s after each batch, still falling at 150 s.
- WebStorm is the Toolbox install at `~/Applications/WebStorm.app`; its main process command line ends with the project path, hence the `( |$)` in the pattern. Measured 240 s and 300 s after each batch (indexing). Its heap is `-Xmx` in `~/Library/Application Support/JetBrains/WebStorm*/webstorm.vmoptions`.
- WebStorm reopens the last session's projects: quit it (`osascript -e 'tell application id "com.jetbrains.WebStorm" to quit'`) and check it starts with one window before trusting the 1-project number.
- VS Code and Insiders open each project with `code -n <dir> <file>`. Their main process also carries the arguments, hence `( |$)` again. Measured 120 s and 180 s after each batch, and once more 6 min after the last one: flat by then.
- VS Code (`vscode`) runs with all the user's extensions (46): that is what doubles its memory. Insiders (`insiders`) has only 3, so it shows bare VS Code. Say which one and how many extensions (`code --list-extensions | wc -l`).
- VS Code restores the last session's windows. Before a run, check `windowsState` in `~/Library/Application Support/Code[ - Insiders]/User/globalStorage/storage.json`, and after the first batch check there is one renderer: `ps -A -o command= | grep -c "Helper (Renderer)"`.
- Helpers are grouped by process name in `helpers_MB`; for VS Code, `Code Helper (Plugin)` is the extension host plus the TypeScript server.
- Close the editors afterwards (`osascript -e 'quit app "Visual Studio Code"'`).

## Where results go

1. **Vault**: `~/git/personal/md/personal-notes/programs_tools/editors/editors.md` → `## ram` → `### projects memory test`. A table plus bullets; date, versions and setup in the first line.
2. **Site** (hand-written, not synced): `PROJECT_MEMORY` in `src/editors/editors.ts`, one entry per run with its own `version` text and bar `color` (VS Code and Insiders share the `vscode` id). Update the comment's date and the section's lead and bullets in `EditorsPage.tsx` if the conclusion changes.
3. `pnpm test && pnpm build && pnpm lint`. Commit only when asked.

Round to 0.1 GB, say "one run each" and note any app that wasn't settled when measured.
