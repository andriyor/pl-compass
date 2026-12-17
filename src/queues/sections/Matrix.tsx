import { BrandIcon } from '../../components/BrandIcon.tsx'
import { deliveryMark, GUARANTEES, ORDERED, patternMark, type Guarantee, type Pattern } from '../queues.ts'

const PATTERNS: { id: Pattern; label: string; sub: string }[] = [
  { id: 'queue', label: 'Queue', sub: 'one consumer, then gone' },
  { id: 'log', label: 'Log', sub: 'kept, replayable' },
  { id: 'pubsub', label: 'Pub/sub', sub: 'a copy for everyone' },
]
const G_LABEL: Record<Guarantee, { label: string; sub: string }> = {
  'at-most': { label: 'At most once', sub: 'may lose' },
  'at-least': { label: 'At least once', sub: 'may repeat' },
  exactly: { label: 'Exactly once', sub: 'neither' },
}

// Filled: main kind or default; ring: also / with an add-on. Drawn as SVG so both read at 14px.
function Dot({ full, title }: { full: boolean; title: string }) {
  return (
    <svg width={14} height={14} viewBox="0 0 14 14" role="img" aria-label={title} className="mx-auto">
      <title>{title}</title>
      <circle cx={7} cy={7} r={full ? 6 : 5} fill={full ? '#f0efec' : 'none'} stroke="#f0efec" strokeWidth={full ? 0 : 1.5} />
    </svg>
  )
}

export function Matrix({ hover, onHover }: { hover: string | null; onHover: (id: string | null) => void }) {
  const head = 'px-2 pb-2 text-center align-bottom font-normal'
  return (
    <>
      <div className="overflow-x-auto rounded-xl bg-surface p-4 ring-1 ring-white/10">
        <table className="w-full min-w-[44rem] text-sm" onMouseLeave={() => onHover(null)}>
          <thead>
            <tr className="text-muted">
              <th />
              {PATTERNS.map((p, i) => (
                <th key={p.id} className={`${head} ${i === 0 ? 'border-l border-grid' : ''}`}><span className="block text-ink-2">{p.label}</span><span className="text-xs">{p.sub}</span></th>
              ))}
              {GUARANTEES.map((g, i) => (
                <th key={g} className={`${head} ${i === 0 ? 'border-l border-grid' : ''}`}><span className="block text-ink-2">{G_LABEL[g].label}</span><span className="text-xs">{G_LABEL[g].sub}</span></th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ORDERED.map((q) => (
              <tr key={q.id} onMouseEnter={() => onHover(q.id)} className={`border-t border-grid ${hover === q.id ? 'bg-raised' : ''}`}>
                <th scope="row" className="py-1.5 pr-3 text-left font-normal whitespace-nowrap">
                  <a href={`#queues/compare-the-tools`} onClick={() => onHover(q.id)} onFocus={() => onHover(q.id)} className="inline-flex items-center gap-2 text-ink hover:underline">
                    <BrandIcon id={`mq-${q.id}`} name={q.name} size={16} />{q.name}
                  </a>
                </th>
                {PATTERNS.map((p, i) => {
                  const m = patternMark(q, p.id)
                  return <td key={p.id} className={`px-2 py-1.5 ${i === 0 ? 'border-l border-grid' : ''}`}>{m && <Dot full={m.level === 'main'} title={`${q.name}, ${p.label}: ${m.level === 'main' ? 'main kind' : 'also'} — ${m.how}`} />}</td>
                })}
                {GUARANTEES.map((g, i) => {
                  const m = deliveryMark(q, g)
                  return <td key={g} className={`px-2 py-1.5 ${i === 0 ? 'border-l border-grid' : ''}`}>{m && <Dot full={m.level === 'default'} title={`${q.name}, ${G_LABEL[g].label}: ${m.level === 'default' ? 'by default' : 'with an add-on'} — ${m.how}`} />}</td>
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5"><Dot full title="filled dot" />main kind, or by default</span>
        <span className="inline-flex items-center gap-1.5"><Dot full={false} title="ring" />also, or with an add-on (JetStream, Streams, transactions, FIFO queues, acks_late)</span>
        <span>Hover a dot for how; hover a row to find it in the table below.</span>
      </p>
    </>
  )
}
