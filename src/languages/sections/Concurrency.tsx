import { useState } from 'react'
import { LangIcon } from '../../components/LangIcon.tsx'
import { LANGS, type LangId } from '../languages.ts'

type Model = 'threads' | 'loop' | 'green' | 'async'
type Task = 'A' | 'B' | 'C'
// run = on a CPU, wait = waiting on I/O, ready = could run but no core is free
type Block = { task: Task; kind: 'run' | 'wait' | 'ready'; lane: number; from: number; to: number }

// Same scenario everywhere: three tasks, each computes 2, waits on I/O 3, computes 1. Two CPU cores.
const MODELS: Record<Model, {
  title: string
  tagline: string
  langs: LangId[]
  note?: string
  lanes: string[]
  blocks: Block[]
  done: number
  code: { lang: string; text: string }
}> = {
  threads: {
    title: 'OS threads',
    tagline: 'One operating-system thread per task. The OS switches between them and runs them on all cores. A thread waiting on I/O sits blocked, still holding its stack.',
    langs: ['c', 'cpp', 'zig', 'objc', 'ruby', 'php'],
    note: 'Ruby threads share one global lock (GVL), so only one runs Ruby code at a time. PHP-FPM runs one process per request, the same idea with processes. Java and C# can also do this, but newer code uses the models to the right.',
    lanes: ['thread 1', 'thread 2', 'thread 3'],
    blocks: [
      { task: 'A', kind: 'run', lane: 0, from: 0, to: 2 }, { task: 'A', kind: 'wait', lane: 0, from: 2, to: 5 }, { task: 'A', kind: 'run', lane: 0, from: 5, to: 6 },
      { task: 'B', kind: 'run', lane: 1, from: 0, to: 2 }, { task: 'B', kind: 'wait', lane: 1, from: 2, to: 5 }, { task: 'B', kind: 'run', lane: 1, from: 5, to: 6 },
      { task: 'C', kind: 'ready', lane: 2, from: 0, to: 2 }, { task: 'C', kind: 'run', lane: 2, from: 2, to: 4 }, { task: 'C', kind: 'wait', lane: 2, from: 4, to: 7 }, { task: 'C', kind: 'run', lane: 2, from: 7, to: 8 },
    ],
    done: 8,
    code: {
      lang: 'C++',
      text: `std::vector<std::thread> threads;
for (auto& url : urls)
    threads.emplace_back([url] {
        fetch(url);  // blocks this thread
    });
for (auto& t : threads) t.join();`,
    },
  },
  loop: {
    title: 'Event loop',
    tagline: 'One thread runs everything. A task gives up the thread at each await while the OS does the I/O. Waiting is cheap, but only one core computes, and one slow loop freezes everyone.',
    langs: ['js', 'ts', 'python', 'dart'],
    note: 'Use more cores with several processes or isolated workers: Node cluster and worker threads, Python multiprocessing, Dart isolates.',
    lanes: ['main thread', 'I/O · A', 'I/O · B', 'I/O · C'],
    blocks: [
      { task: 'A', kind: 'run', lane: 0, from: 0, to: 2 }, { task: 'A', kind: 'wait', lane: 1, from: 2, to: 5 }, { task: 'A', kind: 'ready', lane: 1, from: 5, to: 6 }, { task: 'A', kind: 'run', lane: 0, from: 6, to: 7 },
      { task: 'B', kind: 'run', lane: 0, from: 2, to: 4 }, { task: 'B', kind: 'wait', lane: 2, from: 4, to: 7 }, { task: 'B', kind: 'run', lane: 0, from: 7, to: 8 },
      { task: 'C', kind: 'run', lane: 0, from: 4, to: 6 }, { task: 'C', kind: 'wait', lane: 3, from: 6, to: 9 }, { task: 'C', kind: 'run', lane: 0, from: 9, to: 10 },
    ],
    done: 10,
    code: {
      lang: 'JavaScript',
      text: `// fetch() hands the I/O to the OS
// and frees the thread until it's done
const pages = await Promise.all(
  urls.map((url) => fetch(url)),
)`,
    },
  },
  green: {
    title: 'Green threads',
    tagline: 'Thousands of cheap threads managed by the language runtime, spread over a few OS threads. Code blocks like with threads; the runtime parks the waiting task and runs another.',
    langs: ['go', 'java', 'elixir', 'haskell', 'julia'],
    note: 'Go calls them goroutines (2 KiB stack each), Java 21+ virtual threads. Elixir’s processes share no memory and talk only by messages (actors). Haskell and Julia have lightweight threads too.',
    lanes: ['OS thread 1', 'OS thread 2', 'parked · A', 'parked · B', 'parked · C'],
    blocks: [
      { task: 'A', kind: 'run', lane: 0, from: 0, to: 2 }, { task: 'A', kind: 'wait', lane: 2, from: 2, to: 5 }, { task: 'A', kind: 'run', lane: 0, from: 5, to: 6 },
      { task: 'B', kind: 'run', lane: 1, from: 0, to: 2 }, { task: 'B', kind: 'wait', lane: 3, from: 2, to: 5 }, { task: 'B', kind: 'run', lane: 1, from: 5, to: 6 },
      { task: 'C', kind: 'run', lane: 0, from: 2, to: 4 }, { task: 'C', kind: 'wait', lane: 4, from: 4, to: 7 }, { task: 'C', kind: 'run', lane: 1, from: 7, to: 8 },
    ],
    done: 8,
    code: {
      lang: 'Go',
      text: `var wg sync.WaitGroup
for _, url := range urls {
    wg.Add(1)
    go func() {
        defer wg.Done()
        fetch(url)  // blocks only this goroutine
    }()
}
wg.Wait()`,
    },
  },
  async: {
    title: 'async/await on a pool',
    tagline: 'Tasks are small state machines run by a pool of worker threads, one per core. Same schedule as green threads, but each await is written out, and a task may resume on any worker.',
    langs: ['rust', 'csharp', 'kotlin', 'swift'],
    note: 'Rust uses tokio, C# the .NET thread pool, Kotlin coroutines on dispatchers, Swift structured concurrency with actors.',
    lanes: ['worker 1', 'worker 2', 'parked · A', 'parked · B', 'parked · C'],
    blocks: [
      { task: 'A', kind: 'run', lane: 0, from: 0, to: 2 }, { task: 'A', kind: 'wait', lane: 2, from: 2, to: 5 }, { task: 'A', kind: 'run', lane: 1, from: 5, to: 6 },
      { task: 'B', kind: 'run', lane: 1, from: 0, to: 2 }, { task: 'B', kind: 'wait', lane: 3, from: 2, to: 5 }, { task: 'B', kind: 'run', lane: 0, from: 5, to: 6 },
      { task: 'C', kind: 'run', lane: 0, from: 2, to: 4 }, { task: 'C', kind: 'wait', lane: 4, from: 4, to: 7 }, { task: 'C', kind: 'run', lane: 0, from: 7, to: 8 },
    ],
    done: 8,
    code: {
      lang: 'Rust (tokio)',
      text: `let tasks: Vec<_> = urls
    .into_iter()
    .map(|url| tokio::spawn(fetch(url)))
    .collect();
for task in tasks {
    task.await?;  // waits without blocking a worker
}`,
    },
  },
}
const MODEL_IDS = Object.keys(MODELS) as Model[]

const COMPARE: { q: string; a: Record<Model, [string, 0 | 1 | 2]> }[] = [
  { q: 'Uses all CPU cores', a: { threads: ['yes', 2], loop: ['no, one thread', 0], green: ['yes', 2], async: ['yes', 2] } },
  { q: 'Memory per waiting task', a: { threads: ['~1 MB stack or more', 0], loop: ['small object', 2], green: ['~2 KiB stack', 1], async: ['small object', 2] } },
  { q: 'How you write it', a: { threads: ['plain blocking code', 2], loop: ['async / await', 1], green: ['plain blocking code', 2], async: ['async / await', 1] } },
  { q: 'Who switches tasks', a: { threads: ['the OS, any time', 1], loop: ['you, at each await', 1], green: ['the runtime', 2], async: ['you, at each await', 1] } },
  { q: 'Shared data', a: { threads: ['races, use locks', 0], loop: ['no races, one thread', 2], green: ['races, use channels or locks', 0], async: ['races (Rust: compile-time checked)', 1] } },
]
const TONE = ['text-[#e66767]', 'text-ink-2', 'text-[#5fc49c]']
const COLOR: Record<Task, string> = { A: '#3987e5', B: '#d95926', C: '#199e70' }

const W = 560
const T = 10 // time units on the axis
const LX = 104 // lane labels column
const pw = W - LX - 16
const X = (t: number) => LX + (t / T) * pw
const LH = (name: string) => (name.includes('·') ? 22 : 34) // waiting lanes are thinner
const DUR = 4 // seconds for the playhead to cross

function Timeline({ model }: { model: Model }) {
  const m = MODELS[model]
  const tops: number[] = []
  let y = 26
  for (const l of m.lanes) {
    tops.push(y)
    y += LH(l) + 6
  }
  const H = y + 30
  const still = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const clip = `reveal-${model}`
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Timeline of tasks A, B and C with ${m.title}, finishing at ${m.done}`}>
      <defs>
        <clipPath id={clip}>
          <rect x={0} y={0} width={still ? W : LX} height={H}>
            {!still && <animate attributeName="width" from={LX} to={W} dur={`${DUR}s`} fill="freeze" />}
          </rect>
        </clipPath>
        {(['A', 'B', 'C'] as Task[]).map((t) => (
          <pattern key={t} id={`wait-${model}-${t}`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="6" stroke={COLOR[t]} strokeOpacity="0.55" strokeWidth="2" />
          </pattern>
        ))}
      </defs>
      {[0, 2, 4, 6, 8, 10].map((t) => (
        <g key={t}>
          <line x1={X(t)} x2={X(t)} y1={18} y2={y} stroke="#2c2c2a" />
          <text x={X(t)} y={y + 16} fontSize={11} fill="#898781" textAnchor="middle">{t}</text>
        </g>
      ))}
      <text x={LX} y={12} fontSize={11} fill="#898781" letterSpacing="0.08em">TIME →</text>
      {m.lanes.map((l, i) => (
        <g key={l}>
          <rect x={LX} y={tops[i]} width={pw} height={LH(l)} rx={4} fill={l.includes('·') ? 'transparent' : '#232322'} />
          <text x={LX - 10} y={tops[i] + LH(l) / 2 + 4} fontSize={l.includes('·') ? 10 : 12} fill={l.includes('·') ? '#898781' : '#c3c2b7'} textAnchor="end">{l}</text>
        </g>
      ))}
      <g clipPath={`url(#${clip})`}>
        {m.blocks.map((b, i) => {
          const h = LH(m.lanes[b.lane])
          const by = tops[b.lane] + 3
          const bw = X(b.to) - X(b.from) - 2
          return (
            <g key={i}>
              {b.kind === 'run' && <rect x={X(b.from) + 1} y={by} width={bw} height={h - 6} rx={4} fill={COLOR[b.task]} />}
              {b.kind === 'wait' && <rect x={X(b.from) + 1} y={by} width={bw} height={h - 6} rx={4} fill={`url(#wait-${model}-${b.task})`} stroke={COLOR[b.task]} strokeOpacity={0.8} />}
              {b.kind === 'ready' && <rect x={X(b.from) + 1} y={by} width={bw} height={h - 6} rx={4} fill="none" stroke="#898781" strokeDasharray="3 3" />}
              {b.kind === 'run' && <text x={X(b.from) + bw / 2 + 1} y={by + (h - 6) / 2 + 4} fontSize={12} fontWeight={700} fill="#ffffff" textAnchor="middle">{b.task}</text>}
              {b.kind === 'wait' && h > 30 && <text x={X(b.from) + bw / 2 + 1} y={by + (h - 6) / 2 + 4} fontSize={10} fill="#f0efec" textAnchor="middle" paintOrder="stroke" stroke="#1a1a19" strokeWidth={3}>{b.task} blocked</text>}
            </g>
          )
        })}
        {/* finish line */}
        <line x1={X(m.done)} x2={X(m.done)} y1={18} y2={y} stroke="#f0efec" strokeDasharray="4 3" />
        <text x={X(m.done) + (m.done === T ? -6 : 6)} y={tops[0] - 8} fontSize={11} fontWeight={600} fill="#f0efec" textAnchor={m.done === T ? 'end' : 'start'}>all done at {m.done}</text>
      </g>
      {!still && (
        <line x1={LX} x2={LX} y1={18} y2={y} stroke="#f0efec" strokeOpacity={0.6}>
          <animate attributeName="x1" from={LX} to={W - 16} dur={`${DUR}s`} fill="freeze" />
          <animate attributeName="x2" from={LX} to={W - 16} dur={`${DUR}s`} fill="freeze" />
          <animate attributeName="stroke-opacity" from={0.6} to={0} begin={`${DUR}s`} dur="0.3s" fill="freeze" />
        </line>
      )}
    </svg>
  )
}

export function Concurrency({ active, onActive }: { active: LangId; onActive: (id: LangId) => void }) {
  const [model, setModel] = useState<Model>(() => MODEL_IDS.find((k) => MODELS[k].langs.includes(active)) ?? 'loop')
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

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
          {/* key restarts the animation when the model changes */}
          <Timeline key={model} model={model} />
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
            <li className="flex items-center gap-2"><span className="h-3 w-5 rounded-sm bg-[#3987e5]" />computing</li>
            <li className="flex items-center gap-2"><span className="h-3 w-5 rounded-sm ring-1 ring-[#3987e5]" style={{ background: 'repeating-linear-gradient(45deg,#3987e580 0 2px,transparent 2px 5px)' }} />waiting on I/O</li>
            <li className="flex items-center gap-2"><span className="h-3 w-5 rounded-sm border border-dashed border-muted" />ready, no thread free</li>
          </ul>
          <p className="mt-2 text-xs text-muted">Each task computes for 2, waits on I/O for 3, computes for 1. The machine has 2 cores.</p>
        </div>
        <div className="rounded-xl bg-surface p-5 ring-1 ring-white/10">
          <h3 className="text-lg font-semibold">{m.title}</h3>
          <p className="mt-1 text-ink-2">{m.tagline}</p>
          <p className="mt-4 text-xs text-muted">{m.code.lang} · fetch several URLs at once</p>
          <pre className="mt-1 overflow-x-auto rounded-md bg-page px-4 py-3 font-mono text-[13px] leading-relaxed text-ink">{m.code.text}</pre>
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {m.langs.map((id) => (
              <li key={id}>
                <button onMouseEnter={() => onActive(id)} onFocus={() => onActive(id)} className={`flex items-center gap-1.5 rounded-full py-1 pr-2.5 pl-2 text-xs transition ${id === active ? 'bg-raised text-ink ring-2 ring-ink' : 'bg-raised text-ink-2 ring-1 ring-white/10 hover:text-ink'}`}>
                  <LangIcon id={id} size={16} />
                  {LANGS[id].name}
                </button>
              </li>
            ))}
          </ul>
          {m.note && <p className="mt-3 border-l-2 border-axis pl-3 text-sm text-ink-2">{m.note}</p>}
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl bg-surface p-4 ring-1 ring-white/10">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="text-left text-xs text-muted">
              <th className="pb-2 font-normal" />
              {MODEL_IDS.map((id) => (
                <th key={id} className={`px-3 pb-2 font-medium ${id === model ? 'text-ink' : ''}`}>
                  <button onClick={() => setModel(id)} className="hover:text-ink">{MODELS[id].title}</button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {COMPARE.map((row) => (
              <tr key={row.q} className="border-t border-grid">
                <td className="py-2 pr-3 text-muted">{row.q}</td>
                {MODEL_IDS.map((id) => (
                  <td key={id} className={`px-3 py-2 transition-colors ${TONE[row.a[id][1]]} ${id === model ? 'bg-raised' : ''}`}>{row.a[id][0]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
