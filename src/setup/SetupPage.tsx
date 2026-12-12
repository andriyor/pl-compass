import {
  Activity, AppWindow, AudioLines, ArrowUpLeft, ArrowUpRight, Bookmark, Calculator, Calendar, CalendarCheck, CalendarDays, CalendarRange, ChartColumn, ChartLine, ChevronsRight, CircleCheck, Cable, HardDrive, Clapperboard, Combine, Download, Eye, EyeOff,
  FileCode2, FileText, FlaskConical, FolderOpen, GitBranch, Hash, History, House, Inbox, LayoutDashboard, LayoutPanelTop, ListTree, Lock, Network, Paintbrush, Palette, PanelTop, PenLine, PenTool,
  Presentation, RefreshCw, Search, Shapes, Slash, Smile, Square, SquareTerminal, Table2, Tags, Terminal, Waypoints, Wrench, Zap, type LucideIcon,
} from 'lucide-react'
import { siObsidian, siRaspberrypi } from 'simple-icons'
import { lazy, Suspense } from 'react'
import { BrandIcon } from '../components/BrandIcon.tsx'
import { Section } from '../components/Section.tsx'
import data from './setup.json' with { type: 'json' }
import obsidian from './obsidian-setup.json' with { type: 'json' }
import homelab from './homelab.json' with { type: 'json' }

// Generated from the environment repo's Brewfile by `pnpm sync`; edit the Brewfile, not the JSON.
type Item = { id: string; kind: string; name: string; icon?: { img: string } | { path: string; color: string }; url?: string; desc?: string; stars?: number; tab?: string; note?: string }
export const SETUP = data as { title: string; groups: { title: string; items: Item[] }[] }[]
export const SETUP_COUNT = SETUP.flatMap((s) => s.groups.flatMap((g) => g.items)).length

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const label = (s: string) => s.replace(/\bcli\b/g, 'CLI')
// "a, b and c"; when the last item has its own "and" (databases and services), commas only, to avoid "and … and".
const list = (xs: string[]) => (xs.length < 2 ? xs[0] ?? '' : xs.at(-1)!.includes(' and ') ? xs.join(', ') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)

const host = (u: string) => (u.includes('github.com/') ? 'GitHub' : new URL(u).hostname.replace(/^www\./, ''))

const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n))

// The name opens the tool's GitHub repo or site, with Homebrew's one-line description and GitHub stars; tools with a guide here get a second link.
function Row({ i }: { i: Item }) {
  return (
    <li className="flex items-center gap-1 rounded-md hover:bg-raised">
      <a href={i.url} target="_blank" rel="noopener noreferrer" title={i.url && host(i.url)} className="flex min-w-0 flex-1 items-center gap-2.5 px-2 py-1.5">
        <BrandIcon id={i.id} name={i.name} size={20} logo={i.icon} />
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline gap-2 text-sm text-ink">
            <span className="truncate">{i.name}</span>
            {i.stars !== undefined && <span className="shrink-0 font-mono text-[11px] text-muted tabular-nums">{fmt(i.stars)}★</span>}
            {i.note && <span className="shrink-0 rounded-full px-1.5 text-[10px] text-muted ring-1 ring-axis" title="built from my patched fork">{i.note}</span>}
          </span>
          {i.desc && <span className="block truncate text-xs text-muted" title={i.desc}>{i.desc}</span>}
        </span>
      </a>
      {i.tab && <a href={`#${i.tab}`} className="shrink-0 px-2 text-xs text-muted hover:text-ink-2">guide →</a>}
    </li>
  )
}

export function SetupPage() {
  return (
    <>
      {SETUP.map((s, n) => {
        const named = s.groups.filter((g) => g.title)
        return (
          <Section key={s.title} n={String(n + 1).padStart(2, '0')} title={s.title} lead={`${cap(list(named.map((g) => label(g.title))))}.`}>
            <div className="gap-2 sm:columns-2 lg:columns-3">
              {s.groups.map((g) => (
                <div key={g.title} className="mb-2 break-inside-avoid rounded-lg bg-surface p-3 ring-1 ring-white/10">
                  {g.title && (
                    <p className="mb-1.5 flex items-baseline gap-2 px-2 text-sm font-medium text-ink">
                      {cap(label(g.title))}
                      <span className="text-xs font-normal text-muted">{g.items.length}</span>
                    </p>
                  )}
                  {g.items.every((i) => i.id.startsWith('font-')) ? (
                    <p className="px-2 text-sm text-ink-2">
                      {g.items.map((i, k) => (
                        <span key={i.id}>
                          {k > 0 && (k === g.items.length - 1 ? ' and ' : ', ')}
                          <a href={i.url} target="_blank" rel="noopener noreferrer" className="underline decoration-axis underline-offset-2 hover:text-ink hover:decoration-ink-2">{i.name}</a>
                        </span>
                      ))}
                    </p>
                  ) : (
                    <ul>{g.items.map((i) => <Row key={i.id} i={i} />)}</ul>
                  )}
                </div>
              ))}
            </div>
          </Section>
        )
      })}
    </>
  )
}

// ---------- iOS: hand-kept, since the phone has no config file to read; stars as of 2026-12-02 ----------

const IOS: { title: string; items: Item[] }[] = [
  { title: 'Built by me', items: [{ id: 'klipschcontrol', kind: 'app', name: 'KlipschControl', icon: { img: 'logos/ios/klipschcontrol.png' }, url: 'https://github.com/andriyor/KlipschControl', desc: 'Fast remote for Klipsch The Fives, Sevens and Nines over Bluetooth LE' }] },
  { title: 'Network', items: [{ id: 'tailscale', kind: 'app', name: 'Tailscale', icon: { img: 'logos/ios/tailscale.svg' }, url: 'https://github.com/tailscale/tailscale', desc: 'WireGuard mesh VPN: reaches the home lab from anywhere', stars: 40098 }] },
]

export function IosSetupPage() {
  return (
    <Section n="01" title="Apps" lead="The iPhone apps I rely on beyond the defaults: one I built, and the VPN that keeps the home lab in reach.">
      <div className="gap-2 sm:columns-2 lg:columns-3">
        {IOS.map((g) => (
          <div key={g.title} className="mb-2 break-inside-avoid rounded-lg bg-surface p-3 ring-1 ring-white/10">
            <p className="mb-1.5 flex items-baseline gap-2 px-2 text-sm font-medium text-ink">{g.title}<span className="text-xs font-normal text-muted">{g.items.length}</span></p>
            <ul>{g.items.map((i) => <Row key={i.id} i={i} />)}</ul>
          </div>
        ))}
      </div>
    </Section>
  )
}

// ---------- Home lab: generated from the environment repo's Raspberry Pi compose project ----------

// three.js is large, so the 3D model loads only when the Home lab tab opens.
const HardwareStack = lazy(() => import('./hardware/HardwareStack.tsx').then((m) => ({ default: m.HardwareStack })))

const LAB = homelab as { title: string; items: Item[] }[]
// A Lucide icon per stack, as on the Obsidian page's plugin groups.
const STACK_ICON: Record<string, LucideIcon> = { 'My own apps': AppWindow, 'Home automation': House, Media: Clapperboard, Downloads: Download,
  Network, Monitoring: Activity, Files: FolderOpen, Tools: Wrench }
export const SERVICE_COUNT = LAB.flatMap((g) => g.items).length

// Prices in hryvnias, as paid in Ukrainian shops.
// Maker logos: Raspberry Pi (the board and the cooler) and Waveshare's site icon. The rest get Lucide glyphs for what they do:
// the extender has no brand, Samsung's logo is a wordmark too wide to read at icon size, and the DAC reads better as sound.
const RPI = { path: siRaspberrypi.path, color: `#${siRaspberrypi.hex}` }
const WAVESHARE = { img: 'logos/hardware/waveshare.png' }
const HARDWARE: { name: string; job: string; price: number; url: string; icon: NonNullable<Item['icon']> | LucideIcon }[] = [
  { name: 'Raspberry Pi 5, 8 GB', icon: RPI, job: 'The board everything runs on', price: 4600, url: 'https://rozetka.com.ua/ua/411809118/p411809118/' },
  { name: 'Waveshare UPS HAT (E)', icon: WAVESHARE, job: 'Keeps the Pi up through power cuts; Home Assistant reads its battery', price: 1700, url: 'https://evo.net.ua/ru/plata-rozshyrennia-ups-hat-e/' },
  { name: 'IQaudio DAC+', icon: AudioLines, job: 'Sound card: line out to the speakers', price: 1270, url: 'https://evo.net.ua/plata-rasshireniya-iqaudio-dac/' },
  { name: 'GPIO extender, 2 × 20', icon: Cable, job: 'Lifts the GPIO pins 10 mm past the M.2 board so the DAC plugs in on top', price: 39, url: 'https://arduino.ua/prod3423-ydlinitel-portov-gpio-dlya-raspberry-pi-2x20' },
  { name: 'Waveshare PCIe TO M.2 Board (D)', icon: WAVESHARE, job: 'Puts an NVMe SSD (2230 to 2280) on the PCIe port, above the cooler', price: 500, url: 'https://arduino.ua/prod7396-adapter-pcie-to-m-2-hat-dlya-raspberry-pi-5-symisnii-z-2280226022422230' },
  { name: 'Samsung 980 250GB', icon: HardDrive, job: 'NVMe SSD on the M.2 board: M.2 2280, PCIe 3.0 x4, 3-bit MLC V-NAND', price: 6849, url: 'https://www.samsung.com/au/memory-storage/nvme-ssd/980-250gb-nvme-pcie-gen-3-mz-v8v250bw' },
  { name: 'Raspberry Pi 5 Active Cooler', icon: RPI, job: 'Heatsink and fan, so it doesn’t throttle under load', price: 316, url: 'https://evo.net.ua/raspberry-pi-5-active-cooler/' },
]
const uah = (n: number) => `${n.toLocaleString('en-US')} ₴`

export function HomelabPage() {
  const total = HARDWARE.reduce((sum, h) => sum + h.price, 0)
  return (
    <>
    <Section n="01" title="Hardware" lead={`One Raspberry Pi 5 with a battery, a sound card and an SSD stacked on it: ${uah(total)} in all.`}>
      <Suspense fallback={<div className="h-[552px] rounded-xl bg-surface ring-1 ring-white/10" />}><HardwareStack /></Suspense>
      <div className="mt-4 overflow-x-auto rounded-xl bg-surface ring-1 ring-white/10">
        <table className="w-full text-sm">
          <tbody className="divide-y divide-grid">
            {HARDWARE.map((h) => (
              <tr key={h.name}>
                <td className="px-4 py-2">
                  <a href={h.url} target="_blank" rel="noopener noreferrer" title={host(h.url)} className="flex items-center gap-2.5 text-ink hover:underline">
                    {'path' in h.icon || 'img' in h.icon ? <BrandIcon id={h.name} name={h.name} size={18} logo={h.icon} /> : <Lucide icon={h.icon} size={18} className="text-ink-2" />}
                    {h.name}
                  </a>
                </td>
                <td className="px-4 py-2 text-ink-2">{h.job}</td>
                <td className="px-4 py-2 text-right font-mono text-xs whitespace-nowrap text-muted tabular-nums">{uah(h.price)}</td>
              </tr>
            ))}
            <tr>
              <td className="px-4 py-2 font-medium text-ink" colSpan={2}>Total</td>
              <td className="px-4 py-2 text-right font-mono text-xs whitespace-nowrap text-ink tabular-nums">{uah(total)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </Section>
    <Section n="02" title="Services" lead={`${SERVICE_COUNT} services in one compose project, split into a stack file per job; my own apps build straight from their GitHub repos.`}>
      <div className="gap-2 sm:columns-2 lg:columns-3">
        {LAB.map((g) => (
          <div key={g.title} className="mb-2 break-inside-avoid rounded-lg bg-surface p-3 ring-1 ring-white/10">
            <p className="mb-1.5 flex items-center gap-2 px-2 text-sm font-medium text-ink"><Lucide icon={STACK_ICON[g.title]} className="text-ink-2" />{g.title}<span className="text-xs font-normal text-muted">{g.items.length}</span></p>
            <ul>{g.items.map((i) => <Row key={i.id} i={i} />)}</ul>
          </div>
        ))}
      </div>
    </Section>
    </>
  )
}

// ---------- Obsidian: generated from the environment repo's Obsidian backup and the vault's plugin manifests ----------

type Plugin = { id: string; name: string; author: string; description: string; url: string }
const OB = obsidian as { appearance: { theme: string; mode: string; accent: string; fonts: string[]; size: number }; groups: { title: string; plugins: Plugin[] }[]; core: string[]; hotkeys: { label: string; keys: string[] }[] }
export const PLUGIN_COUNT = OB.groups.flatMap((g) => g.plugins).length

// Lucide icons, the set Obsidian itself draws its UI with: one per plugin group, community plugin and core plugin.
const GROUP_ICON: Record<string, LucideIcon> = { 'Finding things': Search, 'Tasks and calendar': CalendarCheck, 'Capture and templates': Inbox, Tracking: ChartLine,
  'Tabs and workspace': LayoutPanelTop, 'Vault upkeep': Wrench, 'Look and commands': Paintbrush, 'Drawing and maths': Shapes }
const PLUGIN_ICON: Record<string, LucideIcon> = { 'darlal-switcher-plus': Search, 'editor-breadcrumbs': ChevronsRight, waypoint: Waypoints, 'obsidian-tasks-plugin': CircleCheck,
  'big-calendar': Calendar, 'calendar-plus': CalendarRange, 'tasks-calendar-wrapper': CalendarDays, quickadd: Zap, 'templater-obsidian': FileCode2, 'life-tracker': Activity,
  'view-count': Eye, 'obsidian-vault-statistics-plugin': ChartColumn, mononote: Square, 'tab-limit': PanelTop, 'new-tab-default-page': House, 'lock-drag-and-drop': Lock,
  'obsidian-git': GitBranch, 'obsidian42-brat': FlaskConical, 'show-hidden-files': EyeOff, 'obsidian-style-settings': Palette, 'obsidian-icon-folder': Smile, cmdr: SquareTerminal,
  'obsidian-excalidraw-plugin': PenTool, numerals: Calculator }
const CORE_ICON: Record<string, LucideIcon> = { Files: FolderOpen, Search, 'Quick switcher': ChevronsRight, 'Graph view': Waypoints, Backlinks: ArrowUpLeft, Canvas: LayoutDashboard,
  'Outgoing links': ArrowUpRight, Tags, 'Page preview': Eye, 'Daily notes': CalendarDays, Templates: FileText, 'Note composer': Combine, 'Command palette': Terminal,
  'Slash commands': Slash, 'Editing status': PenLine, Bookmarks: Bookmark, Outline: ListTree, 'Word count': Hash, Slides: Presentation, 'File recovery': History, Sync: RefreshCw, Bases: Table2 }
const Lucide = ({ icon: Icon, size = 16, className = 'text-muted' }: { icon?: LucideIcon; size?: number; className?: string }) => (Icon ? <Icon size={size} strokeWidth={1.75} className={`shrink-0 ${className}`} aria-hidden /> : null)

export function ObsidianSetupPage() {
  const a = OB.appearance
  return (
    <>
      <Section n="01" title="Look" lead={`The ${a.theme} theme in ${a.mode} mode, one accent colour and a monospaced font for everything.`}>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 rounded-xl bg-surface p-4 ring-1 ring-white/10 text-sm">
          <BrandIcon id="obsidian" name="Obsidian" size={28} logo={{ path: siObsidian.path, color: `#${siObsidian.hex}` }} />
          <span className="flex items-center gap-2 text-ink"><span className="size-5 rounded-full ring-1 ring-white/20" style={{ background: a.accent }} />Accent <code className="font-mono text-xs text-muted">{a.accent}</code></span>
          <span className="text-ink-2">Theme <b className="font-medium text-ink">{a.theme}</b>, {a.mode}</span>
          <span className="text-ink-2">Font <b className="font-medium text-ink">{a.fonts[0]}</b> at {a.size} px{a.fonts.length > 1 && <span className="text-muted">, falling back to {list(a.fonts.slice(1))}</span>}</span>
        </div>
      </Section>

      <Section n="02" title="Community plugins" lead={`The ${PLUGIN_COUNT} plugins in daily use, grouped by the job they do.`}>
        <div className="gap-2 sm:columns-2 lg:columns-3">
          {OB.groups.map((g) => (
            <div key={g.title} className="mb-2 break-inside-avoid rounded-lg bg-surface p-3 ring-1 ring-white/10">
              <p className="mb-1.5 flex items-center gap-2 px-2 text-sm font-medium text-ink"><Lucide icon={GROUP_ICON[g.title]} className="text-ink-2" />{g.title}<span className="text-xs font-normal text-muted">{g.plugins.length}</span></p>
              <ul>
                {g.plugins.map((p) => (
                  <li key={p.id}>
                    <a href={p.url} target="_blank" rel="noopener noreferrer" className="flex gap-2.5 rounded-md px-2 py-1.5 hover:bg-raised">
                      <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-md bg-raised ring-1 ring-white/10"><Lucide icon={PLUGIN_ICON[p.id]} className="text-[#a78bfa]" /></span>
                      <span className="min-w-0">
                      <span className="flex items-baseline gap-2 text-sm text-ink">
                        {p.name}
                        {p.author === 'me' ? <span className="rounded-full bg-[#3987e5] px-1.5 py-px text-[10px] font-semibold tracking-wide text-[#0b0b0b] uppercase">mine</span> : <span className="truncate text-xs text-muted">{p.author}</span>}
                      </span>
                      <span className="mt-0.5 line-clamp-2 text-xs text-ink-2">{p.description}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section n="03" title="Hotkeys" lead="The bindings changed from the defaults: Switcher++ takes over opening notes and commands, and headings sit on Control and a number.">
        <ul className="grid gap-1.5 rounded-xl bg-surface p-4 ring-1 ring-white/10 sm:grid-cols-2">
          {OB.hotkeys.map((h) => (
            <li key={h.label} className="flex items-center gap-3 text-sm text-ink-2">
              <span className="flex w-24 shrink-0 gap-1">{h.keys.map((k) => <kbd key={k} className="min-w-6 rounded border border-axis bg-raised px-1.5 py-0.5 text-center font-mono text-xs text-ink">{k}</kbd>)}</span>
              {h.label}
            </li>
          ))}
        </ul>
      </Section>

      <Section n="04" title="Core plugins" lead={`The ${OB.core.length} built-in plugins switched on, Bases and Sync among them.`}>
        <div className="flex flex-wrap gap-1.5">
          {OB.core.map((c) => <span key={c} className="inline-flex items-center gap-1.5 rounded-full bg-surface py-1 pr-2.5 pl-2 text-xs text-ink-2 ring-1 ring-white/10"><Lucide icon={CORE_ICON[c]} size={14} />{c}</span>)}
        </div>
      </Section>
    </>
  )
}
