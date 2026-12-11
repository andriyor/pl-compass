import data from './browsers.json' with { type: 'json' }
import tabData from './tabmanagers.json' with { type: 'json' }

// Generated from the Obsidian vault by `pnpm sync` (every `type: browser` and `type: tab-manager` note); edit the notes, not the JSON.
export type Browser = Omit<(typeof data)[number], 'features'> & { features: Record<string, string> }
export const BROWSERS = data as Browser[]
export const BROWSER = Object.fromEntries(BROWSERS.map((b) => [b.id, b])) as Record<string, Browser>
export type TabManager = (typeof tabData)[number]
export const TAB_MANAGERS = tabData as TabManager[]

// The engine draws the page; nearly every browser is a shell around one of three.
export const ENGINES = [
  { title: 'Blink', sub: 'Chromium’s engine: Chrome, Edge and most new browsers' },
  { title: 'Gecko', sub: 'Mozilla’s engine: Firefox and its forks' },
  { title: 'WebKit', sub: 'Apple’s engine: Safari, and every browser on iOS' },
  { title: 'Servo', sub: 'the Rust engine Mozilla started, now independent' },
  { title: 'Electron', sub: 'a browser UI on top of Electron’s bundled Chromium' },
  { title: '', sub: 'engine not recorded in the note yet' },
] as const

export const FEATURES = [
  ['vertical_tabs', 'Vertical tabs'],
  ['vertical_tabs_pinned', 'Pinned in sidebar'],
  ['nested_tabs', 'Nested tabs'],
  ['pins_across_spaces', 'Pins across spaces'],
  ['workspaces', 'Workspaces'],
  ['profiles', 'Profiles'],
  ['command_palette', 'Command palette'],
  ['memory_saver', 'Memory saver'],
] as const

// My own test, 2026-12-11 on a 32 GB Mac: 200 Wikipedia articles, memory as the macOS footprint (what Activity Monitor shows).
// Edge, Chrome and Firefox ran in a fresh profile; Safari in my own, emptied first. "after restart" is measured 3 minutes after reopening.
// Safari's 200-tab figure is rounded to the GB by `footprint`.
export const MEMORY = [
  { id: 'edge', name: 'Edge', version: 'Dev 160', empty: 0.2, loaded: 7.8, restored: 1.0, loadedOnRestore: 21 },
  { id: 'chrome', name: 'Chrome', version: '159', empty: 0.4, loaded: 7.8, restored: 1.0, loadedOnRestore: 21 },
  { id: 'firefox', name: 'Firefox', version: '162', empty: 1.0, loaded: 4.0, restored: 0.7, loadedOnRestore: 1 },
  { id: 'safari', name: 'Safari', version: '27.2', empty: 0.1, loaded: 13, restored: 0.3, loadedOnRestore: 1 },
] as const
export const MEMORY_TABS = 200

// Only browsers that record at least one tab feature go in the matrix.
export const withTabFeatures = () => BROWSERS.filter((b) => FEATURES.some(([k]) => b.features[k] != null))

// ---------- "Which one for me?" ----------
export type Os = 'mac' | 'linux' | 'windows'
export type Answers = {
  os: Os[] // every desktop OS the browser must run on
  phone: 'any' | 'android' | 'ios' // the same browser on the phone, for sync
  focus: 'tabs' | 'memory' | 'open'
  engine: 'any' | 'Blink' | 'other' // Blink keeps the Chrome Web Store extensions
  open: 'yes' | 'any'
}
const mark = (v = '') => (v.startsWith('+-') || v.startsWith('-+') ? 1 : v.startsWith('+') ? 2 : v.startsWith('-') ? 0 : -1)
const TAB_KEYS = ['vertical_tabs', 'vertical_tabs_pinned', 'nested_tabs', 'pins_across_spaces', 'workspaces'] as const

export type Scored = { b: Browser; score: number; why: string[] }
export function recommend(a: Answers): Scored[] {
  const out: Scored[] = []
  for (const b of BROWSERS) {
    if (b.discontinued) continue // shut down or shutting down: never a recommendation
    if (!a.os.every((o) => b.platforms.includes(o))) continue
    if (a.phone !== 'any' && !b.platforms.includes(a.phone)) continue
    if (a.engine === 'Blink' && b.engine !== 'Blink') continue
    if (a.engine === 'other' && (b.engine === 'Blink' || b.engine === '' || b.engine === 'Electron')) continue
    const open = mark(b.openSource)
    if (a.open === 'yes' && open !== 2) continue
    let score = 50
    const why: string[] = []
    const add = (n: number, w: string) => {
      score += n
      why.push((n > 0 ? '+ ' : '− ') + w)
    }
    const tabWeight = a.focus === 'tabs' ? 8 : 3
    for (const k of TAB_KEYS) {
      const label = FEATURES.find(([f]) => f === k)![1].toLowerCase()
      const m = mark(b.features[k])
      if (m === 2) add(tabWeight, label)
      else if (m === 1) add(Math.round(tabWeight / 2), `${label}, partly`)
      else if (m === 0 && a.focus === 'tabs') add(-4, `no ${label}`)
    }
    const test = MEMORY.find((m) => m.id === b.id)
    if (a.focus === 'memory') {
      if (mark(b.features.memory_saver) === 2) add(12, 'puts idle tabs to sleep')
      if (test) add(test.loadedOnRestore === 1 ? 14 : 6, test.loadedOnRestore === 1 ? 'loads only the open tab after a restart' : `restores 200 tabs in ${test.restored} GB`)
    } else if (mark(b.features.memory_saver) === 2) add(3, 'memory saver')
    if (open === 2) add(a.focus === 'open' ? 25 : 4, 'open source')
    else if (open === 1) add(a.focus === 'open' ? 10 : 2, 'partly open source')
    else if (a.focus === 'open') add(-10, 'closed source')
    // The notes' own ranking judges everything the properties don't record.
    if (b.rank <= 20) add(Math.round((21 - b.rank) * 1.2), `#${b.rank} in my ranking`)
    out.push({ b, score, why })
  }
  return out.sort((x, y) => y.score - x.score || x.b.rank - y.b.rank)
}
