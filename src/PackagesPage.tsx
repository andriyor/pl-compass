import { useState } from 'react'
import { BrandIcon } from './BrandIcon.tsx'
import { LANGS } from './languages.ts'
import { BOX, LAYOUTS, PM, PMS, detail, level } from './packages.ts'
import { Section } from './Section.tsx'
import { Chooser, type Choice } from './ToolConcepts.tsx'
import { StarsTimeline } from './StarsTimeline.tsx'

const CELL = {
  [-1]: { bg: 'transparent', ink: '#52514e', mark: '·', word: 'not noted' },
  0: { bg: '#232322', ink: '#898781', mark: '–', word: 'no' },
  1: { bg: '#184f95', ink: '#f0efec', mark: '◐', word: 'partly' },
  2: { bg: '#86b6ef', ink: '#0b0b0b', mark: '✓', word: 'yes' },
}

const PmIcon = ({ id, size, x, y }: { id: string; size?: number; x?: number; y?: number }) => <BrandIcon id={id} name={PM[id].name} size={size} x={x} y={y} />

// Note values mix prose with bare URLs and markdown links; show links as short host names.
function Rich({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\)|https?:\/\/\S+)/g)
  return (
    <>
      {parts.map((p, i) => {
        const md = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
        const url = md ? md[2] : /^https?:\/\//.test(p) ? p : null
        if (!url) return p
        const label = md ? md[1] : new URL(url).hostname.replace(/^www\./, '')
        return (
          <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="underline decoration-axis underline-offset-2 hover:decoration-ink-2">
            {label}
          </a>
        )
      })}
    </>
  )
}

function Detail({ id }: { id: string }) {
  const p = PM[id]
  return (
    <aside className="h-full rounded-xl bg-surface p-5 ring-1 ring-white/10">
      <div className="flex items-center gap-2">
        <PmIcon id={p.id} size={22} />
        <h3 className="text-lg font-semibold">{p.name}</h3>
        <span className="ml-auto font-mono text-sm text-muted">{p.year}</span>
      </div>
      <p className="mt-1 text-xs uppercase tracking-wide text-muted">
        written in {LANGS[p.lang]?.name ?? p.lang}
        {p.byOrg && ` · by ${p.byOrg.replace(/^\+\s*/, '')}`}
      </p>
      <p className="mt-4 text-ink-2">{p.verdict}</p>
      <dl className="mt-5 grid grid-cols-[6.5rem_1fr] gap-x-3 gap-y-1.5 text-sm">
        {[
          ['Config', p.configFile],
          ['Speed', p.performance],
        ]
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-muted">{k}</dt>
              <dd className="break-words text-ink-2"><Rich text={v} /></dd>
            </div>
          ))}
        {[...LAYOUTS.map((l) => ({ key: l.key, label: l.title })), ...BOX].map(({ key, label }) => {
          const v = p.features[key]
          const lv = level(v)
          if (lv < 0) return null
          return (
            <div key={key} className="contents">
              <dt className="text-muted">{label}</dt>
              <dd className={`break-words ${lv === 2 ? 'text-[#5fc49c]' : lv === 1 ? 'text-ink-2' : 'text-muted'}`}>
                <span className="mr-1.5 inline-block w-3 text-center">{CELL[lv].mark}</span>
                {detail(v) ? <Rich text={detail(v)} /> : CELL[lv].word}
              </dd>
            </div>
          )
        })}
      </dl>
      <p className="mt-5 text-sm text-ink-2">
        {p.stars.toLocaleString('en')} stars{p.id === 'bun-install' && ' (the whole Bun repo)'}
      </p>
      <a href={p.repo} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm text-ink-2 underline decoration-axis underline-offset-2 hover:decoration-ink-2">
        {p.repo.replace('https://', '')}
      </a>
    </aside>
  )
}

// The same project, three ways to lay it out: app depends on react and lodash; react depends on loose-envify.
const TREES = [
  {
    key: 'hoisted_mode',
    title: 'Hoisted',
    sub: 'npm’s default, Yarn 1',
    lines: ['node_modules/', '  react/', '  lodash/', '  loose-envify/   ← lifted to the top'],
    phantom: true,
    note: 'Everything is flattened into one folder. Works with every tool, but your code can import loose-envify without declaring it, and breaks when react stops depending on it.',
  },
  {
    key: 'symlink_store_mode',
    title: 'Symlinked store',
    sub: 'pnpm’s default',
    lines: ['node_modules/', '  react  → .pnpm/react@19/node_modules/react', '  lodash → .pnpm/lodash@4/node_modules/lodash', '  .pnpm/', '    react@19/node_modules/', '      react/  loose-envify/'],
    phantom: false,
    note: 'Only your declared dependencies sit at the top, as links into a store. Files are hard-linked from one global store, so each version is on disk once.',
  },
  {
    key: 'pnp_mode',
    title: 'Plug’n’Play',
    sub: 'Yarn 2+ default',
    lines: ['(no node_modules)', '.pnp.cjs   react  → .yarn/cache/react-19.zip', '           lodash → .yarn/cache/lodash-4.zip', '.yarn/cache/  *.zip'],
    phantom: false,
    note: 'A generated loader tells Node where each package lives, straight from zip files. Fastest and strictest, but some tools expect a real node_modules.',
  },
] as const

function Layouts() {
  const [probe, setProbe] = useState(false)
  return (
    <div className="space-y-4">
      <button
        aria-pressed={probe}
        onClick={() => setProbe((v) => !v)}
        className={`rounded-full border px-4 py-1.5 text-sm transition ${probe ? 'border-ink bg-ink text-page' : 'border-axis text-ink-2 hover:border-muted'}`}
      >
        Try <code className="font-mono">import 'loose-envify'</code> from your app
      </button>
      <div className="grid gap-4 lg:grid-cols-3">
        {TREES.map((t) => {
          const who = PMS.filter((p) => level(p.features[t.key]) > 0)
          return (
            <figure key={t.key} className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
              <figcaption>
                <p className="text-sm font-medium">{t.title}</p>
                <p className="text-xs text-muted">{t.sub}</p>
              </figcaption>
              <pre className="mt-3 overflow-x-auto rounded-lg bg-raised p-3 font-mono text-[11px] leading-relaxed text-ink-2">
                {t.lines.map((l) => (
                  <span key={l} className={probe && l.includes('loose-envify') ? 'text-ink' : undefined}>{l + '\n'}</span>
                ))}
              </pre>
              <p className={`mt-2 h-5 text-sm font-medium transition-opacity ${probe ? 'opacity-100' : 'opacity-0'} ${t.phantom ? 'text-[#e5794d]' : 'text-[#5fc49c]'}`}>
                {t.phantom ? 'Works, by accident: a phantom dependency' : 'Fails: not declared in package.json'}
              </p>
              <p className="mt-1 text-sm text-ink-2">{t.note}</p>
              <p className="mt-3 text-xs text-muted">Supported by: {who.map((p) => p.name).join(', ') || 'none noted'}</p>
            </figure>
          )
        })}
      </div>
      <p className="text-xs text-muted">“Isolated” in the notes means each workspace package sees only its own dependencies; pnpm and the symlinked layouts give you that by default.</p>
    </div>
  )
}

// Published benchmarks, copied as printed. Each is run by one of the tools it measures, so both are named on the card.
// aube: https://aube.sh/benchmarks.html (updated 2026-11-29), ~1400-package fixture, medians, local registry at 500 Mbit/s and 50 ms.
const AUBE_BENCH = {
  tools: [
    { label: 'aube 2.11', id: 'aube' },
    { label: 'aube, no global store', id: 'aube' },
    { label: 'Bun 1.4', id: 'bun-install' },
    { label: 'Deno 2.9', id: '' },
    { label: 'pnpm 12.23', id: 'pnpm' },
    { label: 'npm 11.9', id: 'npm' },
    { label: 'Yarn 4.19', id: 'yarn' },
  ],
  scenarios: [
    { title: 'Fresh install, warm cache', ms: [182, 484, 219, 533, 763, 5750, 5630] },
    { title: 'Fresh install, cold cache', ms: [1690, 1610, 1650, 1800, 17870, 8410, 9680] },
    { title: 'Update after git pull', ms: [160, 230, 144, 256, 493, 2200, 3280] },
    { title: 'Install when already installed', ms: [26, 13, 49, 81, 126, 1180, 2440] },
  ],
}
// pnpm: https://pnpm.io/benchmarks (data fetched 2026-11-29), "alotta-packages" project (~1 GB of toolchains), fastest of 3 runs, 200 Mbit/s and 50 ms.
const PNPM_BENCH = [
  ['Clean install', '1m 40s', '14.0s'],
  ['With lockfile (CI)', '27.7s', '8.88s'],
  ['With cache', '27.5s', '2.71s'],
  ['Cache + lockfile', '14.7s', '2.17s'],
  ['Nothing changed', '1.62s', '20ms'],
  ['One dependency bumped', '12.8s', '2.05s'],
]
const fmt = (ms: number) => (ms >= 1000 ? `${(ms / 1000).toFixed(ms >= 10000 ? 1 : 2)}s` : `${ms}ms`)

function Speed({ selected, onPick }: { selected: string; onPick: (id: string) => void }) {
  const [k, setK] = useState(0)
  const sc = AUBE_BENCH.scenarios[k]
  const max = Math.max(...sc.ms)
  const best = Math.min(...sc.ms)
  const rows = AUBE_BENCH.tools.map((t, i) => ({ ...t, ms: sc.ms[i] })).sort((a, b) => a.ms - b.ms)
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
        <div className="flex flex-wrap gap-1" role="tablist" aria-label="Scenario">
          {AUBE_BENCH.scenarios.map((x, j) => (
            <button key={x.title} role="tab" aria-selected={k === j} onClick={() => setK(j)} className={`rounded-md px-3 py-1.5 text-xs transition ${k === j ? 'bg-ink text-page' : 'text-ink-2 hover:bg-raised'}`}>
              {x.title}
            </button>
          ))}
        </div>
        <ul className="mt-4 space-y-1.5" aria-live="polite">
          {rows.map((r) => {
            const on = !!r.id && r.id === selected
            return (
              <li key={r.label}>
                <button
                  disabled={!r.id}
                  onMouseEnter={() => r.id && onPick(r.id)}
                  onFocus={() => r.id && onPick(r.id)}
                  onClick={() => r.id && onPick(r.id)}
                  className={`grid w-full grid-cols-[11.5rem_1fr_4rem] items-center gap-3 rounded-md px-2 py-1 text-left text-sm ${on ? 'bg-raised ring-1 ring-ink' : ''} ${r.id ? 'cursor-pointer' : 'cursor-default'}`}
                >
                  <span className="flex items-center gap-2 truncate text-ink-2">
                    {r.id ? <PmIcon id={r.id} size={14} /> : <span className="inline-block w-3.5" />}
                    {r.label}
                  </span>
                  <span className="h-3 rounded-full bg-raised">
                    <span className="block h-full rounded-full transition-all duration-300" style={{ width: `${Math.max(1, (r.ms / max) * 100)}%`, background: r.id ? '#3987e5' : '#52514e' }} />
                  </span>
                  <span className="text-right font-mono text-xs text-ink-2 tabular-nums">
                    {fmt(r.ms)}
                    <span className="block text-[10px] text-muted">{r.ms === best ? 'fastest' : `${(r.ms / best).toFixed(r.ms / best >= 10 ? 0 : 1)}×`}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
        <p className="mt-3 text-xs text-muted">
          Shorter is faster; × is how many times slower than the fastest. From <a href="https://aube.sh/benchmarks.html" target="_blank" rel="noopener noreferrer" className="underline decoration-axis underline-offset-2">aube’s benchmark</a> (updated 2026-11-29): one ~1,400-package project, medians, local registry. aube runs it and turns its shared store on by default; pnpm’s equivalent is off. The last scenario is mostly start-up time.
        </p>
      </div>
      <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
        <p className="text-sm font-medium text-ink">npm against pnpm, pnpm’s numbers</p>
        <p className="text-xs text-muted">A ~1 GB project of 14 toolchains (Angular, Nest, Vite, webpack, Storybook)</p>
        <table className="mt-3 w-full text-sm">
          <thead>
            <tr className="text-xs text-muted">
              <th className="pb-1.5 text-left font-normal" />
              <th className="pb-1.5 text-right font-normal">npm 12.2</th>
              <th className="pb-1.5 text-right font-normal">pnpm 12.25</th>
            </tr>
          </thead>
          <tbody>
            {PNPM_BENCH.map(([k2, a, b]) => (
              <tr key={k2} className="border-t border-grid">
                <td className="py-1.5 text-ink-2">{k2}</td>
                <td className="py-1.5 text-right font-mono text-xs text-muted tabular-nums">{a}</td>
                <td className="py-1.5 text-right font-mono text-xs text-ink tabular-nums">{b}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-xs text-muted">
          From <a href="https://pnpm.io/benchmarks" target="_blank" rel="noopener noreferrer" className="underline decoration-axis underline-offset-2">pnpm.io/benchmarks</a> (fetched 2026-11-29), fastest of three runs. pnpm runs it; Yarn and Bun are not included. Speeds differ by project and machine, so treat both cards as direction, not a ranking.
        </p>
      </div>
    </div>
  )
}

const PM_CHOICES: Choice[] = [
  { when: 'you’re starting a project or a monorepo', pick: ['pnpm'], label: 'pnpm', why: 'Strict symlinked node_modules, one shared store on disk, workspaces with --filter and catalogs, and dependency install scripts blocked by default. Mature and widely supported.', main: true },
  { when: 'you can’t install anything extra, or it’s a small script or tutorial', pick: ['npm'], label: 'npm', why: 'Ships with Node and works everywhere; slower, and hoisting lets undeclared imports work by accident.' },
  { when: 'your project runs on Bun', pick: ['bun-install'], label: 'bun install', why: 'Built into the runtime and among the fastest in every benchmark below.' },
  { when: 'you have a Yarn 2+ setup with Plug’n’Play or constraints that works', pick: ['yarn'], label: 'Keep Yarn', why: 'PnP and constraints are powerful once set up; moving away means redoing that work. For a new project, pnpm is simpler.' },
  { when: 'you’re on pnpm and want faster installs now', pick: ['aube'], label: 'aube', why: 'Reads your pnpm lockfile and workspace file as they are and installs faster, but it is only months old: try it on a branch first.' },
  { when: 'you care most about supply-chain safety', pick: ['pnpm', 'nub', 'aube'], label: 'pnpm, nub or aube', why: 'All three refuse to run dependency install scripts unless you allow them; nub also waits 24 hours before installing a freshly published version.' },
  { when: 'you run a Deno project', pick: [], label: 'deno install', why: 'Built into the runtime: deno add and deno install handle npm packages directly.' },
]
const PmChooser = ({ selected, onPick }: { selected: string; onPick: (id: string) => void }) => (
  <Chooser
    items={PM_CHOICES}
    nameOf={(id) => PM[id]?.name}
    note={<>The newer managers (aube, nub, upm) move fast; check their notes before betting a big repo on them. Switching is cheap: delete node_modules and the lockfile, run the new install, and commit the new lockfile.</>}
    selected={selected}
    onPick={onPick}
  />
)

export function PackagesPage() {
  const [picked, setPicked] = useState('pnpm')

  return (
    <>
      <Section n="01" title="Ranked for a monorepo" lead="Each manager scored 1–10 for fit in a JavaScript or TypeScript monorepo, weighing speed, strictness, workspace tools and maturity. Pick one to see the details.">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <ol className="space-y-1.5">
            {PMS.map((p) => {
              const on = p.id === picked
              return (
                <li key={p.id}>
                  <button
                    onMouseEnter={() => setPicked(p.id)}
                    onFocus={() => setPicked(p.id)}
                    onClick={() => setPicked(p.id)}
                    className={`grid w-full grid-cols-[7rem_1fr_2rem] items-center gap-3 rounded-lg px-3 py-2 text-left transition ${on ? 'bg-surface ring-2 ring-ink' : 'bg-surface/60 ring-1 ring-white/5 hover:bg-surface'}`}
                  >
                    <span className="flex items-center gap-2 text-sm text-ink">
                      <PmIcon id={p.id} size={14} />
                      {p.name}
                    </span>
                    <span className="h-2.5 rounded-full bg-raised">
                      <span className="block h-full rounded-full bg-[#3987e5]" style={{ width: `${p.rankFit * 10}%`, opacity: on ? 1 : 0.7 }} />
                    </span>
                    <span className="text-right font-mono text-sm text-ink-2 tabular-nums">{p.rankFit}</span>
                  </button>
                </li>
              )
            })}
          </ol>
          {/* Every panel sits in one grid cell and only the selected one shows, so the cell keeps the tallest panel's height and hovering never moves the page. */}
          <div className="grid lg:sticky lg:top-6 lg:self-start" aria-live="polite">
            {PMS.map((p) => p.id).map((id) => (
              <div key={id} className={`[grid-area:1/1] ${id === picked ? '' : 'invisible'}`} aria-hidden={id !== picked}>
                <Detail id={id} />
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section n="02" title="Which one should I use?" lead="Short answer: pnpm for almost everything, your runtime’s own installer on Bun or Deno, and npm when you can’t install anything. Find your situation below.">
        <PmChooser selected={picked} onPick={setPicked} />
      </Section>

      <Section n="03" title="How fast" lead="Install times from two published benchmarks, each run by one of the tools in it. In aube’s, Bun and aube lead every scenario and npm and Yarn trail; pnpm is close on warm installs but slowest of all on a cold cache. pnpm’s own benchmark shows it 3–80× faster than npm.">
        <Speed selected={picked} onPick={setPicked} />
      </Section>

      <Section n="04" title="Where node_modules comes from" lead="The biggest difference between package managers is how they lay dependencies out on disk. It decides disk use, install speed and whether undeclared imports quietly work.">
        <Layouts />
      </Section>

      <Section n="05" title="What’s in the box" lead="Workspace, safety and update features, as recorded in the notes. A dot means the note doesn’t say yet. Hover a row for details.">
        <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-separate border-spacing-[2px] text-sm">
              <thead>
                <tr>
                  <th className="text-left align-bottom font-normal text-muted">Manager</th>
                  {BOX.map((f) => (
                    <th key={f.key} className="w-20 pb-2 text-center align-bottom text-xs font-medium text-muted">{f.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PMS.map((p) => {
                  const on = p.id === picked
                  return (
                    <tr key={p.id} tabIndex={0} onMouseEnter={() => setPicked(p.id)} onFocus={() => setPicked(p.id)} className="cursor-pointer">
                      <td className={`py-1 pr-3 whitespace-nowrap ${on ? 'text-ink' : 'text-ink-2'}`}>
                        <span className="flex items-center gap-2">
                          <PmIcon id={p.id} size={14} />
                          {p.name}
                        </span>
                      </td>
                      {BOX.map(({ key }) => {
                        const v = p.features[key]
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
            </table>
          </div>
          <p className="mt-3 text-xs text-muted">✓ yes · ◐ partly, experimental or through another tool · – no · · not in the note yet</p>
        </div>
      </Section>

      <Section n="06" title="Age and attention" lead="When each manager first shipped against the stars on its repo. Three Rust and TypeScript newcomers appeared in 2026 alone.">
        <StarsTimeline items={PMS} selected={picked} onPick={setPicked} icon={(id, x, y) => <PmIcon id={id} size={12} x={x} y={y} />} />
        <p className="mt-2 text-xs text-muted">Bun’s stars are the whole Bun runtime’s; npm’s are the CLI repo, not the registry.</p>
      </Section>
    </>
  )
}
