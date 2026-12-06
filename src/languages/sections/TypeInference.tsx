import { useState } from 'react'
import { LangIcon } from '../../components/LangIcon.tsx'
import { LANGS, type LangId } from '../languages.ts'

// A code line is a list of segments: plain text, a type you wrote (amber), an inferred type
// that appears as an inlay hint at step `at` (blue), or text that is the evidence for step `src`.
type Seg = string | { w: string; src?: number } | { hint: string; at: number } | { t: string; src: number }
type Model = 'explicit' | 'local' | 'whole' | 'narrow'

const MODELS: Record<Model, { title: string; lang: string; tagline: string; lines: Seg[][]; steps: string[]; note: string }> = {
  explicit: {
    title: 'Write every type',
    lang: 'C',
    tagline: 'No inference: every variable, parameter and return value carries a type you typed. Nothing is hidden, and nothing is saved.',
    lines: [
      [{ w: 'int', src: 1 }, ' total = 0;'],
      [{ w: 'double', src: 1 }, ' price = 9.99;'],
      [{ w: 'const char *', src: 2 }, 'name = "Ada";'],
      [{ w: 'int', src: 3 }, ' add(', { w: 'int', src: 3 }, ' a, ', { w: 'int', src: 3 }, ' b) {'],
      ['    return a + b;'],
      ['}'],
    ],
    steps: [
      'Each variable starts with its type, even when the value makes it obvious: 0 is clearly an int.',
      'Strings too: you spell out const char * for a plain piece of text.',
      'Functions declare every parameter and the return type. The compiler only checks what you wrote.',
    ],
    note: 'C23 added auto and C++ has had it since C++11, but classic C and Objective-C code spells every type out.',
  },
  local: {
    title: 'Local inference',
    lang: 'Go',
    tagline: 'Variables get their type from the value on the right. Function signatures are still written, so each function can be read and checked on its own.',
    lines: [
      ['total ', ':= ', { t: '0', src: 1 }, { hint: 'int', at: 1 }],
      ['price ', ':= ', { t: '9.99', src: 2 }, { hint: 'float64', at: 2 }],
      ['names ', ':= ', { t: '[]string{"Ada"}', src: 3 }, { hint: '[]string', at: 3 }],
      ['func add(a ', { w: 'int', src: 4 }, ', b ', { w: 'int', src: 4 }, ') ', { w: 'int', src: 5 }, ' { return a + b }'],
      ['sum ', ':= ', { t: 'add(total, 2)', src: 5 }, { hint: 'int', at: 5 }],
    ],
    steps: [
      '0 is an integer literal, so total is an int.',
      '9.99 has a decimal point, so price is a float64.',
      'The literal names its own type, so names is a []string.',
      'Inference stops at the function boundary: parameters and the return type are written by hand.',
      'add is declared to return int, so sum is an int, with no annotation needed.',
    ],
    note: 'Java var, C# var, C++ auto, Rust let, Kotlin and Swift val/let, Dart var and TypeScript const all work like this.',
  },
  whole: {
    title: 'Whole-program inference',
    lang: 'Haskell',
    tagline: 'Hindley–Milner inference works out the type of every function from how it is used, including parameters and results, with no annotations at all.',
    lines: [
      ['add', { hint: 'Num a ⇒ a → a → a', at: 1 }, ' a b = a ', { t: '+', src: 1 }, ' b'],
      ['double', { hint: 'Num a ⇒ a → a', at: 2 }, ' x = ', { t: 'add x x', src: 2 }],
      ['greet', { hint: 'String → String', at: 3 }, ' name = ', { t: '"Hi, " ++', src: 3 }, ' name'],
    ],
    steps: [
      '+ works on any number type, so a, b and the result must all be the same numeric type, called a.',
      'double passes x to add twice, so x is that same numeric type, and so is the result.',
      '++ joins two lists of the same type. "Hi, " is a String, so name must be a String, and so is the result.',
      'No annotation anywhere, yet every function has a fully checked type. Haskell code still writes top-level signatures, as documentation.',
    ],
    note: 'OCaml, F# and Elm infer the same way. Rust uses similar machinery inside a function body but requires signatures.',
  },
  narrow: {
    title: 'Flow narrowing',
    lang: 'TypeScript',
    tagline: 'The checker follows your if-checks: after a test, the variable has a narrower type inside the branch and after it returns.',
    lines: [
      ['function label(id: ', { w: 'string | number', src: 1 }, ')', { hint: 'string', at: 4 }, ' {'],
      ['  if (', { t: 'typeof id === "string"', src: 2 }, ') {'],
      ['    return id', { hint: 'string', at: 2 }, '.toUpperCase()'],
      ['  ', { t: '}', src: 3 }],
      ['  return id', { hint: 'number', at: 3 }, '.toFixed(2)'],
      ['}'],
    ],
    steps: [
      'id is declared as string | number: it could be either.',
      'Inside this branch the check proves id is a string, so toUpperCase is allowed.',
      'That branch returned, so below it id can only be a number, and toFixed is allowed.',
      'Both returns give strings, so the function’s return type is inferred as string.',
    ],
    note: 'Kotlin calls these smart casts, Swift uses if let and guard, Dart type promotion. Python’s and PHP’s checkers narrow too.',
  },
}
const MODEL_IDS = Object.keys(MODELS) as Model[]

const SPECTRUM: { title: string; sub: string; ids: LangId[] }[] = [
  { title: 'Every type written', sub: 'no inference', ids: ['c', 'objc'] },
  { title: 'Variables inferred', sub: 'signatures written', ids: ['go', 'rust', 'ts', 'kotlin', 'swift', 'dart', 'csharp', 'java', 'cpp', 'zig'] },
  { title: 'Almost all inferred', sub: 'signatures optional', ids: ['haskell'] },
  { title: 'Inferred by an optional checker', sub: 'mypy, PHPStan, Sorbet, the Elixir compiler', ids: ['python', 'php', 'ruby', 'elixir'] },
  { title: 'Types only at run time', sub: 'inferred by the engine, for speed', ids: ['js', 'julia'] },
]

const AMBER = '#e0a63e'
const BLUE = '#3987e5'

export function TypeInference({ active, onActive }: { active: LangId; onActive: (id: LangId) => void }) {
  const [model, setModel] = useState<Model>('local')
  const [step, setStep] = useState(1)
  const m = MODELS[model]
  const pick = (k: Model) => {
    setModel(k)
    setStep(1)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-1 rounded-lg bg-surface p-1 ring-1 ring-white/10">
        {MODEL_IDS.map((k) => (
          <button key={k} aria-pressed={k === model} onClick={() => pick(k)} className={`flex-1 rounded-md px-3 py-1.5 text-sm whitespace-nowrap transition ${k === model ? 'bg-ink text-page shadow' : 'text-ink-2 hover:bg-raised'}`}>
            {MODELS[k].title}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="rounded-xl bg-surface p-5 ring-1 ring-white/10">
          <div className="flex items-baseline justify-between">
            <p className="text-xs text-muted">{m.lang}</p>
            <p className="flex gap-4 text-xs text-muted">
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm" style={{ background: AMBER }} />written by you</span>
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm" style={{ background: BLUE }} />inferred</span>
            </p>
          </div>
          <pre className="mt-2 overflow-x-auto rounded-md bg-page px-4 py-3 font-mono text-[13.5px] leading-[2.1] text-ink-2">
            {m.lines.map((line, i) => (
              <div key={i}>
                {line.map((s, j) => {
                  if (typeof s === 'string') return <span key={j}>{s}</span>
                  if ('hint' in s)
                    // not yet inferred: take no space, like an IDE that hasn't shown the hint
                    return s.at > step ? null : (
                      <span
                        key={j}
                        className={`err-fade mx-1 rounded px-1.5 py-0.5 text-[12px] ${s.at === step ? 'ring-2 ring-[#3987e5]' : ''}`}
                        style={{ background: '#16304f', color: '#9cc3f2' }}
                      >
                        {model === 'whole' ? ':: ' : ': '}
                        {s.hint}
                      </span>
                    )
                  const lit = s.src === step
                  if ('w' in s)
                    return (
                      <span key={j} className="rounded px-0.5 transition-colors" style={{ color: AMBER, background: lit ? '#3a2c12' : undefined, outline: lit ? `1.5px solid ${AMBER}` : undefined }}>
                        {s.w}
                      </span>
                    )
                  return (
                    <span key={j} className="rounded px-0.5 transition-colors" style={{ background: lit ? '#16304f' : undefined, outline: lit ? `1.5px dashed ${BLUE}` : undefined, color: lit ? '#f0efec' : undefined }}>
                      {s.t}
                    </span>
                  )
                })}
              </div>
            ))}
          </pre>
          <div className="mt-4 flex items-center gap-3">
            <button onClick={() => setStep((s) => Math.max(1, s - 1))} disabled={step === 1} className="rounded-md bg-raised px-3 py-1.5 text-sm text-ink-2 ring-1 ring-white/10 hover:text-ink disabled:opacity-40">← Prev</button>
            <button onClick={() => setStep((s) => Math.min(m.steps.length, s + 1))} disabled={step === m.steps.length} className="rounded-md bg-ink px-3 py-1.5 text-sm text-page disabled:opacity-40">Next →</button>
            <span className="ml-auto text-xs text-muted tabular-nums">step {step} of {m.steps.length}</span>
          </div>
        </div>

        <div className="rounded-xl bg-surface p-5 ring-1 ring-white/10">
          <h3 className="text-lg font-semibold">{m.title}</h3>
          <p className="mt-1 text-ink-2">{m.tagline}</p>
          <p className="mt-5 text-xs uppercase tracking-wide text-muted">What the checker works out</p>
          <ol className="mt-2 space-y-2 text-sm">
            {m.steps.map((s, i) => (
              <li key={i}>
                <button onClick={() => setStep(i + 1)} className={`flex gap-2.5 text-left transition-opacity ${i + 1 > step ? 'opacity-35' : ''}`}>
                  <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-[10px] font-bold ${i + 1 === step ? 'bg-ink text-page' : 'text-ink ring-1 ring-axis'}`}>{i + 1}</span>
                  <span className={i + 1 === step ? 'text-ink' : 'text-ink-2'}>{s}</span>
                </button>
              </li>
            ))}
          </ol>
          <p className="mt-5 border-l-2 border-axis pl-3 text-sm text-ink-2">{m.note}</p>
        </div>
      </div>

      <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
        <p className="mb-3 text-sm text-ink">How many types you write yourself</p>
        <div className="relative grid gap-2 md:grid-cols-5">
          {SPECTRUM.map((col, i) => (
            <div key={col.title} className="rounded-lg p-3 ring-1 ring-white/5" style={{ background: i < 3 ? ['#2a2414', '#1c2533', '#173560'][i] : '#1f1f1e' }}>
              <p className="text-sm font-medium text-ink">{col.title}</p>
              <p className="text-xs text-muted">{col.sub}</p>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {col.ids.map((id) => (
                  <li key={id}>
                    <button
                      onMouseEnter={() => onActive(id)}
                      onFocus={() => onActive(id)}
                      onClick={() => onActive(id)}
                      className={`flex items-center gap-1.5 rounded-full py-1 pr-2.5 pl-2 text-xs transition ${id === active ? 'bg-surface text-ink ring-2 ring-ink' : 'bg-surface/80 text-ink-2 ring-1 ring-white/10 hover:text-ink'}`}
                    >
                      <LangIcon id={id} size={16} />
                      {LANGS[id].name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted">
          The first three columns go from most to fewest written types, all checked before running. The last two have no required static types: optional tools infer them, or the engine infers them at run time only to make the code faster (V8’s hidden classes, Julia’s JIT).
        </p>
      </div>
    </div>
  )
}
