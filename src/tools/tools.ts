import data from './tools.json' with { type: 'json' }
import pyData from './pytools.json' with { type: 'json' }

// Generated from the Obsidian vault by `pnpm sync` (`type: js-tool` notes with `compass: true`); edit the notes, not the JSON.
export type Tool = {
  id: string
  name: string
  lang: string // the language it is written in, as the note spells it
  verdict: string
  repo: string
  stars: number
  starsAsOf: string
  lastPush: string
  year: number
  categories: string[]
  builtOn: string
  engine: string
  role: string
  site: string
  repoNote: string
  archived?: boolean
  rankFit?: number | null // Python notes: rank_fit, 1-10
  // Python package managers: "+ how" when the tool does it, "- what to use instead" when not
  taskRunner?: string
  lockfile?: string
  pythonInstall?: string
  publishing?: string
}

// Python tools use the same shape; their categories get a `py-` prefix so they never mix into the JS tabs.
// A tool in both (mise, asdf) keeps one entry with both sets of categories.
const merged = new Map((data as Tool[]).map((t) => [t.id, { ...t }]))
for (const p of pyData as Tool[]) {
  const cats = p.categories.map((c) => `py-${c}`)
  const have = merged.get(p.id)
  if (have) have.categories = [...have.categories, ...cats]
  else merged.set(p.id, { ...p, categories: cats })
}
export const TOOLS = [...merged.values()]
export const TOOL = Object.fromEntries(TOOLS.map((t) => [t.id, t])) as Record<string, Tool>
export const inCat = (cat: string) => TOOLS.filter((t) => t.categories.includes(cat))

export const CATS: Record<string, { title: string; sub: string }> = {
  bundler: { title: 'Bundlers', sub: 'turn modules into files a browser loads, with a dev server' },
  transpiler: { title: 'Compilers', sub: 'strip types, turn JSX and new syntax into plain JS' },
  'library-bundler': { title: 'Library bundlers', sub: 'build npm packages: ESM, CJS and type declarations' },
  'js-parser': { title: 'JS parsers', sub: 'source to syntax tree, the first step of every tool' },
  'css-parser': { title: 'CSS parsers', sub: 'parse, transform and minify CSS' },
  'js-runtime': { title: 'JS runtimes', sub: 'run JavaScript outside the browser' },
  'ts-runtime': { title: 'TypeScript runners', sub: 'run .ts files directly in Node' },
  'version-manager': { title: 'Version managers', sub: 'install and switch Node versions per project' },
  linter: { title: 'Linters', sub: 'find bugs and enforce rules' },
  formatter: { title: 'Formatters', sub: 'rewrite code into one consistent style' },
  'type-checker': { title: 'Type checkers', sub: 'check TypeScript types without running the code' },
  testing: { title: 'Testing', sub: 'runners, assertions and mocks' },
  'py-package-manager': { title: 'Package managers', sub: 'install dependencies, lock them, build and publish' },
  'py-version-manager': { title: 'Python versions', sub: 'install and switch Python versions per project' },
  'py-formatter': { title: 'Formatters', sub: 'rewrite code into one consistent style' },
  'py-linter': { title: 'Linters', sub: 'find bugs and enforce rules' },
  'py-type-checker': { title: 'Type checkers', sub: 'check type hints without running the code' },
}

// "Native" means compiled to machine code: the wave of rewrites that made JS and Python tooling 10–100× faster.
export const NATIVE = ['Rust', 'Go', 'Zig', 'C', 'C++', 'OCaml']
export const isNative = (t: Tool) => NATIVE.includes(t.lang)
