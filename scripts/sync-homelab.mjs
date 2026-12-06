// Reads the Raspberry Pi compose project (environment repo, raspbery/) into src/setup/homelab.json for My setup → Home lab.
// Usage: pnpm sync. `node scripts/sync-homelab.mjs --stars` also refreshes GitHub stars into scripts/homelab-stars.json (needs gh).
// Only service names and images are read: never ports, env, volumes or comments, so nothing about how the network is reached reaches the site.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { parse } from 'yaml'

const dir = new URL('../../environment/raspbery', import.meta.url)
const starsFile = new URL('./homelab-stars.json', import.meta.url)
const yml = (path) => parse(readFileSync(new URL(path, dir), 'utf8'))

// Card per stack file, in this order; stacks/unused/ isn't included by docker-compose.yml, so it never shows.
const TITLES = { apps: 'My own apps', home: 'Home automation', media: 'Media', arr: 'Downloads', network: 'Network', monitoring: 'Monitoring', files: 'Files', tools: 'Tools' }
// Adult services, helper containers (the agent and search index behind another service) own apps not worth showing and rarely used services stay off the page.
const HIDE = new Set(['whisparr', 'stash', 'beszel-agent', 'karakeep-meilisearch', 'airtable', 'toggl-lock', 'toggl-wrapper', 'archivegram', 'lidarr', 'homepage'])
// Name, GitHub repo (null for a private one: shown unlinked) and a one-line description per service; `fork` marks one built from my patched fork.
const SERVICES = {
  blog: ['Blog', 'andriyor/blog', 'Personal blog'],
  runway: ['Runway Budget', 'andriyor/runway-budget', 'How long savings last, with Monobank sync'],
  homeassistant: ['Home Assistant', 'home-assistant/core', 'Home automation that runs locally'],
  influxdb: ['InfluxDB', 'influxdata/influxdb', 'Long-term history for Home Assistant'],
  jellyfin: ['Jellyfin', 'jellyfin/jellyfin', 'Media server for films and music'],
  shelfmark: ['Shelfmark', 'calibrain/shelfmark', 'Search and download books'],
  qbittorrent: ['qBittorrent', 'qbittorrent/qBittorrent', 'Download client with a web UI'],
  prowlarr: ['Prowlarr', 'Prowlarr/Prowlarr', 'Indexer manager for the *arr apps'],
  flaresolverr: ['FlareSolverr', 'FlareSolverr/FlareSolverr', 'Gets indexers past Cloudflare checks'],
  radarr: ['Radarr', 'Radarr/Radarr', 'Finds and organises films'],
  bazarr: ['Bazarr', 'morpheus65535/bazarr', 'Fetches subtitles'],
  adguardhome: ['AdGuard Home', 'AdguardTeam/AdGuardHome', 'Network-wide ad and tracker blocking DNS'],
  'mtproto-proxy': ['telemt', 'telemt/telemt', 'MTProto proxy for Telegram'],
  gatus: ['Gatus', 'TwiN/gatus', 'Status page with uptime checks and alerts'],
  wud: ['What’s Up Docker', 'getwud/wud', 'Tells when container images have updates', 'fork'],
  beszel: ['Beszel', 'henrygd/beszel', 'Host and container stats with history', 'fork'],
  glance: ['Glance', 'glanceapp/glance', 'Dashboard of feeds and widgets'],
  filebrowser: ['FileBrowser Quantum', 'gtsteffaniak/filebrowser', 'Web file manager for the Pi’s disks'],
  glisk: ['glisk', 'd0ugal/glisk', 'Disk usage as a zoomable sunburst', 'fork'],
  karakeep: ['Karakeep', 'karakeep-app/karakeep', 'Bookmarks, notes and images with AI tagging'],
}

const stacks = yml('docker-compose.yml').include.map((i) => {
  const key = i.path.match(/stacks\/(.+)\.yml$/)[1]
  if (!TITLES[key]) throw new Error(`${i.path}: add a card title to TITLES`)
  return { key, ids: Object.keys(yml(i.path).services).filter((id) => !HIDE.has(id)) }
})
for (const id of stacks.flatMap((s) => s.ids)) if (!SERVICES[id]) throw new Error(`${id}: add it to SERVICES or HIDE`)

if (process.argv.includes('--stars')) {
  const token = execFileSync('gh', ['auth', 'token', '-u', 'andriyor'], { encoding: 'utf8' }).trim()
  const stars = {}
  for (const [, repo] of Object.values(SERVICES).filter(([, r]) => r)) {
    const r = await fetch(`https://api.github.com/repos/${repo}`, { headers: { authorization: `Bearer ${token}` } })
    if (r.ok) stars[repo] = (await r.json()).stargazers_count
    else console.warn(`no stars for ${repo}: ${r.status}`)
  }
  writeFileSync(starsFile, JSON.stringify({ asOf: new Date().toISOString().slice(0, 10), stars }, null, 2) + '\n')
}
const STARS = existsSync(starsFile) ? JSON.parse(readFileSync(starsFile, 'utf8')).stars : {}

// An image in public/logos/homelab/: a service's own icon (Runway's is its app icon), or one drawn for it (the blog's pen).
const icon = (id) => {
  const f = ['png', 'svg'].map((ext) => `logos/homelab/${id}.${ext}`).find((p) => existsSync(new URL(`../public/${p}`, import.meta.url)))
  return f ? { img: f } : undefined
}
const groups = Object.keys(TITLES)
  .map((key) => stacks.find((s) => s.key === key))
  .filter((s) => s?.ids.length)
  .map((s) => ({
    title: TITLES[s.key],
    items: s.ids.map((id) => {
      const [name, repo, desc, note] = SERVICES[id]
      return { id, kind: 'service', name, icon: icon(id), url: repo ? `https://github.com/${repo}` : undefined, desc, stars: repo?.startsWith('andriyor/') ? undefined : STARS[repo], note }
    }),
  }))
writeFileSync(new URL('../src/setup/homelab.json', import.meta.url), JSON.stringify(groups, null, 2) + '\n')
console.log(`wrote ${groups.flatMap((g) => g.items).length} services in ${groups.length} stacks to src/setup/homelab.json`)
