import { useState } from 'react'
import { Highlight, type Lang } from './Highlight.tsx'

// Shared by the JavaScript Modules and Python Imports pages.
export type ImportForm = {
  id: string
  title: string
  // lang: when the file name has no telling extension ("request", "numpy").
  from: { file: string; code: string; lang?: Lang }
  to: { file: string; code: string; lang?: Lang }
  get: string
  note: string
  links: [label: string, url: string][]
}

const tabBtn = (on: boolean) => `rounded-md px-3 py-1.5 text-sm whitespace-nowrap transition ${on ? 'bg-ink text-page shadow' : 'text-ink-2 hover:bg-raised'}`

export function Links({ links }: { links: [string, string][] }) {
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

function Code({ file, code, lang, fallback }: { file: string; code: string; lang?: Lang; fallback: Lang }) {
  return (
    <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
      <p className="font-mono text-xs text-muted">{file}</p>
      <pre className="mt-2 overflow-x-auto rounded-md bg-page px-4 py-3 font-mono text-[13.5px] leading-relaxed text-ink-2"><Highlight code={code} file={file} lang={lang} fallback={fallback} /></pre>
    </div>
  )
}

// Pick a form: the exporting and importing file side by side, then what you get. `worksIn` adds a footnote line.
// `lang` colours files whose name doesn't say.
export function ImportForms<F extends ImportForm>({ forms, worksIn, lang = 'text' }: { forms: F[]; worksIn?: (f: F) => string; lang?: Lang }) {
  const [id, setId] = useState(forms[0].id)
  const f = forms.find((x) => x.id === id)!
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1 rounded-lg bg-surface p-1 ring-1 ring-white/10">
        {forms.map((x) => (
          <button key={x.id} type="button" aria-pressed={x.id === id} onClick={() => setId(x.id)} className={tabBtn(x.id === id)}>
            {x.title}
          </button>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Code {...f.from} fallback={lang} />
        <Code {...f.to} fallback={lang} />
      </div>
      <div aria-live="polite" className="space-y-2 text-ink-2">
        <p><b className="font-medium text-ink">You get:</b> {f.get}</p>
        <p>{f.note}</p>
        {worksIn && <p className="text-xs text-muted">{worksIn(f)}</p>}
        <Links links={f.links} />
      </div>
    </div>
  )
}

// A topic per row against two columns.
export function TwoColumns({ cols, rows }: { cols: [string, string]; rows: { topic: string; cells: [string, string] }[] }) {
  return (
    <div className="overflow-x-auto rounded-xl bg-surface ring-1 ring-white/10">
      <table className="w-full text-left text-sm">
        <thead className="text-xs text-muted">
          <tr className="border-b border-grid">
            <th scope="col" className="px-4 py-3 font-medium" />
            {cols.map((c) => <th key={c} scope="col" className="px-4 py-3 font-medium">{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.topic} className="border-b border-grid last:border-0">
              <th scope="row" className="px-4 py-3 align-top font-medium whitespace-nowrap text-ink">{r.topic}</th>
              {r.cells.map((c, i) => <td key={i} className="px-4 py-3 align-top text-ink-2">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Choice<T extends string | boolean>({ label, value, options, onChange }: { label: string; value: T; options: { v: T; text: string }[]; onChange: (v: T) => void }) {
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
