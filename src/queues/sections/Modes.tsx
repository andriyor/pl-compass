import { useState, type ReactNode } from 'react'

type Mode = 'queue' | 'log' | 'pubsub'
// One frame of the step-through: what the middle box holds and what each consumer has received.
type Frame = { stored: number[]; a: number[]; b: number[]; offA?: number; offB?: number; aDown?: boolean; bDown?: boolean; note: string }

const MODES: { id: Mode; label: string; middle: string; who: [string, string] }[] = [
  { id: 'queue', label: 'Queue', middle: 'queue', who: ['consumer A', 'consumer B'] },
  { id: 'log', label: 'Log', middle: 'log · partition 0', who: ['group A · billing', 'group B · analytics'] },
  { id: 'pubsub', label: 'Pub/sub', middle: 'subject · nothing stored', who: ['subscriber A', 'subscriber B'] },
]

const FRAMES: Record<Mode, Frame[]> = {
  queue: [
    { stored: [1, 2, 3], a: [], b: [], note: 'The producer sends 1, 2 and 3. The broker holds them until someone takes them.' },
    { stored: [2, 3], a: [1], b: [], note: 'A takes 1 and acks it. The broker deletes it: each message goes to one consumer only.' },
    { stored: [3], a: [1], b: [2], note: 'B takes 2. Two consumers on one queue share the work (competing consumers).' },
    { stored: [3], a: [1], b: [2], aDown: true, note: 'A takes 3 and crashes before acking. The broker sees the connection drop and puts 3 back.' },
    { stored: [], a: [1], b: [2, 3], aDown: true, note: 'B gets 3. At-least-once: if A had half-finished it, 3 runs twice, so handlers must be safe to repeat. RabbitMQ, SQS, ActiveMQ, NSQ.' },
  ],
  log: [
    { stored: [1, 2, 3], a: [], b: [], offA: 0, offB: 0, note: 'The producer appends 1, 2 and 3 to the log. Reading never removes anything; old messages go when the retention period ends.' },
    { stored: [1, 2, 3], a: [1, 2, 3], b: [], offA: 3, offB: 0, note: 'Group A reads all three and commits offset 3: its bookmark, not a delete.' },
    { stored: [1, 2, 3], a: [1, 2, 3], b: [1], offA: 3, offB: 1, note: 'Group B reads at its own pace. Every group sees every message, in order within the partition.' },
    { stored: [1, 2, 3, 4], a: [1, 2, 3, 4], b: [1], offA: 4, offB: 1, note: '4 arrives and A reads it. B is behind, which is fine: the messages wait for it.' },
    { stored: [1, 2, 3, 4], a: [1, 2, 3, 4], b: [], offA: 4, offB: 0, note: 'B ships a bug fix and resets its offset to 0…' },
    { stored: [1, 2, 3, 4], a: [1, 2, 3, 4], b: [1, 2, 3, 4], offA: 4, offB: 4, note: '…and replays everything. A queue can’t do this. Kafka, Redis Streams, NATS JetStream, Liftbridge.' },
  ],
  pubsub: [
    { stored: [], a: [1], b: [1], note: 'The producer publishes 1. Every subscriber connected right now gets its own copy.' },
    { stored: [], a: [1, 2], b: [1], bDown: true, note: 'B disconnects. 2 goes to A only; nothing is kept for B.' },
    { stored: [], a: [1, 2, 3], b: [1, 3], note: 'B is back and gets 3, but 2 is gone for it. At-most-once: core NATS, Redis Pub/Sub, MQTT QoS 0. Add storage (JetStream, Streams) to get it back.' },
  ],
}

function Chips({ ids, label, dim }: { ids: number[]; label: string; dim?: boolean }) {
  return (
    <div aria-label={label} className={`flex min-h-8 flex-wrap gap-1.5 ${dim ? 'opacity-40' : ''}`}>
      {ids.length === 0 && <span className="self-center text-xs text-muted">empty</span>}
      {ids.map((m, i) => (
        <span key={i} className="grid size-7 place-items-center rounded-md bg-raised font-mono text-xs text-ink ring-1 ring-white/10">{m}</span>
      ))}
    </div>
  )
}

function Box({ title, sub, children, down }: { title: string; sub?: string; children: ReactNode; down?: boolean }) {
  return (
    <div className={`rounded-xl p-3 ring-1 ${down ? 'ring-ch/60' : 'ring-white/10'}`}>
      <p className="mb-2 text-xs text-muted">
        {title}
        {sub && <span className="text-ink-2"> · {sub}</span>}
        {down && <span className="text-ch"> · offline</span>}
      </p>
      {children}
    </div>
  )
}

export function Modes() {
  const [mode, setMode] = useState<Mode>('queue')
  const [i, setI] = useState(0)
  const frames = FRAMES[mode]
  const f = frames[i]
  const m = MODES.find((x) => x.id === mode)!
  const pick = (id: Mode) => { setMode(id); setI(0) }

  return (
    <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {MODES.map((x) => (
            <button key={x.id} type="button" aria-pressed={mode === x.id} onClick={() => pick(x.id)}
              className={`rounded-full px-3 py-1 text-sm ring-1 ${mode === x.id ? 'bg-ink text-page ring-ink' : 'text-ink-2 ring-white/15 hover:text-ink'}`}>
              {x.label}
            </button>
          ))}
          <span className="ml-auto font-mono text-xs text-muted">step {i + 1}/{frames.length}</span>
          <button type="button" onClick={() => setI(i - 1)} disabled={i === 0} className="rounded-full px-3 py-1 text-sm text-ink-2 ring-1 ring-white/15 disabled:opacity-30">Back</button>
          <button type="button" onClick={() => setI(i + 1)} disabled={i === frames.length - 1} className="rounded-full px-3 py-1 text-sm text-ink ring-1 ring-white/30 disabled:opacity-30">Next</button>
        </div>

        <div className="grid items-center gap-3 md:grid-cols-[7rem_auto_1fr_auto_1fr]">
          <Box title="producer"><p className="text-sm text-ink-2">order service</p></Box>
          <span aria-hidden className="hidden text-muted md:block">→</span>
          <Box title={m.middle} sub={f.offA != null ? `A at ${f.offA}, B at ${f.offB}` : undefined}>
            <Chips ids={f.stored} label={`${m.middle} holds`} />
          </Box>
          <span aria-hidden className="hidden text-muted md:block">→</span>
          <div className="grid gap-2">
            <Box title={m.who[0]} down={f.aDown}><Chips ids={f.a} label={`${m.who[0]} received`} /></Box>
            <Box title={m.who[1]} down={f.bDown}><Chips ids={f.b} label={`${m.who[1]} received`} /></Box>
          </div>
        </div>

        <p aria-live="polite" className="mt-4 min-h-12 text-sm text-ink-2">{f.note}</p>
    </div>
  )
}
