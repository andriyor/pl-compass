import { LangIcon } from '../../components/LangIcon.tsx'
import { LANGS, type LangId } from '../languages.ts'

// Strong = refuses implicit conversions between unrelated types; weak = coerces silently.
// `plus` is what `"1" + 1` does; `hatch` is the usual way to step outside the checker.
const SAFETY: Record<LangId, { strength: 'strong' | 'weak'; plus: string; hatch: string }> = {
  rust: { strength: 'strong', plus: 'compile error: cannot add an integer to &str', hatch: 'unsafe blocks' },
  haskell: { strength: 'strong', plus: 'compile error: no Num instance for String', hatch: 'unsafeCoerce, unsafePerformIO' },
  dart: { strength: 'strong', plus: 'compile error: an int can’t be passed where a String is expected', hatch: 'dynamic' },
  swift: { strength: 'strong', plus: 'compile error: + not defined for String and Int', hatch: 'force unwrap (!), as!' },
  kotlin: { strength: 'strong', plus: '"11": String.plus accepts any value', hatch: '!! and Java platform types' },
  zig: { strength: 'strong', plus: 'compile error: no implicit conversion', hatch: '@ptrCast, @bitCast' },
  go: { strength: 'strong', plus: 'compile error: mismatched types', hatch: 'any + type assertions (checked at runtime)' },
  java: { strength: 'strong', plus: '"11": + concatenates when one side is a String', hatch: 'casts (checked at runtime), raw generics' },
  csharp: { strength: 'strong', plus: '"11": + concatenates when one side is a string', hatch: 'dynamic, casts (checked at runtime)' },
  c: { strength: 'weak', plus: 'pointer arithmetic: points past "1", i.e. an empty string', hatch: 'void* and casts' },
  cpp: { strength: 'weak', plus: 'pointer arithmetic, same as C', hatch: 'reinterpret_cast, C casts' },
  objc: { strength: 'weak', plus: 'pointer arithmetic, same as C', hatch: 'id, casts' },
  ts: { strength: 'weak', plus: '"11": allowed, follows JS', hatch: 'any, as' },
  php: { strength: 'weak', plus: '2: the numeric string becomes a number', hatch: 'declared types are checked at runtime; PHPStan or Psalm check before running; mixed opts out' },
  python: { strength: 'strong', plus: 'TypeError at runtime', hatch: 'hints are optional and not enforced at runtime; mypy or pyright check them, Any opts out' },
  julia: { strength: 'strong', plus: 'MethodError at runtime', hatch: 'Any' },
  js: { strength: 'weak', plus: '"11": the number becomes a string', hatch: 'everything is dynamic' },
  ruby: { strength: 'strong', plus: 'TypeError at runtime: no implicit conversion of Integer into String', hatch: 'types are optional; Sorbet or RBS check them' },
  elixir: { strength: 'strong', plus: 'ArithmeticError at runtime; strings join with <>', hatch: 'the compiler infers types and warns (1.17+); typespecs for Dialyzer' },
}

const COLS = [
  { key: 'dynamic', title: 'Dynamic', sub: 'type errors at runtime' },
  { key: 'gradual', title: 'Gradual', sub: 'optional annotations, checked by a tool' },
  { key: 'static', title: 'Static', sub: 'type errors at compile time' },
] as const
const ROWS = [
  { key: 'strong', title: 'Strong', sub: 'no silent conversions' },
  { key: 'weak', title: 'Weak', sub: 'converts types for you' },
] as const

// Safest first inside a cell: null safe, then opt-in, then neither.
const RANK = { yes: 0, 'opt-in': 1, no: 2 }
const ids = Object.keys(SAFETY) as LangId[]
const cell = (typing: string, strength: string) =>
  ids.filter((id) => LANGS[id].typing === typing && SAFETY[id].strength === strength).sort((a, b) => RANK[LANGS[a].nullSafe] - RANK[LANGS[b].nullSafe])

export function TypeSafety({ active, onActive }: { active: LangId; onActive: (id: LangId) => void }) {
  const l = LANGS[active]
  const s = SAFETY[active]
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,1.2fr)]">
      <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
        <div className="grid grid-cols-[5.5rem_repeat(3,minmax(0,1fr))] gap-2">
          <div />
          {COLS.map((c) => (
            <div key={c.key} className="px-1 pb-1">
              <p className="text-sm font-medium text-ink">{c.title}</p>
              <p className="text-xs text-muted">{c.sub}</p>
            </div>
          ))}
          {ROWS.map((r) => (
            <div key={r.key} className="contents">
              <div className="pt-2">
                <p className="text-sm font-medium text-ink">{r.title}</p>
                <p className="text-xs text-muted">{r.sub}</p>
              </div>
              {COLS.map((c) => {
                const langs = cell(c.key, r.key)
                // tint toward safer: static + strong is the safest corner
                const safe = (c.key === 'static' ? 2 : c.key === 'gradual' ? 1 : 0) + (r.key === 'strong' ? 1 : 0)
                return (
                  <div key={c.key} className="flex min-h-28 flex-wrap content-start gap-1.5 rounded-lg p-2 ring-1 ring-white/5" style={{ background: ['#1f1f1e', '#1c2533', '#1a2c45', '#173560'][safe] }}>
                    {langs.length === 0 && <span className="m-auto text-xs text-muted">none here</span>}
                    {langs.map((id) => {
                      const on = id === active
                      const g = LANGS[id]
                      return (
                        <button
                          key={id}
                          onMouseEnter={() => onActive(id)}
                          onFocus={() => onActive(id)}
                          onClick={() => onActive(id)}
                          className={`flex items-center gap-1.5 rounded-full py-1 pr-2.5 pl-2 text-xs transition ${on ? 'bg-surface text-ink ring-2 ring-ink' : 'bg-surface/80 text-ink-2 ring-1 ring-white/10 hover:text-ink'} `}
                        >
                          <LangIcon id={id} size={16} />
                          {g.name}
                          {g.nullSafe !== 'no' && (
                            <span title={g.nullSafe === 'yes' ? 'null safe' : 'null safety opt-in'} className={`grid size-3.5 place-items-center rounded-full text-[9px] font-bold ${g.nullSafe === 'yes' ? 'bg-[#199e70] text-white' : 'ring-1 ring-[#199e70] text-[#5fc49c]'}`}>
                              ✓
                            </span>
                          )}
                        </button>
                      )
                    })}
                  </div>
                )
              })}
            </div>
          ))}
        </div>
        <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">
          <span className="flex items-center gap-1.5">
            <span className="grid size-3.5 place-items-center rounded-full bg-[#199e70] text-[9px] font-bold text-white">✓</span> null safe
          </span>
          <span className="flex items-center gap-1.5">
            <span className="grid size-3.5 place-items-center rounded-full text-[9px] font-bold text-[#5fc49c] ring-1 ring-[#199e70]">✓</span> null safety opt-in
          </span>
          <span>Darker blue = more errors caught before the code runs.</span>
        </p>
      </div>

      <aside className="rounded-xl bg-surface p-5 ring-1 ring-white/10" aria-live="polite">
        <div className="flex items-center gap-2">
          <LangIcon id={active} size={32} />
          <h3 className="text-lg font-semibold">{l.name}</h3>
        </div>
        <p className="mt-1 text-xs uppercase tracking-wide text-muted">
          {l.typing} · {s.strength} · {l.nullSafe === 'yes' ? 'null safe' : l.nullSafe === 'opt-in' ? 'null safety opt-in' : 'has null'}
        </p>
        <p className="mt-5 text-xs text-muted">What does this do?</p>
        <pre className="mt-1 rounded-md bg-page px-3 py-2 font-mono text-sm text-ink">"1" + 1</pre>
        <p className="mt-2 text-sm text-ink-2">{s.plus}</p>
        <p className="mt-5 text-xs text-muted">Escape hatch</p>
        <p className="mt-1 text-sm text-ink-2">{s.hatch}</p>
        <p className="mt-6 text-xs text-muted">Strong and weak are a spectrum: Java and C# are strong yet still turn "1" + 1 into "11" through string concatenation.</p>
      </aside>
    </div>
  )
}
