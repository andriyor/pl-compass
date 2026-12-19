import { AstExplainer, BuildSteps, BuiltOn, BundlerChooser, RuntimeChooser, Engines, LintMemory, LintSetups, TestChooser, TestRoles, TsRunners, VersionSwitching } from '../components/ToolConcepts.tsx'
import { EslintPresets } from './EslintPresets.tsx'
import { ToolsPage } from './ToolsPage.tsx'

export function RuntimesPage() {
  return (
    <ToolsPage
      cats={['js-runtime', 'ts-runtime', 'version-manager']}
      first="js-node"
      concepts={[
        { title: 'Which one should I use?', lead: 'Short answer: Node.js unless you want Deno’s or Bun’s built-in tooling, node file.ts for quick TypeScript, and mise or fnm to switch versions. Find your situation below.', node: (s, p) => <RuntimeChooser selected={s} onPick={p} /> },
        { title: 'The engine underneath', lead: 'A runtime is a JavaScript engine plus APIs for files, network and processes. Most share Chrome’s V8; Bun picked Safari’s JavaScriptCore; the smallest embed QuickJS.', node: (s, p) => <Engines selected={s} onPick={p} /> },
        { title: 'Running TypeScript', lead: 'Node can’t execute types, so a runner strips them first, each with a different compiler underneath.', node: (s, p) => <TsRunners selected={s} onPick={p} /> },
        { title: 'Switching Node versions', lead: 'Version managers differ mostly in how they pick the version when you type node.', node: (s, p) => <VersionSwitching selected={s} onPick={p} /> },
      ]}
      timelineNote="Bun’s stars are the whole Bun repo, package manager and test runner included."
    />
  )
}

export function BuildPage() {
  return (
    <ToolsPage
      cats={['bundler', 'transpiler', 'library-bundler', 'js-parser', 'css-parser']}
      first="vite"
      concepts={[
        { title: 'Which bundler should I use?', lead: 'Short answer: Vite for a new app, your framework’s choice inside a framework, and Rspack to speed up an existing webpack setup. Find your situation below.', node: (s, p) => <BundlerChooser selected={s} onPick={p} /> },
        { title: 'What each step does', lead: 'Parsers, compilers, bundlers and minifiers are four steps of one pipeline. Follow a tiny TypeScript + JSX app through it and see what each step changes.', node: (s, p) => <BuildSteps selected={s} onPick={p} /> },
        { title: 'What is an AST?', lead: 'Parsing, step 1 above, means building this: an abstract syntax tree, the meaning of the code as nested nodes with the formatting thrown away. Every tool on this page starts from it.', node: (s, p) => <AstExplainer selected={s} onPick={p} /> },
        { title: 'Built on a native compiler', lead: 'Most new bundlers don’t parse JavaScript themselves: they sit on esbuild, SWC or Oxc.', node: (s, p) => <BuiltOn selected={s} onPick={p} /> },
      ]}
      timelineNote="Turbopack’s stars are the whole Next.js repo; typescript-estree’s are all of typescript-eslint."
    />
  )
}

export function QualityPage() {
  return (
    <ToolsPage
      cats={['linter', 'formatter', 'type-checker']}
      first="eslint"
      concepts={[
        { title: 'Pick a setup', lead: 'Linting and formatting come as a pair of JS tools, a single Rust binary, or built into the runtime.', node: (s, p) => <LintSetups selected={s} onPick={p} /> },
        { title: 'Memory in the editor', lead: 'Typed linting in VS Code, same project: ESLint keeps a second TypeScript program in memory, Oxlint’s extension barely registers.', node: (s, p) => <LintMemory selected={s} onPick={p} /> },
        { title: 'Which ESLint preset to start from?', lead: 'A preset is a config someone else wrote. Most projects stack a few base layers; a full style guide adds one team’s opinions on top. The popular ones, and where the style guides disagree.', node: () => <EslintPresets /> },
      ]}
      timelineNote="Oxlint and Oxfmt share the Oxc repo’s stars; tsc’s are the TypeScript repo’s."
    />
  )
}

export function TestingPage() {
  return (
    <ToolsPage
      cats={['testing']}
      first="vitest"
      concepts={[
        { title: 'Which one should I use?', lead: 'Short answer: Vitest for anything new, unless your runtime or framework already ships a runner. Find your situation below.', node: (s, p) => <TestChooser selected={s} onPick={p} /> },
        { title: 'What comes in the box', lead: 'A test setup needs a runner, assertions, mocks and sometimes a DOM. Some tools bundle all of them; Mocha leaves each to a separate library.', node: (s, p) => <TestRoles selected={s} onPick={p} /> }]}
    />
  )
}
