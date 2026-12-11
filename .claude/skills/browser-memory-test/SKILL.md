---
name: browser-memory-test
description: "Re-run my browser memory test on macOS and update the vault and the Browsers tab: 1 empty tab, 200 tabs loaded, the same 200 after a restart, for Edge, Chrome, Firefox and Safari. Use when asked to repeat or refresh the browser memory test, or to test another browser the same way."
---

# Browser memory test

Memory is the macOS **footprint** of the app and every process it starts (what Activity Monitor shows), summed with `footprint -p <pid> ...`.
Take only the `Summary Footprint` line, or per-process lines when you need a breakdown; a regex matching both double-counts.

Scripts are in `scripts/`. Throwaway profiles go to `$MEMTEST_DIR` (default `$TMPDIR/memtest`); delete it afterwards. Each script prints one JSON line per measurement: tee it to a file. A full run takes ~10 minutes per browser: run in the background.

## Browsers (`chromium.py`, `firefox.mjs`, `safari.py`)

Scenario: A = 1 empty tab, B = 200 `Special:Random` Wikipedia tabs loaded (measured +90 s and +150 s), C = quit, reopen with the last session (measured +20, +60, +180 s; the site uses +180 s).

- **Edge / Chrome:** `BROWSER="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" PROFILE=$MEMTEST_DIR/chrome python3 scripts/chromium.py 200`. Default is Edge Dev. Uses CDP `PUT /json/new`. Port 9447 (9335 clashed with another Chrome). SIGTERM saves the session.
- **Firefox:** `node scripts/firefox.mjs 200`. WebDriver BiDi on `--remote-debugging-port`. BiDi `browser.close` and SIGTERM both lose the session, so the script waits ~16 s for `sessionstore-backups/recovery.jsonlz4` and restarts from it. `user.js` turns off auto-update: Firefox once updated itself mid-run and the pid vanished; find the main pid with `pgrep -f "MacOS/firefox -profile <PROFILE>"`.
- **Safari:** `python3 scripts/safari.py 200`. No separate profile is possible: it runs in the user's own Safari, so **ask before closing their windows** (quit returns "User canceled" while their tabs are open). Tabs opened in the background don't load, so each new tab is made current. Safari restores its session on launch by itself. `footprint` rounds the 200-tab total to whole GB.

Chromium loads ~20 tabs on restore; Firefox and Safari load only the selected one.

## Where results go

1. **Vault**: `~/git/personal/md/personal-notes/programs_tools/browsers/browsers.md` → `## ram` → `### tab restore memory test`. A table plus bullets; date, versions and setup in the first line.
2. **Site** (hand-written, not synced): `MEMORY` in `src/browsers/browsers.ts`. Update the comment's date and the section text in `BrowsersPage.tsx` if the conclusion changes.
3. `pnpm test && pnpm build && pnpm lint`. Commit only when asked.

Round to 0.1 GB, say "one run each" and note any app that wasn't settled when measured.
