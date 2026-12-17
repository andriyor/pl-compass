import { BrandIcon } from '../../components/BrandIcon.tsx'
import { KIND_LABEL, QUEUES, type QueueKind } from '../queues.ts'

const ORDER: QueueKind[] = ['log', 'broker', 'queue', 'managed', 'pubsub', 'job-queue', 'library']

export function Compare() {
  return (
      <div className="overflow-x-auto rounded-xl ring-1 ring-white/10">
        <table className="w-full min-w-[56rem] text-sm">
          <thead className="bg-surface text-left text-muted">
            <tr>
              {['', 'Delivery', 'Ordering', 'Replay', 'Consumers', 'Protocol', 'Stars'].map((h) => <th key={h} className="p-3 font-normal">{h}</th>)}
            </tr>
          </thead>
          {ORDER.map((k) => {
            const rows = QUEUES.filter((q) => q.kind === k)
            return rows.length > 0 && (
              <tbody key={k}>
                <tr className="border-t border-grid"><td colSpan={7} className="px-3 pt-4 pb-1 text-xs tracking-wide text-muted uppercase">{KIND_LABEL[k]}</td></tr>
                {rows.map((q) => (
                  <tr key={q.id} className="border-t border-grid align-top">
                    <td className="max-w-64 p-3">
                      <a href={q.repo || q.site} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 font-medium text-ink hover:underline"><BrandIcon id={`mq-${q.id}`} name={q.name} size={16} />{q.name}</a>
                      <span className="text-xs text-muted"> · {q.lang || 'hosted'} · {q.year}</span>
                      <p className="mt-1 text-xs text-ink-2">{q.verdict}</p>
                    </td>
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
