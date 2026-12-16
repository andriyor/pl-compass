import { useState } from 'react'

const INK = '#f0efec'
const MUTED = '#898781'
const AXIS = '#383835'

type Mode = 'write' | 'read' | 'compact'
const MODES: { id: Mode; label: string }[] = [
  { id: 'write', label: 'Write key 33' },
  { id: 'read', label: 'Read key 25' },
  { id: 'compact', label: 'Background work' },
]
const KEY: Record<Mode, number> = { write: 33, read: 25, compact: 33 }

type Box = { id: string; x: number; y: number; w: number; keys: number[]; title?: string }
// step: visit order per box. cost: the headline count shown in the card header.
type State = {
  on: string[]
  step?: Record<string, number>
  cost: { n: number; unit: string; extra?: string }
  badge?: Record<string, string>
  stale?: string[]
  note: string
}

const BTREE: Box[] = [
  { id: 'root', x: 120, y: 24, w: 120, keys: [20, 40] },
  { id: 'a', x: 10, y: 108, w: 105, keys: [5, 12] },
  { id: 'b', x: 127, y: 108, w: 106, keys: [25, 33] },
  { id: 'c', x: 245, y: 108, w: 105, keys: [44, 51] },
  { id: 'wal', x: 10, y: 178, w: 340, keys: [], title: 'write-ahead log (append-only)' },
]
const BTREE_STATE: Record<Mode, State> = {
  write: {
    on: ['root', 'b', 'wal'],
    step: { root: 1, b: 2, wal: 3 },
    cost: { n: 1, unit: 'random page write', extra: '+ 1 log append' },
    badge: { b: 'page rewritten' },
    note: 'Walk from the root to the leaf that holds 33, change the page and write it back, plus a log entry for crash safety. Every update dirties a whole page somewhere on disk: random writes.',
  },
  read: {
    on: ['root', 'b'],
    step: { root: 1, b: 2 },
    cost: { n: 2, unit: 'page reads' },
    badge: { b: 'found' },
    note: 'One path from root to leaf: 2 page reads here, about 4 for a billion rows. Reads are fast and predictable.',
  },
  compact: {
    on: [],
    cost: { n: 0, unit: 'merges', extra: 'VACUUM runs separately' },
    note: 'No merging needed: the tree is kept sorted on every write. Old row versions are cleaned up separately (VACUUM in PostgreSQL, purge in InnoDB).',
  },
}

const LSM: Box[] = [
  { id: 'mem', x: 10, y: 24, w: 160, keys: [7, 33], title: 'memtable (RAM)' },
  { id: 'wal', x: 190, y: 24, w: 160, keys: [], title: 'write-ahead log' },
  { id: 'sst1', x: 10, y: 108, w: 160, keys: [12, 33, 40], title: 'L0 · newer file' },
  { id: 'sst2', x: 190, y: 108, w: 160, keys: [5, 33, 51], title: 'L0 · older file' },
  { id: 'l1', x: 10, y: 178, w: 340, keys: [5, 12, 20, 25, 33, 40, 44, 51], title: 'L1 · one big sorted run' },
]
const LSM_STATE: Record<Mode, State> = {
  write: {
    on: ['mem', 'wal'],
    step: { wal: 1, mem: 2 },
    cost: { n: 0, unit: 'page writes', extra: '1 log append + 1 RAM insert' },
    badge: { mem: 'inserted' },
    note: 'Append to the log and insert into the in-memory table; no disk page is rewritten. When the memtable fills up it is flushed as a new sorted file. Writes stay sequential and fast.',
  },
  read: {
    on: ['mem', 'sst1', 'sst2', 'l1'],
    step: { mem: 1, sst1: 2, sst2: 3, l1: 4 },
    cost: { n: 4, unit: 'places checked', extra: 'only L1 read from disk' },
    badge: { mem: 'miss', sst1: 'skipped by Bloom filter', sst2: 'skipped by Bloom filter', l1: 'found' },
    note: 'Look from newest to oldest: memtable, then each file. Bloom filters skip most files without reading them, but a read can still touch several files.',
  },
  compact: {
    on: ['sst1', 'sst2', 'l1'],
    cost: { n: 3, unit: 'files rewritten', extra: '2 stale 33s dropped' },
    badge: { sst1: 'merge', sst2: 'merge', l1: 'merge into' },
    stale: ['sst2', 'l1'],
    note: 'In the background, files are merge-sorted into bigger ones and older versions of the same key (the stale 33s) are dropped. That is the price of fast writes: extra CPU and disk work later.',
  },
}

const copies = (boxes: Box[], k: number) => boxes.filter((b) => b.keys.includes(k)).length

type DiagramProps = {
  title: string
  sub: string
  boxes: Box[]
  state: State
  hi: number
  edges?: [string, string][]
  hover: number | null
  setHover: (k: number | null) => void
}

function Diagram({ title, sub, boxes, state, hi, edges, hover, setHover }: DiagramProps) {
  const by = Object.fromEntries(boxes.map((b) => [b.id, b]))
  const on = (id: string) => state.on.includes(id)
  return (
    <figure className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
      <figcaption className="mb-2 flex items-baseline justify-between gap-3">
        <span>
          <span className="text-sm font-medium">{title}</span>
          <span className="ml-2 text-xs text-muted">{sub}</span>
        </span>
        <span className="shrink-0 text-right text-sm tabular-nums text-ink-2">
          <span className="text-2xl font-semibold text-ink">{state.cost.n}</span> {state.cost.unit}
          {state.cost.extra && <span className="block text-xs text-muted">{state.cost.extra}</span>}
        </span>
      </figcaption>
      <svg viewBox="0 0 360 240" className="w-full" onMouseLeave={() => setHover(null)} role="img" aria-label={`${title}: ${state.note}`}>
        {edges?.map(([f, t]) => {
          const a = by[f]
          const b = by[t]
          const lit = on(f) && on(t)
          return <line key={t} x1={a.x + a.w / 2} y1={a.y + 34} x2={b.x + b.w / 2} y2={b.y} stroke={lit ? INK : AXIS} strokeWidth={lit ? 2 : 1} className="transition-all duration-300" />
        })}
        {title.startsWith('LSM') && (
          <g>
            <line x1={0} x2={360} y1={84} y2={84} stroke={AXIS} strokeDasharray="4 4" />
            <text x={356} y={98} fontSize={10} fill={MUTED} textAnchor="end">disk ↓</text>
          </g>
        )}
        {boxes.map((b) => {
          const lit = on(b.id)
          const kw = b.keys.length ? Math.min(32, (b.w - 12) / b.keys.length) : 0
          return (
            <g key={b.id}>
              {b.title && <text x={b.x} y={b.y - 6} fontSize={10} fill={MUTED}>{b.title}</text>}
              <rect x={b.x} y={b.y} width={b.w} height={34} rx={6} fill={lit ? 'rgba(240,239,236,0.08)' : 'none'} stroke={lit ? INK : AXIS} strokeWidth={lit ? 1.5 : 1} className="transition-all duration-300" />
              {b.keys.map((k, i) => {
                const mark = k === hi && lit
                const stale = k === hi && state.stale?.includes(b.id)
                const x = b.x + (b.w - b.keys.length * kw) / 2 + i * kw
                const hov = k === hover
                return (
                  <g key={i} onMouseEnter={() => setHover(k)} className="cursor-default">
                    <rect x={x + 1} y={b.y + 6} width={kw - 2} height={22} rx={3} fill={mark && !stale ? INK : '#2c2c2a'} stroke={hov ? INK : 'none'} strokeWidth={2} className="transition-colors duration-300" />
                    <text x={x + kw / 2} y={b.y + 21} fontSize={11} textAnchor="middle" fill={mark && !stale ? '#0b0b0b' : MUTED} textDecoration={stale ? 'line-through' : undefined} className="font-mono">{k}</text>
                  </g>
                )
              })}
              {b.id === 'wal' && (
                <text x={b.x + 10} y={b.y + 21} fontSize={11} fill={lit ? INK : MUTED} className="font-mono">{lit ? `… set 33` : '…'}</text>
              )}
              {state.step?.[b.id] && (
                <g>
                  <circle cx={b.x + b.w - 2} cy={b.y + 2} r={8} fill={INK} />
                  <text x={b.x + b.w - 2} y={b.y + 5.5} fontSize={10} fontWeight={700} textAnchor="middle" fill="#0b0b0b">{state.step[b.id]}</text>
                </g>
              )}
              {state.badge?.[b.id] && (
                <text x={b.x + b.w - 6} y={b.y + 48} fontSize={10} fill={INK} textAnchor="end">{state.badge[b.id]}</text>
              )}
            </g>
          )
        })}
      </svg>
      <p className="mt-2 min-h-[4.5rem] text-sm text-ink-2" aria-live="polite">{state.note}</p>
    </figure>
  )
}

const COMPARE = [
  ['Writes', 'change a page in place: random I/O', 'append, then flush sorted files: sequential I/O'],
  ['Reads', 'one root-to-leaf path', 'may check several files; Bloom filters help'],
  ['Later cost', 'cleaning up old row versions', 'compaction rewrites files in the background'],
  ['Used by', 'PostgreSQL, MySQL (InnoDB), SQLite, MongoDB (WiredTiger)', 'RocksDB, Cassandra, ScyllaDB, CockroachDB (Pebble); ClickHouse’s MergeTree works the same way'],
]

export function BtreeLsm() {
  const [mode, setMode] = useState<Mode>('write')
  const [hover, setHover] = useState<number | null>(null)
  const hp = { hover, setHover }
  const inB = hover === null ? 0 : copies(BTREE, hover)
  const inL = hover === null ? 0 : copies(LSM, hover)
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Operation">
        {MODES.map((m) => (
          <button
            key={m.id}
            role="radio"
            aria-checked={mode === m.id}
            onClick={() => setMode(m.id)}
            className={`rounded-full border px-4 py-1.5 text-sm transition ${mode === m.id ? 'border-ink bg-ink text-page' : 'border-axis text-ink-2 hover:border-muted'}`}
          >
            {m.label}
          </button>
        ))}
        <span className="ml-auto font-mono text-xs text-ink-2" aria-live="polite">
          {hover === null
            ? 'hover a key to see every copy of it'
            : `key ${hover}: ${inB ? `${inB} copy` : 'not'} in the B-tree · ${inL} ${inL === 1 ? 'copy' : 'copies'} in the LSM tree${inL > 1 ? ', newest wins' : ''}`}
        </span>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Diagram title="B-tree" sub="sorted pages, updated where they live" boxes={BTREE} state={BTREE_STATE[mode]} hi={KEY[mode]} edges={[['root', 'a'], ['root', 'b'], ['root', 'c']]} {...hp} />
        <Diagram title="LSM tree" sub="buffer in memory, write sorted files, merge later" boxes={LSM} state={LSM_STATE[mode]} hi={KEY[mode]} {...hp} />
      </div>
      <div className="overflow-x-auto rounded-xl ring-1 ring-white/10">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="bg-surface">
            <tr>
              <th className="p-3 text-left font-normal text-muted" />
              <th className="p-3 text-left font-semibold">B-tree</th>
              <th className="p-3 text-left font-semibold">LSM tree</th>
            </tr>
          </thead>
          <tbody>
            {COMPARE.map(([k, a, b]) => (
              <tr key={k} className="border-t border-grid">
                <td className="p-3 text-muted">{k}</td>
                <td className="p-3 text-ink-2">{a}</td>
                <td className="p-3 text-ink-2">{b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
