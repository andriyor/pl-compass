import { useState, type ReactNode } from 'react'
import { BrandIcon } from './BrandIcon.tsx'
import { Section } from './Section.tsx'
import { StarsTimeline, type TimelineItem } from './StarsTimeline.tsx'
import { CATS, TOOL, inCat, isNative, type Tool } from './tools.ts'

const Icon = ({ t, size = 12 }: { t: Tool; size?: number }) => <BrandIcon id={t.id} name={t.name} size={size} />

export function ToolChip({ id, selected, onPick }: { id: string; selected: string; onPick: (id: string) => void }) {
  const t = TOOL[id]
  const on = id === selected
  return (
    <button
      onMouseEnter={() => onPick(id)}
      onFocus={() => onPick(id)}
      onClick={() => onPick(id)}
      className={`inline-flex items-center gap-1.5 rounded-full py-1 pr-2.5 pl-2 text-xs transition ${on ? 'bg-surface text-ink ring-2 ring-ink' : 'bg-surface/80 text-ink-2 ring-1 ring-white/10 hover:text-ink'}`}
    >
      <Icon t={t} />
      {t.name}
    </button>
  )
}

function Detail({ id }: { id: string }) {
  const t = TOOL[id]
  const facts = [
    ['Written in', t.lang],
    ['Built on', t.builtOn],
    ['Engine', t.engine],
    ['Role', t.role],
    ['Listed under', t.categories.map((c) => CATS[c]?.title ?? c).join(', ')],
  ].filter(([, v]) => v)
  return (
    <aside className="h-full rounded-xl bg-surface p-5 ring-1 ring-white/10">
      <div className="flex items-center gap-2">
        <Icon t={t} size={22} />
        <h3 className="text-lg font-semibold">{t.name}</h3>
        <span className="ml-auto font-mono text-sm text-muted">{t.year}</span>
      </div>
      <p className="mt-4 text-ink-2">{t.verdict}</p>
      <dl className="mt-5 grid grid-cols-[6.5rem_1fr] gap-x-3 gap-y-1.5 text-sm">
        {facts.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-muted">{k}</dt>
            <dd className="text-ink-2">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-5 text-sm text-ink-2">
        {t.stars.toLocaleString('en')} stars{t.lastPush && ` · last push ${t.lastPush}`}
        {t.repoNote && <span className="block text-xs text-muted">{t.repoNote}</span>}
      </p>
      <a href={t.site || t.repo} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm text-ink-2 underline decoration-axis underline-offset-2 hover:decoration-ink-2">
        {(t.site || t.repo).replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '')}
      </a>
    </aside>
  )
}

// Share of each category written in a compiled language, the story of JS tooling since 2020.
function NativeShare({ cats, selected, onPick }: { cats: string[]; selected: string; onPick: (id: string) => void }) {
  return (
    <div className="space-y-3 rounded-xl bg-surface p-4 ring-1 ring-white/10">
      {cats.map((c) => {
        const all = inCat(c).sort((a, b) => a.year - b.year)
        const native = all.filter(isNative)
        return (
          <div key={c} className="grid gap-2 md:grid-cols-[11rem_1fr] md:items-center">
            <p className="text-sm text-ink">
              {CATS[c].title}
              <span className="ml-2 text-xs text-muted tabular-nums">{native.length}/{all.length} native</span>
            </p>
            <div className="flex flex-wrap gap-1">
              {all.map((t) => (
                <button
                  key={t.id}
                  onMouseEnter={() => onPick(t.id)}
                  onFocus={() => onPick(t.id)}
                  onClick={() => onPick(t.id)}
                  title={`${t.name} · ${t.lang} · ${t.year}`}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs transition ${isNative(t) ? 'bg-[#184f95] text-ink' : 'bg-raised text-ink-2'} ${t.id === selected ? 'ring-2 ring-ink' : ''}`}
                >
                  {t.name}
                  <span className="opacity-60">{t.lang === 'TypeScript' ? 'TS' : t.lang === 'JavaScript' ? 'JS' : t.lang}</span>
                </button>
              ))}
            </div>
          </div>
        )
      })}
      <p className="text-xs text-muted">Oldest first. Blue: written in a compiled language (Rust, Go, Zig, C, C++, OCaml). Grey: JavaScript, TypeScript, Python or shell.</p>
    </div>
  )
}

export type Concept = { title: string; lead: string; node: (selected: string, pick: (id: string) => void) => ReactNode }

export function ToolsPage({ cats, first, concepts, timelineNote }: { cats: string[]; first: string; concepts: Concept[]; timelineNote?: string }) {
  const [picked, setPicked] = useState(first)
  const ids = [...new Set(cats.flatMap((c) => inCat(c).map((t) => t.id)))]
  const selected = ids.includes(picked) ? picked : first
  const items = ids.map((id) => TOOL[id]) as TimelineItem[]
  const n = (i: number) => String(i).padStart(2, '0')

  return (
    <>
      <Section n="01" title="Who does what" lead="The tools in this layer by the job they do. Some appear in more than one group. Pick one to see the details.">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div className="grid gap-2 sm:grid-cols-2">
            {cats.map((c) => {
              const list = inCat(c).sort((a, b) => b.stars - a.stars)
              return (
                <div key={c} className="rounded-lg bg-raised/60 p-3 ring-1 ring-white/5">
                  <p className="flex items-baseline gap-2 text-sm font-medium text-ink">
                    {CATS[c].title}
                    <span className="text-xs font-normal text-muted">{list.length}</span>
                  </p>
                  <p className="text-xs text-muted">{CATS[c].sub}</p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {list.map((t) => <ToolChip key={t.id} id={t.id} selected={selected} onPick={setPicked} />)}
                  </div>
                </div>
              )
            })}
          </div>
          {/* Every panel sits in one grid cell and only the selected one shows, so the cell keeps the tallest panel's height and hovering never moves the page. */}
          <div className="grid lg:sticky lg:top-6 lg:self-start" aria-live="polite">
            {ids.map((id) => (
              <div key={id} className={`[grid-area:1/1] ${id === selected ? '' : 'invisible'}`} aria-hidden={id !== selected}>
                <Detail id={id} />
              </div>
            ))}
          </div>
        </div>
      </Section>

      {concepts.map((c, i) => (
        <Section key={c.title} n={n(i + 2)} title={c.title} lead={c.lead}>
          {c.node(selected, setPicked)}
        </Section>
      ))}

      <Section n={n(concepts.length + 2)} title="The native rewrite" lead="Since about 2020, the slow parts of developer tooling have been rewritten in Rust, Go and Zig, usually 10–100× faster. Here is how far each group has moved.">
        <NativeShare cats={cats} selected={selected} onPick={setPicked} />
      </Section>

      <Section n={n(concepts.length + 3)} title="Age and attention" lead="When each tool first shipped against the stars on its repo.">
        <StarsTimeline items={items} selected={selected} onPick={setPicked} maxLabels={18} icon={(id, x, y) => <BrandIcon id={id} name={TOOL[id].name} size={12} x={x} y={y} />} />
        {timelineNote && <p className="mt-2 text-xs text-muted">{timelineNote}</p>}
      </Section>
    </>
  )
}
