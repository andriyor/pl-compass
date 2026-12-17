import { useState } from 'react'
import { consumerOf, KEYS, PARTITIONS, partitionOf, SENDS } from '../kafka.ts'

const KEY_COLOR: Record<string, string> = { ann: '#3987e5', bob: '#d95926', cat: '#199e70', dan: '#cc5fa8' }
const btn = 'rounded-full px-3 py-1 text-sm ring-1 disabled:opacity-30'

export function Partitions() {
  const [sent, setSent] = useState(3)
  const [n, setN] = useState(2)
  const next = SENDS[sent]
  // Each partition is its own append-only list; a message's offset is its index there.
  const lanes = Array.from({ length: PARTITIONS }, (_, p) => SENDS.slice(0, sent).filter((k) => partitionOf(k) === p))
  const idle = n - PARTITIONS

  return (
    <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setSent(sent + 1)} disabled={!next} className={`${btn} text-ink ring-white/30`}>Send next order</button>
        <button type="button" onClick={() => setSent(0)} disabled={sent === 0} className={`${btn} text-ink-2 ring-white/15`}>Empty the topic</button>
        <span className="ml-auto text-sm text-muted">consumers in the group</span>
        {[1, 2, 3, 4].map((k) => (
          <button key={k} type="button" aria-pressed={n === k} onClick={() => setN(k)}
            className={`${btn} ${n === k ? 'bg-ink text-page ring-ink' : 'text-ink-2 ring-white/15 hover:text-ink'}`}>{k}</button>
        ))}
      </div>

      <p className="mb-3 font-mono text-xs text-muted">
        {next ? <>next: order for <span style={{ color: KEY_COLOR[next] }}>{next}</span> · hash("{next}") % {PARTITIONS} = partition {partitionOf(next)}</> : 'all orders sent'}
      </p>

      <div className="grid gap-2">
        {lanes.map((msgs, p) => (
          <div key={p} className="grid items-center gap-3 rounded-xl p-3 ring-1 ring-white/10 sm:grid-cols-[8rem_1fr_6rem]">
            <span className="text-xs text-muted">topic orders · <span className="text-ink-2">partition {p}</span></span>
            <div aria-label={`partition ${p} holds ${msgs.join(', ') || 'nothing'}`} className="flex min-h-9 flex-wrap gap-1.5">
              {msgs.map((k, off) => (
                <span key={off} className="flex flex-col items-center rounded-md bg-raised px-2 py-0.5 ring-1 ring-white/10">
                  <span className="font-mono text-xs" style={{ color: KEY_COLOR[k] }}>{k}</span>
                  <span className="font-mono text-[10px] text-muted">{off}</span>
                </span>
              ))}
            </div>
            <span className="text-sm text-ink-2 sm:text-right">→ consumer {consumerOf(p, n) + 1}</span>
          </div>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {Array.from({ length: n }, (_, c) => {
          const mine = lanes.flatMap((_, p) => (consumerOf(p, n) === c ? [p] : []))
          return (
            <span key={c} className={`rounded-lg px-3 py-1.5 text-sm ring-1 ${mine.length ? 'text-ink ring-white/20' : 'text-muted ring-white/10'}`}>
              consumer {c + 1}: {mine.length ? `partition ${mine.join(', ')}` : 'idle'}
            </span>
          )
        })}
      </div>

      <p aria-live="polite" className="mt-4 min-h-12 text-sm text-ink-2">
        The key picks the partition, so every order for one customer lands in the same one and is read in the order it was sent; there is no order across partitions. The small number is the offset.{' '}
        {idle > 0
          ? `With ${n} consumers and ${PARTITIONS} partitions, ${idle === 1 ? 'one consumer sits' : `${idle} consumers sit`} idle: a partition is never split between two consumers of a group, so partitions cap how far a group scales.`
          : n === 1
            ? 'One consumer reads all three partitions. Add consumers and the group splits the partitions between them (a rebalance).'
            : `${n} consumers split ${PARTITIONS} partitions. A second group (say, analytics) would get its own copy of everything and its own offsets.`}
      </p>
      <p className="text-xs text-muted">Keys used: {KEYS.map((k) => `${k} → ${partitionOf(k)}`).join(', ')}. Real Kafka hashes keys with murmur2; a message with no key goes to any partition.</p>
    </div>
  )
}
