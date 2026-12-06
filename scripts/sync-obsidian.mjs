// Reads the Obsidian config backup (environment repo) and the vault's plugin manifests into src/setup/obsidian-setup.json.
// Usage: pnpm sync — the paths below assume pl-compass, environment and md sit side by side.
import { readFileSync, writeFileSync } from 'node:fs'

const env = new URL('../../environment/obsidian', import.meta.url)
const plugins = new URL('../../md/.obsidian/plugins', import.meta.url)
const json = (url) => JSON.parse(readFileSync(url, 'utf8'))

// Only plugins in daily use, grouped by job; enabled but unused ones are left off.
const GROUPS = [
  { title: 'Finding things', ids: ['darlal-switcher-plus', 'editor-breadcrumbs', 'waypoint'] },
  { title: 'Tasks and calendar', ids: ['obsidian-tasks-plugin', 'big-calendar', 'calendar-plus', 'tasks-calendar-wrapper'] },
  { title: 'Capture and templates', ids: ['quickadd', 'templater-obsidian'] },
  { title: 'Tracking', ids: ['life-tracker', 'view-count', 'obsidian-vault-statistics-plugin'] },
  { title: 'Tabs and workspace', ids: ['mononote', 'tab-limit', 'new-tab-default-page', 'lock-drag-and-drop'] },
  { title: 'Vault upkeep', ids: ['obsidian-git', 'obsidian42-brat', 'show-hidden-files'] },
  { title: 'Look and commands', ids: ['obsidian-style-settings', 'obsidian-icon-folder', 'cmdr'] },
  { title: 'Drawing and maths', ids: ['obsidian-excalidraw-plugin', 'numerals'] },
]
// My own plugins: shown as such, with their repo (plugin id → repo URL).
const MINE = {}
const CORE = { 'file-explorer': 'Files', 'global-search': 'Search', switcher: 'Quick switcher', graph: 'Graph view', backlink: 'Backlinks', canvas: 'Canvas', 'outgoing-link': 'Outgoing links',
  'tag-pane': 'Tags', 'page-preview': 'Page preview', 'daily-notes': 'Daily notes', templates: 'Templates', 'note-composer': 'Note composer', 'command-palette': 'Command palette',
  'slash-command': 'Slash commands', 'editor-status': 'Editing status', bookmarks: 'Bookmarks', outline: 'Outline', 'word-count': 'Word count', slides: 'Slides', 'file-recovery': 'File recovery',
  sync: 'Sync', bases: 'Bases', properties: 'Properties view', publish: 'Publish', workspaces: 'Workspaces', webviewer: 'Web viewer' }
// Hotkey command ids → what they do; unbound ones are skipped.
const COMMANDS = { 'darlal-switcher-plus:switcher-plus:open': 'Open a note (Switcher++)', 'darlal-switcher-plus:switcher-plus:open-commands': 'Command palette (Switcher++)',
  'darlal-switcher-plus:switcher-plus:open-headings': 'Jump to a heading', 'darlal-switcher-plus:switcher-plus:open-symbols-active': 'Jump to a symbol in this note',
  'editor:set-heading-1': 'Heading 1', 'editor:set-heading-2': 'Heading 2', 'editor:set-heading-3': 'Heading 3', 'editor:swap-line-up': 'Move line up', 'editor:swap-line-down': 'Move line down' }
const KEY = { Mod: '⌘', Ctrl: '⌃', Alt: '⌥', Shift: '⇧', ArrowUp: '↑', ArrowDown: '↓' }

const enabled = new Set(json(new URL('community-plugins.json', env)))
const groups = GROUPS.map((g) => ({
  title: g.title,
  plugins: g.ids.map((id) => {
    if (!enabled.has(id)) throw new Error(`${id} is listed on the page but not enabled in community-plugins.json`)
    const m = json(new URL(`${id}/manifest.json`, plugins))
    return { id, name: m.name, author: MINE[id] ? 'me' : m.author, description: m.description, url: MINE[id] ?? `https://obsidian.md/plugins?id=${id}` }
  }),
}))
const core = Object.entries(json(new URL('core-plugins.json', env))).filter(([, on]) => on).map(([id]) => CORE[id] ?? id)
const a = json(new URL('appearance.json', env))
const hotkeys = Object.entries(json(new URL('hotkeys.json', env)))
  .filter(([id, keys]) => keys.length && COMMANDS[id])
  .map(([id, [k]]) => ({ label: COMMANDS[id], keys: [...k.modifiers.map((m) => KEY[m] ?? m), KEY[k.key] ?? k.key] }))
const out = {
  appearance: { theme: a.cssTheme, mode: a.theme === 'moonstone' ? 'light' : 'dark', accent: a.accentColor, fonts: a.textFontFamily.split(',').map((f) => f.trim()), size: a.baseFontSize },
  groups,
  core,
  hotkeys,
}
writeFileSync(new URL('../src/setup/obsidian-setup.json', import.meta.url), JSON.stringify(out, null, 2) + '\n')
console.log(`wrote ${groups.flatMap((g) => g.plugins).length} plugins, ${core.length} core plugins and ${hotkeys.length} hotkeys to src/setup/obsidian-setup.json`)
