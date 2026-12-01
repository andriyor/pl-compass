import { useEffect, useRef, useState } from 'react'

type Item = { tab: string; label: string; desc: string }
type Entry = { label: string; tab?: string; groups?: { title: string; items: Item[] }[]; apart?: boolean }

// Top level, then sub-groups, then pages. A section with groups opens a menu; a leaf goes straight to its tab.
// `apart` draws a divider before a section that isn't part of the dev stack.
const NAV: Entry[] = [
  { label: 'Languages', tab: 'languages' },
  {
    label: 'JavaScript',
    groups: [
      { title: 'In the browser', items: [{ tab: 'frontend', label: 'Front-end', desc: 'UI libraries and meta-frameworks' }] },
      {
        title: 'Toolchain',
        items: [
          { tab: 'runtimes', label: 'Runtimes', desc: 'Node, Deno, Bun; running TypeScript; version managers' },
          { tab: 'packages', label: 'Package managers', desc: 'npm, pnpm, Yarn, Bun and the newcomers' },
          { tab: 'build', label: 'Build', desc: 'bundlers, compilers and parsers' },
          { tab: 'quality', label: 'Lint & format', desc: 'linters, formatters, type checkers' },
          { tab: 'testing', label: 'Testing', desc: 'runners, assertions and mocks' },
        ],
      },
    ],
  },
  {
    label: 'Back end',
    groups: [
      {
        title: 'Server',
        items: [
          { tab: 'frameworks', label: 'Frameworks', desc: 'web frameworks across seven languages' },
          { tab: 'orms', label: 'ORMs', desc: 'ORMs, query builders and SQL tools' },
        ],
      },
      { title: 'Data', items: [{ tab: 'databases', label: 'Databases', desc: 'OLTP vs OLAP, data models, scaling' }] },
    ],
  },
  { label: 'GUI', tab: 'gui' },
  { label: 'Productivity', tab: 'productivity', apart: true },
]

const itemsOf = (e: Entry) => e.groups?.flatMap((g) => g.items) ?? []
const holds = (e: Entry, tab: string) => e.tab === tab || itemsOf(e).some((i) => i.tab === tab)

export function SiteNav({ tab, go }: { tab: string; go: (tab: string) => void }) {
  const [open, setOpen] = useState<string | null>(null)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(null)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])
  const pick = (t: string) => {
    setOpen(null)
    go(t)
  }
  return (
    <div ref={ref}>
      <nav className="relative flex flex-wrap items-center gap-1 rounded-lg bg-surface p-1 ring-1 ring-white/10" aria-label="Sections">
        {NAV.map((e) => {
          const on = holds(e, tab)
          const isOpen = open === e.label
          return (
            <span key={e.label} className="flex items-center gap-1">
              {e.apart && <span className="mx-1 hidden h-4 w-px bg-axis sm:block" aria-hidden />}
              <button
                aria-current={on ? 'page' : undefined}
                aria-expanded={e.groups ? isOpen : undefined}
                aria-haspopup={e.groups ? 'true' : undefined}
                onClick={() => (e.groups ? setOpen(isOpen ? null : e.label) : pick(e.tab!))}
                className={`rounded-md px-3 py-1 text-sm transition ${on ? 'bg-ink text-page' : isOpen ? 'bg-raised text-ink' : 'text-ink-2 hover:bg-raised'}`}
              >
                {e.label}
                {e.groups && <span className={`ml-1 inline-block text-xs transition-transform ${isOpen ? 'rotate-180' : ''} ${on ? 'opacity-60' : 'opacity-40'}`}>▾</span>}
              </button>
            </span>
          )
        })}
        {NAV.filter((e) => e.groups && open === e.label).map((e) => (
          <div key={e.label} className="absolute top-full left-0 z-30 mt-2 w-[min(40rem,calc(100vw-2rem))] rounded-xl bg-surface p-3 shadow-2xl ring-1 ring-white/15" role="menu" aria-label={e.label}>
            <div className="grid gap-4 sm:grid-cols-[repeat(auto-fit,minmax(14rem,1fr))]">
              {e.groups!.map((g) => (
                <div key={g.title}>
                  <p className="px-2 pb-1.5 text-xs tracking-wide text-muted uppercase">{g.title}</p>
                  <ul className="space-y-0.5">
                    {g.items.map((i) => (
                      <li key={i.tab}>
                        <button role="menuitem" onClick={() => pick(i.tab)} className={`w-full rounded-lg px-2 py-1.5 text-left transition ${i.tab === tab ? 'bg-raised' : 'hover:bg-raised/70'}`}>
                          <span className={`block text-sm font-medium normal-case tracking-normal ${i.tab === tab ? 'text-ink' : 'text-ink-2'}`}>{i.label}</span>
                          <span className="block text-xs font-normal normal-case tracking-normal text-muted">{i.desc}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        ))}
      </nav>
    </div>
  )
}

// The current section's pages, grouped, under the header: "JAVASCRIPT › TOOLCHAIN  Front-end | Runtimes …".
export function SectionNav({ tab, go }: { tab: string; go: (tab: string) => void }) {
  const current = NAV.find((e) => holds(e, tab)) ?? NAV[0]
  const currentGroup = current.groups?.find((g) => g.items.some((i) => i.tab === tab))
  if (!current.groups) return null
  return (
        <nav className="mt-3 flex flex-wrap items-center gap-x-1 gap-y-2 text-sm" aria-label={`${current.label} pages`}>
          <span className="mr-1 text-xs tracking-wide text-muted uppercase">
            {current.label}
            {currentGroup && current.groups.length > 1 && <span className="opacity-70"> › {currentGroup.title}</span>}
          </span>
          {current.groups.map((g, gi) => (
            <span key={g.title} className="flex flex-wrap items-center gap-1">
              {gi > 0 && <span className="mx-1.5 h-4 w-px bg-axis" aria-hidden />}
              {g.items.map((i) => (
                <button key={i.tab} aria-current={tab === i.tab ? 'page' : undefined} onClick={() => go(i.tab)} className={`rounded-full px-3 py-1 font-normal normal-case tracking-normal transition ${tab === i.tab ? 'bg-surface text-ink ring-1 ring-ink' : 'text-ink-2 hover:bg-surface'}`}>
                  {i.label}
                </button>
              ))}
            </span>
          ))}
        </nav>
  )
}
