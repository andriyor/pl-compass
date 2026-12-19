import { useState } from 'react'
import { Section } from '../components/Section.tsx'
import { COMPARE, COMPARE_LINKS, FORMS, RESOLVER_LINKS, formatOf, type Ext, type PkgType } from './imports.ts'

const tabBtn = (on: boolean) => `rounded-md px-3 py-1.5 text-sm whitespace-nowrap transition ${on ? 'bg-ink text-page shadow' : 'text-ink-2 hover:bg-raised'}`

function Links({ links }: { links: [string, string][] }) {
  return (
    <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
      {links.map(([label, url]) => (
        <a key={url} href={url} target="_blank" rel="noopener noreferrer" className="text-ink-2 underline decoration-axis underline-offset-4 hover:decoration-ink-2">
          {label} ↗<span className="sr-only"> (opens in a new tab)</span>
        </a>
      ))}
    </p>
  )
}

function Code({ file, code }: { file: string; code: string }) {
  return (
    <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
      <p className="font-mono text-xs text-muted">{file}</p>
      <pre className="mt-2 overflow-x-auto rounded-md bg-page px-4 py-3 font-mono text-[13.5px] leading-relaxed text-ink-2">{code}</pre>
    </div>
  )
}

function ImportForms() {
  const [id, setId] = useState(FORMS[0].id)
  const f = FORMS.find((x) => x.id === id)!
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1 rounded-lg bg-surface p-1 ring-1 ring-white/10">
        {FORMS.map((x) => (
          <button key={x.id} type="button" aria-pressed={x.id === id} onClick={() => setId(x.id)} className={tabBtn(x.id === id)}>
            {x.title}
          </button>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Code {...f.from} />
        <Code {...f.to} />
      </div>
      <div aria-live="polite" className="space-y-2 text-ink-2">
        <p><b className="font-medium text-ink">You get:</b> {f.get}</p>
        <p>{f.note}</p>
        <p className="text-xs text-muted">Works in: {[f.esm && 'ES modules', f.cjs && 'CommonJS'].filter(Boolean).join(' and ')}</p>
        <Links links={f.links} />
      </div>
    </div>
  )
}

function Compare() {
  return (
    <div className="overflow-x-auto rounded-xl bg-surface ring-1 ring-white/10">
      <table className="w-full text-left text-sm">
        <thead className="text-xs text-muted">
          <tr className="border-b border-grid">
            <th scope="col" className="px-4 py-3 font-medium" />
            <th scope="col" className="px-4 py-3 font-medium">ES modules</th>
            <th scope="col" className="px-4 py-3 font-medium">CommonJS</th>
          </tr>
        </thead>
        <tbody>
          {COMPARE.map((r) => (
            <tr key={r.topic} className="border-b border-grid last:border-0">
              <th scope="row" className="px-4 py-3 align-top font-medium whitespace-nowrap text-ink">{r.topic}</th>
              <td className="px-4 py-3 align-top text-ink-2">{r.esm}</td>
              <td className="px-4 py-3 align-top text-ink-2">{r.cjs}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Choice<T extends string | boolean>({ label, value, options, onChange }: { label: string; value: T; options: { v: T; text: string }[]; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-1.5 text-xs text-muted">{label}</p>
      <div className="flex flex-wrap gap-1 rounded-lg bg-page p-1 ring-1 ring-white/10">
        {options.map((o) => (
          <button key={String(o.v)} type="button" aria-pressed={o.v === value} onClick={() => onChange(o.v)} className={`font-mono ${tabBtn(o.v === value)}`}>
            {o.text}
          </button>
        ))}
      </div>
    </div>
  )
}

function Resolver() {
  const [ext, setExt] = useState<Ext>('.js')
  const [type, setType] = useState<PkgType>('none')
  const [syntax, setSyntax] = useState(true)
  const r = formatOf(ext, type, syntax)
  return (
    <div className="grid gap-6 rounded-xl bg-surface p-5 ring-1 ring-white/10 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="space-y-4">
        <Choice label="File extension" value={ext} onChange={setExt} options={[{ v: '.js', text: '.js' }, { v: '.mjs', text: '.mjs' }, { v: '.cjs', text: '.cjs' }]} />
        <Choice label="Nearest package.json" value={type} onChange={setType} options={[{ v: 'none', text: 'no "type"' }, { v: 'module', text: '"type": "module"' }, { v: 'commonjs', text: '"type": "commonjs"' }]} />
        <Choice label="The file contains" value={syntax} onChange={setSyntax} options={[{ v: true, text: 'import / export' }, { v: false, text: 'require() only' }]} />
      </div>
      <div aria-live="polite">
        <p className="text-xs text-muted">Node runs it as</p>
        <p className={`mt-1 text-3xl font-semibold ${r.format === 'ESM' ? 'text-gc' : 'text-manual'}`}>{r.format === 'ESM' ? 'an ES module' : 'CommonJS'}</p>
        <p className="mt-3 text-ink-2">{r.why}</p>
        <p className="mt-4 text-xs text-muted">Rules from the Node docs, for Node 22.7+ and 20.19+, where syntax detection is on. Bundlers and TypeScript (.mts, .cts) follow the same extensions.</p>
      </div>
    </div>
  )
}

export function ModulesPage() {
  return (
    <>
      <Section n="01" title="Ways to import" lead="Every import form, with the file that exports and the file that imports side by side: what you get back, and when to reach for it.">
        <ImportForms />
      </Section>
      <Section n="02" title="ES modules or CommonJS?" lead="JavaScript has two module systems. ES modules are the standard, in browsers and Node; CommonJS is Node’s original, still in many packages. They differ in more than syntax.">
        <Compare />
        <div className="mt-4"><Links links={COMPARE_LINKS} /></div>
      </Section>
      <Section n="03" title="Which one is this file?" lead="Node picks the module system per file, from the extension, the nearest package.json and, as a last resort, the code itself. Set the three and see what Node does.">
        <Resolver />
        <div className="mt-4"><Links links={RESOLVER_LINKS} /></div>
      </Section>
    </>
  )
}
