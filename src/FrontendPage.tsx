import { useState } from 'react'
import { FEATURES, FRONT, FRONTS, KINDS, RENDER, childrenOf, detail, kind, level, parentOf, render } from './frontends.ts'
import { BrandIcon } from './BrandIcon.tsx'
import { Section } from './Section.tsx'
import { StarsTimeline } from './StarsTimeline.tsx'
import { StateManagement } from './StateManagement.tsx'
import { Chooser, type Choice } from './ToolConcepts.tsx'

const ALL = 'All'
const CELL = [
  { bg: '#232322', ink: '#898781', mark: '–', word: 'not included' },
  { bg: '#184f95', ink: '#f0efec', mark: '◐', word: 'partly' },
  { bg: '#86b6ef', ink: '#0b0b0b', mark: '✓', word: 'built in or official' },
]
const fmtStars = (n: number) => (n >= 1000 ? `${Math.round(n / 100) / 10}k` : String(n))

function Chip({ id, selected, onPick, small }: { id: string; selected: string; onPick: (id: string) => void; small?: boolean }) {
  const f = FRONT[id]
  const on = id === selected
  return (
    <button
      onMouseEnter={() => onPick(id)}
      onFocus={() => onPick(id)}
      onClick={() => onPick(id)}
      className={`inline-flex items-center gap-1.5 rounded-full py-1 pr-2.5 pl-2 transition ${small ? 'text-[11px]' : 'text-xs'} ${on ? 'bg-surface text-ink ring-2 ring-ink' : 'bg-surface/80 text-ink-2 ring-1 ring-white/10 hover:text-ink'}`}
    >
      <BrandIcon id={f.id} name={f.name} size={12} />
      {f.name}
      {!small && <span className="text-[10px] text-muted tabular-nums">{fmtStars(f.stars)}</span>}
    </button>
  )
}

function Detail({ id }: { id: string }) {
  const f = FRONT[id]
  const parent = parentOf(f)
  return (
    <aside className="h-full rounded-xl bg-surface p-5 ring-1 ring-white/10">
      <div className="flex items-center gap-2">
        <BrandIcon id={f.id} name={f.name} size={22} />
        <h3 className="text-lg font-semibold">{f.name}</h3>
        <span className="ml-auto font-mono text-sm text-muted">{f.year}</span>
      </div>
      <p className="mt-1 text-xs uppercase tracking-wide text-muted">
        {f.category}
        {f.builtOn && ` · built on ${f.builtOn}`}
        {f.backedBy && ` · ${f.backedBy}`}
      </p>
      <p className="mt-4 text-ink-2">{f.verdict}</p>
      <dl className="mt-5 grid grid-cols-[6.5rem_1fr] gap-x-3 gap-y-1.5 text-sm">
        {[
          ['Rendering', parent ? `${f.rendering} (from ${FRONT[parent].name})` : f.rendering],
          ['Templates', f.templating],
          ['Reactivity', f.reactivity],
        ].map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-muted">{k}</dt>
            <dd className="text-ink-2">{v}</dd>
          </div>
        ))}
        {FEATURES.map(({ key, label }) => {
          const v = f.features[key]
          const lv = level(v)
          return (
            <div key={key} className="contents">
              <dt className="text-muted">{label}</dt>
              <dd className={lv === 2 ? 'text-[#5fc49c]' : lv === 1 ? 'text-ink-2' : 'text-muted'}>
                <span className="mr-1.5 inline-block w-3 text-center">{CELL[lv].mark}</span>
                {detail(v) || CELL[lv].word}
              </dd>
            </div>
          )
        })}
      </dl>
      <p className="mt-5 text-sm text-ink-2">
        {f.stars.toLocaleString('en')} stars · last push {f.lastPush}
      </p>
      <a href={f.repo} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm text-ink-2 underline decoration-axis underline-offset-2 hover:decoration-ink-2">
        {f.repo.replace('https://', '')}
      </a>
    </aside>
  )
}

const FRONT_CHOICES: Choice[] = [
  { when: 'you’re building an app and want the biggest ecosystem and hiring pool', pick: ['react', 'next', 'react-router'], label: 'React, with Next.js or React Router', why: 'Most libraries, answers and jobs. Use it through a framework that brings routing, server rendering and data loading.', main: true },
  { when: 'you want templates that read like HTML and a gentler start', pick: ['vue', 'nuxt'], label: 'Vue, with Nuxt', why: 'Single-file components, built-in reactivity and an official router and store; Nuxt adds server rendering.' },
  { when: 'you want less code and small bundles', pick: ['svelte', 'sveltekit'], label: 'Svelte, with SvelteKit', why: 'A compiler writes the DOM updates, so there is no virtual DOM and little runtime to ship.' },
  { when: 'you’re a large team that wants one way to do everything', pick: ['angular'], label: 'Angular', why: 'Router, forms, HTTP, testing and dependency injection in the box, with strong conventions.' },
  { when: 'you’re building a blog, docs or marketing site', pick: ['astro'], label: 'Astro', why: 'Renders HTML at build or request time and ships JavaScript only for the interactive islands; use any UI library inside.' },
  { when: 'your backend already renders HTML (Django, Rails, Go, Laravel)', pick: ['htmx', 'alpine'], label: 'htmx, plus Alpine.js', why: 'Swap parts of the page with HTML from the server instead of building a separate JS app; Alpine handles small bits of client state.' },
  { when: 'you need top runtime performance with a React-like style', pick: ['solid'], label: 'Solid', why: 'JSX with fine-grained signals: only the changed text node updates, no re-renders.' },
  { when: 'you’re building widgets or a design system for any framework', pick: ['lit'], label: 'Lit', why: 'Standard web components that work in React, Vue, Angular or plain HTML.' },
]
const FrontChooser = ({ selected, onPick }: { selected: string; onPick: (id: string) => void }) => (
  <Chooser
    items={FRONT_CHOICES}
    nameOf={(id) => FRONT[id]?.name}
    note={<>Pick the meta-framework as well as the library: routing, server rendering and data loading are where most of the day-to-day work is. All of these run well; team experience usually matters more than benchmarks.</>}
    selected={selected}
    onPick={onPick}
  />
)

export function FrontendPage() {
  const [filter, setFilter] = useState<string>(ALL)
  const inFilter = (id: string) => filter === ALL || KINDS[kind(FRONT[parentOf(FRONT[id]) ?? id])].title === filter
  const visible = FRONTS.map((f) => f.id).filter(inFilter)
  const [picked, setPicked] = useState('react')
  const selected = visible.includes(picked) ? picked : visible[0]
  const tops = (k: number) => visible.filter((id) => !parentOf(FRONT[id]) && kind(FRONT[id]) === k)

  return (
    <>
      <div className="flex flex-wrap gap-1 rounded-lg bg-surface p-1 ring-1 ring-white/10">
        {[ALL, ...KINDS.map((k) => k.title)].map((t) => (
          <button key={t} aria-pressed={t === filter} onClick={() => setFilter(t)} className={`rounded-md px-3 py-1.5 text-sm whitespace-nowrap transition ${t === filter ? 'bg-ink text-page shadow' : 'text-ink-2 hover:bg-raised'}`}>
            {t}
          </button>
        ))}
      </div>

      <Section n="01" title="Libraries and what’s built on them" lead="UI libraries draw components; app frameworks bring routing, forms and conventions; meta-frameworks add routing, server rendering and data loading on top of a UI library. Pick one to see the details.">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div className="space-y-3">
            {KINDS.map((k, i) => {
              const ids = tops(i)
              if (!ids.length) return null
              return (
                <div key={k.title} className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
                  <p className="text-sm font-medium text-ink">{k.title}</p>
                  <p className="text-xs text-muted">{k.sub}</p>
                  <div className="mt-3 flex flex-wrap gap-x-3 gap-y-2">
                    {ids.map((id) => {
                      const kids = childrenOf(id)
                      return (
                        <span key={id} className={`inline-flex items-center gap-1.5 ${kids.length ? 'rounded-full bg-raised/60 py-0.5 pr-1.5 pl-0.5 ring-1 ring-[#3987e5]/40' : ''}`}>
                          <Chip id={id} selected={selected} onPick={setPicked} />
                          {kids.length > 0 && <span className="text-xs text-muted">→</span>}
                          {kids.map((c) => <Chip key={c} id={c} selected={selected} onPick={setPicked} small />)}
                        </span>
                      )
                    })}
                  </div>
                </div>
              )
            })}
            <p className="text-xs text-muted">Outlined groups show a library with the meta-frameworks built on it (React → Next.js, React Router).</p>
          </div>
          {/* All panels share one grid cell so the area keeps the tallest height and hovering never moves the page. */}
          <div className="grid lg:sticky lg:top-6 lg:self-start" aria-live="polite">
            {visible.map((id) => (
              <div key={id} className={`[grid-area:1/1] ${id === selected ? '' : 'invisible'}`} aria-hidden={id !== selected}>
                <Detail id={id} />
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section n="02" title="Which one should I use?" lead="Short answer: React with a framework if you have no strong reason otherwise, Astro for content sites, and htmx when your server already renders HTML. Find your situation below.">
        <FrontChooser selected={selected} onPick={setPicked} />
      </Section>

      <Section n="03" title="How it updates the page" lead="When state changes, something has to update the DOM. Re-rendering and diffing a virtual DOM is the classic answer; compilers and signals skip the diff; resumable and server-first approaches avoid shipping most of the JavaScript at all.">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {RENDER.map((r, i) => {
            const ids = visible.filter((id) => render(FRONT[id]) === i)
            return (
              <div key={r.title} className={`rounded-lg p-3 ring-1 ring-white/5 ${ids.length ? 'bg-surface' : 'bg-surface opacity-40'}`}>
                <p className="text-sm font-medium text-ink">{r.title}</p>
                <p className="text-xs text-muted">{r.sub}</p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {ids.map((id) => <Chip key={id} id={id} selected={selected} onPick={setPicked} small />)}
                </div>
              </div>
            )
          })}
        </div>
        <p className="mt-3 text-xs text-muted">Meta-frameworks use their UI library’s approach: Next.js and React Router render with React, Nuxt with Vue, SvelteKit with Svelte.</p>
      </Section>

      <Section n="04" title="State management" lead="Where shared state lives decides how an update travels and how much of the page re-renders. Same click, five approaches.">
        <StateManagement />
      </Section>

      <Section n="05" title="What’s in the box" lead="Server rendering, routing, state management, TypeScript and web components: built in or official, partly, or left to the ecosystem. Hover a row for details.">
        <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-separate border-spacing-[2px] text-sm">
              <thead>
                <tr>
                  <th className="text-left align-bottom font-normal text-muted">Tool</th>
                  {FEATURES.map((f) => (
                    <th key={f.key} className="w-28 pb-2 text-center align-bottom text-xs font-medium text-muted">{f.label}</th>
                  ))}
                </tr>
              </thead>
              {KINDS.map((k, i) => {
                const ids = visible.filter((id) => kind(FRONT[parentOf(FRONT[id]) ?? id]) === i)
                if (!ids.length) return null
                return (
                  <tbody key={k.title}>
                    <tr>
                      <td colSpan={FEATURES.length + 1} className="pt-4 pb-1 text-xs font-medium tracking-wide text-muted uppercase">{k.title}</td>
                    </tr>
                    {ids.map((id) => {
                      const f = FRONT[id]
                      const on = id === selected
                      return (
                        <tr key={id} tabIndex={0} onMouseEnter={() => setPicked(id)} onFocus={() => setPicked(id)} className="cursor-pointer">
                          <td className={`py-1 pr-3 whitespace-nowrap ${on ? 'text-ink' : 'text-ink-2'}`}>
                            <span className="flex items-center gap-2">
                              <BrandIcon id={f.id} name={f.name} size={14} />
                              {parentOf(f) && <span className="text-muted">↳</span>}
                              {f.name}
                            </span>
                          </td>
                          {FEATURES.map(({ key }) => {
                            const v = f.features[key]
                            const c = CELL[level(v)]
                            return (
                              <td key={key} className="p-0">
                                <div title={detail(v) || c.word} className="rounded-[4px] py-1 text-center text-xs font-medium" style={{ background: c.bg, color: c.ink, filter: on ? 'none' : 'brightness(0.8)' }}>
                                  {c.mark}
                                </div>
                              </td>
                            )
                          })}
                        </tr>
                      )
                    })}
                  </tbody>
                )
              })}
            </table>
          </div>
          <p className="mt-3 text-xs text-muted">✓ built in or official · ◐ partly or experimental · – left to the ecosystem (the detail panel names the usual choice)</p>
        </div>
      </Section>

      <Section n="06" title="Age and attention" lead="When each tool first shipped against the stars on its repo. React still leads by far; Vue’s current repo shows fewer stars than its archived Vue 2 repo (209k).">
        <StarsTimeline items={visible.map((id) => FRONT[id])} selected={selected} onPick={setPicked} icon={(id, x, y) => <BrandIcon id={id} name={FRONT[id].name} size={12} x={x} y={y} />} />
        <p className="mt-2 text-xs text-muted">Nuxt and Astro stars come from the static-site notes and may be a little older.</p>
      </Section>
    </>
  )
}
