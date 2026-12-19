import { FORMATTING, KINDS, OPINIONS, OPINION_COLS, OXLINT, PRESETS, PRESETS_AS_OF, type PresetKind } from './presets.ts'

const fmt = (n: number) => (n >= 1e6 ? `${Math.round(n / 1e5) / 10}M` : n >= 1e3 ? `${Math.round(n / 1e3)}k` : String(n))
const th = 'px-3 py-2.5 font-medium'
const td = 'px-3 py-2.5 align-top'
// One colour per kind, from the site palette (orange stays free for the stale warnings): a bar down the group's left edge and its title.
const ACCENT: Record<PresetKind, { border: string; text: string }> = {
  base: { border: 'border-gc', text: 'text-gc' },
  framework: { border: 'border-ink-2', text: 'text-ink' },
  extra: { border: 'border-own', text: 'text-own' },
  style: { border: 'border-habits', text: 'text-habits' },
}
const link = 'underline decoration-axis underline-offset-4 hover:decoration-ink-2'

export function EslintPresets() {
  return (
    <div className="space-y-8">
      <div className="overflow-x-auto rounded-xl bg-surface ring-1 ring-white/10">
        <table className="w-full min-w-[56rem] text-left text-sm">
          <thead className="text-xs text-muted">
            <tr className="border-b border-grid">
              <th scope="col" className={th}>Preset</th>
              <th scope="col" className={th}>What it covers</th>
              <th scope="col" className={th}>Formatting</th>
              <th scope="col" className={th}>TypeScript</th>
              <th scope="col" className={th}>Flat config</th>
              <th scope="col" className={`${th} text-right`}>Weekly</th>
              <th scope="col" className={th}>Last release</th>
            </tr>
          </thead>
          {(Object.keys(KINDS) as PresetKind[]).map((k) => (
            <tbody key={k}>
              {/* A thick band in the page colour opens each group, so the four kinds read as separate blocks. */}
              <tr className="border-t-8 border-page bg-raised">
                <th scope="rowgroup" colSpan={7} className={`border-l-4 px-3 py-3 text-left ${ACCENT[k].border}`}>
                  <span className={`text-sm font-semibold ${ACCENT[k].text}`}>{KINDS[k].title}</span>
                  <span className="ml-3 text-xs font-normal text-ink-2">{KINDS[k].note}</span>
                </th>
              </tr>
              {PRESETS.filter((p) => p.kind === k).sort((a, b) => b.weekly - a.weekly).map((p) => (
                <tr key={p.pkg} className="border-b border-grid last:border-0">
                  <th scope="row" className={`${td} border-l-4 font-medium whitespace-nowrap text-ink ${ACCENT[k].border}`}>
                    <a href={p.url} target="_blank" rel="noopener noreferrer" className={link}>
                      {p.name}<span className="sr-only"> (opens in a new tab)</span>
                    </a>
                    <p className="font-mono text-xs font-normal text-muted">{p.pkg}</p>
                  </th>
                  <td className={`${td} text-ink-2`}>{p.covers}</td>
                  <td className={`${td} whitespace-nowrap text-ink-2`}>{FORMATTING[p.formatting]}</td>
                  <td className={`${td} text-ink-2`}>{p.ts}</td>
                  <td className={`${td} ${p.flat ? 'text-own' : 'text-manual'}`}>{p.flat ? 'yes' : 'no, ESLint ≤ 8'}</td>
                  <td className={`${td} text-right font-mono text-ink-2`}>{fmt(p.weekly)}</td>
                  <td className={`${td} font-mono whitespace-nowrap ${p.released < '2025' ? 'text-manual' : 'text-ink-2'}`}>{p.released}</td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
      <p className="max-w-3xl text-sm text-ink-2">
        Most projects need only the base layer: ESLint recommended and typescript-eslint, with Prettier or another formatter for style, plus the framework’s config. A style guide replaces the formatter’s choices with its own. Downloads and versions from npm on {PRESETS_AS_OF}; red dates are over a year old.
      </p>

      <div>
        <p className="mb-3 text-sm text-ink-2">Using Oxlint? It reuses ESLint’s rule names but takes its own config, so ESLint presets don’t load in it directly. What to start from instead:</p>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {[...OXLINT].sort((a, b) => (b.weekly ?? 0) - (a.weekly ?? 0)).map((o) => (
            <div key={o.pkg} className="rounded-lg bg-surface p-3 ring-1 ring-white/10">
              <a href={o.url} target="_blank" rel="noopener noreferrer" className={`text-sm font-medium text-ink ${link}`}>
                {o.name}<span className="sr-only"> (opens in a new tab)</span>
              </a>
              <p className="font-mono text-xs text-muted">{o.pkg}</p>
              <p className="mt-2 text-sm text-ink-2">{o.covers}</p>
              <p className="mt-2 font-mono text-xs text-muted">{o.weekly ? `${fmt(o.weekly)}/week · ` : ''}{o.stars ? `${fmt(o.stars)} stars · ` : ''}{o.released}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 max-w-3xl text-sm text-ink-2">
          Two traps when you combine configs with <code className="font-mono text-[13px]">extends</code>: <code className="font-mono text-[13px]">env</code> and <code className="font-mono text-[13px]">ignorePatterns</code> are not inherited, so repeat them in your own config; and leaving out <code className="font-mono text-[13px]">plugins</code> adds Oxlint’s default plugins on top, so write <code className="font-mono text-[13px]">plugins: []</code> to get exactly what you extended.
        </p>
      </div>

      <div>
        <p className="mb-3 text-sm text-ink-2">Where the style guides disagree, with each one’s defaults. A dash means the preset leaves the rule off. nkzw is the Oxlint config above.</p>
        <div className="overflow-x-auto rounded-xl bg-surface ring-1 ring-white/10">
          <table className="w-full min-w-[48rem] text-left text-sm">
            <thead className="text-xs text-muted">
              <tr className="border-b border-grid">
                <th scope="col" className={th} />
                {OPINION_COLS.map((c) => <th key={c} scope="col" className={th}>{c}</th>)}
              </tr>
            </thead>
            <tbody>
              {OPINIONS.map((o) => (
                <tr key={o.rule} className="border-b border-grid last:border-0">
                  <th scope="row" className={`${td} font-medium whitespace-nowrap text-ink`}>{o.rule}</th>
                  {OPINION_COLS.map((c) => <td key={c} className={`${td} ${o.values[c] ? 'text-ink-2' : 'text-muted'}`}>{o.values[c] || '–'}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
