import { BrandIcon } from './BrandIcon.tsx'
import { ToolChip } from './ToolsPage.tsx'
import { TOOL, TOOLS, inCat } from './tools.ts'

type Pick = { selected: string; onPick: (id: string) => void }
const Chips = ({ ids, selected, onPick }: Pick & { ids: string[] }) => (
  <div className="flex flex-wrap gap-1.5">
    {ids.filter((id) => TOOL[id]).map((id) => <ToolChip key={id} id={id} selected={selected} onPick={onPick} />)}
  </div>
)
const byName = (name: string) => TOOLS.find((t) => t.name.toLowerCase() === name.trim().toLowerCase())
const CHECK = { y: { mark: '✓', cls: 'bg-[#86b6ef] text-[#0b0b0b]' }, p: { mark: '◐', cls: 'bg-[#184f95] text-ink' }, n: { mark: '–', cls: 'bg-[#232322] text-muted' } }

// ---------- Build ----------
const STAGES = [
  { title: 'Parse', sub: 'source → syntax tree', ids: ['oxc', 'swc', 'babel', 'acorn', 'meriyah', 'espree', 'typescript-estree', 'es-module-lexer'] },
  { title: 'Transform', sub: 'strip types, JSX, new syntax', ids: ['swc', 'esbuild', 'oxc', 'babel', 'sucrase'] },
  { title: 'Bundle', sub: 'follow imports, split, tree-shake', ids: ['vite', 'webpack', 'rollup', 'rolldown', 'rspack', 'parcel', 'turbopack', 'esbuild', 'farm'] },
  { title: 'Minify', sub: 'shrink JS and CSS', ids: ['esbuild', 'swc', 'oxc', 'lightning-css'] },
]
export function BuildPipeline(p: Pick) {
  return (
    <div className="grid gap-2 md:grid-cols-4">
      {STAGES.map((s, i) => (
        <div key={s.title} className="relative rounded-lg bg-surface p-3 ring-1 ring-white/10">
          <p className="text-sm font-medium text-ink">
            <span className="mr-2 font-mono text-xs text-muted">{i + 1}</span>
            {s.title}
          </p>
          <p className="mb-2.5 text-xs text-muted">{s.sub}</p>
          <Chips ids={s.ids} {...p} />
          {i < STAGES.length - 1 && <span className="absolute top-1/2 -right-2 z-10 hidden text-muted md:block" aria-hidden>→</span>}
        </div>
      ))}
    </div>
  )
}

// Which bundlers sit on which compiler, from each note's `built_on`.
export function BuiltOn({ selected, onPick }: Pick) {
  const tops = inCat('bundler').filter((t) => t.builtOn)
  const bases = [...new Set(tops.flatMap((t) => t.builtOn.split(',').map((b) => byName(b)?.id).filter((x): x is string => !!x)))]
  const W = 760
  const X = (i: number, n: number) => 60 + (i * (W - 120)) / Math.max(1, n - 1)
  const top = Object.fromEntries(tops.map((t, i) => [t.id, X(i, tops.length)]))
  const bot = Object.fromEntries(bases.map((id, i) => [id, X(i, bases.length)]))
  const lit = (a: string, b: string) => selected === a || selected === b
  const Node = ({ id, x, y }: { id: string; x: number; y: number }) => {
    const t = TOOL[id]
    const on = id === selected
    return (
      <g tabIndex={0} role="button" aria-label={t.name} onMouseEnter={() => onPick(id)} onFocus={() => onPick(id)} onClick={() => onPick(id)} className="cursor-pointer">
        <rect x={x - 56} y={y - 16} width={112} height={32} rx={8} fill={on ? 'rgba(240,239,236,0.1)' : '#1a1a19'} stroke={on ? '#f0efec' : '#383835'} strokeWidth={on ? 1.5 : 1} />
        <BrandIcon id={id} name={t.name} size={14} x={x - 46} y={y - 7} />
        <text x={x - 26} y={y + 4} fontSize={12} fill={on ? '#f0efec' : '#c3c2b7'}>{t.name}</text>
      </g>
    )
  }
  return (
    <div className="rounded-xl bg-surface p-3 ring-1 ring-white/10">
      <svg viewBox={`0 0 ${W} 200`} className="w-full" role="img" aria-label="Bundlers and the compilers they are built on">
        <text x={8} y={20} fontSize={11} fill="#898781">bundlers</text>
        <text x={8} y={196} fontSize={11} fill="#898781">built on</text>
        {tops.flatMap((t) =>
          t.builtOn.split(',').map((b) => {
            const id = byName(b)?.id
            if (!id) return null
            return <line key={t.id + id} x1={top[t.id]} y1={56} x2={bot[id]} y2={144} stroke={lit(t.id, id) ? '#f0efec' : '#383835'} strokeWidth={lit(t.id, id) ? 2 : 1} />
          }),
        )}
        {tops.map((t) => <Node key={t.id} id={t.id} x={top[t.id]} y={40} />)}
        {bases.map((id) => <Node key={id} id={id} x={bot[id]} y={160} />)}
      </svg>
      <p className="px-2 pb-1 text-xs text-muted">webpack and esbuild use their own parsers; Farm has its own Rust core.</p>
    </div>
  )
}

// ---------- Runtimes ----------
const ENGINES = [
  { key: 'V8', from: 'Chrome’s engine' },
  { key: 'JavaScriptCore', from: 'Safari’s engine' },
  { key: 'QuickJS', from: 'tiny embeddable engine' },
]
export function Engines(p: Pick) {
  const rts = inCat('js-runtime')
  return (
    <div className="grid gap-2 md:grid-cols-3">
      {ENGINES.map((e) => (
        <div key={e.key} className="rounded-lg bg-surface p-3 ring-1 ring-white/10">
          <p className="text-sm font-medium text-ink">{e.key}</p>
          <p className="mb-2.5 text-xs text-muted">{e.from}</p>
          <Chips ids={rts.filter((t) => t.engine.startsWith(e.key)).map((t) => t.id)} {...p} />
        </div>
      ))}
    </div>
  )
}

export function TsRunners(p: Pick) {
  const runners = inCat('ts-runtime')
  const groups = [...new Set(runners.map((t) => t.builtOn || 'own transform'))]
  return (
    <div className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {groups.map((g) => (
          <div key={g} className="rounded-lg bg-surface p-3 ring-1 ring-white/10">
            <p className="mb-2.5 text-sm text-ink"><span className="text-muted">strips types with </span>{g}</p>
            <Chips ids={runners.filter((t) => (t.builtOn || 'own transform') === g).map((t) => t.id)} {...p} />
          </div>
        ))}
      </div>
      <p className="text-sm text-ink-2">Since Node 23.6 (and 22.18), <code className="font-mono text-xs">node file.ts</code> works with no runner: Node strips the types with amaro. Runners still help with tsconfig paths, JSX and enums.</p>
    </div>
  )
}

const SWITCH = [
  { title: 'Shims', how: 'A tiny proxy binary named node picks the version from the project on every call.', ids: ['volta', 'asdf'] },
  { title: 'Changes PATH', how: 'nvm use or fnm use puts the chosen version first on PATH; fnm can do it on every cd from .nvmrc or .node-version.', ids: ['fnm', 'nvm'] },
  { title: 'Global switch', how: 'Replaces the one installed node; no per-project versions.', ids: ['n'] },
]
export function VersionSwitching(p: Pick) {
  return (
    <div className="grid gap-2 md:grid-cols-3">
      {SWITCH.map((s) => (
        <div key={s.title} className="rounded-lg bg-surface p-3 ring-1 ring-white/10">
          <p className="text-sm font-medium text-ink">{s.title}</p>
          <p className="mb-2.5 text-xs text-muted">{s.how}</p>
          <Chips ids={s.ids} {...p} />
        </div>
      ))}
    </div>
  )
}

// ---------- Lint & format ----------
const SETUPS = [
  { title: 'ESLint + Prettier', ids: ['eslint', 'prettier'], lang: 'JavaScript', tools: 2, note: 'Every rule and plugin exists here. Two tools, two configs, and the slowest option on a big repo.' },
  { title: 'Biome', ids: ['biome'], lang: 'Rust', tools: 1, note: 'One binary, one config for linting and formatting. Fewer rules than ESLint, Prettier-compatible output.' },
  { title: 'Oxlint + Oxfmt', ids: ['oxlint', 'oxfmt'], lang: 'Rust', tools: 2, note: 'The Oxc toolchain: ESLint rules ported to Rust and a Prettier-compatible formatter, both very fast.' },
  { title: 'Deno built-ins', ids: ['deno-lint', 'deno'], lang: 'Rust', tools: 1, note: 'deno lint and deno fmt ship with the runtime; nothing to install.' },
]
export function LintSetups(p: Pick) {
  return (
    <div className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {SETUPS.map((s) => (
          <div key={s.title} className="rounded-lg bg-surface p-3 ring-1 ring-white/10">
            <p className="text-sm font-medium text-ink">{s.title}</p>
            <p className="mb-2.5 text-xs text-muted">{s.lang} · {s.tools === 1 ? 'one tool' : 'two tools'}</p>
            <Chips ids={s.ids} {...p} />
            <p className="mt-2.5 text-sm text-ink-2">{s.note}</p>
          </div>
        ))}
      </div>
      <p className="text-sm text-ink-2">None of them check types. That is still tsc’s job, now the native Go port in TypeScript 7; the Rust type checkers are experiments, and stc was abandoned.</p>
    </div>
  )
}

// ---------- Testing ----------
type C = keyof typeof CHECK
const ROLES: { name: string; ids: string[]; cells: [C, string][] }[] = [
  { name: 'Jest', ids: ['jest'], cells: [['y', ''], ['y', 'expect'], ['y', 'jest.fn'], ['y', 'jsdom'], ['p', 'ts-jest or Babel'], ['p', 'experimental']] },
  { name: 'Vitest', ids: ['vitest'], cells: [['y', ''], ['y', 'expect'], ['y', 'vi.fn'], ['y', 'jsdom, happy-dom, browser mode'], ['y', ''], ['y', '']] },
  { name: 'Mocha + Chai + Sinon', ids: ['mocha', 'chai', 'sinon'], cells: [['y', 'Mocha'], ['y', 'Chai'], ['y', 'Sinon'], ['n', ''], ['p', 'through a loader'], ['y', '']] },
  { name: 'node:test', ids: [], cells: [['y', 'built into Node'], ['y', 'node:assert'], ['y', 'mock'], ['n', ''], ['p', 'type stripping'], ['y', '']] },
  { name: 'Bun test', ids: ['bun'], cells: [['y', 'built into Bun'], ['y', 'expect'], ['y', 'mock'], ['p', 'happy-dom'], ['y', ''], ['y', '']] },
  { name: 'Web Test Runner', ids: ['web-test-runner'], cells: [['y', ''], ['p', 'bring Chai'], ['n', ''], ['y', 'real browsers'], ['y', 'esbuild plugin'], ['y', '']] },
  { name: 'Jasmine', ids: ['jasmine'], cells: [['y', ''], ['y', 'expect'], ['y', 'spies'], ['n', ''], ['p', 'through a loader'], ['y', '']] },
]
export function TestRoles({ selected, onPick }: Pick) {
  return (
    <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-separate border-spacing-[2px] text-sm">
          <thead>
            <tr>
              <th className="text-left font-normal text-muted">Setup</th>
              {['Runner', 'Assertions', 'Mocks', 'DOM or browser', 'TypeScript', 'Native ESM'].map((h) => (
                <th key={h} className="pb-2 text-center text-xs font-medium text-muted">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROLES.map((r) => {
              const on = r.ids.includes(selected)
              return (
                <tr key={r.name} tabIndex={r.ids.length ? 0 : -1} onMouseEnter={() => r.ids[0] && onPick(r.ids[0])} onFocus={() => r.ids[0] && onPick(r.ids[0])} className={r.ids.length ? 'cursor-pointer' : ''}>
                  <td className={`py-1 pr-3 whitespace-nowrap ${on ? 'text-ink' : 'text-ink-2'}`}>
                    <span className="flex items-center gap-1.5">
                      {r.ids.filter((id) => TOOL[id]).map((id) => <BrandIcon key={id} id={id} name={TOOL[id].name} size={14} />)}
                      {r.name}
                    </span>
                  </td>
                  {r.cells.map(([c, d], i) => (
                    <td key={i} className="p-0">
                      <div title={d} className={`truncate rounded-[4px] px-1.5 py-1 text-center text-xs ${CHECK[c].cls}`} style={{ filter: on ? 'none' : 'brightness(0.85)' }}>
                        {CHECK[c].mark} {d}
                      </div>
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-muted">✓ built in · ◐ with setup or partly · – not covered</p>
    </div>
  )
}
