import { useState } from 'react'
import { Choice, ImportForms, Links, TwoColumns } from '../components/ImportForms.tsx'
import { Section } from '../components/Section.tsx'
import { FORMS, LOOKUP, LOOKUP_LINKS, LOOKUP_NOTE, RESOLVER_LINKS, RUNS, STYLES, VS_JS, importResult, type Run, type Style } from './imports.ts'

function Lookup() {
  return (
    <div className="space-y-4">
      <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {LOOKUP.map((l, i) => (
          <li key={l.step} className="rounded-lg bg-surface p-3 ring-1 ring-white/10">
            <p className="flex items-baseline gap-2">
              <span className="font-mono text-xs text-muted">{i + 1}</span>
              <span className="font-mono text-sm text-ink">{l.step}</span>
            </p>
            <p className="mt-1.5 text-sm text-ink-2">{l.what}</p>
          </li>
        ))}
      </ol>
      <p className="text-sm text-ink-2">{LOOKUP_NOTE}</p>
      <Links links={LOOKUP_LINKS} />
    </div>
  )
}

function Resolver() {
  const [run, setRun] = useState<Run>('script')
  const [style, setStyle] = useState<Style>('relative')
  const r = importResult(run, style)
  return (
    <div className="grid gap-6 rounded-xl bg-surface p-5 ring-1 ring-white/10 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="space-y-4">
        <pre className="rounded-md bg-page px-4 py-3 font-mono text-[13px] leading-relaxed text-ink-2">{'project/\n  shop/\n    __init__.py\n    helpers.py\n    main.py   ← '}{STYLES.find((s) => s.v === style)!.code}</pre>
        <Choice label="Run from project/ with" value={run} onChange={setRun} options={RUNS} />
        <Choice label="main.py imports helpers with" value={style} onChange={setStyle} options={STYLES} />
      </div>
      <div aria-live="polite">
        <p className="text-xs text-muted">Result</p>
        <p className={`mt-1 text-3xl font-semibold ${r.ok ? 'text-own' : 'text-manual'}`}>{r.ok ? 'Works' : 'Fails'}</p>
        {!r.ok && <p className="mt-2 font-mono text-sm break-words text-manual">{r.message}</p>}
        <p className="mt-3 text-ink-2">{r.why}</p>
        <p className="mt-4 text-xs text-muted">The robust setup: absolute or relative imports, run with python -m or as an installed package (a src layout makes this the only way). Checked on CPython 3.10 and 3.15.</p>
      </div>
    </div>
  )
}

export function PyImportsPage() {
  return (
    <>
      <Section n="01" title="Ways to import" lead="Every import form, with the module and the file that imports it side by side: what you get back, and when to reach for it.">
        <ImportForms forms={FORMS} lang="python" />
      </Section>
      <Section n="02" title="How Python finds a module" lead="import x doesn’t look next to the current file. Python checks its cache, then walks sys.path in order, and the first match wins.">
        <Lookup />
      </Section>
      <Section n="03" title="Will this import work?" lead="The same import works or fails depending on how you start the program, because that decides what sys.path[0] is and whether your file belongs to a package. Pick both.">
        <Resolver />
        <div className="mt-4"><Links links={RESOLVER_LINKS} /></div>
      </Section>
      <Section n="04" title="Python against JavaScript" lead="The same ideas, different rules. The JavaScript side is on the Modules page.">
        <TwoColumns cols={['Python', 'JavaScript (ES modules)']} rows={VS_JS.map((r) => ({ topic: r.topic, cells: [r.py, r.js] }))} />
        <p className="mt-4 text-sm"><a href="#js-modules" className="text-ink-2 underline decoration-axis underline-offset-4 hover:decoration-ink-2">JavaScript Modules page</a></p>
      </Section>
    </>
  )
}
