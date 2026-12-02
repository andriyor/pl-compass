// Refreshes scripts/setup-links.json: a link per Brewfile entry, its GitHub repo when it has one, else its official site.
// Run by hand after adding tools: node scripts/brew-links.mjs. Needs Homebrew; `pnpm sync` only reads the saved file.
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { parseBrewfile } from './brewfile.mjs'

const brewfile = process.argv[2] ?? new URL('../../environment/mac/Brewfile', import.meta.url).pathname
const out = new URL('./setup-links.json', import.meta.url)
// Hand-set links: entries from untrusted taps (brew refuses to read them), App Store apps and tools Homebrew doesn't install.
const MANUAL = {
  spotifast: 'https://github.com/crmne/spotifast', 'ghost-complete': 'https://github.com/stanmarek/ghost-complete',
  'mas-1099568401': 'https://www.home-assistant.io/', 'mas-1596283165': 'https://lowtechguys.com/rcmd/', 'mas-1607635845': 'https://sindresorhus.com/velja',
  'mas-411643860': 'https://daisydiskapp.com/', 'mas-1470584107': 'https://sindresorhus.com/dato', 'mas-1432182561': 'https://cascadea.app/', 'mas-937984704': 'https://apps.apple.com/app/id937984704',
  uv: 'https://github.com/astral-sh/uv', rex: 'https://www.superlogical.com/rex', raycast: 'https://www.raycast.com/',
  // Official repos Homebrew doesn't list, and fixes where its homepage is wrong (Eagle is the photo organiser, not Autodesk EAGLE) or only a releases repo.
  'visual-studio-code': 'https://github.com/microsoft/vscode', ghostty: 'https://github.com/ghostty-org/ghostty', 'zed@preview': 'https://github.com/zed-industries/zed',
  iterm2: 'https://github.com/gnachman/iTerm2', 'dbeaver-community': 'https://github.com/dbeaver/dbeaver', obs: 'https://github.com/obsproject/obs-studio',
  'claude-code@latest': 'https://github.com/anthropics/claude-code', go: 'https://github.com/golang/go', eagle: 'https://eagle.cool/', obsidian: 'https://obsidian.md/',
  lookaway: 'https://lookaway.com/', 'microsoft-edge': 'https://www.microsoft.com/edge',
}
const gh = (u) => {
  const m = (u ?? '').match(/github\.com\/([^/]+)\/([^/#?]+)/)
  return m ? `https://github.com/${m[1]}/${m[2].replace(/\.git$/, '')}` : null
}
const items = parseBrewfile(readFileSync(brewfile, 'utf8')).flatMap((s) => s.groups.flatMap((g) => g.items))
const names = (kind) => items.filter((i) => i.kind === kind && !MANUAL[i.id]).map((i) => i.id)
const info = (args) => JSON.parse(execFileSync('brew', ['info', '--json=v2', ...args], { maxBuffer: 1e8 }))
const links = { ...MANUAL }
for (const f of info(names('brew')).formulae) links[f.name] = gh(f.homepage) ?? gh(f.urls?.stable?.url) ?? gh(f.urls?.head?.url) ?? f.homepage
for (const c of info(['--cask', ...names('cask')]).casks) links[c.token] = gh(c.homepage) ?? gh(c.url) ?? c.homepage
writeFileSync(out, JSON.stringify(Object.fromEntries(Object.entries(links).sort()), null, 2) + '\n')
console.log(`wrote ${Object.keys(links).length} links to scripts/setup-links.json`)
