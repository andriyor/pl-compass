// Reads the Brewfile from the environment repo into src/setup/setup.json for the Setup tab.
// Usage: pnpm sync [path-to-vault] [path-to-Brewfile]
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import * as si from 'simple-icons'
import { parseBrewfile } from './brewfile.mjs'

// Link, description and stars per entry, saved by scripts/brew-links.mjs.
const META = JSON.parse(readFileSync(new URL('./setup-links.json', import.meta.url), 'utf8'))
const LINKS = META.tools

const file = process.argv[3] ?? new URL('../../environment/mac/Brewfile', import.meta.url).pathname
// Display names for ids that don't title-case well; App Store apps carry their own name.
const NAMES = {
  fnm: 'fnm', pyenv: 'pyenv', go: 'Go', gh: 'GitHub CLI', 'git-quick-stats': 'git-quick-stats', lazygit: 'lazygit', 'sublime-merge': 'Sublime Merge', neovim: 'Neovim', micro: 'micro',
  'sublime-text': 'Sublime Text', 'visual-studio-code': 'VS Code', zed: 'Zed', 'zed@preview': 'Zed Preview', 'claude-code@latest': 'Claude Code', codex: 'Codex',
  'session-manager-plugin': 'AWS Session Manager', scrcpy: 'scrcpy', sqlite: 'SQLite', 'postgresql@14': 'PostgreSQL 14', nginx: 'nginx',
  'another-redis-desktop-manager': 'Another Redis Desktop Manager', 'dbeaver-community': 'DBeaver', tableplus: 'TablePlus', 'db-browser-for-sqlite': 'DB Browser for SQLite',
  iterm2: 'iTerm2', cmake: 'CMake', coreutils: 'GNU coreutils', curl: 'curl', rsync: 'rsync', fzf: 'fzf', fd: 'fd', ripgrep: 'ripgrep', bat: 'bat', eza: 'eza', jq: 'jq',
  tokei: 'tokei', fastfetch: 'fastfetch', 'ghost-complete': 'ghost-complete', 'yt-dlp': 'yt-dlp', sheldon: 'sheldon', starship: 'Starship', zoxide: 'zoxide', stow: 'GNU Stow',
  'font-jetbrains-mono': 'JetBrains Mono', 'font-jetbrains-mono-nerd-font': 'JetBrains Mono Nerd Font', 'font-hack-nerd-font': 'Hack Nerd Font', 'font-fira-code': 'Fira Code',
  'font-martian-mono': 'Martian Mono', 'font-monaspace': 'Monaspace', 'font-cascadia-code': 'Cascadia Code',
  swiftbar: 'SwiftBar', 'karabiner-elements': 'Karabiner-Elements', 'logi-options+': 'Logi Options+', mas: 'mas', 'little-snitch': 'Little Snitch', processspy: 'ProcessSpy',
  lookaway: 'LookAway', cleanshot: 'CleanShot X', 'microsoft-edge': 'Microsoft Edge', 'firefox@developer-edition': 'Firefox Developer Edition', 'commander-one': 'Commander One',
  obs: 'OBS Studio', vlc: 'VLC', spotifast: 'Spotifast', soundsource: 'SoundSource', 'audio-hijack': 'Audio Hijack', cava: 'cava',
}
// CLI tools with a Simple Icons logo of their own (or their project's: GNU, Claude).
const SIMPLE = { uv: 'uv', bun: 'bun', deno: 'deno', go: 'go', git: 'git', gh: 'github', neovim: 'neovim', redis: 'redis', sqlite: 'sqlite', 'postgresql@14': 'postgresql', nginx: 'nginx',
  starship: 'starship', cmake: 'cmake', curl: 'curl', bat: 'bat', coreutils: 'gnu', stow: 'gnu', 'claude-code@latest': 'claude' }
// Tools that have a guide tab on the site.
const TABS = { uv: 'py-packaging', rex: 'terminals', 'visual-studio-code': 'editors', zed: 'editors', 'zed@preview': 'editors', 'sublime-text': 'editors', neovim: 'editors', iterm2: 'terminals', ghostty: 'terminals',
  bun: 'runtimes', deno: 'runtimes', fnm: 'runtimes', pyenv: 'py-packaging', sqlite: 'databases', 'postgresql@14': 'databases', redis: 'databases', obsidian: 'setup-obsidian', timing: 'productivity' }

// Installed but rarely used: left off the page. Whole groups go by title.
const HIDE = new Set(['spotifast', 'firefox', 'firefox@developer-edition', 'processspy', 'hammerspoon', 'swiftbar', 'font-hack-nerd-font', 'font-fira-code', 'font-martian-mono', 'font-monaspace', 'font-cascadia-code', 'tokei', 'rsync', 'fd', 'ripgrep', 'eza', 'yt-dlp', 'redis', 'nginx', 'git', 'session-manager-plugin', 'visual-studio-code', 'sublime-text', 'bun', 'deno', 'go', 'pyenv', 'neovim', 'micro', 'zed@preview', 'codex', 'postman', 'scrcpy', 'another-redis-desktop-manager', 'tableplus',
  'iterm2', 'ghostty', 'sqlite', 'postgresql@14', 'cmake', 'coreutils', 'difftastic', 'git-quick-stats', 'lazygit', 'sublime-merge', 'television', 'fastfetch', 'ghost-complete', 'insync', 'pearcleaner', 'timing', 'pika', 'audio-hijack', 'loopback', 'cava', 'mas-1470584107', 'mas-937984704', 'mas-1432182561'])
const HIDE_GROUPS = new Set(['communication', 'media'])
// Used daily but not installed by Homebrew (or listed only as a work line): uv from its installer, Rex from its invite-only beta, Raycast from its site, Chrome.
const EXTRA = { languages: [{ kind: 'other', id: 'uv', name: 'uv' }], emulators: [{ kind: 'other', id: 'rex', name: 'Rex' }], productivity: [{ kind: 'other', id: 'raycast', name: 'Raycast' }], browsers: [{ kind: 'other', id: 'google-chrome', name: 'Google Chrome' }] }
// Groups made on the site: their tools move here from wherever the Brewfile lists them, placed after `after`.
const OWN_GROUPS = [
  { section: 'macOS', title: 'window management', after: 'menu bar and windows', ids: ['mas-1596283165', 'contexts', 'rectangle'] },
  { section: 'Apps', title: 'smart home', after: 'audio', ids: ['mas-1099568401'] },
]
// App Store apps join the group they belong to, so the page groups by job, not by where an app came from.
const MOVE = { gh: 'dev tools', 'mas-1607635845': 'browsers', 'mas-411643860': 'system' }
// What's left of a group once its tools moved out.
const RENAME = { 'databases and services': 'databases', 'menu bar and windows': 'menu bar' }
const EXTRA_ICONS = { rex: { img: 'logos/rex.png' } }

const bySlug = new Map(Object.values(si).map((i) => [i.slug, i]))
// Dark logos get the page's ink colour so they show on the dark surface.
const light = (hex) => {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.3 ? '#f0efec' : `#${hex}`
}
const title = (id) => id.replace(/@.*/, '').split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ')
const iconOf = (id) => {
  const png = `logos/setup/${id.replace(/[^a-z0-9-]/g, '-')}.png`
  if (EXTRA_ICONS[id]) return EXTRA_ICONS[id]
  if (existsSync(new URL(`../public/${png}`, import.meta.url))) return { img: png }
  const s = SIMPLE[id] && bySlug.get(SIMPLE[id])
  return s ? { path: s.path, color: light(s.hex) } : undefined
}

const parsed = parseBrewfile(readFileSync(file, 'utf8'))
for (const own of OWN_GROUPS) {
  const all = parsed.flatMap((s) => s.groups.flatMap((g) => g.items))
  const items = own.ids.map((id) => all.find((i) => i.id === id)).filter(Boolean)
  for (const s of parsed) for (const g of s.groups) g.items = g.items.filter((i) => !own.ids.includes(i.id))
  const sec = parsed.find((s) => s.title === own.section)
  sec.groups.splice(sec.groups.findIndex((g) => g.title === own.after) + 1, 0, { title: own.title, items })
}
for (const [id, to] of Object.entries(MOVE)) {
  const all = parsed.flatMap((s) => s.groups)
  const from = all.find((g) => g.items.some((i) => i.id === id))
  if (!from) continue
  const item = from.items.find((i) => i.id === id)
  from.items = from.items.filter((i) => i !== item)
  all.find((g) => g.title === to).items.push(item)
}
const sections = parsed.map((s) => ({
  title: s.title,
  groups: s.groups
    .filter((g) => !HIDE_GROUPS.has(g.title))
    .map((g) => ({
      title: RENAME[g.title] ?? g.title,
      items: [...(EXTRA[g.title] ?? []), ...g.items.filter((i) => !HIDE.has(i.id))].map((i) => ({ id: i.id, kind: i.kind, name: i.name ?? NAMES[i.id] ?? title(i.id), icon: iconOf(i.id), url: LINKS[i.id]?.url, desc: LINKS[i.id]?.desc, stars: LINKS[i.id]?.stars, tab: TABS[i.id] })),
    }))
    .filter((g) => g.items.length),
})).filter((s) => s.groups.length)
writeFileSync(new URL('../src/setup/setup.json', import.meta.url), JSON.stringify(sections, null, 2) + '\n')
const missing = sections.flatMap((s) => s.groups.flatMap((g) => g.items)).filter((i) => !i.url).map((i) => i.id)
if (missing.length) console.warn(`no link for ${missing.join(', ')}: run node scripts/brew-links.mjs`)
console.log(`wrote ${sections.flatMap((s) => s.groups.flatMap((g) => g.items)).length} Brewfile entries to src/setup/setup.json`)
