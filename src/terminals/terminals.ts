import data from './terminals.json' with { type: 'json' }

// Generated from the Obsidian vault by `pnpm sync` (every `type: terminal-emulator` note); edit the notes, not the JSON.
export type Terminal = {
  id: string
  name: string
  rankMac: number | null
  stars: number | null
  lang: string
  gui: string
  engine: string
  nativeApp: boolean
  license: string
  platforms: string[]
  gpu: string
  config: string
  verdict: string
  claudeCompat: string
  repo: string
  site: string
  lastCommit: string
  lastRelease: string // YYYY-MM-DD of the latest stable release; empty when not recorded
  company: string
  platformsNote: string
  availability: string // empty when anyone can download it
  cons: string
  review: string
  features: Record<string, string>
}

export const TERMINALS = data as Terminal[]
export const TERM = Object.fromEntries(TERMINALS.map((t) => [t.id, t])) as Record<string, Terminal>
export const rankedMac = () => TERMINALS.filter((t) => t.rankMac !== null)

// The terminal engine parses escape codes and keeps the screen; the app around it draws tabs and windows.
export const ENGINES = [
  { title: 'libghostty', test: /libghostty/i, sub: 'Ghostty’s core as a library: fast, standards-heavy, embedded by newer macOS apps' },
  { title: 'alacritty_terminal', test: /alacritty_terminal/i, sub: 'Alacritty’s Rust core, reused by Warp, Zed’s terminal and GPUI apps' },
  { title: 'xterm.js', test: /xterm\.js/i, sub: 'the browser terminal from VS Code; powers Electron terminals' },
  { title: 'VTE', test: /^VTE/i, sub: 'GNOME’s widget behind most GTK terminals' },
  { title: 'Konsole / Qt', test: /konsole|qtermwidget/i, sub: 'KDE’s engine and its Qt widget' },
  { title: 'Own engine', test: /^own/i, sub: 'written from scratch: iTerm2, kitty, WezTerm, Windows Terminal, foot' },
] as const
export const engineOf = (t: Terminal) => ENGINES.findIndex((e) => e.test.test(t.engine))

// Verdicts in the notes read "meets all must-haves", "fails <x>", "check <x>" or "out".
export const verdictTone = (v: string): 'ok' | 'fail' | 'check' | '' => (/^meets/i.test(v) ? 'ok' : /^(fails|out)/i.test(v) ? 'fail' : /^check/i.test(v) ? 'check' : '')
export const level = (v: string): -1 | 0 | 1 | 2 => {
  const t = v.trim()
  if (!t) return -1
  if (t.startsWith('+-')) return 1
  if (t.startsWith('+')) return 2
  if (t.startsWith('-')) return 0
  return 1
}
export const detail = (v: string) => v.replace(/^[+-]+\s*/, '')

// Whole months since the last release when that's more than 6, else null: only stale releases are worth a warning.
export const staleMonths = (lastRelease: string, now = new Date()): number | null => {
  const d = new Date(lastRelease)
  if (!lastRelease || Number.isNaN(d.getTime())) return null
  const months = (now.getFullYear() - d.getFullYear()) * 12 + now.getMonth() - d.getMonth() - (now.getDate() < d.getDate() ? 1 : 0)
  return months > 6 ? months : null
}

// ---------- "Which one for me?" ----------
export type Os = 'mac' | 'linux' | 'windows'
export type Answers = {
  os: Os[] // every OS the terminal must run on
  focus: 'speed' | 'features' | 'agents' | 'remote' | 'ssh' | 'dropdown'
  open: 'yes' | 'any'
  electron: 'no' | 'ok'
}
export const isOpenSource = (t: Terminal) => /\b(MIT|GPL|AGPL|LGPL|Apache|BSD|MPL)\b/i.test(t.license)
// foot, Ptyxis and GNOME Console are Linux-only apps whose notes don't list platforms.
export const platformsOf = (t: Terminal) => (t.platforms.length ? t.platforms : ['linux'])
const has = (t: Terminal, k: string) => !!t.features[k] && level(t.features[k]) > 0

export type Scored = { t: Terminal; score: number; why: string[] }
export function recommend(a: Answers): Scored[] {
  const out: Scored[] = []
  for (const t of TERMINALS) {
    if (!a.os.every((o) => platformsOf(t).includes(o))) continue
    if (a.open === 'yes' && !isOpenSource(t)) continue
    if (a.electron === 'no' && !t.nativeApp) continue
    let score = 50
    const why: string[] = []
    const add = (n: number, w: string) => {
      score += n
      why.push((n > 0 ? '+ ' : '− ') + w)
    }
    const basics = ['tabs', 'split_tabs', 'search'] as const
    const basic = (k: (typeof basics)[number]) => level(t.features[k] ?? '')
    if (a.focus === 'speed') {
      if (t.gpu) add(15, 'GPU rendering')
      if (!t.nativeApp) add(-20, 'Electron, heavier')
      else add(5, 'native app')
    }
    if (a.focus === 'features' || a.focus === 'agents') {
      for (const k of basics) {
        const lv = basic(k)
        const name = { tabs: 'tabs', split_tabs: 'splits', search: 'search' }[k]
        if (lv === 2) add(a.focus === 'features' ? 8 : 4, `${name} built in`)
        else if (lv === 1) add(a.focus === 'features' ? 4 : 2, `${name} partly`)
        else if (lv === 0) add(-8, `no ${name}`)
      }
    }
    if (a.focus === 'features') for (const k of ['context_menu', 'icon_support', 'notifications']) if (has(t, k)) add(2, k.replace('_', ' '))
    if (a.focus === 'agents') {
      if (has(t, 'agent_status')) add(25, 'agent status out of the box')
      if (has(t, 'notifications')) add(12, 'notifications when a program needs you')
      if (has(t, 'multiplexer')) add(5, 'persistent sessions')
    }
    if (a.focus === 'remote') {
      if (has(t, 'multiplexer')) add(25, 'sessions survive closing the app')
      if (has(t, 'remote')) add(15, 'remote devices built in')
      if (has(t, 'cli')) add(5, 'CLI for every action')
    }
    if (a.focus === 'ssh') {
      // "+-" in the notes means partial (e.g. Rex: saved hosts from the CLI only, no SFTP): half credit.
      const lv = level(t.features.ssh_manager ?? '')
      if (lv === 2) add(30, 'saved SSH hosts')
      else if (lv === 1) add(15, 'saved SSH hosts, partly')
    }
    if (a.focus === 'dropdown' && has(t, 'dropdown')) add(35, 'drop-down on a hotkey')
    if (a.focus !== 'features' && a.focus !== 'agents') for (const k of basics) if (basic(k) === 2) add(2, `${{ tabs: 'tabs', split_tabs: 'splits', search: 'search' }[k]} built in`)
    const mac = a.os.includes('mac')
    if (mac && t.rankMac !== null) {
      if (/^out/i.test(t.verdict)) add(-10, 'ruled out in the macOS ranking')
      else add(Math.round((14 - t.rankMac) * 1.5), `#${t.rankMac} in the macOS ranking`)
    }
    // On macOS the notes' own ranking already judges the ranked terminals; stars only separate the unranked ones,
    // so a closed app with no public repo (Rex) isn't penalised for having no stars.
    const ranked = mac && t.rankMac !== null
    if (t.stars && !ranked) add(Math.round(Math.log10(t.stars) * 2), `${t.stars >= 1000 ? Math.round(t.stars / 100) / 10 + 'k' : t.stars} stars`)
    out.push({ t, score, why })
  }
  return out.sort((x, y) => y.score - x.score || (y.t.stars ?? 0) - (x.t.stars ?? 0))
}
