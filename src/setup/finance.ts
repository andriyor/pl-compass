import data from './financeapps.json' with { type: 'json' }

// Generated from the Obsidian vault by `pnpm sync` (every `type: finance-app` note); edit the notes, not the JSON.
export type App = (typeof data)[number]
export const APPS = data as App[]
export const BY_ID = Object.fromEntries(APPS.map((a) => [a.id, a]))

// ---------- "Which one for me?" ----------
export type Answers = {
  monobank: 'direct' | 'auto' | 'any' // built-in sync only, a self-hosted bridge is fine too, or CSV/manual is fine
  phone: 'iphone' | 'android' | 'any'
  hosting: 'hosted' | 'self' | 'any'
  focus: 'budget' | 'goals' | 'currency' | 'ai'
  open: 'yes' | 'any'
  russian: 'exclude' | 'any' // exclude drops only apps known to be Russian; unchecked ones stay
}

const nativeIos = (a: App) => ['official', 'third-party', 'testflight'].includes(a.ios)
const FEATURES = {
  budget: [(a: App) => a.monthlyBudget === 'category', 'monthly budget per category'],
  goals: [(a: App) => a.goals === 'yes', 'savings goals'],
  currency: [(a: App) => a.currency === 'quick' || a.currency === 'settings', 'switches display currency'],
  ai: [(a: App) => a.mcp, 'MCP or API'],
} as const

export type Scored = { a: App; score: number; why: string[] }
export function recommend(q: Answers): Scored[] {
  const out: Scored[] = []
  for (const a of APPS) {
    if (q.monobank === 'direct' && a.monobank !== 'direct') continue
    if (q.monobank === 'auto' && a.monobank !== 'direct' && a.monobank !== 'bridge') continue
    if (q.phone === 'iphone' && !nativeIos(a) && a.ios !== 'web only') continue
    if (q.phone === 'android' && !a.platforms.includes('android') && !a.platforms.includes('web')) continue
    if (q.hosting === 'hosted' && a.selfHost) continue
    if (q.hosting === 'self' && !a.selfHost) continue
    if (q.open === 'yes' && !a.openSource) continue
    if (q.russian === 'exclude' && a.russian === true) continue
    let score = 50
    const why: string[] = []
    const add = (n: number, w: string) => {
      score += n
      why.push((n > 0 ? '+ ' : '− ') + w)
    }
    if (a.monobank === 'direct') add(15, 'monobank sync built in')
    else if (a.monobank === 'bridge') add(8, 'monobank through a self-hosted bridge')
    else if (a.monobank === 'csv') add(2, 'monobank CSV import')
    if (q.phone === 'iphone' && !nativeIos(a)) add(-12, 'no native iPhone app, web only')
    if (q.phone === 'android' && !a.platforms.includes('android')) add(-12, 'no Android app, web only')
    const [has, label] = FEATURES[q.focus]
    if (has(a)) add(25, label)
    else add(-10, `no ${label}`)
    for (const [k, [h, l]] of Object.entries(FEATURES)) if (k !== q.focus && h(a)) add(4, l)
    add(a.rank * 2, `${a.rank}/10 in my ranking`)
    out.push({ a, score, why })
  }
  return out.sort((x, y) => y.score - x.score || y.a.rank - x.a.rank)
}
