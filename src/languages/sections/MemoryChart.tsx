import { LangIcon } from '../../components/LangIcon.tsx'
import { LANGS, MEMORY, type LangId } from '../languages.ts'

// Memory (MB) to run N concurrent tasks that each sleep 10 s, from hez2010's
// "How Much Memory Do You Need in 2024 to Run 1 Million Concurrent Tasks? – Take 2"
// (RESULT.md, i7-13700K, Debian 12). One default runtime per language.
const TASKS = [1, 10_000, 100_000, 1_000_000]
const RUNS: { id: LangId; runtime: string; mb: number[]; why?: string }[] = [
  { id: 'rust', runtime: 'Rust 1.82, tokio', mb: [4.72, 9.04, 46.23, 439.09] },
  { id: 'csharp', runtime: '.NET 9', mb: [24.36, 28.12, 50.05, 218.39] },
  {
    id: 'go', runtime: 'Go 1.23, goroutines', mb: [3.55, 34.29, 262.68, 2585.59],
    why: 'Every goroutine gets its own 2 KiB stack, reserved even while it only sleeps, plus runtime bookkeeping. Rust, C# and Node compile async functions into small objects with no stack. The price buys plain blocking code without async/await everywhere, and it only bites at hundreds of thousands of idle tasks.',
  },
  { id: 'java', runtime: 'OpenJDK 23, virtual threads', mb: [46.91, 108.37, 196.97, 1095.19] },
  { id: 'js', runtime: 'Node 23 (also TypeScript)', mb: [41.93, 64.79, 125.07, 563.89] },
  { id: 'python', runtime: 'Python 3.13, asyncio', mb: [19.52, 33.35, 146.47, 1275.72] },
]
const SLOW = new Set<LangId>(['java', 'python']) // took 16 s and 19 s instead of 10 s at 1M

const W = 760
const H = 420
const M = { l: 64, r: 150, t: 20, b: 52 }
const pw = W - M.l - M.r
const ph = H - M.t - M.b
const L0 = Math.log10(2)
const L1 = Math.log10(4000)
const X = (i: number) => M.l + (i / (TASKS.length - 1)) * pw
const Y = (mb: number) => M.t + (1 - (Math.log10(mb) - L0) / (L1 - L0)) * ph
const fmt = (mb: number) => (mb >= 1000 ? `${(mb / 1024).toFixed(1)} GB` : `${Math.round(mb)} MB`)
const fmtTasks = (n: number) => (n >= 1_000_000 ? '1M' : n >= 1000 ? `${n / 1000}K` : String(n))

// End labels: push apart so close values (Java / Python at 1M) don't overlap.
const LABEL_Y = (() => {
  const ys = RUNS.map((r) => ({ id: r.id, y: Y(r.mb[3]) })).sort((a, b) => a.y - b.y)
  for (let i = 1; i < ys.length; i++) ys[i].y = Math.max(ys[i].y, ys[i - 1].y + 18)
  return Object.fromEntries(ys.map((v) => [v.id, v.y])) as Record<LangId, number>
})()

export function MemoryChart({ active, onActive }: { active: LangId; onActive: (id: LangId) => void }) {
  const sel = RUNS.find((r) => r.id === active)
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,1.2fr)]">
      <div className="rounded-xl bg-surface p-3 ring-1 ring-white/10">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Memory used by N concurrent tasks per language, log scales">
          {[10, 100, 1000].map((mb) => (
            <g key={mb}>
              <line x1={M.l} x2={M.l + pw} y1={Y(mb)} y2={Y(mb)} stroke="#2c2c2a" />
              <text x={M.l - 8} y={Y(mb) + 4} fontSize={11} fill="#898781" textAnchor="end">{fmt(mb)}</text>
            </g>
          ))}
          {TASKS.map((n, i) => (
            <g key={n}>
              <line x1={X(i)} x2={X(i)} y1={M.t} y2={M.t + ph} stroke="#2c2c2a" />
              <text x={X(i)} y={M.t + ph + 18} fontSize={11} fill="#898781" textAnchor="middle">{fmtTasks(n)}</text>
            </g>
          ))}
          <line x1={M.l} x2={M.l + pw} y1={M.t + ph} y2={M.t + ph} stroke="#383835" />
          <text x={M.l + pw / 2} y={H - 8} fontSize={12} fill="#c3c2b7" textAnchor="middle">Concurrent tasks (log) →</text>
          <text transform={`translate(16 ${M.t + ph / 2}) rotate(-90)`} fontSize={12} fill="#c3c2b7" textAnchor="middle">Memory (log) →</text>

          {/* draw the selected line last so it sits on top */}
          {[...RUNS].sort((a, b) => Number(a.id === active) - Number(b.id === active)).map((r) => {
            const on = r.id === active
            const color = r.id === 'rust' ? MEMORY.ownership.color : MEMORY.gc.color
            const pts = r.mb.map((mb, i) => `${X(i)},${Y(mb)}`).join(' ')
            const ly = LABEL_Y[r.id]
            return (
              <g key={r.id} tabIndex={0} role="button" aria-label={`${LANGS[r.id].name}: ${r.mb.map(fmt).join(', ')}`} onMouseEnter={() => onActive(r.id)} onFocus={() => onActive(r.id)} className="cursor-pointer">
                <polyline points={pts} fill="none" stroke="transparent" strokeWidth={14} />
                <polyline points={pts} fill="none" stroke={on ? '#f0efec' : color} strokeOpacity={on || !sel ? 1 : 0.45} strokeWidth={on ? 3 : 2} strokeLinejoin="round" className="transition-all duration-200" />
                {r.mb.map((mb, i) => (
                  <circle key={i} cx={X(i)} cy={Y(mb)} r={on ? 4.5 : 3} fill={on ? '#f0efec' : color} stroke="#1a1a19" strokeWidth={1.5} />
                ))}
                {ly !== Y(r.mb[3]) && <line x1={X(3) + 5} x2={X(3) + 14} y1={Y(r.mb[3])} y2={ly - 4} stroke="#383835" />}
                <LangIcon id={r.id} size={13} x={X(3) + 16} y={ly - 14} className="pointer-events-none" />
                <text x={X(3) + 33} y={ly - 3} fontSize={12} fontWeight={on ? 700 : 500} fill={on ? '#f0efec' : '#c3c2b7'} className="pointer-events-none">
                  {LANGS[r.id].name} {fmt(r.mb[3])}
                  {SLOW.has(r.id) ? '*' : ''}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      <aside className="rounded-xl bg-surface p-5 ring-1 ring-white/10" aria-live="polite">
        {sel ? (
          <>
            <div className="flex items-center gap-2">
              <LangIcon id={sel.id} size={32} />
              <h3 className="text-lg font-semibold">{LANGS[sel.id].name}</h3>
            </div>
            <p className="mt-1 text-xs uppercase tracking-wide text-muted">{sel.runtime}</p>
            <dl className="mt-5 grid grid-cols-[1fr_auto] gap-x-3 gap-y-1.5 text-sm">
              {TASKS.map((n, i) => (
                <div key={n} className="contents">
                  <dt className="text-muted">{fmtTasks(n)} {n === 1 ? 'task' : 'tasks'}</dt>
                  <dd className="text-right tabular-nums text-ink-2">{fmt(sel.mb[i])}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-3xl font-semibold tabular-nums">
              {((sel.mb[3] * 1024) / 1_000_000).toFixed(2)} KB
              <span className="ml-2 text-sm font-normal text-muted">per task at 1M</span>
            </p>
            {sel.why && <p className="mt-4 border-l-2 border-axis pl-3 text-sm text-ink-2">{sel.why}</p>}
            {SLOW.has(sel.id) && <p className="mt-3 border-l-2 border-axis pl-3 text-sm text-ink-2">* Couldn’t keep up at 1M: took {sel.id === 'java' ? '16' : '19'} s instead of 10.</p>}
          </>
        ) : (
          <p className="text-ink-2">{LANGS[active].name} isn’t in this benchmark. Hover a line to see its numbers.</p>
        )}
        <p className="mt-6 text-xs text-muted">
          Idle tasks only: each one just sleeps, so this measures the cost of a task, not of real work. C# compiled with NativeAOT used 197 MB at 1M, the least of all.{' '}
          <a href="https://hez2010.github.io/async-runtimes-benchmarks-2024/take2.html" target="_blank" rel="noopener noreferrer" className="text-ink-2 underline decoration-axis underline-offset-2 hover:decoration-ink-2">
            Source
          </a>
        </p>
      </aside>
    </div>
  )
}
