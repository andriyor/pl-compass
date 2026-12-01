const INK = '#f0efec'
const MUTED = '#898781'
const AXIS = '#383835'
const BLUE = '#3987e5'

function Node({ x, y, w = 70, h = 30, label, on }: { x: number; y: number; w?: number; h?: number; label: string; on?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={6} fill={on ? 'rgba(240,239,236,0.08)' : 'none'} stroke={on ? INK : AXIS} strokeWidth={on ? 1.5 : 1} />
      <text x={x + w / 2} y={y + h / 2 + 4} fontSize={11} textAnchor="middle" fill={on ? INK : MUTED}>{label}</text>
    </g>
  )
}
const Arrow = ({ x1, y1, x2, y2, color = MUTED, dash }: { x1: number; y1: number; x2: number; y2: number; color?: string; dash?: boolean }) => (
  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={1.5} strokeDasharray={dash ? '4 3' : undefined} markerEnd={`url(#sc-arrow-${color.slice(1)})`} />
)

const CARDS = [
  {
    title: 'Replicas',
    sub: 'same data on several servers',
    text: 'More read capacity and a standby if the primary dies. Writes still go to one primary, and replicas can lag slightly behind.',
    svg: (
      <>
        <text x={4} y={20} fontSize={10} fill={BLUE}>writes</text>
        <Arrow x1={40} y1={24} x2={82} y2={40} color={BLUE} />
        <Node x={84} y={28} label="primary" on />
        <Arrow x1={119} y1={60} x2={60} y2={92} dash />
        <Arrow x1={119} y1={60} x2={178} y2={92} dash />
        <text x={148} y={70} fontSize={10} fill={MUTED}>copies</text>
        <Node x={20} y={96} label="replica" />
        <Node x={140} y={96} label="replica" />
        <text x={110} y={146} fontSize={10} fill={MUTED} textAnchor="middle">reads go to any of the three</text>
      </>
    ),
  },
  {
    title: 'Partitioning',
    sub: 'one table split into chunks, one server',
    text: 'Usually by time. Queries skip the chunks they don’t need, and dropping a month of old data is instant instead of a huge DELETE.',
    svg: (
      <>
        <rect x={20} y={24} width={180} height={96} rx={8} fill="none" stroke={AXIS} />
        <text x={28} y={40} fontSize={10} fill={MUTED}>one server · orders</text>
        <Node x={30} y={56} w={48} h={50} label="Oct" />
        <Node x={86} y={56} w={48} h={50} label="Nov" />
        <Node x={142} y={56} w={48} h={50} label="Dec" on />
        <text x={110} y={146} fontSize={10} fill={MUTED} textAnchor="middle">WHERE month = 'Dec' reads one chunk</text>
      </>
    ),
  },
  {
    title: 'Sharding',
    sub: 'data split across servers by key',
    text: 'Scales writes and storage past one machine. Queries that span shards, joins and transactions across them get slow or hard.',
    svg: (
      <>
        <Node x={75} y={12} label="router" on />
        <Arrow x1={110} y1={44} x2={44} y2={86} color={BLUE} />
        <Arrow x1={110} y1={44} x2={110} y2={86} />
        <Arrow x1={110} y1={44} x2={176} y2={86} />
        <text x={58} y={58} fontSize={10} fill={BLUE} textAnchor="end">ann</text>
        <Node x={10} y={90} w={62} label="users A–H" on />
        <Node x={79} y={90} w={62} label="I–P" />
        <Node x={148} y={90} w={62} label="Q–Z" />
        <text x={110} y={146} fontSize={10} fill={MUTED} textAnchor="middle">each user lives on one server</text>
      </>
    ),
  },
]

type Cell = [0 | 1 | 2, string]
const SUPPORT: { name: string; cells: [Cell, Cell, Cell] }[] = [
  { name: 'PostgreSQL', cells: [[2, 'streaming replication'], [2, 'declarative partitioning'], [1, 'Citus extension']] },
  { name: 'MySQL', cells: [[2, 'replication, Group Replication'], [2, 'PARTITION BY'], [1, 'Vitess (PlanetScale)']] },
  { name: 'SQLite', cells: [[1, 'Litestream or LiteFS copy the file'], [0, 'one file'], [0, 'one file']] },
  { name: 'TimescaleDB', cells: [[2, 'PostgreSQL replication'], [2, 'hypertables split by time automatically'], [0, 'multi-node was removed in 2.14']] },
  { name: 'ClickHouse', cells: [[2, 'ReplicatedMergeTree'], [2, 'PARTITION BY'], [2, 'Distributed tables']] },
  { name: 'DuckDB', cells: [[0, 'one process'], [1, 'reads Hive-partitioned Parquet files'], [0, 'one machine']] },
  { name: 'MongoDB', cells: [[2, 'replica sets'], [1, 'time-series collections bucket by time'], [2, 'built-in sharding']] },
  { name: 'Redis', cells: [[2, 'replicas'], [0, 'not a concept here'], [2, 'Redis Cluster: 16,384 hash slots']] },
  { name: 'Cassandra', cells: [[2, 'every row on N replicas'], [2, 'the partition key picks the node'], [2, 'built in: that is the design']] },
  { name: 'CockroachDB', cells: [[2, 'Raft replicas'], [2, 'ranges split automatically'], [2, 'automatic, and still SQL']] },
]
const CELL = [
  { bg: '#232322', ink: '#898781', mark: '–' },
  { bg: '#184f95', ink: '#f0efec', mark: '◐' },
  { bg: '#86b6ef', ink: '#0b0b0b', mark: '✓' },
]

export function Scaling() {
  return (
    <div className="space-y-5">
      <svg width={0} height={0} className="absolute" aria-hidden>
        <defs>
          {[MUTED, BLUE].map((c) => (
            <marker key={c} id={`sc-arrow-${c.slice(1)}`} viewBox="0 0 10 10" refX={9} refY={5} markerWidth={6} markerHeight={6} orient="auto-start-reverse">
              <path d="M0 0 10 5 0 10z" fill={c} />
            </marker>
          ))}
        </defs>
      </svg>
      <div className="grid gap-4 md:grid-cols-3">
        {CARDS.map((c) => (
          <figure key={c.title} className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
            <figcaption>
              <p className="text-sm font-medium">{c.title}</p>
              <p className="text-xs text-muted">{c.sub}</p>
            </figcaption>
            <svg viewBox="0 0 220 154" className="my-3 w-full" role="img" aria-label={`${c.title}: ${c.sub}`}>
              {c.svg}
            </svg>
            <p className="text-sm text-ink-2">{c.text}</p>
          </figure>
        ))}
      </div>
      <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-separate border-spacing-[2px] text-sm">
            <thead>
              <tr>
                <th className="text-left align-bottom font-normal text-muted">Tool</th>
                {['Replicas', 'Partitioning', 'Sharding'].map((h) => (
                  <th key={h} className="w-[28%] pb-2 text-center align-bottom text-xs font-medium text-muted">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SUPPORT.map((r) => (
                <tr key={r.name}>
                  <td className="py-1 pr-3 whitespace-nowrap text-ink-2">{r.name}</td>
                  {r.cells.map(([lv, d], i) => (
                    <td key={i} className="p-0">
                      <div className="truncate rounded-[4px] px-2 py-1 text-center text-xs" title={d} style={{ background: CELL[lv].bg, color: CELL[lv].ink }}>
                        {CELL[lv].mark} {d}
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted">✓ built in · ◐ through an extension, a fork or a workaround · – not available</p>
      </div>
    </div>
  )
}
