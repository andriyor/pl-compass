import { BrandIcon } from '../../components/BrandIcon.tsx'
import { ORDERED, patternMark, QUEUES, type Pattern } from '../queues.ts'
import { CIRCLES, PATTERN_ORDER, POS, regionOf, VENN_H, VENN_W } from '../venn.ts'

const LOOK: Record<Pattern, { name: string; sub: string; color: string; label: [number, number, 'start' | 'middle' | 'end'] }> = {
  queue: { name: 'Queue', sub: 'one consumer, then gone', color: '#3987e5', label: [110, 60, 'start'] },
  log: { name: 'Log', sub: 'kept, replayable', color: '#d95926', label: [650, 60, 'end'] },
  pubsub: { name: 'Pub/sub', sub: 'a copy for everyone', color: '#199e70', label: [380, 588, 'middle'] },
}
const ALL_THREE = ORDERED.filter((q) => regionOf(q) === PATTERN_ORDER.join('+')).map((q) => q.name).join(' and ')
// A tool's ring takes its main pattern's colour; ZeroMQ (a library) has none.
const mainOf = (id: string) => PATTERN_ORDER.find((p) => patternMark(QUEUES.find((q) => q.id === id)!, p)?.level === 'main')

export function Venn({ hover, onHover }: { hover: string | null; onHover: (id: string | null) => void }) {
  const active = hover ? QUEUES.find((q) => q.id === hover) : undefined
  const lit = (p: Pattern) => !!active && !!patternMark(active, p)

  return (
    <div className="rounded-xl bg-surface p-3 ring-1 ring-white/10">
      <svg viewBox={`0 0 ${VENN_W} ${VENN_H}`} className="mx-auto w-full max-w-3xl" role="img" aria-label="Venn diagram of which message patterns each tool covers">
        {PATTERN_ORDER.map((p) => {
          const c = CIRCLES[p]
          const l = LOOK[p]
          return (
            <g key={p}>
              <circle cx={c.cx} cy={c.cy} r={c.r} fill={l.color} fillOpacity={lit(p) ? 0.2 : 0.07} stroke={l.color} strokeWidth={lit(p) ? 2.5 : 1.5} className="transition-all duration-200" />
              <text x={l.label[0]} y={l.label[1]} textAnchor={l.label[2]} fontSize={15} fontWeight={600} fill={l.color}>{l.name}</text>
              <text x={l.label[0]} y={l.label[1] + (p === 'pubsub' ? -18 : 17)} textAnchor={l.label[2]} fontSize={12} fill="#c3c2b7">{l.sub}</text>
            </g>
          )
        })}

        {ORDERED.map((q) => {
          const [x, y] = POS[q.id]
          const hot = hover === q.id
          const main = mainOf(q.id)
          return (
            <g
              key={q.id}
              tabIndex={0}
              role="button"
              aria-label={`${q.name}: ${PATTERN_ORDER.filter((p) => patternMark(q, p)).map((p) => LOOK[p].name).join(', ')}`}
              onMouseEnter={() => onHover(q.id)}
              onFocus={() => onHover(q.id)}
              onMouseLeave={() => onHover(null)}
              onBlur={() => onHover(null)}
              className="cursor-pointer outline-none"
              opacity={hover === null || hot ? 1 : 0.45}
            >
              <circle cx={x} cy={y} r={hot ? 17 : 15} fill="#1a1a19" stroke={main ? LOOK[main].color : '#898781'} strokeWidth={hot ? 2.5 : 1.5} className="transition-all duration-200" />
              <BrandIcon id={`mq-${q.id}`} name={q.name} size={18} x={x - 9} y={y - 9} />
              <text x={x} y={y + 28} fontSize={11} fontWeight={600} fill="#f0efec" textAnchor="middle" paintOrder="stroke" stroke="#1a1a19" strokeWidth={3}>{q.name}</text>
            </g>
          )
        })}
      </svg>
      <p className="min-h-10 px-2 pb-1 text-center text-sm text-ink-2" aria-live="polite">
        {active ? (
          <>
            <b className="text-ink">{active.name}</b>{' '}
            {PATTERN_ORDER.map((p) => [p, patternMark(active, p)] as const).filter(([, m]) => m).map(([p, m], i) => (
              <span key={p}>{i > 0 && ' · '}<span style={{ color: LOOK[p].color }}>{LOOK[p].name.toLowerCase()}</span> {m!.level === 'main' ? '(main)' : `— ${m!.how}`}</span>
            ))}
          </>
        ) : (
          <span className="text-muted">The ring colour is a tool’s main pattern. Hover a tool to see how it reaches the others.{ALL_THREE && ` In the middle, ${ALL_THREE} can be all three.`}</span>
        )}
      </p>
    </div>
  )
}
