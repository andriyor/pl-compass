import { useState } from 'react'
import { Choice, ImportForms, Links, TwoColumns } from '../components/ImportForms.tsx'
import { Section } from '../components/Section.tsx'
import { COMPARE, COMPARE_LINKS, FORMS, RESOLVER_LINKS, formatOf, type Ext, type PkgType } from './imports.ts'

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
        <ImportForms forms={FORMS} lang="javascript" worksIn={(f) => `Works in: ${[f.esm && 'ES modules', f.cjs && 'CommonJS'].filter(Boolean).join(' and ')}`} />
      </Section>
      <Section n="02" title="ES modules or CommonJS?" lead="JavaScript has two module systems. ES modules are the standard, in browsers and Node; CommonJS is Node’s original, still in many packages. They differ in more than syntax.">
        <TwoColumns cols={['ES modules', 'CommonJS']} rows={COMPARE.map((r) => ({ topic: r.topic, cells: [r.esm, r.cjs] }))} />
        <div className="mt-4"><Links links={COMPARE_LINKS} /></div>
      </Section>
      <Section n="03" title="Which one is this file?" lead="Node picks the module system per file, from the extension, the nearest package.json and, as a last resort, the code itself. Set the three and see what Node does.">
        <Resolver />
        <div className="mt-4"><Links links={RESOLVER_LINKS} /></div>
      </Section>
    </>
  )
}
