import { useState } from 'react'
import { FEATURES, FRAMEWORKS, FW, TREE, detail, level, pathTo, treeIds, type Feature, type Node } from './frameworks.ts'
import { BrandIcon } from './BrandIcon.tsx'
import { LangIcon } from './LangIcon.tsx'
import { ORMS } from './orms.ts'
import { LANGS } from './languages.ts'
import { FwEaseSpeed } from './FwEaseSpeed.tsx'
import { StarsTimeline } from './StarsTimeline.tsx'
import { PythonServers } from './PythonServers.tsx'
import { Section } from './Section.tsx'
import { Chooser, type Choice } from './ToolConcepts.tsx'

const ALL = 'All'
// On the Python timeline, colour by the server model from the WSGI / ASGI section.
const PY_MODEL: Record<string, 'ASGI' | 'WSGI' | 'own loop'> = {
  fastapi: 'ASGI', starlette: 'ASGI', litestar: 'ASGI',
  django: 'WSGI', flask: 'WSGI', falcon: 'WSGI', 'django-ninja': 'WSGI',
  aiohttp: 'own loop', tornado: 'own loop', sanic: 'own loop',
}
const MODEL_COLOR = { ASGI: '#3987e5', WSGI: '#d95926', 'own loop': '#199e70' }
const MODEL_LEGEND = [
  { label: 'ASGI', color: MODEL_COLOR.ASGI },
  { label: 'WSGI (Django and Falcon also ASGI)', color: MODEL_COLOR.WSGI },
  { label: 'asyncio-native or own server', color: MODEL_COLOR['own loop'] },
]
const fmtStars = (n: number) => (n >= 1000 ? `${Math.round(n / 100) / 10}k` : String(n))
// Sequential blue for built in / partly / not included, as in the language heatmap.
const CELL = [
  { bg: '#232322', ink: '#898781', mark: '–', word: 'not included' },
  { bg: '#184f95', ink: '#f0efec', mark: '◐', word: 'partly' },
  { bg: '#86b6ef', ink: '#0b0b0b', mark: '✓', word: 'built in' },
]

function FwChip({ id, on, inPath, onPick }: { id: string; on: boolean; inPath: boolean; onPick: (id: string) => void }) {
  const f = FW[id]
  return (
    <button
      onClick={() => onPick(id)}
      onMouseEnter={() => onPick(id)}
      onFocus={() => onPick(id)}
      className={`inline-flex items-center gap-1.5 rounded-full py-1 pr-2.5 pl-2 text-sm transition ${on ? 'bg-surface text-ink ring-2 ring-ink' : inPath ? 'bg-raised text-ink ring-1 ring-[#3987e5]' : 'bg-raised text-ink-2 ring-1 ring-white/10 hover:text-ink'}`}
    >
      <BrandIcon id={f.id} name={f.name} size={16} />
      {f.name}
      <span className="text-xs text-muted tabular-nums">{fmtStars(f.stars)}</span>
    </button>
  )
}

function Branch({ nodes, selected, path, onPick }: { nodes: Node[]; selected: string; path: Node[]; onPick: (id: string) => void }) {
  return (
    <ul className="ml-2 border-l border-axis pl-4">
      {nodes.map((n, i) => (
        <li key={n.fw ?? `${n.label}-${i}`} className="relative py-1 before:absolute before:top-[1.05rem] before:-left-4 before:w-3 before:border-t before:border-axis">
          {n.fw ? (
            <FwChip id={n.fw} on={n.fw === selected} inPath={path.includes(n)} onPick={onPick} />
          ) : (
            <span className={`inline-block rounded-md px-2 py-0.5 font-mono text-xs ring-1 ${path.includes(n) ? 'text-ink ring-[#3987e5]' : 'text-muted ring-axis'}`}>{n.label}</span>
          )}
          {n.note && <span className="ml-2 text-xs text-muted">{n.note}</span>}
          {n.children && <Branch nodes={n.children} selected={selected} path={path} onPick={onPick} />}
        </li>
      ))}
    </ul>
  )
}

function Detail({ id, onOrms }: { id: string; onOrms: (lang: string) => void }) {
  const f = FW[id]
  return (
    <aside className="h-full rounded-xl bg-surface p-5 ring-1 ring-white/10">
      <div className="flex items-center gap-2">
        <BrandIcon id={f.id} name={f.name} size={32} />
        <h3 className="text-lg font-semibold">{f.name}</h3>
        <span className="ml-auto font-mono text-sm text-muted">{f.year}</span>
      </div>
      <p className="mt-1 text-xs uppercase tracking-wide text-muted">
        {LANGS[f.lang].name} · {f.size} · built on {f.builtOn}
      </p>
      <p className="mt-4 text-ink-2">{f.verdict}</p>
      <dl className="mt-5 grid grid-cols-[6.5rem_1fr] gap-x-3 gap-y-1.5 text-sm">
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
      {ORMS.some((o) => o.lang === f.lang) && (
        <button onClick={() => onOrms(f.lang)} className="mt-4 text-sm text-ink-2 underline decoration-axis underline-offset-2 hover:text-ink hover:decoration-ink-2">
          ORMs for {LANGS[f.lang].name} →
        </button>
      )}
      <p className="mt-5 text-sm text-ink-2">
        {f.stars.toLocaleString('en')} stars · last push {f.lastPush}
      </p>
      <a href={f.repo} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm text-ink-2 underline decoration-axis underline-offset-2 hover:decoration-ink-2">
        {f.repo.replace('https://', '')}
      </a>
    </aside>
  )
}

const FW_CHOICES: Choice[] = [
  { when: 'you’re building an API in TypeScript', pick: ['hono', 'fastify'], label: 'Hono or Fastify', why: 'Hono uses web-standard Request and Response and runs on Node, Bun, Deno and edge platforms; Fastify is the fast, mature Node choice with schema validation.', main: true },
  { when: 'you want structure and dependency injection for a large TypeScript team', pick: ['nest'], label: 'NestJS', why: 'Modules, decorators and DI in the style of Angular and Spring, so every service looks the same.' },
  { when: 'you already have an Express app', pick: ['express'], label: 'Keep Express', why: 'Version 5 is out and everything integrates with it; move to Fastify or Hono when speed or types start to matter.' },
  { when: 'you’re building a Python API with types and OpenAPI docs', pick: ['fastapi', 'litestar'], label: 'FastAPI, or Litestar', why: 'Type hints become validation and interactive docs automatically; Litestar is the more batteries-included alternative.' },
  { when: 'you’re building a full Python site with admin, auth and an ORM', pick: ['django'], label: 'Django, plus Django Ninja for APIs', why: 'The admin, migrations and auth come built in; Django Ninja adds FastAPI-style typed endpoints.' },
  { when: 'you write Go', pick: ['chi', 'gin'], label: 'net/http, then Chi or Gin', why: 'Since Go 1.22 the standard router handles methods and path parameters; add Chi for middleware or Gin for its ecosystem.' },
  { when: 'you write Rust', pick: ['axum'], label: 'Axum', why: 'From the Tokio team, built on Tower middleware; the default pick for new Rust services.' },
  { when: 'you’re on the JVM', pick: ['spring-boot', 'quarkus', 'ktor'], label: 'Spring Boot, Quarkus or Ktor', why: 'Spring Boot is the enterprise default; Quarkus starts fast and compiles to native images; Ktor is idiomatic Kotlin.' },
  { when: 'your team writes C#', pick: ['asp-net-core'], label: 'ASP.NET Core', why: 'Fast, well documented and the only mainstream choice on .NET; minimal APIs keep small services small.' },
  { when: 'you want to ship a product fast in Ruby or PHP', pick: ['rails', 'laravel'], label: 'Rails or Laravel', why: 'Conventions, generators, ORM, queues and auth in one box; small teams move quickly.' },
  { when: 'you need realtime at scale', pick: ['phoenix'], label: 'Phoenix', why: 'Elixir on the Erlang VM: channels and LiveView handle huge numbers of connections.' },
  { when: 'your front end and back end are both TypeScript', pick: ['trpc'], label: 'tRPC', why: 'Call server functions from the client with full types and no API schema; it sits inside Next.js, Express or Fastify.' },
]
const FwChooser = ({ selected, onPick }: { selected: string; onPick: (id: string) => void }) => (
  <Chooser
    items={FW_CHOICES}
    nameOf={(id) => FW[id]?.name}
    note={<>The language decides most of it. Inside a language, pick by how much the framework should decide for you: Django, Rails, NestJS and Spring decide a lot; Flask, Hono and Chi stay out of the way.</>}
    selected={selected}
    onPick={onPick}
  />
)

export function FrameworksPage({ group, onGroup, onOrms }: { group: string; onGroup: (g: string) => void; onOrms: (lang: string) => void }) {
  const groups = TREE.filter((g) => group === ALL || g.title === group)
  const visible = groups.flatMap((g) => treeIds(g.roots))
  const [picked, setPicked] = useState<string>(visible[0] ?? FRAMEWORKS[0].id)
  const selected = visible.includes(picked) ? picked : visible[0]
  const path = TREE.map((g) => pathTo(selected, g.roots)).find(Boolean) ?? []
  const showPython = group === ALL || group === 'Python'
  // Sections after the optional Python one shift by one.
  // Section 02 is the guide; the Python-only section, when shown, takes 03 and pushes the rest down.
  const num = (k: number) => String(k === 1 ? 1 : k + 1 + (showPython ? 1 : 0)).padStart(2, '0')
  const [cell, setCell] = useState<{ id: string; key: Feature } | null>(null)
  const cellValue = cell ? FW[cell.id].features[cell.key] : ''

  return (
    <>
      <div className="flex flex-wrap gap-1 rounded-lg bg-surface p-1 ring-1 ring-white/10">
        {[ALL, ...TREE.map((g) => g.title)].map((t) => (
          <button key={t} aria-pressed={t === group} onClick={() => onGroup(t)} className={`rounded-md px-3 py-1.5 text-sm whitespace-nowrap transition ${t === group ? 'bg-ink text-page shadow' : 'text-ink-2 hover:bg-raised'}`}>
            {t}
            {t !== ALL && <span className="ml-1.5 text-xs opacity-60">{treeIds(TREE.find((g) => g.title === t)!.roots).length}</span>}
          </button>
        ))}
      </div>

      <Section n={num(1)} title="What each framework is built on" lead="Frameworks stack on each other: FastAPI on Starlette, NestJS on Express, Egg on Koa, Laravel on Symfony components. Frameworks on the same base share its strengths and its limits. Pick one to see what it stands on.">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div className="grid gap-4 sm:grid-cols-2">
            {groups.map((g) => (
              <div key={g.title} className={`rounded-xl bg-surface p-4 ring-1 ring-white/10 ${g.roots.length > 2 || group !== ALL ? 'sm:col-span-2' : ''}`}>
                <p className="mb-2 flex items-center gap-2 text-sm font-medium text-ink">
                  {g.langs.map((l) => <LangIcon key={l} id={l} size={16} />)}
                  {g.title}
                </p>
                <div className="-ml-2">
                  <Branch nodes={g.roots} selected={selected} path={path} onPick={setPicked} />
                </div>
              </div>
            ))}
          </div>
          {/* All panels share one grid cell so the area keeps the tallest height and hovering never moves the page. */}
          <div className="grid lg:sticky lg:top-6 lg:self-start" aria-live="polite">
            {visible.map((id) => (
              <div key={id} className={`[grid-area:1/1] ${id === selected ? '' : 'invisible'}`} aria-hidden={id !== selected}>
                <Detail id={id} onOrms={onOrms} />
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section n="02" title="Which one should I use?" lead="Short answer: the framework most people use in your language, unless you have a reason not to. Hono or Fastify for TypeScript, FastAPI or Django for Python, Axum for Rust, Spring Boot on the JVM. Find your situation below.">
        <FwChooser selected={selected} onPick={setPicked} />
      </Section>

      {showPython && (
        <Section n="03" title="Python: WSGI, ASGI, asyncio or its own server?" lead="The roots of the Python tree above are not frameworks but the way a server talks to your code. That choice decides how many requests one worker can hold, whether WebSockets work, and which servers you can run on.">
          <PythonServers onPick={setPicked} />
        </Section>
      )}

      <Section n={num(2)} title="What’s in the box" lead="Which features come built in or as an official plugin, and which you add from the community. Hover a cell for details.">
        <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] border-separate border-spacing-[2px] text-sm">
              <thead>
                <tr>
                  <th className="text-left align-bottom font-normal text-muted">Framework</th>
                  {FEATURES.map((f) => (
                    <th key={f.key} className="w-20 pb-2 text-center align-bottom text-xs font-medium text-muted">{f.label}</th>
                  ))}
                </tr>
              </thead>
              {groups.map((g) => (
                <tbody key={g.title}>
                  <tr>
                    <td colSpan={FEATURES.length + 1} className="pt-4 pb-1 text-xs font-medium tracking-wide text-muted uppercase">{g.title}</td>
                  </tr>
                  {treeIds(g.roots)
                    .map((id) => FW[id])
                    .sort((a, b) => b.stars - a.stars)
                    .map((f) => {
                      const on = f.id === selected
                      return (
                        <tr key={f.id} tabIndex={0} onMouseEnter={() => setPicked(f.id)} onFocus={() => setPicked(f.id)} className="cursor-pointer">
                          <td className={`py-1 pr-3 whitespace-nowrap transition-colors ${on ? 'text-ink' : 'text-ink-2'}`}>
                            <span className="flex items-center gap-2">
                              <BrandIcon id={f.id} name={f.name} size={20} />
                              {f.name}
                            </span>
                          </td>
                          {FEATURES.map(({ key }) => {
                            const v = f.features[key]
                            const c = CELL[level(v)]
                            return (
                              <td key={key} className="p-0" onMouseEnter={() => setCell({ id: f.id, key })}>
                                <div title={detail(v) || c.word} className="rounded-[4px] py-1 text-center text-xs font-medium transition-[filter]" style={{ background: c.bg, color: c.ink, filter: on ? 'none' : 'brightness(0.8)' }}>
                                  {c.mark}
                                </div>
                              </td>
                            )
                          })}
                        </tr>
                      )
                    })}
                </tbody>
              ))}
            </table>
          </div>
          <p className="mt-4 min-h-6 text-sm text-ink-2" aria-live="polite">
            {cell ? (
              <>
                <b className="font-medium text-ink">{FW[cell.id].name}</b> · {FEATURES.find((f) => f.key === cell.key)!.label}: {CELL[level(cellValue)].word}
                {detail(cellValue) && ` (${detail(cellValue)})`}
              </>
            ) : (
              <span className="text-muted">✓ built in or an official plugin · ◐ partly · – not included</span>
            )}
          </p>
        </div>
      </Section>

      <Section n={num(3)} title="Easy to learn vs fast" lead="How quickly you get productive against how fast it serves requests. The easy-and-fast corner is top right; most frameworks trade one for the other.">
        <FwEaseSpeed ids={visible} selected={selected} onPick={setPicked} />
      </Section>

      <Section n={num(4)} title="Age and attention" lead={group === 'Python' ? 'When each Python framework first shipped against the stars on its repo, coloured by server model: the ASGI wave started in 2018 and FastAPI overtook the WSGI veterans within a few years.' : 'When each framework first shipped against the stars on its repo. Pick a language above to zoom in.'}>
        <StarsTimeline
          items={visible.map((id) => FW[id])}
          selected={selected}
          onPick={setPicked}
          icon={(id, x, y) => <BrandIcon id={id} name={FW[id].name} size={12} x={x} y={y} />}
          {...(group === 'Python' ? { colorOf: (id: string) => MODEL_COLOR[PY_MODEL[id]], legend: MODEL_LEGEND } : {})}
        />
      </Section>
    </>
  )
}
