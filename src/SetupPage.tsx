import { BrandIcon } from './BrandIcon.tsx'
import { Section } from './Section.tsx'
import data from './setup.json' with { type: 'json' }

// Generated from the environment repo's Brewfile by `pnpm sync`; edit the Brewfile, not the JSON.
type Item = { id: string; kind: string; name: string; icon?: { img: string } | { path: string; color: string }; tab?: string }
export const SETUP = data as { title: string; groups: { title: string; items: Item[] }[] }[]
export const SETUP_COUNT = SETUP.flatMap((s) => s.groups.flatMap((g) => g.items)).length

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const label = (s: string) => s.replace(/\bcli\b/g, 'CLI')
// "a, b and c"; when the last item has its own "and" (databases and services), commas only, to avoid "and … and".
const list = (xs: string[]) => (xs.length < 2 ? xs[0] ?? '' : xs.at(-1)!.includes(' and ') ? xs.join(', ') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)

function Row({ i }: { i: Item }) {
  const body = (
    <>
      <BrandIcon id={i.id} name={i.name} size={20} logo={i.icon} />
      <span className="truncate">{i.name}</span>
      {i.tab && <span className="ml-auto text-xs text-muted transition group-hover:text-ink-2" aria-hidden>guide →</span>}
    </>
  )
  return (
    <li>
      {i.tab ? (
        <a href={`#${i.tab}`} className="group flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm text-ink hover:bg-raised">{body}</a>
      ) : (
        <span className="flex items-center gap-2.5 px-2 py-1.5 text-sm text-ink-2">{body}</span>
      )}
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
                    <p className="px-2 text-sm text-ink-2">{list(g.items.map((i) => i.name))}</p>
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
