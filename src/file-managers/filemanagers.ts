import data from './filemanagers.json' with { type: 'json' }

// Generated from the Obsidian vault by `pnpm sync` (every `type: file-manager` note); edit the notes, not the JSON.
export type FileManager = (typeof data)[number]
export const FILE_MANAGERS = data as FileManager[]
export const FILE_MANAGER = Object.fromEntries(FILE_MANAGERS.map((f) => [f.id, f]))

// ---------- "Which one for me?" ----------
export type Os = 'mac' | 'linux' | 'windows'
export type Answers = {
  os: Os[] // every OS the app must run on
  focus: 'servers' | 'cleanup' | 'archives' | 'keyboard'
  price: 'free' | 'any'
  open: 'yes' | 'any'
}
export const isFree = (f: FileManager) => f.price === 0 || f.openSource

export type Scored = { f: FileManager; score: number; why: string[] }
export function recommend(a: Answers): Scored[] {
  const out: Scored[] = []
  for (const f of FILE_MANAGERS) {
    if (!a.os.every((o) => f.platforms.includes(o))) continue
    if (a.open === 'yes' && !f.openSource) continue
    if (a.price === 'free' && !isFree(f)) continue
    let score = 50
    const why: string[] = []
    const add = (n: number, w: string) => {
      score += n
      why.push((n > 0 ? '+ ' : '− ') + w)
    }
    const focus = { servers: ['sftp', 'SFTP built in'], cleanup: ['folderSize', 'recursive folder sizes'], archives: ['archive', 'archives as folders'], keyboard: ['dualPane', 'two panes'] } as const
    const [key, label] = focus[a.focus]
    if (f[key]) add(25, label)
    else add(-10, `no ${label}`)
    if (a.focus !== 'keyboard') {
      if (f.dualPane) add(8, 'two panes')
      else add(-8, 'one pane')
    }
    for (const [k, l] of [['sftp', 'SFTP'], ['archive', 'archives'], ['folderSize', 'folder sizes']] as const) if (k !== key && f[k]) add(4, l)
    if (!f.maintained) add(-15, 'no longer maintained')
    // On macOS the notes' own ranking already judges the apps that run there.
    if (a.os.includes('mac') && f.macos !== 'no') {
      if (f.macos === 'native') add(8, 'native macOS app')
      add(Math.round((15 - f.rank) * 1.2), `#${f.rank} in my Mac ranking`)
    }
    out.push({ f, score, why })
  }
  return out.sort((x, y) => y.score - x.score || x.f.rank - y.f.rank)
}
