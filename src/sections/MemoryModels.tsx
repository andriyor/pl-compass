import { useState } from 'react'
import { LangIcon } from '../LangIcon.tsx'
import { LANG_IDS, LANGS, MEMORY, MEMORY_IDS, swatch, type LangId, type Memory } from '../languages.ts'

type Var = { name: string; to?: string; state?: 'moved' | 'dangling' | 'borrow' | 'bad'; value?: string }
type Obj = { id: string; label: string; state: 'alive' | 'unreachable' | 'freed' | 'leaked'; count?: number; refs?: string[] }
type Step = { line: number; vars: Var[]; objs: Obj[]; say: string }

const SCENES: Record<Memory, { lang: string; code: string[]; steps: Step[] }> = {
  manual: {
    lang: 'C',
    code: ['User *a = malloc(sizeof(User));', 'User *b = a;', 'free(a);', 'printf("%s", b->name);  // ?'],
    steps: [
      { line: 0, vars: [{ name: 'a', to: 'u' }], objs: [{ id: 'u', label: 'User', state: 'alive' }], say: 'malloc reserves memory on the heap. From now on only you know when it’s no longer needed.' },
      { line: 1, vars: [{ name: 'a', to: 'u' }, { name: 'b', to: 'u' }], objs: [{ id: 'u', label: 'User', state: 'alive' }], say: 'Two pointers, one block. C doesn’t count them.' },
      { line: 2, vars: [{ name: 'a', to: 'u', state: 'dangling' }, { name: 'b', to: 'u', state: 'dangling' }], objs: [{ id: 'u', label: 'User', state: 'freed' }], say: 'free gives the memory back, but both pointers still hold the old address: they now dangle.' },
      { line: 3, vars: [{ name: 'a', to: 'u', state: 'dangling' }, { name: 'b', to: 'u', state: 'bad' }], objs: [{ id: 'u', label: 'User', state: 'freed' }], say: 'Reading through b is use-after-free: a crash, garbage, or a security hole. Forget the free instead and the block leaks.' },
    ],
  },
  gc: {
    lang: 'Java',
    code: ['User a = new User();', 'User b = a;', 'a = null;', 'b = null;', '// later: the GC runs'],
    steps: [
      { line: 0, vars: [{ name: 'a', to: 'u' }], objs: [{ id: 'u', label: 'User', state: 'alive' }], say: 'new allocates on the heap; the runtime keeps track of it.' },
      { line: 1, vars: [{ name: 'a', to: 'u' }, { name: 'b', to: 'u' }], objs: [{ id: 'u', label: 'User', state: 'alive' }], say: 'Two references. Nothing to count or free by hand.' },
      { line: 2, vars: [{ name: 'a', value: 'null' }, { name: 'b', to: 'u' }], objs: [{ id: 'u', label: 'User', state: 'alive' }], say: 'Still reachable through b, so it stays.' },
      { line: 3, vars: [{ name: 'a', value: 'null' }, { name: 'b', value: 'null' }], objs: [{ id: 'u', label: 'User', state: 'unreachable' }], say: 'Nothing points to it any more, but it still takes memory until the collector runs.' },
      { line: 4, vars: [{ name: 'a', value: 'null' }, { name: 'b', value: 'null' }], objs: [{ id: 'u', label: 'User', state: 'freed' }], say: 'The GC walks from the live variables, sees nothing reaches this object, and frees it. You don’t choose when, and it costs short pauses.' },
    ],
  },
  ownership: {
    lang: 'Rust',
    code: ['let a = User::new();', 'let b = a;        // move', 'let r = &b;       // borrow', '}                 // end of scope'],
    steps: [
      { line: 0, vars: [{ name: 'a', to: 'u' }], objs: [{ id: 'u', label: 'User', state: 'alive' }], say: 'a owns the value. Every value has exactly one owner.' },
      { line: 1, vars: [{ name: 'a', state: 'moved' }, { name: 'b', to: 'u' }], objs: [{ id: 'u', label: 'User', state: 'alive' }], say: 'Assignment moves ownership to b. Using a after this is a compile error, not a bug at runtime.' },
      { line: 2, vars: [{ name: 'a', state: 'moved' }, { name: 'b', to: 'u' }, { name: 'r', to: 'u', state: 'borrow' }], objs: [{ id: 'u', label: 'User', state: 'alive' }], say: 'r borrows: it can read but doesn’t own. The compiler proves r can’t outlive b.' },
      { line: 3, vars: [], objs: [{ id: 'u', label: 'User', state: 'freed' }], say: 'b’s scope ends, so the value is dropped exactly here. No GC and no counter: it was decided at compile time.' },
    ],
  },
  arc: {
    lang: 'Swift',
    code: ['var a: User? = User()', 'var b = a', 'a = nil', 'b = nil', 'parent.child = child', 'child.parent = parent  // strong'],
    steps: [
      { line: 0, vars: [{ name: 'a', to: 'u' }], objs: [{ id: 'u', label: 'User', state: 'alive', count: 1 }], say: 'Each object carries a reference count. One reference: count 1.' },
      { line: 1, vars: [{ name: 'a', to: 'u' }, { name: 'b', to: 'u' }], objs: [{ id: 'u', label: 'User', state: 'alive', count: 2 }], say: 'Copying the reference bumps the count to 2. The compiler inserts these updates for you.' },
      { line: 2, vars: [{ name: 'a', value: 'nil' }, { name: 'b', to: 'u' }], objs: [{ id: 'u', label: 'User', state: 'alive', count: 1 }], say: 'Dropping a reference lowers it to 1.' },
      { line: 3, vars: [{ name: 'a', value: 'nil' }, { name: 'b', value: 'nil' }], objs: [{ id: 'u', label: 'User', state: 'freed', count: 0 }], say: 'Count hits 0: freed immediately, at a predictable moment. No collector needed.' },
      {
        line: 5,
        vars: [],
        objs: [{ id: 'p', label: 'Parent', state: 'leaked', count: 1, refs: ['c'] }, { id: 'c', label: 'Child', state: 'leaked', count: 1, refs: ['p'] }],
        say: 'The catch: two objects pointing at each other keep both counts at 1 after every variable is gone. That’s a leak; mark one side weak to break the cycle.',
      },
    ],
  },
}

const COMPARE: { q: string; a: Record<Memory, [string, 0 | 1 | 2]> }[] = [
  { q: 'Memory is freed', a: { gc: ['some time after it’s unreachable', 1], manual: ['when you call free', 1], ownership: ['when the owner’s scope ends', 2], arc: ['the moment the count hits 0', 2] } },
  { q: 'Who decides', a: { gc: ['the runtime', 2], manual: ['you', 0], ownership: ['the compiler proves it', 2], arc: ['the compiler inserts counts', 2] } },
  { q: 'Runtime cost', a: { gc: ['collector work, short pauses', 1], manual: ['none', 2], ownership: ['none', 2], arc: ['a counter update per copy', 1] } },
  { q: 'Typical bug', a: { gc: ['rare: references kept by mistake', 2], manual: ['use-after-free, leaks, double free', 0], ownership: ['none at runtime; fights with the borrow checker', 2], arc: ['reference cycles leak', 1] } },
]
const TONE = ['text-[#e66767]', 'text-ink-2', 'text-[#5fc49c]']

const W = 480
const VX = 24
const VW = 130
const OX = 290
const OW = 160
const VY = (i: number) => 48 + i * 56
const OY = (i: number) => 64 + i * 108
const RED = '#e66767'

function Diagram({ step }: { step: Step }) {
  const objIndex = Object.fromEntries(step.objs.map((o, i) => [o.id, i]))
  return (
    <svg viewBox={`0 0 ${W} 280`} className="w-full" role="img" aria-label={step.say}>
      <defs>
        {[['ok', '#c3c2b7'], ['red', RED], ['leak', '#d95926']].map(([k, c]) => (
          <marker key={k} id={`mm-${k}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M0 0 10 5 0 10z" fill={c} />
          </marker>
        ))}
      </defs>
      <text x={VX} y={26} fontSize={11} fill="#898781" letterSpacing="0.08em">STACK · variables</text>
      <text x={OX} y={26} fontSize={11} fill="#898781" letterSpacing="0.08em">HEAP · objects</text>
      <line x1={(VX + VW + OX) / 2} x2={(VX + VW + OX) / 2} y1={14} y2={266} stroke="#2c2c2a" />

      {step.vars.length === 0 && <text x={VX} y={VY(0) + 22} fontSize={12} fill="#898781">(out of scope)</text>}
      {step.vars.map((v, i) => {
        const y = VY(i)
        const red = v.state === 'dangling' || v.state === 'bad'
        const o = v.to !== undefined ? objIndex[v.to] : undefined
        return (
          <g key={v.name}>
            <rect x={VX} y={y} width={VW} height={38} rx={6} fill={v.state === 'bad' ? '#2a1717' : '#232322'} stroke={red ? RED : '#383835'} opacity={v.state === 'moved' ? 0.45 : 1} />
            <text x={VX + 14} y={y + 24} fontSize={14} fontFamily="ui-monospace, monospace" fill="#f0efec" opacity={v.state === 'moved' ? 0.45 : 1} textDecoration={v.state === 'moved' ? 'line-through' : undefined}>{v.name}</text>
            <text x={VX + VW - 12} y={y + 24} fontSize={11} fill={red ? RED : '#898781'} textAnchor="end">
              {v.state === 'moved' ? 'moved' : v.state === 'borrow' ? '&borrow' : v.state === 'dangling' ? 'dangling' : v.state === 'bad' ? 'use after free!' : (v.value ?? 'ref')}
            </text>
            {o !== undefined && (
              <path
                d={`M ${VX + VW} ${y + 19} C ${VX + VW + 60} ${y + 19}, ${OX - 60} ${OY(o) + 26}, ${OX - 4} ${OY(o) + 26}`}
                fill="none"
                stroke={red ? RED : '#c3c2b7'}
                strokeWidth={1.8}
                strokeDasharray={v.state === 'borrow' || red ? '5 4' : undefined}
                markerEnd={`url(#mm-${red ? 'red' : 'ok'})`}
              />
            )}
          </g>
        )
      })}

      {step.objs.map((o, i) => {
        const y = OY(i)
        const style = {
          alive: { fill: '#3987e5', fillOpacity: 0.18, stroke: '#3987e5', dash: undefined, text: '#f0efec', tag: 'in use' },
          unreachable: { fill: '#898781', fillOpacity: 0.12, stroke: '#898781', dash: '5 4', text: '#c3c2b7', tag: 'unreachable, not freed yet' },
          freed: { fill: 'none', fillOpacity: 0, stroke: '#383835', dash: '4 4', text: '#898781', tag: 'freed' },
          leaked: { fill: '#d95926', fillOpacity: 0.15, stroke: '#d95926', dash: undefined, text: '#f0efec', tag: 'leaked' },
        }[o.state]
        return (
          <g key={o.id}>
            <rect x={OX} y={y} width={OW} height={52} rx={8} fill={style.fill} fillOpacity={style.fillOpacity} stroke={style.stroke} strokeWidth={1.5} strokeDasharray={style.dash} className="transition-all duration-300" />
            <text x={OX + 14} y={y + 22} fontSize={14} fontWeight={600} fill={style.text}>{o.label}</text>
            <text x={OX + 14} y={y + 40} fontSize={11} fill={o.state === 'leaked' ? '#f0a27e' : '#898781'}>{style.tag}</text>
            {o.count !== undefined && (
              <g>
                <circle cx={OX + OW - 22} cy={y + 26} r={14} fill="#1a1a19" stroke={o.count ? '#c3c2b7' : '#383835'} />
                <text x={OX + OW - 22} y={y + 31} fontSize={13} fontWeight={700} fill={o.count ? '#f0efec' : '#898781'} textAnchor="middle">{o.count}</text>
              </g>
            )}
            {o.refs?.map((r) => {
              const j = objIndex[r]
              const down = j > i
              const x = OX + (down ? 40 : 110)
              return (
                <path key={r} d={`M ${x} ${down ? y + 52 : y} L ${x} ${down ? OY(j) : OY(j) + 52}`} stroke="#d95926" strokeWidth={1.8} markerEnd="url(#mm-leak)" />
              )
            })}
          </g>
        )
      })}
      {step.objs.some((o) => o.count !== undefined) && <text x={OX + OW - 22} y={step.objs.length > 1 ? 266 : OY(0) + 72} fontSize={10} fill="#898781" textAnchor="middle">ref count</text>}
    </svg>
  )
}

export function MemoryModels({ active, onActive }: { active: LangId; onActive: (id: LangId) => void }) {
  const [model, setModel] = useState<Memory>(LANGS[active].memory)
  const [stepAt, setStepAt] = useState(0)
  const scene = SCENES[model]
  const step = scene.steps[stepAt]
  const pick = (m: Memory) => {
    setModel(m)
    setStepAt(0)
  }
  const langs = LANG_IDS.filter((id) => LANGS[id].memory === model && LANGS[id].maturity === 'stable')

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-1 rounded-lg bg-surface p-1 ring-1 ring-white/10">
        {MEMORY_IDS.map((m) => (
          <button key={m} aria-pressed={m === model} onClick={() => pick(m)} className={`flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-1.5 text-sm whitespace-nowrap transition ${m === model ? 'bg-ink text-page shadow' : 'text-ink-2 hover:bg-raised'}`}>
            <span className="size-2.5 rounded-full" style={swatch(m)} />
            {MEMORY[m].label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="rounded-xl bg-surface p-5 ring-1 ring-white/10">
          <p className="text-xs text-muted">{scene.lang}</p>
          <ol className="mt-1 overflow-x-auto rounded-md bg-page py-2 font-mono text-[13px] leading-relaxed">
            {scene.code.map((c, i) => (
              <li key={i} className={`flex gap-3 px-4 transition-colors ${i === step.line ? 'bg-raised text-ink' : 'text-muted'}`}>
                <span className="w-4 shrink-0 text-right select-none text-[#5d5c58]">{i + 1}</span>
                <span className="whitespace-pre">{c}</span>
              </li>
            ))}
          </ol>
          <div className="mt-4 flex items-center gap-3">
            <button onClick={() => setStepAt((s) => Math.max(0, s - 1))} disabled={stepAt === 0} className="rounded-md bg-raised px-3 py-1.5 text-sm text-ink-2 ring-1 ring-white/10 hover:text-ink disabled:opacity-40">← Prev</button>
            <button onClick={() => setStepAt((s) => Math.min(scene.steps.length - 1, s + 1))} disabled={stepAt === scene.steps.length - 1} className="rounded-md bg-ink px-3 py-1.5 text-sm text-page disabled:opacity-40">Next →</button>
            <div className="ml-auto flex gap-1.5" aria-label="Steps">
              {scene.steps.map((_, i) => (
                <button key={i} aria-label={`Step ${i + 1}`} aria-current={i === stepAt} onClick={() => setStepAt(i)} className={`size-2.5 rounded-full transition ${i === stepAt ? 'bg-ink' : 'bg-axis hover:bg-muted'}`} />
              ))}
            </div>
          </div>
          <p className="mt-4 min-h-[4.5rem] text-ink-2" aria-live="polite">{step.say}</p>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {langs.map((id) => (
              <li key={id}>
                <button onMouseEnter={() => onActive(id)} onFocus={() => onActive(id)} className={`flex items-center gap-1.5 rounded-full py-1 pr-2.5 pl-2 text-xs transition ${id === active ? 'bg-raised text-ink ring-2 ring-ink' : 'bg-raised text-ink-2 ring-1 ring-white/10 hover:text-ink'}`}>
                  <LangIcon id={id} size={13} />
                  {LANGS[id].name}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
          <Diagram step={step} />
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl bg-surface p-4 ring-1 ring-white/10">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="text-left text-xs text-muted">
              <th className="pb-2 font-normal" />
              {MEMORY_IDS.map((m) => (
                <th key={m} className={`px-3 pb-2 font-medium ${m === model ? 'text-ink' : ''}`}>
                  <button onClick={() => pick(m)} className="hover:text-ink">{MEMORY[m].label}</button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {COMPARE.map((row) => (
              <tr key={row.q} className="border-t border-grid">
                <td className="py-2 pr-3 text-muted">{row.q}</td>
                {MEMORY_IDS.map((m) => (
                  <td key={m} className={`px-3 py-2 transition-colors ${TONE[row.a[m][1]]} ${m === model ? 'bg-raised' : ''}`}>{row.a[m][0]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
