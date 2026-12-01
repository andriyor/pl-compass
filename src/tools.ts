import data from './tools.json' with { type: 'json' }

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
}

export const TOOLS = data as Tool[]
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
}

// "Native" means compiled to machine code: the wave of rewrites that made JS tooling 10–100× faster.
export const NATIVE = ['Rust', 'Go', 'Zig', 'C', 'C++']
export const isNative = (t: Tool) => NATIVE.includes(t.lang)
