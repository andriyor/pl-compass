import { useState, type ReactNode } from 'react'
import { BrandIcon } from './BrandIcon.tsx'
import { ToolChip } from '../tools/ToolsPage.tsx'
import { TOOL, TOOLS, inCat } from '../tools/tools.ts'

type Pick = { selected: string; onPick: (id: string) => void }
export const Chips = ({ ids, selected, onPick }: Pick & { ids: string[] }) => (
  <div className="flex flex-wrap gap-1.5">
    {ids.filter((id) => TOOL[id]).map((id) => <ToolChip key={id} id={id} selected={selected} onPick={onPick} />)}
  </div>
)
const byName = (name: string) => TOOLS.find((t) => t.name.toLowerCase() === name.trim().toLowerCase())
const CHECK = { y: { mark: '✓', cls: 'bg-[#86b6ef] text-[#0b0b0b]' }, p: { mark: '◐', cls: 'bg-[#184f95] text-ink' }, n: { mark: '–', cls: 'bg-[#232322] text-muted' } }

// ---------- Build ----------
// One tiny app taken through every build step, so each tool category is shown by what it does to real code.
const SOURCE = `// src/greet.ts
export const greet = (name: string) => \`Hi \${name}\`
export const unused = () => 42

// src/app.tsx
import { greet } from '../greet'
export const App = (): JSX.Element => <h1>{greet('Ann')}</h1>`

const STEPS = [
  {
    title: 'Parse',
    who: 'JS parsers',
    sub: 'builds the AST',
    ids: ['oxc', 'swc', 'babel', 'acorn', 'meriyah', 'espree', 'typescript-estree', 'es-module-lexer'],
    input: SOURCE,
    output: `Program  (app.tsx)
├─ ImportDeclaration
│   ├─ specifier: greet
│   └─ source: "./greet"
└─ ExportNamedDeclaration
    └─ VariableDeclaration  App
        └─ ArrowFunctionExpression
            ├─ returnType: TSTypeReference  JSX.Element
            └─ body: JSXElement  <h1>
                └─ JSXExpressionContainer
                    └─ CallExpression  greet("Ann")`,
    changed: ['Parsing is building the AST (abstract syntax tree, explained below): the text becomes a tree of typed nodes. Nothing is changed yet.', 'Every later step works on this tree, never on raw text. Linters, formatters and codemods start here too.', 'es-module-lexer only finds the import and export lines, which is all a dev server needs.'],
  },
  {
    title: 'Transform',
    who: 'Compilers',
    sub: 'tree → plain JavaScript',
    ids: ['swc', 'esbuild', 'oxc', 'babel', 'sucrase'],
    input: SOURCE,
    output: `// greet.js
export const greet = (name) => \`Hi \${name}\`
export const unused = () => 42

// app.js
import { jsx } from 'react/jsx-runtime'
import { greet } from '../greet.js'
export const App = () => jsx('h1', { children: greet('Ann') })`,
    changed: ['Types are deleted: ": string" and ": JSX.Element" are gone. Nothing is checked; that is tsc’s job.', 'JSX becomes jsx() function calls.', 'Newer syntax can be lowered for older browsers. Still one output file per input file.'],
  },
  {
    title: 'Bundle',
    who: 'Bundlers',
    sub: 'many files → few files',
    ids: ['vite', 'webpack', 'rollup', 'rolldown', 'rspack', 'parcel', 'turbopack', 'esbuild', 'farm'],
    input: `// greet.js, app.js and react/jsx-runtime
// from the previous step`,
    output: `// dist/index.js: one file the browser loads
import { jsx } from '../vendor.js'   // split into its own chunk

// src/greet.ts
const greet = (name) => \`Hi \${name}\`
// unused: dropped, nothing imports it (tree shaking)

// src/app.tsx
const App = () => jsx('h1', { children: greet('Ann') })
export { App }`,
    changed: ['Imports are followed from the entry file and the modules are joined, so the browser makes one request instead of hundreds.', 'Code nothing imports is removed (tree shaking); big dependencies go into separate chunks.', 'A bundler runs the parse and transform steps itself, usually through esbuild, SWC or Oxc. In dev it also runs the server and hot reload.'],
  },
  {
    title: 'Minify',
    who: 'Minifiers',
    sub: 'shrink for download',
    ids: ['esbuild', 'swc', 'oxc', 'lightning-css'],
    input: `const greet = (name) => \`Hi \${name}\`
const App = () => jsx('h1', { children: greet('Ann') })
export { App }`,
    output: 'const e=n=>`Hi ${n}`,t=()=>j("h1",{children:e("Ann")});export{t as App};',
    changed: ['Whitespace and comments go, local names shrink to single letters, statements merge.', 'Same behaviour, far fewer bytes. Lightning CSS does the same for CSS.', 'Usually the last step of the bundler’s production build.'],
  },
]

export function BuildSteps(p: Pick) {
  const [i, setI] = useState(0)
  const st = STEPS[i]
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4" role="tablist" aria-label="Build step">
        {STEPS.map((x, j) => (
          <button
            key={x.title}
            role="tab"
            aria-selected={i === j}
            onClick={() => setI(j)}
            className={`relative rounded-lg px-3 py-2.5 text-left transition ${i === j ? 'bg-ink text-page' : 'bg-surface text-ink-2 ring-1 ring-white/10 hover:bg-raised'}`}
          >
            <span className="block text-sm font-medium">
              <span className="mr-1.5 font-mono text-xs opacity-60">{j + 1}</span>
              {x.title}
            </span>
            <span className={`block text-xs ${i === j ? 'opacity-70' : 'text-muted'}`}>{x.who} · {x.sub}</span>
            {j < STEPS.length - 1 && <span className="absolute top-1/2 -right-2 z-10 hidden -translate-y-1/2 text-muted md:block" aria-hidden>→</span>}
          </button>
        ))}
      </div>
      <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10" role="tabpanel" aria-live="polite">
        <div className="grid items-stretch gap-3 lg:grid-cols-[1fr_auto_1fr]">
          {[['In', st.input], null, ['Out', st.output]].map((pane, k) =>
            pane ? (
              <figure key={k} className="flex min-w-0 flex-col">
                <figcaption className="mb-1.5 text-xs tracking-wide text-muted uppercase">{pane[0]}</figcaption>
                <pre className="flex-1 overflow-x-auto rounded-lg bg-raised p-3 font-mono text-[11px] leading-relaxed text-ink-2">{pane[1]}</pre>
              </figure>
            ) : (
              <div key={k} className="flex items-center justify-center text-sm text-muted lg:flex-col lg:pt-6" aria-hidden>
                <span className="lg:hidden">↓ {st.title.toLowerCase()} ↓</span>
                <span className="hidden text-lg lg:block">→</span>
                <span className="hidden text-xs lg:block">{st.title.toLowerCase()}</span>
              </div>
            ),
          )}
        </div>
        <div className="mt-4 grid gap-4 border-t border-grid pt-4 lg:grid-cols-[1fr_auto]">
          <ul className="space-y-1.5 text-sm text-ink-2">
            {st.changed.map((c) => (
              <li key={c} className="flex gap-2"><span className="text-muted">•</span>{c}</li>
            ))}
          </ul>
          <div className="lg:max-w-[22rem]">
            <p className="mb-1.5 text-xs tracking-wide text-muted uppercase">Tools that do this</p>
            <Chips ids={st.ids} {...p} />
          </div>
        </div>
      </div>
      <p className="text-xs text-muted">Library bundlers (tsup, unbuild) run the same steps but keep dependencies external and emit ESM, CommonJS and .d.ts files for npm. CSS parsers do steps 1, 2 and 4 for stylesheets.</p>
    </div>
  )
}

// ---------- AST ----------
// One line of TypeScript and its tree. Ranges are character offsets into AST_SRC, like a real parser's start/end.
const AST_SRC = 'const total: number = price * 2;'
type AstNode = { id: string; type: string; info?: string; text: string; kids?: AstNode[] }
const at = (text: string, from = 0) => {
  const start = AST_SRC.indexOf(text, from)
  return [start, start + text.length] as const
}
const AST: AstNode = {
  id: 'decl', type: 'VariableDeclaration', info: 'kind: "const"', text: AST_SRC,
  kids: [{
    id: 'dtor', type: 'VariableDeclarator', text: 'total: number = price * 2',
    kids: [
      { id: 'idt', type: 'Identifier', info: 'name: "total"', text: 'total: number', kids: [{ id: 'ann', type: 'TSTypeAnnotation', info: 'number', text: ': number' }] },
      {
        id: 'bin', type: 'BinaryExpression', info: 'operator: "*"', text: 'price * 2',
        kids: [
          { id: 'price', type: 'Identifier', info: 'name: "price"', text: 'price' },
          { id: 'two', type: 'NumericLiteral', info: 'value: 2', text: '2' },
        ],
      },
    ],
  }],
}
const flat = (n: AstNode, depth = 0): (AstNode & { depth: number; range: readonly [number, number] })[] => [
  { ...n, depth, range: n.id === 'two' ? at('2', AST_SRC.indexOf('*')) : at(n.text) },
  ...(n.kids ?? []).flatMap((k) => flat(k, depth + 1)),
]
const NODES = flat(AST)

const USES = [
  { who: 'Linters', what: 'walk the tree looking for patterns', ex: 'no-var: report every VariableDeclaration whose kind is "var".', ids: ['eslint', 'oxlint', 'biome'] },
  { who: 'Formatters', what: 'throw your spacing away and print the tree back', ex: 'const   total:number=price*2  →  const total: number = price * 2;', ids: ['prettier', 'biome', 'oxfmt'] },
  { who: 'Compilers', what: 'delete or replace nodes, then print JS', ex: 'drop the TSTypeAnnotation: const total = price * 2;', ids: ['swc', 'esbuild', 'babel'] },
  { who: 'Codemods', what: 'edit nodes to change code across a repo', ex: 'rename every Identifier "price" to "cost", nothing else.', ids: ['typescript-estree', 'babel'] },
]

export function AstExplainer(p: Pick) {
  const [hover, setHover] = useState('bin')
  const node = NODES.find((n) => n.id === hover) ?? NODES[0]
  const [a, b] = node.range
  // Hovering a character picks the deepest node that covers it.
  const deepest = (i: number) => [...NODES].reverse().find((n) => i >= n.range[0] && i < n.range[1])?.id ?? 'decl'
  return (
    <div className="space-y-4">
      <div className="grid gap-4 rounded-xl bg-surface p-4 ring-1 ring-white/10 lg:grid-cols-2">
        <div>
          <p className="mb-2 text-xs tracking-wide text-muted uppercase">Source text</p>
          <pre className="overflow-x-auto rounded-lg bg-raised p-4 font-mono text-base leading-relaxed">
            {[...AST_SRC].map((ch, i) => (
              <span key={i} onMouseEnter={() => setHover(deepest(i))} className={`cursor-default transition-colors ${i >= a && i < b ? 'bg-[#184f95] text-ink' : 'text-ink-2'}`}>{ch}</span>
            ))}
          </pre>
          <p className="mt-3 text-sm text-ink-2">
            <b className="font-medium text-ink">{node.type}</b> covers characters {a}–{b}: <code className="font-mono text-xs">{AST_SRC.slice(a, b)}</code>
          </p>
          <p className="mt-2 text-sm text-ink-2">The parser turns flat text into this tree once. The spaces, the semicolon’s exact place and your formatting are not in it; the meaning is.</p>
        </div>
        <div>
          <p className="mb-2 text-xs tracking-wide text-muted uppercase">Abstract syntax tree</p>
          <ul className="space-y-0.5 font-mono text-xs">
            {NODES.map((n) => (
              <li key={n.id} style={{ paddingLeft: n.depth * 18 }}>
                <button
                  onMouseEnter={() => setHover(n.id)}
                  onFocus={() => setHover(n.id)}
                  className={`rounded px-2 py-1 text-left transition ${n.id === hover ? 'bg-ink text-page' : 'text-ink-2 hover:bg-raised'}`}
                >
                  {n.depth > 0 && <span className="mr-1 opacity-50">└</span>}
                  {n.type}
                  {n.info && <span className={n.id === hover ? 'ml-2 opacity-70' : 'ml-2 text-muted'}>{n.info}</span>}
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted">Hover a node or the code. Most JS tools share this node shape, called ESTree; try any snippet on <a href="https://astexplorer.net" target="_blank" rel="noopener noreferrer" className="underline decoration-axis underline-offset-2">astexplorer.net</a>.</p>
        </div>
      </div>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {USES.map((u) => (
          <div key={u.who} className="rounded-lg bg-surface p-3 ring-1 ring-white/10">
            <p className="text-sm font-medium text-ink">{u.who}</p>
            <p className="text-xs text-muted">{u.what}</p>
            <p className="my-2.5 font-mono text-[11px] leading-relaxed text-ink-2">{u.ex}</p>
            <Chips ids={u.ids} {...p} />
          </div>
        ))}
      </div>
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
  { title: 'Shims', how: 'A tiny proxy binary named node picks the version from the project on every call. mise offers shims too, for scripts and IDEs.', ids: ['volta', 'asdf'] },
  { title: 'Changes PATH', how: 'nvm use or fnm use puts the chosen version first on PATH; fnm and mise can do it on every cd (mise reads .nvmrc once you enable it).', ids: ['mise', 'fnm', 'nvm'] },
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

// My test, 2026-12-11: VS Code, one TypeScript project, only that extension on, footprint after 90 s.
const LINT_MEMORY = [
  { title: 'ESLint', ids: ['eslint'], ext: 'dbaeumer.vscode-eslint', mb: 290, note: 'typescript-eslint’s projectService builds a second TypeScript program next to the editor’s own, in a server that stays running (~355 MB).' },
  { title: 'Oxlint', ids: ['oxlint'], ext: 'oxc.oxc-vscode', mb: 0, note: 'A 36 MB language server; the Go type checker (tsgolint) starts for each lint and exits. Command-line peak on one file: 190 MB vs ESLint’s 710 MB.' },
]
export function LintMemory(p: Pick) {
  return (
    <div className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-2">
        {LINT_MEMORY.map((s) => (
          <div key={s.title} className="rounded-lg bg-surface p-3 ring-1 ring-white/10">
            <p className="text-sm font-medium text-ink">{s.title} <span className="font-mono text-muted tabular-nums">+{s.mb} MB</span></p>
            <p className="mb-2.5 text-xs text-muted">{s.ext}</p>
            <Chips ids={s.ids} {...p} />
            <p className="mt-2.5 text-sm text-ink-2">{s.note}</p>
          </div>
        ))}
      </div>
      <p className="text-sm text-ink-2">Not the same rules: the Oxlint run had about 8 typed rules plus its defaults. tsgolint also rejects old tsconfig options (baseUrl, moduleResolution: node), so some projects need a tsconfig update first.</p>
    </div>
  )
}

// ---------- Choosers ----------
const BUNDLE_CHOICES: Choice[] = [
  { when: 'you’re starting a front-end app or site', pick: ['vite'], label: 'Vite', why: 'The default dev server and bundler; since Vite 8 it runs on Rolldown for dev and production. React, Vue, Svelte and plain TS templates are one command away.', main: true },
  { when: 'you use a framework (Next.js, Nuxt, SvelteKit, Astro, React Router)', pick: ['turbopack', 'vite'], label: 'Whatever it ships', why: 'The framework picks for you: Next.js uses Turbopack by default since Next.js 16; the others are built on Vite.' },
  { when: 'you have a big webpack app that’s slow to build', pick: ['rspack'], label: 'Rspack', why: 'Webpack-compatible: most configs and loaders keep working while builds get several times faster.' },
  { when: 'your webpack app works and builds fast enough', pick: ['webpack'], label: 'Keep webpack', why: 'Still maintained; move to Rspack when build times start to hurt rather than rewriting the config for Vite.' },
  { when: 'you’re publishing an npm library', pick: ['tsdown', 'unbuild'], label: 'tsdown or unbuild', why: 'Library bundlers emit ESM, CommonJS and .d.ts and keep dependencies external. tsdown runs on Rolldown and is the successor tsup’s README points to.' },
  { when: 'you’re bundling a CLI, script or serverless function into one file', pick: ['esbuild', 'rolldown'], label: 'esbuild or Rolldown', why: 'A simple API, one output file, builds in milliseconds; no dev server needed.' },
  { when: 'you want zero config for a small site', pick: ['parcel'], label: 'Parcel', why: 'Point it at an HTML file and it works out the rest; smaller community than Vite.' },
  { when: 'you only need to run TypeScript, not bundle it', pick: ['typescript-compiler', 'esbuild'], label: 'No bundler', why: 'Node runs .ts files directly (type stripping); use tsc or esbuild to emit JS when you must ship it.' },
]
export const BundlerChooser = (p: Pick) => (
  <Chooser
    items={BUNDLE_CHOICES}
    note={<>Most of these bundlers hand parsing and compiling to esbuild, SWC or Oxc underneath (see below), so the choice is mostly about the dev server, the config you already have and your framework.</>}
    {...p}
  />
)

const RUNTIME_CHOICES: Choice[] = [
  { when: 'you’re building a server, API or CLI', pick: ['js-node'], label: 'Node.js', why: 'Every package and hosting provider supports it, with long-term-support releases; it now runs TypeScript files directly.', main: true },
  { when: 'you want TypeScript, linting, formatting, tests and permissions built in', pick: ['deno'], label: 'Deno', why: 'One binary with no config, and secure by default; runs most npm packages too.' },
  { when: 'you want the fastest start-up and tools in one binary', pick: ['bun'], label: 'Bun', why: 'Runtime, package manager, bundler and test runner together, very fast. Most Node APIs work; check the ones your app depends on.' },
  { when: 'you deploy to Cloudflare Workers', pick: ['workerd'], label: 'workerd', why: 'The runtime Workers actually use; you run it locally through Wrangler.' },
  { when: 'AWS Lambda cold starts matter most', pick: ['llrt'], label: 'LLRT', why: 'Starts much faster than Node on Lambda, but it is experimental and supports only part of the Node API.' },
  { when: 'you just want to run a .ts file', pick: ['js-node'], label: 'node file.ts', why: 'Node 22.18 and 23.6+ strip the types themselves (with amaro), no runner needed. Types are not checked.' },
  { when: 'you need tsconfig paths, JSX or enums when running TypeScript', pick: ['tsx'], label: 'tsx', why: 'Runs any .ts file in Node with esbuild underneath, ESM and CommonJS alike.' },
  { when: 'you switch Node versions between projects', pick: ['mise', 'fnm'], label: 'mise or fnm', why: 'Both switch on cd. mise also manages Python, Go and others; fnm does only Node and stays tiny. nvm slows shell start-up, and Volta is no longer maintained.' },
]
export const RuntimeChooser = (p: Pick) => (
  <Chooser
    items={RUNTIME_CHOICES}
    note={<>Node, Deno and Bun all run most npm packages now, so the choice is mostly about built-in tooling and where you deploy. jiti is for tools that load TypeScript config files, not for running your app.</>}
    {...p}
  />
)

// ---------- Testing ----------
export type Choice = { when: string; pick: string[]; label: string; why: string; main?: boolean }
const TEST_CHOICES: Choice[] = [
  { when: 'you’re starting a new project on Vite (React, Vue, Svelte)', pick: ['vitest'], label: 'Vitest', why: 'Reuses your Vite config and plugins; Jest-style API with native ESM and TypeScript, fast watch mode.', main: true },
  { when: 'you have a Jest suite that works', pick: ['jest'], label: 'Keep Jest', why: 'Switching is easy because Vitest copies Jest’s API, but only worth it when ESM, TypeScript setup or speed start to hurt.' },
  { when: 'you’re writing a Node library or backend with few dependencies', pick: [], label: 'node:test', why: 'Built into Node: runner, assertions, mocks and coverage with nothing to install. Pick Vitest instead for a nicer watch mode and UI.' },
  { when: 'your project runs on Bun', pick: ['bun'], label: 'bun test', why: 'Built in, Jest-compatible and very fast; no extra setup.' },
  { when: 'you need a real browser (web components, layout, CSS)', pick: ['vitest', 'web-test-runner'], label: 'Vitest browser mode or Web Test Runner', why: 'jsdom fakes the DOM; these run tests in Chromium, Firefox or WebKit. Vitest’s browser mode has been stable since 4.0 (October 2025).' },
  { when: 'you’re building an Angular app', pick: ['vitest'], label: 'Vitest', why: 'The default for new projects since Angular 21; Karma is deprecated and Angular has a migration guide.' },
  { when: 'your project uses Rspack or Rsbuild', pick: ['rstest'], label: 'Rstest', why: 'Jest-compatible runner on your Rspack config. Young, so check it covers what you need.' },
  { when: 'you have an old Mocha + Chai + Sinon suite', pick: ['mocha', 'chai', 'sinon'], label: 'Keep it', why: 'Still maintained and flexible; rewriting tests rarely pays off. New projects are better off with Vitest.' },
]
// "If you… → use this" cards; each tab passes its own situations and closing note.
// `nameOf` finds a logo's name; tabs outside the JS tool list (package managers) pass their own.
export function Chooser({ items, note, selected, onPick, nameOf = (id) => TOOL[id]?.name }: Pick & { items: Choice[]; note: ReactNode; nameOf?: (id: string) => string | undefined }) {
  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-xl bg-surface ring-1 ring-white/10">
        <div className="hidden grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-6 border-b border-grid px-5 py-2 text-xs tracking-wide text-muted uppercase md:grid">
          <span>If you…</span>
          <span>Use</span>
        </div>
        <ul className="divide-y divide-grid">
          {items.map((c) => {
            const on = c.pick.includes(selected)
            return (
              <li
                key={c.when}
                onMouseEnter={() => c.pick[0] && onPick(c.pick[0])}
                className={`relative grid gap-x-6 gap-y-1.5 px-5 py-3.5 transition-colors md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] ${c.main ? 'bg-[#184f95]/20' : ''} ${on ? 'bg-raised' : 'hover:bg-raised/60'}`}
              >
                {c.main && <span className="absolute inset-y-0 left-0 w-1 bg-[#3987e5]" aria-hidden />}
                <p className="text-sm text-ink-2 md:pt-0.5">
                  <span className="text-muted md:hidden">If </span>
                  {c.when}
                </p>
                <div>
                  <p className="flex flex-wrap items-center gap-2 text-[15px] font-semibold text-ink">
                    {c.pick.filter((id) => nameOf(id)).map((id) => <BrandIcon key={id} id={id} name={nameOf(id) ?? id} size={20} />)}
                    {c.label}
                    {c.main && <span className="rounded-full bg-[#3987e5] px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[#0b0b0b] uppercase">default</span>}
                  </p>
                  <p className="mt-1 text-[13px] leading-snug text-muted">{c.why}</p>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
      <p className="text-sm text-ink-2">{note}</p>
    </div>
  )
}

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

export const TestChooser = (p: Pick) => (
  <Chooser
    items={TEST_CHOICES}
    note={<>All of these run <b className="font-medium text-ink">unit and component tests</b>: functions and components in isolation, in seconds. Clicking through the whole running app is <b className="font-medium text-ink">end-to-end testing</b>, a separate layer handled by Playwright or Cypress, usually alongside one of the runners above.</>}
    {...p}
  />
)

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
                      {r.ids.filter((id) => TOOL[id]).map((id) => <BrandIcon key={id} id={id} name={TOOL[id].name} size={16} />)}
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
