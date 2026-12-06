import data from './guis.json' with { type: 'json' }
import type { LangId } from '../languages/languages.ts'

// Generated from the Obsidian vault by `pnpm sync`; edit the notes, not the JSON.
export type Gui = {
  id: string
  name: string
  lang: LangId
  verdict: string
  repo: string
  stars: number | null // null where the main repo isn't on GitHub (Qt, GTK, PySide6, Tkinter)
  starsAsOf: string
  lastPush: string
  year: number | null
  ui: string
  renderer: string
  style: string
  platforms: string
  writtenIn: string
  features: { mobile: string; web: string }
}

export const GUIS = data as Gui[]
export const GUI = Object.fromEntries(GUIS.map((g) => [g.id, g])) as Record<string, Gui>

export const GUI_GROUPS: { title: string; langs: LangId[] }[] = [
  { title: 'Rust', langs: ['rust'] },
  { title: 'Python', langs: ['python'] },
  { title: 'JavaScript / TypeScript', langs: ['js', 'ts'] },
  { title: 'Go', langs: ['go'] },
  { title: 'C / C++', langs: ['c', 'cpp'] },
  { title: '.NET', langs: ['csharp'] },
  { title: 'JVM', langs: ['kotlin', 'java'] },
  { title: 'Dart', langs: ['dart'] },
]
export const groupIds = (title: string) => GUIS.filter((g) => GUI_GROUPS.find((x) => x.title === title)?.langs.includes(g.lang)).map((g) => g.id)

// How a library puts pixels on screen; the order goes from "ships a whole browser" to "text in a terminal".
export const DRAWS = [
  { title: 'Bundles a browser', sub: 'ships Chromium: heavy (~100 MB+), identical everywhere' },
  { title: 'System webview', sub: 'uses the OS browser engine: apps of a few MB' },
  { title: 'Runs in a browser', sub: 'a web app, optionally shown in a window' },
  { title: 'Native widgets', sub: 'real OS controls: looks native on each platform' },
  { title: 'Classic toolkits', sub: 'Qt, GTK, Tk: mature widget sets with a native-ish look' },
  { title: 'Own renderer', sub: 'draws every pixel itself: the same look everywhere' },
  { title: 'Immediate mode', sub: 'redraws each frame from code: tools, games, debug UIs' },
  { title: 'Terminal', sub: 'text UIs in the terminal' },
] as const
const TOOLKIT = /^(qt|gtk|tk|tkinter)\b/i
export function draws(g: Gui): number {
  const r = g.renderer.toLowerCase()
  if (r.startsWith('terminal')) return 7
  if ((r.includes('chromium') || r.includes('cef')) && !r.startsWith('system webview')) return 0
  if (r.startsWith('system webview')) return 1
  if (r.startsWith('browser')) return 2
  if (r.startsWith('native')) return 3
  if (TOOLKIT.test(g.renderer) || g.id === 'qt' || g.id === 'gtk') return 4
  if (g.style.toLowerCase().startsWith('immediate')) return 6
  return 5
}

// Where it runs: 2 = yes, 1 = partly or possible, 0 = no.
export const TARGETS = ['Windows', 'macOS', 'Linux', 'Mobile', 'Web', 'Embedded'] as const
export type Target = (typeof TARGETS)[number]
const sign = (v: string): 0 | 1 | 2 => (v.startsWith('+-') ? 1 : v.startsWith('+') ? 2 : 0)
export function targets(g: Gui): Record<Target, 0 | 1 | 2> {
  const p = g.platforms
  const [main, extra = ''] = p.split('(')
  const os = (name: string): 0 | 1 | 2 => (/anywhere|any terminal/i.test(p) ? 2 : main.includes(name) ? 2 : extra.includes(name) ? 1 : 0)
  return {
    Windows: os('Windows'),
    macOS: os('macOS'),
    Linux: os('Linux'),
    Mobile: sign(g.features.mobile),
    Web: /^browser/i.test(p) ? 2 : sign(g.features.web),
    Embedded: /embedded|microcontroller/i.test(p) ? 2 : 0,
  }
}
