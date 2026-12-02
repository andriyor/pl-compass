import { BrandIcon } from './BrandIcon.tsx'
import { Section } from './Section.tsx'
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

// ---------- Home lab: generated from the environment repo's Raspberry Pi compose project ----------

const LAB = homelab as { title: string; items: Item[] }[]
export const SERVICE_COUNT = LAB.flatMap((g) => g.items).length

export function HomelabPage() {
  return (
    <Section n="01" title="Services" lead={`${SERVICE_COUNT} services in one compose project, split into a stack file per job; my own apps build straight from their GitHub repos.`}>
      <div className="gap-2 sm:columns-2 lg:columns-3">
        {LAB.map((g) => (
          <div key={g.title} className="mb-2 break-inside-avoid rounded-lg bg-surface p-3 ring-1 ring-white/10">
            <p className="mb-1.5 flex items-baseline gap-2 px-2 text-sm font-medium text-ink">{g.title}<span className="text-xs font-normal text-muted">{g.items.length}</span></p>
            <ul>{g.items.map((i) => <Row key={i.id} i={i} />)}</ul>
          </div>
        ))}
      </div>
    </Section>
  )
}

// ---------- Obsidian: generated from the environment repo's Obsidian backup and the vault's plugin manifests ----------

type Plugin = { id: string; name: string; author: string; description: string; url: string }
const OB = obsidian as { appearance: { theme: string; mode: string; accent: string; fonts: string[]; size: number }; groups: { title: string; plugins: Plugin[] }[]; core: string[]; hotkeys: { label: string; keys: string[] }[] }
export const PLUGIN_COUNT = OB.groups.flatMap((g) => g.plugins).length

export function ObsidianSetupPage() {
  const a = OB.appearance
  return (
    <>
      <Section n="01" title="Look" lead={`The ${a.theme} theme in ${a.mode} mode, one accent colour and a monospaced font for everything.`}>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 rounded-xl bg-surface p-4 ring-1 ring-white/10 text-sm">
          <span className="flex items-center gap-2 text-ink"><span className="size-5 rounded-full ring-1 ring-white/20" style={{ background: a.accent }} />Accent <code className="font-mono text-xs text-muted">{a.accent}</code></span>
          <span className="text-ink-2">Theme <b className="font-medium text-ink">{a.theme}</b>, {a.mode}</span>
          <span className="text-ink-2">Font <b className="font-medium text-ink">{a.fonts[0]}</b> at {a.size} px{a.fonts.length > 1 && <span className="text-muted">, falling back to {list(a.fonts.slice(1))}</span>}</span>
        </div>
      </Section>

      <Section n="02" title="Community plugins" lead={`The ${PLUGIN_COUNT} plugins in daily use, grouped by the job they do.`}>
        <div className="gap-2 sm:columns-2 lg:columns-3">
          {OB.groups.map((g) => (
            <div key={g.title} className="mb-2 break-inside-avoid rounded-lg bg-surface p-3 ring-1 ring-white/10">
              <p className="mb-1.5 flex items-baseline gap-2 px-2 text-sm font-medium text-ink">{g.title}<span className="text-xs font-normal text-muted">{g.plugins.length}</span></p>
              <ul>
                {g.plugins.map((p) => (
                  <li key={p.id}>
                    <a href={p.url} target="_blank" rel="noopener noreferrer" className="block rounded-md px-2 py-1.5 hover:bg-raised">
                      <span className="flex items-baseline gap-2 text-sm text-ink">
                        {p.name}
                        {p.author === 'me' ? <span className="rounded-full bg-[#3987e5] px-1.5 py-px text-[10px] font-semibold tracking-wide text-[#0b0b0b] uppercase">mine</span> : <span className="truncate text-xs text-muted">{p.author}</span>}
                      </span>
                      <span className="mt-0.5 line-clamp-2 text-xs text-ink-2">{p.description}</span>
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
          {OB.core.map((c) => <span key={c} className="rounded-full bg-surface px-2.5 py-1 text-xs text-ink-2 ring-1 ring-white/10">{c}</span>)}
        </div>
      </Section>
    </>
  )
}
