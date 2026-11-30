import { useState } from 'react'
import { LangIcon } from '../LangIcon.tsx'
import { LANGS, type LangId } from '../languages.ts'

type Model = 'interp' | 'jit' | 'aot' | 'tojs'
type Stage = { label: string; sub: string; at: 'build' | 'run'; kind: 'code' | 'tool' | 'cpu' }

const MODELS: Record<Model, { title: string; tagline: string; langs: LangId[]; note: string; stages: Stage[]; line: 'interp' | 'jit' | 'aot' }> = {
  interp: {
    title: 'Interpreter',
    tagline: 'You ship the source. At run time it’s turned into bytecode and a loop reads and executes one instruction at a time. Starts instantly, runs slowest.',
    langs: ['python', 'php', 'rockstar'],
    note: 'CPython 3.13 ships an experimental JIT, PHP 8 has an optional one, and PyPy is a JIT-compiled Python.',
    line: 'interp',
    stages: [
      { label: 'app.py', sub: 'source', at: 'build', kind: 'code' },
      { label: 'parser', sub: '→ bytecode', at: 'run', kind: 'tool' },
      { label: 'interpreter', sub: 'one op at a time', at: 'run', kind: 'tool' },
      { label: 'CPU', sub: 'runs the loop', at: 'run', kind: 'cpu' },
    ],
  },
  jit: {
    title: 'JIT',
    tagline: 'Starts by interpreting, watches which code runs often, then compiles that hot code to machine code while the program runs, using what it learned about real types and values.',
    langs: ['js', 'java', 'csharp', 'kotlin', 'julia'],
    note: 'Julia compiles each function on its first call, so first calls are slow (“time to first plot”). Java and C# can also compile ahead of time: GraalVM native-image, .NET NativeAOT.',
    line: 'jit',
    stages: [
      { label: 'App.java', sub: 'source', at: 'build', kind: 'code' },
      { label: 'javac', sub: '→ bytecode', at: 'build', kind: 'tool' },
      { label: 'JVM', sub: 'interprets, profiles', at: 'run', kind: 'tool' },
      { label: 'JIT', sub: 'compiles hot code', at: 'run', kind: 'tool' },
      { label: 'machine code', sub: 'cached', at: 'run', kind: 'code' },
      { label: 'CPU', sub: '', at: 'run', kind: 'cpu' },
    ],
  },
  aot: {
    title: 'AOT (native)',
    tagline: 'A compiler turns the whole program into machine code before it ships. The binary runs straight on the CPU: instant start, full speed, but one build per platform.',
    langs: ['c', 'cpp', 'rust', 'go', 'zig', 'swift', 'objc'],
    note: 'Go and Swift binaries include a small runtime (GC, ARC); C, Rust and Zig need none.',
    line: 'aot',
    stages: [
      { label: 'main.rs', sub: 'source', at: 'build', kind: 'code' },
      { label: 'compiler', sub: 'rustc + LLVM', at: 'build', kind: 'tool' },
      { label: 'binary', sub: 'machine code', at: 'build', kind: 'code' },
      { label: 'CPU', sub: 'runs it directly', at: 'run', kind: 'cpu' },
    ],
  },
  tojs: {
    title: 'Compile to JS',
    tagline: 'A build step checks the types and erases them, leaving plain JavaScript. From there it runs exactly like JS, on a JIT, so the types cost nothing at run time and protect nothing either.',
    langs: ['ts', 'rescript'],
    note: 'Node 23.6+ can run .ts files directly by stripping the types itself, with no type checking.',
    line: 'jit',
    stages: [
      { label: 'app.ts', sub: 'source', at: 'build', kind: 'code' },
      { label: 'tsc', sub: 'check, erase types', at: 'build', kind: 'tool' },
      { label: 'app.js', sub: 'plain JS', at: 'build', kind: 'code' },
      { label: 'V8', sub: 'JIT', at: 'run', kind: 'tool' },
      { label: 'CPU', sub: '', at: 'run', kind: 'cpu' },
    ],
  },
}
const MODEL_IDS = Object.keys(MODELS) as Model[]

const COMPARE: { q: string; a: Record<Model, [string, 0 | 1 | 2]> }[] = [
  { q: 'Startup', a: { interp: ['instant', 2], jit: ['slow until warm', 0], aot: ['instant', 2], tojs: ['slow until warm, plus a build', 0] } },
  { q: 'Peak speed', a: { interp: ['slow', 0], jit: ['close to native', 2], aot: ['native', 2], tojs: ['close to native', 2] } },
  { q: 'Memory overhead', a: { interp: ['the VM', 1], jit: ['VM + compiler + code cache', 0], aot: ['none', 2], tojs: ['VM + compiler + code cache', 0] } },
  { q: 'You ship', a: { interp: ['source + an interpreter', 1], jit: ['bytecode or source + a VM', 1], aot: ['one binary per OS / CPU', 1], tojs: ['JS + a JS runtime', 1] } },
  { q: 'Optimizes with run-time info', a: { interp: ['no', 0], jit: ['yes', 2], aot: ['no (unless profile-guided)', 1], tojs: ['yes, via the JS JIT', 2] } },
]
const TONE = ['text-[#e66767]', 'text-ink-2', 'text-[#5fc49c]']

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

function Pipeline({ model }: { model: Model }) {
  const st = MODELS[model].stages
  const W = 600
  const BW = 82
  const gap = (W - 20 - st.length * BW) / (st.length - 1)
  const bx = (i: number) => 10 + i * (BW + gap)
  const cy = 92
  const split = st.findIndex((s) => s.at === 'run')
  const dx = split <= 0 ? 10 : (bx(split - 1) + BW + bx(split)) / 2
  const path = st.map((_, i) => `${i ? 'L' : 'M'} ${bx(i) + BW / 2} ${cy}`).join(' ')
  const still = reduced()
  return (
    <svg viewBox={`0 0 ${W} 160`} className="w-full" role="img" aria-label={`${MODELS[model].title} pipeline: ${st.map((s) => s.label).join(' → ')}`}>
      <rect x={0} y={20} width={dx} height={130} fill="#3987e5" fillOpacity={0.06} />
      <rect x={dx} y={20} width={W - dx} height={130} fill="#d95926" fillOpacity={0.06} />
      <line x1={dx} x2={dx} y1={20} y2={150} stroke="#383835" strokeDasharray="4 4" />
      <text x={dx - 10} y={38} fontSize={11} fill="#7fb0ee" textAnchor="end" letterSpacing="0.08em">BUILD TIME</text>
      <text x={dx + 10} y={38} fontSize={11} fill="#ee9a78" letterSpacing="0.08em">RUN TIME</text>
      {st.slice(1).map((_, i) => (
        <line key={i} x1={bx(i) + BW} x2={bx(i + 1) - 4} y1={cy} y2={cy} stroke="#5d5c58" strokeWidth={1.5} markerEnd="url(#ex-arrow)" />
      ))}
      <defs>
        <marker id="ex-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0 10 5 0 10z" fill="#5d5c58" />
        </marker>
      </defs>
      {st.map((s, i) => (
        <g key={s.label}>
          <rect
            x={bx(i)}
            y={cy - 24}
            width={BW}
            height={48}
            rx={s.kind === 'tool' ? 8 : 4}
            fill={s.kind === 'cpu' ? '#f0efec' : s.kind === 'tool' ? '#232322' : '#1a1a19'}
            stroke={s.kind === 'code' ? '#898781' : s.kind === 'tool' ? '#5d5c58' : 'none'}
            strokeDasharray={s.kind === 'code' ? '4 3' : undefined}
          />
          <text x={bx(i) + BW / 2} y={cy - (s.sub ? 3 : -4)} fontSize={s.label.length > 9 ? 10.5 : 12} fontWeight={600} fill={s.kind === 'cpu' ? '#0d0d0d' : '#f0efec'} textAnchor="middle" fontFamily={s.kind === 'code' ? 'ui-monospace, monospace' : undefined}>
            {s.label}
          </text>
          {s.sub && <text x={bx(i) + BW / 2} y={cy + 13} fontSize={9.5} fill={s.kind === 'cpu' ? '#383835' : '#898781'} textAnchor="middle">{s.sub}</text>}
        </g>
      ))}
      {model === 'jit' && (
        <g>
          <path d={`M ${bx(2) + BW / 2} ${cy + 24} C ${bx(2) + BW / 2} ${cy + 52}, ${bx(3) + BW / 2} ${cy + 52}, ${bx(3) + BW / 2} ${cy + 28}`} fill="none" stroke="#5d5c58" strokeWidth={1.5} markerEnd="url(#ex-arrow)" />
          <text x={(bx(2) + bx(3)) / 2 + BW / 2} y={cy + 58} fontSize={10} fill="#898781" textAnchor="middle">hot code found</text>
        </g>
      )}
      {!still && (
        <circle r={6} fill="#f0efec" stroke="#0d0d0d" strokeWidth={2}>
          <animateMotion path={path} dur={`${st.length * 0.6}s`} repeatCount="indefinite" />
        </circle>
      )}
    </svg>
  )
}

// Illustrative throughput over time, as a share of native speed.
const CURVES: Record<'interp' | 'jit' | 'aot', { label: string; pts: [number, number][] }> = {
  aot: { label: 'AOT', pts: [[0.05, 0], [0.05, 100], [10, 100]] },
  jit: { label: 'JIT', pts: [[0.4, 0], [0.4, 12], [1.2, 12], [1.2, 48], [3, 48], [3, 94], [6, 94], [6, 46], [6.8, 46], [6.8, 94], [10, 94]] },
  interp: { label: 'Interpreter', pts: [[0.1, 0], [0.1, 10], [10, 10]] },
}

function WarmUp({ line }: { line: 'interp' | 'jit' | 'aot' }) {
  const W = 600
  const H = 250
  const M = { l: 48, r: 92, t: 16, b: 40 }
  const pw = W - M.l - M.r
  const ph = H - M.t - M.b
  const X = (t: number) => M.l + (t / 10) * pw
  const Y = (v: number) => M.t + (1 - v / 110) * ph
  const order = (['aot', 'interp', 'jit'] as const).slice().sort((a, b) => Number(a === line) - Number(b === line))
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Illustrative speed over time for interpreter, JIT and AOT">
      {[0, 25, 50, 75, 100].map((v) => (
        <g key={v}>
          <line x1={M.l} x2={M.l + pw} y1={Y(v)} y2={Y(v)} stroke="#2c2c2a" />
          <text x={M.l - 8} y={Y(v) + 4} fontSize={10} fill="#898781" textAnchor="end">{v}%</text>
        </g>
      ))}
      {[0, 2, 4, 6, 8, 10].map((t) => (
        <text key={t} x={X(t)} y={M.t + ph + 16} fontSize={10} fill="#898781" textAnchor="middle">{t}s</text>
      ))}
      <text x={M.l + pw / 2} y={H - 6} fontSize={11} fill="#c3c2b7" textAnchor="middle">Time since start →</text>
      <text transform={`translate(12 ${M.t + ph / 2}) rotate(-90)`} fontSize={11} fill="#c3c2b7" textAnchor="middle">Speed vs native</text>
      {order.map((k) => {
        const on = k === line
        const c = CURVES[k]
        const last = c.pts[c.pts.length - 1]
        return (
          <g key={k}>
            <polyline points={c.pts.map(([t, v]) => `${X(t)},${Y(v)}`).join(' ')} fill="none" stroke={on ? '#f0efec' : '#5d5c58'} strokeWidth={on ? 3 : 2} strokeLinejoin="round" className="transition-all duration-300" />
            <text x={X(last[0]) + 8} y={Y(last[1]) + { aot: -2, jit: 10, interp: 4 }[k]} fontSize={12} fontWeight={on ? 700 : 500} fill={on ? '#f0efec' : '#898781'}>{c.label}</text>
          </g>
        )
      })}
      {line === 'jit' &&
        ([
          [1.2, 48, 'baseline compile'],
          [3, 94, 'optimized'],
          [6, 46, 'deopt: a guess failed'],
        ] as const).map(([t, v, s]) => (
          <g key={s}>
            <circle cx={X(t)} cy={Y(v)} r={4} fill="#f0efec" />
            <text x={X(t) + 7} y={Y(v) + (s.startsWith('deopt') ? 16 : -8)} fontSize={10} fill="#c3c2b7">{s}</text>
          </g>
        ))}
    </svg>
  )
}

export function Execution({ active, onActive }: { active: LangId; onActive: (id: LangId) => void }) {
  const [model, setModel] = useState<Model>(() => MODEL_IDS.find((k) => MODELS[k].langs.includes(active)) ?? 'jit')
  const m = MODELS[model]
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-1 rounded-lg bg-surface p-1 ring-1 ring-white/10">
        {MODEL_IDS.map((id) => (
          <button key={id} aria-pressed={id === model} onClick={() => setModel(id)} className={`flex-1 rounded-md px-3 py-1.5 text-sm whitespace-nowrap transition ${id === model ? 'bg-ink text-page shadow' : 'text-ink-2 hover:bg-raised'}`}>
            {MODELS[id].title}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
            <p className="mb-1 text-xs text-muted">From source to CPU</p>
            <Pipeline key={model} model={model} />
          </div>
          <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
            <p className="mb-1 text-xs text-muted">Warm-up: how fast it runs over time (illustrative shape, not measured)</p>
            <WarmUp line={m.line} />
          </div>
        </div>
        <div className="rounded-xl bg-surface p-5 ring-1 ring-white/10">
          <h3 className="text-lg font-semibold">{m.title}</h3>
          <p className="mt-1 text-ink-2">{m.tagline}</p>
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {m.langs.map((id) => (
              <li key={id}>
                <button onMouseEnter={() => onActive(id)} onFocus={() => onActive(id)} className={`flex items-center gap-1.5 rounded-full py-1 pr-2.5 pl-2 text-xs transition ${id === active ? 'bg-raised text-ink ring-2 ring-ink' : 'bg-raised text-ink-2 ring-1 ring-white/10 hover:text-ink'}`}>
                  <LangIcon id={id} size={13} />
                  {LANGS[id].name}
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-3 border-l-2 border-axis pl-3 text-sm text-ink-2">{m.note}</p>
          <dl className="mt-6 space-y-3 text-sm">
            {COMPARE.map((row) => (
              <div key={row.q} className="grid grid-cols-[9rem_1fr] gap-3 border-t border-grid pt-3">
                <dt className="text-muted">{row.q}</dt>
                <dd className={TONE[row.a[model][1]]}>{row.a[model][0]}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  )
}
