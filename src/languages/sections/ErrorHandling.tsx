import { useState } from 'react'
import { LangIcon } from '../../components/LangIcon.tsx'
import { LANGS, type LangId } from '../languages.ts'

type Model = 'exceptions' | 'marked' | 'values' | 'result'

const MODELS: Record<Model, { title: string; tagline: string; langs: LangId[]; note?: string; code: { lang: string; text: string } }> = {
  exceptions: {
    title: 'Exceptions',
    tagline: 'Throw anywhere; the runtime unwinds the stack until some caller catches it. The frames in between never see the error.',
    langs: ['js', 'ts', 'python', 'java', 'kotlin', 'csharp', 'cpp', 'php', 'ruby', 'dart', 'julia'],
    note: 'Java’s checked exceptions must be declared with throws in the signature, close to the next model.',
    code: {
      lang: 'Python',
      text: `def load_config():
    text = read_file("app.toml")  # may raise
    return parse(text)

try:
    cfg = load_config()
except FileNotFoundError as e:
    log(e)`,
    },
  },
  marked: {
    title: 'Marked throws',
    tagline: 'Still throw and catch, but a function that can fail says so in its signature, and every call to it is marked with try.',
    langs: ['swift'],
    code: {
      lang: 'Swift',
      text: `func loadConfig() throws -> Config {
    let text = try readFile("app.toml")
    return try parse(text)
}

do {
    let cfg = try loadConfig()
} catch {
    log(error)
}`,
    },
  },
  values: {
    title: 'Error values',
    tagline: 'The error is an ordinary return value. Each caller checks it and passes it up by hand, or forgets to.',
    langs: ['go', 'elixir', 'c', 'objc'],
    note: 'Elixir returns {:ok, value} or {:error, reason} and pattern-matches on it; for the unexpected it lets the process crash and a supervisor restarts it. C uses return codes and errno; Objective-C returns NO and fills an NSError out-parameter.',
    code: {
      lang: 'Go',
      text: `func loadConfig() (Config, error) {
    text, err := readFile("app.toml")
    if err != nil {
        return Config{}, fmt.Errorf("load config: %w", err)
    }
    return parse(text)
}`,
    },
  },
  result: {
    title: 'Result types',
    tagline: 'The return type holds either a value or an error, and the compiler won’t let you use the value without dealing with the error. ? passes it up in one character.',
    langs: ['rust', 'zig', 'haskell'],
    note: 'Zig calls them error unions (!T) and passes them up with try. Haskell uses Maybe and Either.',
    code: {
      lang: 'Rust',
      text: `fn load_config() -> Result<Config, Error> {
    let text = read_file("app.toml")?;
    parse(&text)
}

match load_config() {
    Ok(cfg) => run(cfg),
    Err(e) => log(e),
}`,
    },
  },
}
const MODEL_IDS = Object.keys(MODELS) as Model[]

const COMPARE: { q: string; a: Record<Model, [string, 0 | 1 | 2]> }[] = [
  // 2 = good, 1 = partial, 0 = bad, for the colour of the cell
  { q: 'Can fail? Visible in the signature', a: { exceptions: ['no', 0], marked: ['yes, throws', 2], values: ['yes, error return', 2], result: ['yes, Result type', 2] } },
  { q: 'Visible at each call site', a: { exceptions: ['no', 0], marked: ['yes, try', 2], values: ['yes, if err != nil', 2], result: ['yes, ?', 2] } },
  { q: 'If you forget to handle it', a: { exceptions: ['crashes at the top', 1], marked: ['won’t compile', 2], values: ['silently lost', 0], result: ['warning or won’t compile', 2] } },
  { q: 'Boilerplate', a: { exceptions: ['least', 2], marked: ['a try per call', 1], values: ['3 lines per call', 0], result: ['one ? per call', 2] } },
  { q: 'Cost when nothing fails', a: { exceptions: ['near zero; throwing is slow', 1], marked: ['a normal return', 2], values: ['a normal return', 2], result: ['a normal return', 2] } },
]
const TONE = ['text-[#e66767]', 'text-ink-2', 'text-[#5fc49c]']

// Call stack: main at the top, the failing call at the bottom.
const FRAMES = ['main()', 'handleRequest()', 'loadConfig()', 'readFile()']
const W = 520
const H = 380
const FX = 40
const FW = 300
const FH = 52
const FY = (i: number) => 30 + i * 84
const STEP: Record<Exclude<Model, 'exceptions'>, string> = { marked: 'try', values: 'return err', result: '?' }
const CATCH: Record<Model, string> = { exceptions: 'catch', marked: 'catch', values: 'if err != nil', result: 'match' }

function Stack({ model }: { model: Model }) {
  const jump = model === 'exceptions'
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`How an error travels up the call stack with ${MODELS[model].title.toLowerCase()}`}>
      <defs>
        <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 10 5 0 10z" fill="#e66767" />
        </marker>
      </defs>
      <text x={FX} y={16} fontSize={11} fill="#898781" letterSpacing="0.08em">CALL STACK</text>
      {FRAMES.map((f, i) => {
        const skipped = jump && (i === 1 || i === 2)
        const failing = i === 3
        return (
          <g key={f} className={skipped ? 'err-skip' : undefined} style={skipped ? { animationDelay: '0.5s' } : undefined}>
            <rect x={FX} y={FY(i)} width={FW} height={FH} rx={8} fill={failing ? '#2a1717' : '#232322'} stroke={failing ? '#e66767' : '#383835'} />
            <text x={FX + 16} y={FY(i) + 31} fontSize={15} fontFamily="ui-monospace, monospace" fill="#f0efec">{f}</text>
            {i < 3 && <line x1={FX + 40} x2={FX + 40} y1={FY(i) + FH} y2={FY(i + 1)} stroke="#383835" />}
            {skipped && <text x={FX + FW - 14} y={FY(i) + 31} fontSize={11} fill="#898781" textAnchor="end">unwound, never sees it</text>}
          </g>
        )
      })}
      {/* the error */}
      <g>
        <rect x={FX + FW - 108} y={FY(3) + 14} width={96} height={24} rx={12} fill="#e66767" />
        <text x={FX + FW - 60} y={FY(3) + 30} fontSize={11} fontWeight={700} fill="#1a1a19" textAnchor="middle">file not found</text>
      </g>

      {jump ? (
        <path
          key="jump"
          d={`M ${FX + FW + 6} ${FY(3) + FH / 2} C ${FX + FW + 150} ${FY(3)}, ${FX + FW + 150} ${FY(0) + FH}, ${FX + FW + 6} ${FY(0) + FH / 2}`}
          fill="none"
          stroke="#e66767"
          strokeWidth={2.5}
          markerEnd="url(#arrow)"
          pathLength={1}
          className="err-draw"
        />
      ) : (
        [3, 2, 1].map((i, k) => (
          <g key={i}>
            <path d={`M ${FX + FW + 6} ${FY(i) + FH / 2} C ${FX + FW + 60} ${FY(i) + 10}, ${FX + FW + 60} ${FY(i - 1) + FH - 10}, ${FX + FW + 6} ${FY(i - 1) + FH / 2}`} fill="none" stroke="#e66767" strokeWidth={2.5} markerEnd="url(#arrow)" pathLength={1} className="err-draw" style={{ animationDelay: `${k * 0.45}s` }} />
            <g className="err-fade" style={{ animationDelay: `${k * 0.45 + 0.25}s` }}>
              <rect x={FX + FW + 52} y={(FY(i) + FY(i - 1) + FH) / 2 - 11} width={model === 'values' ? 84 : 34} height={22} rx={11} fill="#1a1a19" stroke="#e66767" />
              <text x={FX + FW + 52 + (model === 'values' ? 42 : 17)} y={(FY(i) + FY(i - 1) + FH) / 2 + 4} fontSize={12} fontFamily="ui-monospace, monospace" fill="#f0efec" textAnchor="middle">{STEP[model]}</text>
            </g>
          </g>
        ))
      )}
      {model === 'values' && (
        <text className="err-fade" style={{ animationDelay: '1.6s' }} x={FX + FW - 14} y={FY(2) + 31} fontSize={11} fill="#898781" textAnchor="end">
          or _ = ignore it: error lost
        </text>
      )}
      <g className="err-fade" style={{ animationDelay: jump ? '0.7s' : '1.4s' }}>
        <rect x={FX + FW - 12 - CATCH[model].length * 7.6 - 16} y={FY(0) + 14} width={CATCH[model].length * 7.6 + 16} height={24} rx={12} fill="#199e70" />
        <text x={FX + FW - 12 - (CATCH[model].length * 7.6 + 16) / 2} y={FY(0) + 30} fontSize={12} fontFamily="ui-monospace, monospace" fontWeight={600} fill="#ffffff" textAnchor="middle">{CATCH[model]}</text>
      </g>
    </svg>
  )
}

export function ErrorHandling({ active, onActive }: { active: LangId; onActive: (id: LangId) => void }) {
  const [model, setModel] = useState<Model>(() => MODEL_IDS.find((m) => MODELS[m].langs.includes(active)) ?? 'exceptions')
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

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
          {/* key restarts the animation when the model changes */}
          <Stack key={model} model={model} />
          <p className="mt-2 text-xs text-muted">readFile() fails. The red path is how the error gets back to main().</p>
        </div>
        <div className="rounded-xl bg-surface p-5 ring-1 ring-white/10">
          <h3 className="text-lg font-semibold">{m.title}</h3>
          <p className="mt-1 text-ink-2">{m.tagline}</p>
          <p className="mt-4 text-xs text-muted">{m.code.lang}</p>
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
        <table className="w-full min-w-[720px] text-sm">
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
