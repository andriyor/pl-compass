import { useState } from 'react'
import { BrandIcon } from './BrandIcon.tsx'
import { LANGS } from './languages.ts'
import { BOX, LAYOUTS, PM, PMS, detail, level } from './packages.ts'
import { Section } from './Section.tsx'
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
    <aside className="rounded-xl bg-surface p-5 ring-1 ring-white/10 lg:sticky lg:top-6 lg:self-start" aria-live="polite">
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
          <Detail id={picked} />
        </div>
      </Section>

      <Section n="02" title="Where node_modules comes from" lead="The biggest difference between package managers is how they lay dependencies out on disk. It decides disk use, install speed and whether undeclared imports quietly work.">
        <Layouts />
      </Section>

      <Section n="03" title="What’s in the box" lead="Workspace, safety and update features, as recorded in the notes. A dot means the note doesn’t say yet. Hover a row for details.">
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

      <Section n="04" title="Age and attention" lead="When each manager first shipped against the stars on its repo. Three Rust and TypeScript newcomers appeared in 2026 alone.">
        <StarsTimeline items={PMS} selected={picked} onPick={setPicked} icon={(id, x, y) => <PmIcon id={id} size={12} x={x} y={y} />} />
        <p className="mt-2 text-xs text-muted">Bun’s stars are the whole Bun runtime’s; npm’s are the CLI repo, not the registry.</p>
      </Section>
    </>
  )
}
