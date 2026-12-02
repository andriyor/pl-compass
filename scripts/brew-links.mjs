// Refreshes scripts/setup-links.json: per Brewfile entry a link (its GitHub repo when it has one, else its official site),
// Homebrew's one-line description and, for GitHub repos, the star count.
// Run by hand after adding tools: node scripts/brew-links.mjs. Needs Homebrew and gh; `pnpm sync` only reads the saved file.
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { parseBrewfile } from './brewfile.mjs'

const brewfile = process.argv[2] ?? new URL('../../environment/mac/Brewfile', import.meta.url).pathname
const out = new URL('./setup-links.json', import.meta.url)
// Hand-set links: entries from untrusted taps, App Store apps, tools Homebrew doesn't install, and fixes.
const MANUAL = {
  spotifast: 'https://github.com/crmne/spotifast', 'ghost-complete': 'https://github.com/stanmarek/ghost-complete',
  'mas-1099568401': 'https://www.home-assistant.io/', 'mas-1596283165': 'https://lowtechguys.com/rcmd/', 'mas-1607635845': 'https://sindresorhus.com/velja',
  'mas-411643860': 'https://daisydiskapp.com/', 'mas-1470584107': 'https://sindresorhus.com/dato', 'mas-1432182561': 'https://cascadea.app/', 'mas-937984704': 'https://apps.apple.com/app/id937984704',
  uv: 'https://github.com/astral-sh/uv', rex: 'https://www.superlogical.com/rex', raycast: 'https://www.raycast.com/',
  // Official repos Homebrew doesn't list, and fixes where its homepage is wrong (Eagle is the photo organiser, not Autodesk EAGLE) or only a releases repo.
  'visual-studio-code': 'https://github.com/microsoft/vscode', ghostty: 'https://github.com/ghostty-org/ghostty', 'zed@preview': 'https://github.com/zed-industries/zed',
  iterm2: 'https://github.com/gnachman/iTerm2', 'dbeaver-community': 'https://github.com/dbeaver/dbeaver', obs: 'https://github.com/obsproject/obs-studio',
  'claude-code@latest': 'https://github.com/anthropics/claude-code', go: 'https://github.com/golang/go', eagle: 'https://eagle.cool/', obsidian: 'https://obsidian.md/',
  lookaway: 'https://lookaway.com/', 'microsoft-edge': 'https://www.microsoft.com/edge', 'google-chrome': 'https://www.google.com/chrome/',
}
const gh = (u) => {
  const m = (u ?? '').match(/github\.com\/([^/]+)\/([^/#?]+)/)
  return m ? `https://github.com/${m[1]}/${m[2].replace(/\.git$/, '')}` : null
}
// Descriptions for entries Homebrew can't describe: App Store apps, untrusted taps and tools it doesn't install.
const DESC = {
  'mas-1099568401': 'Companion app for Home Assistant', 'mas-1596283165': 'Switch apps instantly with the right ⌘ key', 'mas-1607635845': 'Pick which browser opens each link',
  'mas-411643860': 'See what fills your disk', 'mas-1470584107': 'Calendar and time zones in the menu bar', 'mas-1432182561': 'Custom CSS for Safari', 'mas-937984704': 'Keep the Mac awake',
  uv: 'Python package and project manager', rex: 'Terminal with sessions that survive, from Ghostty’s creator', raycast: 'Launcher with extensions for everything', 'google-chrome': 'Web browser from Google',
  spotifast: 'Native Spotify client', 'ghost-complete': 'Ghost-text completions in the terminal',
}
// Taps brew refuses to read until trusted; they get MANUAL links and DESC text instead.
const NO_BREW = new Set(['spotifast', 'ghost-complete'])
const items = parseBrewfile(readFileSync(brewfile, 'utf8')).flatMap((s) => s.groups.flatMap((g) => g.items))
const names = (kind) => items.filter((i) => i.kind === kind && !NO_BREW.has(i.id)).map((i) => i.id)
const info = (args) => JSON.parse(execFileSync('brew', ['info', '--json=v2', ...args], { maxBuffer: 1e8 }))
const meta = {}
for (const f of info(names('brew')).formulae) meta[f.name] = { url: gh(f.homepage) ?? gh(f.urls?.stable?.url) ?? gh(f.urls?.head?.url) ?? f.homepage, desc: f.desc }
for (const c of info(['--cask', ...names('cask')]).casks) meta[c.token] = { url: gh(c.homepage) ?? gh(c.url) ?? c.homepage, desc: c.desc }
for (const [id, url] of Object.entries(MANUAL)) meta[id] = { ...meta[id], url }
for (const [id, desc] of Object.entries(DESC)) meta[id] = { ...meta[id], desc }
// Stars from the GitHub API, as the personal account (public data only).
const token = execFileSync('gh', ['auth', 'token', '-u', 'andriyor'], { encoding: 'utf8' }).trim()
for (const m of Object.values(meta)) {
  const repo = m.url?.match(/github\.com\/([^/]+\/[^/]+)/)?.[1]
  if (!repo) continue
  const r = await fetch(`https://api.github.com/repos/${repo}`, { headers: { authorization: `Bearer ${token}` } })
  if (r.ok) m.stars = (await r.json()).stargazers_count
  else console.warn(`no stars for ${repo}: ${r.status}`)
}
const asOf = new Date().toISOString().slice(0, 10)
writeFileSync(out, JSON.stringify({ asOf, tools: Object.fromEntries(Object.entries(meta).sort()) }, null, 2) + '\n')
console.log(`wrote ${Object.keys(meta).length} entries to scripts/setup-links.json (stars as of ${asOf})`)
