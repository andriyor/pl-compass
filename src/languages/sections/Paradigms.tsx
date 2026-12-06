import { useState } from 'react'
import { LangIcon } from '../../components/LangIcon.tsx'
import { LANG_IDS, LANGS, type LangId } from '../languages.ts'

type Paradigm = 'proc' | 'oop' | 'fp'

// The same task in each paradigm: total price of the items in stock, plus 10% tax.
const ITEMS = [
  { name: 'A', price: 12, stock: true },
  { name: 'B', price: 5, stock: false },
  { name: 'C', price: 8, stock: true },
]

const PARADIGMS: Record<Paradigm, { title: string; tagline: string; lang: string; code: string; caption: string }> = {
  proc: {
    title: 'Procedural',
    tagline: 'A list of steps that change variables in place. Data and the code that works on it are kept apart.',
    lang: 'Go',
    code: `total := 0.0
for _, it := range items {
    if it.InStock {
        total += it.Price
    }
}
total *= 1.1`,
    caption: 'One variable, overwritten step by step.',
  },
  oop: {
    title: 'Object-oriented',
    tagline: 'Data is bundled with the code that uses it into objects. Other code asks an object to do things through its methods and never touches its fields.',
    lang: 'Java',
    code: `class Cart {
    private List<Item> items;

    double total() {
        double sum = 0;
        for (Item it : items)
            if (it.inStock()) sum += it.price();
        return sum * 1.1;
    }
}`,
    caption: 'Fields are private; the cart asks each item.',
  },
  fp: {
    title: 'Functional',
    tagline: 'A pipeline of small functions. Each one takes a value and returns a new one; nothing is changed in place, so every step is easy to test and safe to run in parallel.',
    lang: 'Elixir',
    code: `items
|> Enum.filter(& &1.in_stock)
|> Enum.map(& &1.price)
|> Enum.sum()
|> Kernel.*(1.1)`,
    caption: 'Each step makes a new value; the input is never changed.',
  },
}
const P_IDS = Object.keys(PARADIGMS) as Paradigm[]

const COMPARE: { q: string; a: Record<Paradigm, string> }[] = [
  { q: 'Built around', a: { proc: 'steps', oop: 'objects that hold data and behaviour', fp: 'functions that transform values' } },
  { q: 'State', a: { proc: 'variables changed in place', oop: 'changed inside objects, hidden behind methods', fp: 'immutable values' } },
  { q: 'Reuse by', a: { proc: 'calling functions', oop: 'interfaces and inheritance', fp: 'composing small functions' } },
  { q: 'Shines at', a: { proc: 'low-level code, short scripts', oop: 'modelling many kinds of things: UIs, business domains', fp: 'data pipelines, concurrency, logic that’s easy to test' } },
  { q: 'Watch out for', a: { proc: 'shared state everyone edits', oop: 'deep inheritance trees, hidden mutation', fp: 'a steeper start; copying costs (persistent data helps)' } },
]

// How much each language supports each paradigm, 0–3 (hand-rated), and how it does OOP and FP.
const SUPPORT: Record<LangId, { p: number; o: number; f: number; oop: string; fp: string }> = {
  c: { p: 3, o: 0, f: 0, oop: 'none; structs and function pointers by hand', fp: 'function pointers only' },
  zig: { p: 3, o: 1, f: 0, oop: 'structs with methods, no inheritance', fp: 'little support' },
  go: { p: 3, o: 1, f: 1, oop: 'structs, methods and interfaces, no inheritance', fp: 'closures; few built-in helpers' },
  cpp: { p: 2, o: 3, f: 1, oop: 'classes, multiple inheritance', fp: 'lambdas, <ranges>' },
  objc: { p: 2, o: 3, f: 0, oop: 'classes, Smalltalk-style message sending', fp: 'blocks' },
  python: { p: 2, o: 3, f: 1, oop: 'classes; everything is an object', fp: 'lambdas, comprehensions, itertools' },
  php: { p: 2, o: 3, f: 1, oop: 'classes, interfaces, traits', fp: 'closures, array_map' },
  java: { p: 1, o: 3, f: 1, oop: 'classes, interfaces, inheritance', fp: 'lambdas and streams (Java 8+)' },
  dart: { p: 1, o: 3, f: 1, oop: 'classes, mixins', fp: 'closures, collection methods' },
  csharp: { p: 1, o: 3, f: 2, oop: 'classes, interfaces', fp: 'lambdas, LINQ, records' },
  kotlin: { p: 1, o: 3, f: 2, oop: 'classes, data and sealed classes', fp: 'lambdas, collection operations, val by default' },
  ruby: { p: 1, o: 3, f: 2, oop: 'everything is an object, mixins', fp: 'blocks, Enumerable' },
  js: { p: 2, o: 2, f: 2, oop: 'prototypes, class syntax on top', fp: 'first-class functions, map / filter / reduce' },
  ts: { p: 2, o: 2, f: 2, oop: 'classes and interfaces, structural types', fp: 'first-class functions, map / filter / reduce' },
  swift: { p: 1, o: 2, f: 2, oop: 'classes and protocols, value-type structs', fp: 'closures, map / filter, enums with values' },
  julia: { p: 2, o: 1, f: 2, oop: 'no classes: multiple dispatch on types', fp: 'first-class functions, broadcasting' },
  rust: { p: 2, o: 1, f: 2, oop: 'structs and traits, no inheritance', fp: 'closures, iterators, pattern matching, immutable by default' },
  elixir: { p: 0, o: 0, f: 3, oop: 'none: modules of functions', fp: 'immutable data, pattern matching, the |> pipe' },
  haskell: { p: 0, o: 0, f: 3, oop: 'none: type classes instead', fp: 'pure, lazy and immutable throughout' },
}

const CARD = '#232322'
const MUTED = '#898781'
const GREEN = '#5fc49c'
const RED = '#e66767'

function Item({ x, y, it, dim, w = 92 }: { x: number; y: number; it: (typeof ITEMS)[number]; dim?: boolean; w?: number }) {
  return (
    <g opacity={dim ? 0.3 : 1}>
      <rect x={x} y={y} width={w} height={30} rx={6} fill={CARD} stroke="#383835" />
      <text x={x + 10} y={y + 20} fontSize={12} fontWeight={600} fill="#f0efec">{it.name}</text>
      <text x={x + 30} y={y + 20} fontSize={12} fill="#c3c2b7">${it.price}</text>
      <text x={x + w - 12} y={y + 20} fontSize={12} fontWeight={700} fill={it.stock ? GREEN : RED} textAnchor="end">{it.stock ? '✓' : '✕'}</text>
    </g>
  )
}

function Diagram({ p }: { p: Paradigm }) {
  const W = 560
  const H = 230
  if (p === 'proc') {
    const states = [
      { v: '0', how: 'start' },
      { v: '12', how: '+ A' },
      { v: '12', how: 'skip B' },
      { v: '20', how: '+ C' },
      { v: '22', how: '× 1.1' },
    ]
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Procedural: one total variable updated in place">
        <text x={16} y={22} fontSize={11} fill={MUTED} letterSpacing="0.08em">ITEMS</text>
        {ITEMS.map((it, i) => <Item key={it.name} x={16} y={34 + i * 40} it={it} />)}
        <text x={150} y={22} fontSize={11} fill={MUTED} letterSpacing="0.08em">THE VARIABLE total, OVER TIME</text>
        {states.map((s, i) => {
          const x = 150 + i * 80
          const last = i === states.length - 1
          return (
            <g key={i} className="err-fade" style={{ animationDelay: `${i * 0.5}s` }}>
              {i > 0 && <line x1={x - 18} x2={x - 4} y1={94} y2={94} stroke="#5d5c58" strokeWidth={1.5} />}
              <rect x={x} y={70} width={62} height={48} rx={8} fill={last ? '#16304f' : CARD} stroke={last ? '#3987e5' : '#383835'} />
              <text x={x + 31} y={100} fontSize={16} fontWeight={700} fill={last ? '#f0efec' : '#c3c2b7'} textAnchor="middle">{s.v}</text>
              <text x={x + 31} y={136} fontSize={11} fill={MUTED} textAnchor="middle">{s.how}</text>
              {!last && <line x1={x + 8} x2={x + 54} y1={94} y2={94} stroke={MUTED} strokeWidth={1.2} className="err-fade" style={{ animationDelay: `${i * 0.5 + 0.5}s` }} />}
            </g>
          )
        })}
        <text x={150} y={180} fontSize={12} fill="#c3c2b7">Same box every time: each step crosses out the old value.</text>
      </svg>
    )
  }
  if (p === 'oop') {
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Object-oriented: a cart object asks item objects through methods">
        <g>
          <rect x={16} y={60} width={150} height={110} rx={10} fill={CARD} stroke="#3987e5" />
          <text x={30} y={84} fontSize={14} fontWeight={700} fill="#f0efec">Cart</text>
          <line x1={16} x2={166} y1={94} y2={94} stroke="#383835" />
          <text x={30} y={114} fontSize={11} fill={MUTED}>🔒 items</text>
          <line x1={16} x2={166} y1={126} y2={126} stroke="#383835" />
          <text x={30} y={150} fontSize={12} fontFamily="ui-monospace, monospace" fill="#9cc3f2">total()</text>
        </g>
        {ITEMS.map((it, i) => {
          const y = 14 + i * 72
          return (
            <g key={it.name}>
              <path d={`M 166 ${145} C 230 145, 250 ${y + 30}, 318 ${y + 30}`} fill="none" stroke="#5d5c58" strokeWidth={1.5} className="err-draw" pathLength={1} style={{ animationDelay: `${0.3 + i * 0.5}s` }} />
              <text x={236} y={y + 22 + (i === 1 ? 6 : 0)} fontSize={10} fontFamily="ui-monospace, monospace" fill="#9cc3f2" className="err-fade" style={{ animationDelay: `${0.6 + i * 0.5}s` }}>inStock()?</text>
              <rect x={318} y={y} width={190} height={60} rx={10} fill={CARD} stroke="#383835" />
              <text x={332} y={y + 22} fontSize={13} fontWeight={700} fill="#f0efec">Item {it.name}</text>
              <text x={332} y={y + 44} fontSize={11} fill={MUTED}>🔒 price {it.price} · 🔒 stock</text>
              <text x={494} y={y + 22} fontSize={13} fontWeight={700} fill={it.stock ? GREEN : RED} textAnchor="end" className="err-fade" style={{ animationDelay: `${0.8 + i * 0.5}s` }}>{it.stock ? `→ ${it.price}` : '→ skip'}</text>
            </g>
          )
        })}
        <g className="err-fade" style={{ animationDelay: '2.4s' }}>
          <rect x={30} y={186} width={122} height={28} rx={14} fill="#16304f" stroke="#3987e5" />
          <text x={91} y={205} fontSize={12} fontWeight={700} fill="#f0efec" textAnchor="middle">total() = 22</text>
        </g>
      </svg>
    )
  }
  // fp: a pipeline of new values
  const stages = [
    { fn: 'filter', out: 'items' as const },
    { fn: 'map', out: [12, 8] },
    { fn: 'sum', out: 20 },
    { fn: '× 1.1', out: 22 },
  ]
  const CX = (i: number) => 16 + i * 108
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Functional: a pipeline where each step returns a new value">
      <text x={16} y={22} fontSize={11} fill={MUTED} letterSpacing="0.08em">INPUT (UNCHANGED)</text>
      {ITEMS.map((it, i) => <Item key={it.name} x={CX(0)} y={34 + i * 38} it={it} w={86} />)}
      {stages.map((s, i) => {
        const x = CX(i + 1)
        const d = 0.4 + i * 0.55
        return (
          <g key={s.fn} className="err-fade" style={{ animationDelay: `${d}s` }}>
            <line x1={x - 18} x2={x - 2} y1={90} y2={90} stroke="#5d5c58" strokeWidth={1.5} />
            <rect x={x - 18} y={150} width={88} height={22} rx={11} fill="#1a1a19" stroke="#3987e5" />
            <text x={x + 26} y={165} fontSize={11} fontFamily="ui-monospace, monospace" fill="#9cc3f2" textAnchor="middle">{s.fn}</text>
            {s.out === 'items' ? (
              ITEMS.filter((it) => it.stock).map((it, j) => <Item key={it.name} x={x} y={52 + j * 38} it={it} w={80} />)
            ) : Array.isArray(s.out) ? (
              s.out.map((v, j) => (
                <g key={j}>
                  <rect x={x + 10} y={52 + j * 38} width={60} height={30} rx={6} fill={CARD} stroke="#383835" />
                  <text x={x + 40} y={72 + j * 38} fontSize={13} fill="#c3c2b7" textAnchor="middle">{v}</text>
                </g>
              ))
            ) : (
              <g>
                <rect x={x + 6} y={70} width={68} height={40} rx={8} fill={i === stages.length - 1 ? '#16304f' : CARD} stroke={i === stages.length - 1 ? '#3987e5' : '#383835'} />
                <text x={x + 40} y={96} fontSize={16} fontWeight={700} fill="#f0efec" textAnchor="middle">{s.out}</text>
              </g>
            )}
          </g>
        )
      })}
      <text x={16} y={205} fontSize={12} fill="#c3c2b7">Every arrow returns a new value; A, B and C on the left are never modified.</text>
    </svg>
  )
}

// Ternary plot: corners Procedural (bottom left), Object-oriented (top), Functional (bottom right).
const TW = 460
const TH = 400
const CORNERS = { p: [60, 350], o: [230, 50], f: [400, 350] } as const
function pos(id: LangId) {
  const s = SUPPORT[id]
  const sum = s.p + s.o + s.f || 1
  const [a, b, c] = [s.p / sum, s.o / sum, s.f / sum]
  return [a * CORNERS.p[0] + b * CORNERS.o[0] + c * CORNERS.f[0], a * CORNERS.p[1] + b * CORNERS.o[1] + c * CORNERS.f[1]] as const
}
// Several languages share a mix (or land close), so push overlapping icons apart a little.
const SPOTS = (() => {
  const pts = LANG_IDS.map((id, i) => {
    const [x, y] = pos(id)
    return { id, x: x + ((i % 3) - 1) * 0.5, y } // tiny offset so identical points can separate
  })
  const MIN = 27
  for (let iter = 0; iter < 80; iter++)
    for (let i = 0; i < pts.length; i++)
      for (let j = i + 1; j < pts.length; j++) {
        const dx = pts[j].x - pts[i].x
        const dy = pts[j].y - pts[i].y
        const d = Math.hypot(dx, dy) || 0.01
        if (d >= MIN) continue
        const push = (MIN - d) / 2
        pts[i].x -= (dx / d) * push
        pts[i].y -= (dy / d) * push
        pts[j].x += (dx / d) * push
        pts[j].y += (dy / d) * push
      }
  return pts
})()

function Triangle({ active, onActive }: { active: LangId; onActive: (id: LangId) => void }) {
  const [p, o, f] = [CORNERS.p, CORNERS.o, CORNERS.f]
  return (
    <svg viewBox={`0 0 ${TW} ${TH}`} className="w-full" role="img" aria-label="Languages placed between procedural, object-oriented and functional">
      <polygon points={`${p} ${o} ${f}`} fill="#1f1f1e" stroke="#383835" />
      {[1 / 3, 2 / 3].map((t) => (
        <g key={t} stroke="#2c2c2a">
          <line x1={p[0] + (o[0] - p[0]) * t} y1={p[1] + (o[1] - p[1]) * t} x2={f[0] + (o[0] - f[0]) * t} y2={f[1] + (o[1] - f[1]) * t} />
          <line x1={p[0] + (f[0] - p[0]) * t} y1={p[1]} x2={o[0] + (f[0] - o[0]) * t} y2={o[1] + (f[1] - o[1]) * t} />
          <line x1={f[0] + (p[0] - f[0]) * t} y1={f[1]} x2={o[0] + (p[0] - o[0]) * t} y2={o[1] + (p[1] - o[1]) * t} />
        </g>
      ))}
      <text x={o[0]} y={o[1] - 16} fontSize={12} fontWeight={700} fill="#f0efec" textAnchor="middle" letterSpacing="0.06em">OBJECT-ORIENTED</text>
      <text x={p[0] - 8} y={p[1] + 28} fontSize={12} fontWeight={700} fill="#f0efec" textAnchor="start" letterSpacing="0.06em">PROCEDURAL</text>
      <text x={f[0] + 8} y={f[1] + 28} fontSize={12} fontWeight={700} fill="#f0efec" textAnchor="end" letterSpacing="0.06em">FUNCTIONAL</text>
      {SPOTS.map(({ id, x, y }) => {
        const on = id === active
        return (
          <g key={id} tabIndex={0} role="button" aria-label={LANGS[id].name} onMouseEnter={() => onActive(id)} onFocus={() => onActive(id)} onClick={() => onActive(id)} className="cursor-pointer">
            <circle cx={x} cy={y} r={on ? 15 : 12} fill="#1a1a19" stroke={on ? '#f0efec' : '#5d5c58'} strokeWidth={on ? 2.5 : 1.2} className="transition-all duration-200" />
            <LangIcon id={id} size={on ? 16 : 14} x={x - (on ? 8 : 7)} y={y - (on ? 8 : 7)} className="pointer-events-none" />
          </g>
        )
      })}
    </svg>
  )
}

export function Paradigms({ active, onActive }: { active: LangId; onActive: (id: LangId) => void }) {
  const [p, setP] = useState<Paradigm>('fp')
  const m = PARADIGMS[p]
  const s = SUPPORT[active]
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-1 rounded-lg bg-surface p-1 ring-1 ring-white/10">
        {P_IDS.map((k) => (
          <button key={k} aria-pressed={k === p} onClick={() => setP(k)} className={`flex-1 rounded-md px-3 py-1.5 text-sm whitespace-nowrap transition ${k === p ? 'bg-ink text-page shadow' : 'text-ink-2 hover:bg-raised'}`}>
            {PARADIGMS[k].title}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
          <p className="text-sm text-ink">Total price of the items in stock, plus 10% tax</p>
          <p className="mb-2 text-xs text-muted">{m.caption}</p>
          {/* key restarts the animation when the paradigm changes */}
          <Diagram key={p} p={p} />
        </div>
        <div className="rounded-xl bg-surface p-5 ring-1 ring-white/10">
          <h3 className="text-lg font-semibold">{m.title}</h3>
          <p className="mt-1 text-ink-2">{m.tagline}</p>
          <p className="mt-4 text-xs text-muted">{m.lang}</p>
          <pre className="mt-1 overflow-x-auto rounded-md bg-page px-4 py-3 font-mono text-[13px] leading-relaxed text-ink">{m.code}</pre>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl bg-surface p-4 ring-1 ring-white/10">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="text-left text-xs text-muted">
              <th className="pb-2 font-normal" />
              {P_IDS.map((k) => (
                <th key={k} className={`px-3 pb-2 font-medium ${k === p ? 'text-ink' : ''}`}>
                  <button onClick={() => setP(k)} className="hover:text-ink">{PARADIGMS[k].title}</button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {COMPARE.map((row) => (
              <tr key={row.q} className="border-t border-grid">
                <td className="py-2 pr-3 text-muted">{row.q}</td>
                {P_IDS.map((k) => (
                  <td key={k} className={`px-3 py-2 text-ink-2 transition-colors ${k === p ? 'bg-raised text-ink' : ''}`}>{row.a[k]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
          <p className="text-sm text-ink">Most languages mix paradigms</p>
          <p className="mb-1 text-xs text-muted">Closer to a corner = leans harder on that style. Hand-rated; hover a language.</p>
          <Triangle active={active} onActive={onActive} />
        </div>
        <aside className="rounded-xl bg-surface p-5 ring-1 ring-white/10" aria-live="polite">
          <div className="flex items-center gap-2">
            <LangIcon id={active} size={32} />
            <h3 className="text-lg font-semibold">{LANGS[active].name}</h3>
          </div>
          <dl className="mt-5 space-y-3 text-sm">
            {([['Procedural', s.p], ['Object-oriented', s.o], ['Functional', s.f]] as const).map(([k, v]) => (
              <div key={k} className="grid grid-cols-[8rem_1fr] items-center gap-3">
                <dt className="text-muted">{k}</dt>
                <dd className="flex gap-1">
                  {[1, 2, 3].map((n) => (
                    <span key={n} className={`h-2.5 flex-1 rounded-full ${n <= v ? 'bg-[#3987e5]' : 'bg-grid'}`} />
                  ))}
                </dd>
              </div>
            ))}
          </dl>
          <dl className="mt-6 grid grid-cols-[3.5rem_1fr] gap-x-3 gap-y-2 text-sm">
            <dt className="text-muted">OOP</dt>
            <dd className="text-ink-2">{s.oop}</dd>
            <dt className="text-muted">FP</dt>
            <dd className="text-ink-2">{s.fp}</dd>
          </dl>
        </aside>
      </div>
    </div>
  )
}
