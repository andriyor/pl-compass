// Ways to import in JavaScript: what the exporting file writes, what the importing file writes, and what you get.
export type ImportForm = {
  id: string
  title: string
  from: { file: string; code: string }
  to: { file: string; code: string }
  get: string
  note: string
  esm: boolean
  cjs: boolean
  links: [label: string, url: string][]
}

export const FORMS: ImportForm[] = [
  {
    id: 'named',
    links: [['MDN: import', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import'], ['MDN: export', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/export']],
    title: 'Named',
    from: { file: 'math.js', code: 'export function add(a, b) {\n  return a + b\n}\nexport const PI = 3.14159' },
    to: { file: 'app.js', code: "import { add, PI } from './math.js'\n\nadd(PI, 1)" },
    get: 'Exactly the bindings you name, under the names the module chose. A typo is an error before any code runs.',
    note: 'The default choice for libraries: editors autocomplete the names and bundlers drop the exports nobody imports (tree shaking).',
    esm: true,
    cjs: false,
  },
  {
    id: 'default',
    links: [['MDN: import', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import'], ['MDN: export', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/export']],
    title: 'Default',
    from: { file: 'cart.js', code: 'export default class Cart {\n  items = []\n}' },
    to: { file: 'app.js', code: "import Cart from './cart.js'\nimport Basket from './cart.js' // same thing, any name" },
    get: 'The one value marked default, under whatever name you pick.',
    note: 'Handy for “one thing per file” (a React component, a config), but each importer can name it differently, which makes search and refactors harder. Many style guides prefer named exports.',
    esm: true,
    cjs: false,
  },
  {
    id: 'mixed',
    links: [['MDN: import', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import']],
    title: 'Default + named',
    from: { file: 'react', code: 'export default React\nexport { useState, useEffect }' },
    to: { file: 'app.js', code: "import React, { useState } from 'react'" },
    get: 'The default first, then named bindings in braces, in one statement.',
    note: 'The default always comes first. A bare name like react is a package, found in node_modules or through an import map.',
    esm: true,
    cjs: false,
  },
  {
    id: 'rename',
    links: [['MDN: import', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import']],
    title: 'Rename (as)',
    from: { file: 'math.js', code: 'export function add(a, b) { return a + b }' },
    to: { file: 'app.js', code: "import { add as sum } from './math.js'\nimport { add } from './vectors.js' // no clash now" },
    get: 'The same binding under a local name of your choice.',
    note: 'Use it when two modules export the same name, or a name is too generic where you use it. export { x as y } renames on the way out.',
    esm: true,
    cjs: false,
  },
  {
    id: 'namespace',
    links: [['MDN: import', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import'], ['import/no-namespace (ESLint)', 'https://github.com/import-js/eslint-plugin-import/blob/main/docs/rules/no-namespace.md'], ['import/no-namespace (Oxlint)', 'https://oxc.rs/docs/guide/usage/linter/rules/import/no-namespace'], ['eslint-plugin-github', 'https://github.com/github/eslint-plugin-github'], ['Vitest: mocking modules', 'https://vitest.dev/guide/mocking/modules']],
    title: 'Namespace (* as)',
    from: { file: 'math.js', code: 'export function add(a, b) { return a + b }\nexport const PI = 3.14159' },
    to: { file: 'app.js', code: "import * as math from './math.js'\n\nmath.add(math.PI, 1)" },
    get: 'A frozen module namespace object with every named export as a property (and the default under .default).',
    note: 'Fine to use, and reads well when the prefix adds meaning (path.join, z.string) or two modules share names. Bundlers still tree-shake math.add, but keep every export once you use the object itself: math[name], Object.keys(math), { ...math }, or passing math to a function. It is frozen, so tests can’t spy on its functions; mock the module instead. To ban it, turn on import/no-namespace (eslint-plugin-import or Oxlint), with ignore for libraries like three that are meant to be used this way. It is off by default and in Airbnb, Standard and antfu’s presets; GitHub’s recommended ESLint config and nkzw’s Oxlint config turn it on.',
    esm: true,
    cjs: false,
  },
  {
    id: 'side-effect',
    links: [['MDN: import', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import'], ['webpack: sideEffects', 'https://webpack.js.org/guides/tree-shaking/']],
    title: 'Side effect only',
    from: { file: 'polyfills.js', code: 'Array.prototype.last ??= function () {\n  return this[this.length - 1]\n}' },
    to: { file: 'app.js', code: "import './polyfills.js'\nimport './styles.css' // with a bundler" },
    get: 'Nothing: the module runs once, for what it does (polyfills, global CSS, registering things).',
    note: 'Bundlers keep these even when nothing is imported, so mark side-effect-free packages with "sideEffects": false in package.json to let the rest be dropped.',
    esm: true,
    cjs: false,
  },
  {
    id: 'dynamic',
    links: [['MDN: import()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import']],
    title: 'Dynamic import()',
    from: { file: 'chart.js', code: 'export function draw(el, data) {\n  /* a big charting library */\n}' },
    to: { file: 'app.js', code: "button.onclick = async () => {\n  const { draw } = await import('./chart.js')\n  draw(el, data)\n}" },
    get: 'A promise of the namespace object, loaded when this line runs, from a path that may be computed.',
    note: 'The one form that works in CommonJS too, and the way to load ESM from CJS on older Node. Bundlers split the target into its own chunk, so it is how you lazy-load routes and heavy libraries.',
    esm: true,
    cjs: true,
  },
  {
    id: 'json',
    links: [['MDN: import attributes', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import/with']],
    title: 'JSON (with)',
    from: { file: 'config.json', code: '{ "port": 3000 }' },
    to: { file: 'app.js', code: "import config from './config.json' with { type: 'json' }\n\nconfig.port // 3000" },
    get: 'The parsed JSON as the default export; no named exports.',
    note: 'Import attributes (ES2025) tell the runtime what the file must be, so a server can’t swap JSON for script. Node and browsers require them for JSON; bundlers usually accept JSON without.',
    esm: true,
    cjs: false,
  },
  {
    id: 'type',
    links: [['TypeScript: verbatimModuleSyntax', 'https://www.typescriptlang.org/tsconfig/verbatimModuleSyntax.html']],
    title: 'Type only (TS)',
    from: { file: 'types.ts', code: 'export interface User {\n  id: string\n  name: string\n}' },
    to: { file: 'app.ts', code: "import type { User } from './types.ts'\nimport { save, type Draft } from './store.ts'" },
    get: 'Types for the checker; the import is erased from the JavaScript.',
    note: 'Needed under verbatimModuleSyntax and when Node strips types itself: a plain import of a type-only export would fail at run time, because nothing is there.',
    esm: true,
    cjs: false,
  },
  {
    id: 'reexport',
    links: [['MDN: export', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/export']],
    title: 'Re-export',
    from: { file: 'index.js', code: "export { add, PI } from './math.js'\nexport * from './vectors.js'\nexport { default as Cart } from './cart.js'" },
    to: { file: 'app.js', code: "import { add, Cart } from './index.js'" },
    get: 'Other modules’ exports, passed through without being bound in this file.',
    note: 'How a package builds one entry point (a “barrel”). Large barrels make tools load every file behind them, so tests and dev servers slow down; import from the file when it matters.',
    esm: true,
    cjs: false,
  },
  {
    id: 'require',
    links: [['Node: CommonJS modules', 'https://nodejs.org/api/modules.html']],
    title: 'CommonJS require',
    from: { file: 'math.cjs', code: 'function add(a, b) { return a + b }\nmodule.exports = { add, PI: 3.14159 }' },
    to: { file: 'app.cjs', code: "const { add, PI } = require('./math.cjs')\nconst fs = require('node:fs')" },
    get: 'Whatever module.exports was when the file finished running, as a plain value you can destructure.',
    note: 'Node’s original system: synchronous, runs where the call is, and can sit inside an if. Since Node 22.12 and 20.19 require() also loads ES modules, unless they use top-level await.',
    esm: false,
    cjs: true,
  },
]

// Further reading under the other two sections.
export const COMPARE_LINKS: [string, string][] = [['MDN: JavaScript modules', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules'], ['Node: ES modules', 'https://nodejs.org/api/esm.html'], ['Node: CommonJS modules', 'https://nodejs.org/api/modules.html']]
export const RESOLVER_LINKS: [string, string][] = [['Node: determining the module system', 'https://nodejs.org/api/packages.html#determining-module-system'], ['TypeScript: module reference', 'https://www.typescriptlang.org/docs/handbook/modules/reference.html']]

// ESM against CommonJS, row by row.
export const COMPARE: { topic: string; esm: string; cjs: string }[] = [
  { topic: 'Syntax', esm: 'import / export', cjs: 'require() / module.exports' },
  { topic: 'When imports resolve', esm: 'Before any code runs: the whole graph is parsed and linked first', cjs: 'When the require() line runs; it can sit in an if or a function' },
  { topic: 'Loading', esm: 'Asynchronous; top-level await allowed', cjs: 'Synchronous; no top-level await' },
  { topic: 'What you get', esm: 'Live, read-only bindings: if the module changes a value, you see it', cjs: 'A copy of module.exports at that moment' },
  { topic: 'Relative paths', esm: 'Full file name with extension in Node and browsers (./math.js)', cjs: 'Extension optional; ./math finds math.js or math/index.js' },
  { topic: 'This file’s path', esm: 'import.meta.url, import.meta.dirname, import.meta.filename', cjs: '__dirname, __filename' },
  { topic: 'Strict mode', esm: 'Always', cjs: 'Only with "use strict"' },
  { topic: 'Tree shaking', esm: 'Yes: static imports show what is used', cjs: 'Mostly not: exports can be built at run time' },
  { topic: 'Browsers', esm: 'Native, <script type="module">', cjs: 'Only through a bundler' },
  { topic: 'Using the other', esm: 'import of a CJS file gives module.exports as default; named exports when Node can detect them', cjs: 'require() of ESM since Node 22.12 / 20.19 (not with top-level await); import() everywhere' },
]

export type Ext = '.js' | '.mjs' | '.cjs'
export type PkgType = 'module' | 'commonjs' | 'none'

// How Node decides whether a file is an ES module or CommonJS (Node 22.7+ / 20.19+, syntax detection on).
export function formatOf(ext: Ext, type: PkgType, esmSyntax: boolean): { format: 'ESM' | 'CommonJS'; why: string } {
  if (ext === '.mjs') return { format: 'ESM', why: '.mjs is always an ES module, whatever package.json says.' }
  if (ext === '.cjs') return { format: 'CommonJS', why: '.cjs is always CommonJS, whatever package.json says.' }
  if (type === 'module') return { format: 'ESM', why: 'The nearest package.json has "type": "module", so every .js file under it is an ES module.' }
  if (type === 'commonjs')
    return { format: 'CommonJS', why: esmSyntax ? '"type": "commonjs" makes it CommonJS, so the import/export lines are a SyntaxError.' : '"type": "commonjs" makes every .js file under it CommonJS.' }
  return esmSyntax
    ? { format: 'ESM', why: 'No "type" field, so the file is ambiguous. Node sees import/export (or import.meta, or top-level await) and runs it as an ES module, after a failed CommonJS parse: set "type" to skip that.' }
    : { format: 'CommonJS', why: 'No "type" field and no ES module syntax, so it runs as CommonJS, the default.' }
}
