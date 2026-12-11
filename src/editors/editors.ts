import data from './editors.json' with { type: 'json' }

// Generated from the Obsidian vault by `pnpm sync` (every `type: editor` note); edit the notes, not the JSON.
export type Editor = {
  id: string
  name: string
  rank: number | null
  stars: number | null
  lang: string
  native: string
  terminalEngine: string
  platforms: string[]
  openSource: boolean
  archived: boolean
  paid: string
  ai: string
  requireLogin: string
  kind: string // ide, code editor, text editor or ai editor
  company: string
  repo: string
  site: string
  lastUpdate: string
  year: number | null
  yearApprox: boolean
  ended: number | null
  features: Record<string, string>
}

export const EDITORS = data as Editor[]
export const EDITOR = Object.fromEntries(EDITORS.map((e) => [e.id, e])) as Record<string, Editor>
export const ranked = () => EDITORS.filter((e) => e.rank !== null && !e.archived)

// Feature values follow the vault's convention: "+" yes, "+-" partly, "-" no, "via plugin" partly; other text is a note.
export const level = (v: string): -1 | 0 | 1 | 2 | 3 => {
  const t = v.trim().toLowerCase()
  if (!t) return -1
  if (t.startsWith('+-')) return 1
  if (t.startsWith('+')) return 2
  if (t.startsWith('-')) return 0
  if (t.startsWith('via ')) return 1
  return 3
}
export const detail = (v: string) => v.replace(/^[+-]+\s*/, '')

// How it is built, from the `native` property.
// My own test, 2026-12-11 on a 32 GB Mac: 1, 5 and 10 TypeScript projects, each in its own window with one .ts file open.
// Memory is the macOS footprint (what Activity Monitor shows) of the editor and every process it starts. One run each.
export const PROJECT_MEMORY = [
  { id: 'zed', version: 'Preview 1.32', color: '#86b6ef', gb: [1.4, 6.1, 10.9] },
  { id: 'jetbrains-webstorm', version: '2026.3', color: '#e3a857', gb: [3.6, 7.0, 12.0] },
  { id: 'vscode', version: '1.150, my 46 extensions', color: '#c98ad6', gb: [3.5, 11.4, 20.8] },
  { id: 'vscode', version: 'Insiders 1.151, 3 extensions', color: '#8fc9a0', gb: [1.3, 5.0, 9.9] },
] as const
export const PROJECT_COUNTS = [1, 5, 10] as const

export const BUILT = [
  { key: 'electron', title: 'Electron', sub: 'a bundled browser: huge plugin ecosystems, more memory' },
  { key: 'tauri webview', title: 'System webview', sub: 'Tauri: a native core with the OS’s own browser view for the UI, no bundled browser' },
  { key: 'cross native', title: 'Cross-platform native', sub: 'one native codebase (Rust, Java, C++) on every OS' },
  { key: 'platform native', title: 'Platform native', sub: 'built for one OS’s own toolkit: light and at home there' },
] as const
export const built = (e: Editor) => BUILT.findIndex((b) => e.native.includes(b.key))

// Feature groups mirror the views in editors.base.
export const GROUPS: { title: string; keys: string[] }[] = [
  { title: 'Features', keys: ['code_completion', 'lsp', 'plugins', 'debugging', 'testing', 'terminal', 'http_client', 'database', 'local_history', 'search', 'search_uncommitted', 'sticky_scroll', 'drag_drop_file', 'paste_file', 'tree_file_size', 'html_preview', 'svg_preview', 'python'] },
  { title: 'Git', keys: ['vcs', 'git_diff', 'git_side_by_side', 'git_image_diff', 'git_history', 'git_selection_history', 'git_stash_file', 'git_submodules', 'git_worktree', 'git_restore_tabs_on_branch', 'git_preserve_open_files', 'github_integration', 'github_actions', 'merge_tool', 'merge_conflict_tree', 'merge_on_startup'] },
  { title: 'JS / TS', keys: ['eslint', 'eslint_rule_link', 'find_reference', 'ts_show_usage', 'ts_auto_import_paste', 'js_inline_variable', 'react_rename_state', 'format_changed', 'code_quality', 'coverage_lines', 'coverage_total'] },
  { title: 'Markdown', keys: ['md_preview', 'md_preview_auto_open', 'md_checkbox', 'md_alert', 'md_go_to_reference'] },
]
const LABEL: Record<string, string> = { lsp: 'LSP', http_client: 'HTTP client', svg_preview: 'SVG preview', html_preview: 'HTML preview', vcs: 'Version control', github_integration: 'GitHub integration', github_actions: 'GitHub Actions', eslint: 'ESLint', eslint_rule_link: 'ESLint rule links', ts_show_usage: 'TS show usages', ts_auto_import_paste: 'TS auto-import on paste', js_inline_variable: 'JS inline variable', md_preview: 'Markdown preview', md_preview_auto_open: 'Preview opens automatically', md_checkbox: 'Checkboxes', md_alert: 'Alerts (> [!NOTE])', md_go_to_reference: 'Go to reference' }
export const label = (k: string) => LABEL[k] ?? (k.charAt(0).toUpperCase() + k.slice(1)).replace(/_/g, ' ').replace(/^Git /, 'Git: ').replace(/^Merge /, 'Merge: ').replace(/^Md /, '')

// ---------- "Which one for me?" ----------
export type Os = 'mac' | 'linux' | 'windows'
export type Answers = {
  os: Os[] // every OS the editor must run on
  focus: 'typescript' | 'ide' | 'light' | 'ai' | 'text'
  forced: 'no' | 'any' // "no": nothing that requires an account or is built around AI
  open: 'yes' | 'any'
  price: 'free' | 'any'
}
export type Scored = { e: Editor; score: number; why: string[] }
const yes = (v: string) => v.trim().startsWith('+')
// Free means no price recorded, "-", or a free tier ("free tier, Pro 20$ month").
export const isFree = (e: Editor) => !e.paid || e.paid === '-' || /^free/i.test(e.paid)
const isNative = (e: Editor) => e.native.includes('native')

export function recommend(a: Answers): Scored[] {
  const out: Scored[] = []
  for (const e of EDITORS) {
    if (e.archived || e.rank === null) continue
    if (!a.os.every((o) => e.platforms.includes(o))) continue
    if (a.forced === 'no' && (yes(e.requireLogin) || e.kind === 'ai editor')) continue
    if (a.open === 'yes' && !e.openSource) continue
    if (a.price === 'free' && !isFree(e)) continue
    let score = 50
    const why: string[] = []
    const add = (n: number, w: string) => {
      score += n
      why.push((n > 0 ? '+ ' : '− ') + w)
    }
    // The notes rank editors for day-to-day TypeScript and Markdown; that ranking leads for that focus and nudges the others.
    add(Math.round((29 - e.rank) * (a.focus === 'typescript' ? 2 : 0.6)), `#${e.rank} in our ranking`)
    const f = (k: string) => level(e.features[k] ?? '')
    if (a.focus === 'ide') {
      if (e.kind === 'ide') add(30, 'a full IDE')
      for (const [k, w] of [['debugging', 'debugger'], ['testing', 'test runner'], ['database', 'database tools'], ['http_client', 'HTTP client']] as const) if (f(k) === 2) add(5, `${w} built in`)
      if (e.kind === 'text editor') add(-15, 'a plain text editor')
    }
    if (a.focus === 'light') {
      if (isNative(e)) add(15, 'native app')
      if (e.native.includes('electron')) add(-20, 'Electron, heavier')
      if (e.kind === 'text editor') add(8, 'small and simple')
      if (e.kind === 'ide') add(-12, 'a full IDE, heavier')
    }
    if (a.focus === 'ai') {
      if (yes(e.ai)) add(25, 'AI built in')
      if (e.kind === 'ai editor') add(25, 'built around AI agents')
    }
    if (a.focus === 'text') {
      if (e.kind === 'text editor') add(30, 'a focused text editor')
      else if (e.kind === 'code editor') add(10, 'a light code editor')
      else add(-15, `${e.kind === 'ide' ? 'a full IDE' : 'built around AI'}, more than you need`)
      if (isNative(e)) add(5, 'native app')
    }
    // For the TypeScript focus the notes' ranking is the answer, so stars don't reorder it.
    if (e.stars && a.focus !== 'typescript') add(Math.round(Math.log10(e.stars) * 2), `${e.stars >= 1000 ? Math.round(e.stars / 100) / 10 + 'k' : e.stars} stars`)
    out.push({ e, score, why })
  }
  return out.sort((x, y) => y.score - x.score || (x.e.rank ?? 99) - (y.e.rank ?? 99))
}
