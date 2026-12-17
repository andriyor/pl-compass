import { siErlang } from 'simple-icons'
import { BrandIcon } from '../../components/BrandIcon.tsx'
import { LangIcon } from '../../components/LangIcon.tsx'
import { LANG_IDS, LANGS } from '../../languages/languages.ts'
import { KIND_LABEL, KIND_SHORT, ORDER, QUEUES } from '../queues.ts'

// Erlang isn't on the Languages tab, so it has no LangIcon; its maroon is lifted to read on the dark surface.
const ERLANG = { path: siErlang.path, color: '#d9476d' }
function Lang({ name }: { name: string }) {
  if (!name) return <span className="text-muted">hosted</span>
  const id = LANG_IDS.find((l) => LANGS[l].name === name)
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      {id ? <LangIcon id={id} size={16} /> : name === 'Erlang' ? <BrandIcon id="" name={name} size={16} logo={ERLANG} /> : <BrandIcon id="" name={name} size={16} />}
      {name}
    </span>
  )
}

export function Compare({ hover, onHover }: { hover: string | null; onHover: (id: string | null) => void }) {
  return (
      <div className="overflow-x-auto rounded-xl ring-1 ring-white/10">
        <table className="w-full min-w-[64rem] text-sm">
          <thead className="bg-surface text-left text-muted">
            <tr>
              {['', 'Language', 'Delivery', 'Ordering', 'Replay', 'Consumers', 'Protocol', 'Stars'].map((h) => <th key={h} className="p-3 font-normal">{h}</th>)}
            </tr>
          </thead>
          {ORDER.map((k) => {
            const rows = QUEUES.filter((q) => q.kind === k)
            return rows.length > 0 && (
              <tbody key={k}>
                <tr className="border-t border-grid"><td colSpan={8} className="px-3 pt-4 pb-1 text-xs tracking-wide text-muted uppercase">{KIND_LABEL[k]}</td></tr>
                {rows.map((q) => (
                  <tr key={q.id} onMouseEnter={() => onHover(q.id)} onMouseLeave={() => onHover(null)} className={`border-t border-grid align-top transition-colors ${hover === q.id ? 'bg-raised' : ''}`}>
                    <td className="max-w-64 p-3">
                      <a href={q.repo || q.site} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 font-medium text-ink hover:underline"><BrandIcon id={`mq-${q.id}`} name={q.name} size={16} />{q.name}</a>
                      <span className="text-xs text-muted"> · {q.year}</span>
                      <p className="mt-1 text-xs text-ink-2">{q.verdict}</p>
                      {q.also.map((a) => (
                        <p key={a.kind} className="mt-1 text-xs text-muted">
                          <span className="mr-1.5 rounded px-1.5 py-px text-ink-2 ring-1 ring-white/15">also {KIND_SHORT[a.kind]}</span>{a.how}
                        </p>
                      ))}
                    </td>
                    <td className="p-3 text-ink-2"><Lang name={q.lang} /></td>
                    <td className="p-3 text-ink-2">{q.delivery}</td>
                    <td className="p-3 text-ink-2">{q.ordering}</td>
                    <td className="p-3 text-ink-2">{q.replay}</td>
                    <td className="p-3 text-ink-2">{q.consume}</td>
                    <td className="p-3 text-ink-2">{q.protocol}</td>
                    <td className="p-3 text-right font-mono text-ink-2">{q.stars == null ? '—' : `${(q.stars / 1000).toFixed(1)}k`}</td>
                  </tr>
                ))}
              </tbody>
            )
          })}
        </table>
      </div>
  )
}
