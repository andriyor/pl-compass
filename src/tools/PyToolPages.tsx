import type { ReactNode } from 'react'
import { BrandIcon } from '../components/BrandIcon.tsx'
import { Chips, Chooser, type Choice } from '../components/ToolConcepts.tsx'
import type { Pick } from '../components/Picker.tsx'
import { ToolChip, ToolsPage } from './ToolsPage.tsx'
import { TOOL, inCat } from './tools.ts'


// ---------- Packaging ----------
const PKG_CHOICES: Choice[] = [
  { when: 'you’re starting a project or an app', pick: ['uv'], label: 'uv', why: 'Installs Python itself, creates the venv, locks dependencies and runs tools, 10–100× faster than pip. One binary instead of five tools.', main: true },
  { when: 'you have a Poetry project that works', pick: ['poetry'], label: 'Keep Poetry', why: 'Mature and still developed, and Poetry 2 reads the standard [project] table. Move to uv when speed or Python-version management matters.' },
  { when: 'you need conda packages (CUDA, GDAL, scientific stacks)', pick: ['pixi'], label: 'pixi', why: 'Mixes conda-forge and PyPI packages in one lockfile, with tasks; the modern replacement for conda environments.' },
  { when: 'you’re building and publishing a library', pick: ['uv', 'hatch'], label: 'uv, or Hatch', why: 'uv build and uv publish cover most libraries; Hatch adds test matrices and versioning on the hatchling backend.' },
  { when: 'you just need pip install in a Dockerfile or script', pick: ['pip', 'pip-tools'], label: 'pip, plus pip-tools to pin', why: 'Always there; pip-compile turns loose requirements into a pinned file. uv pip does the same job with the same commands, faster.' },
  { when: 'you only need to switch Python versions', pick: ['uv', 'pyenv', 'mise'], label: 'uv, pyenv or mise', why: 'uv python install downloads prebuilt Pythons in seconds; pyenv compiles from source; mise does Python, Node and more.' },
  { when: 'you’re still on Pipenv or Rye', pick: ['pipenv', 'rye'], label: 'Move to uv', why: 'Rye is no longer developed and its maintainers point to uv; Pipenv lost its original maintainer and resolves slowly.' },
]
const STACKS = [
  { title: 'The classic stack', ids: ['pip', 'pip-tools', 'pyenv'], extra: '+ venv, pipx', note: 'Five tools, each simple. Plenty of glue and slow resolution.' },
  { title: 'Poetry + pyenv', ids: ['poetry', 'pyenv'], extra: '', note: 'Lockfile, publishing and venvs in Poetry; Python versions still from pyenv.' },
  { title: 'uv', ids: ['uv'], extra: 'replaces pip, pip-tools, venv, pyenv, pipx, twine', note: 'One Rust binary for all of it, with a global cache so packages are on disk once.' },
  { title: 'pixi', ids: ['pixi'], extra: 'conda + PyPI', note: 'The same one-tool idea for the conda world, for packages with native dependencies.' },
]
function Stacks(p: Pick) {
  return (
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
      {STACKS.map((s) => (
        <div key={s.title} className="rounded-lg bg-surface p-3 ring-1 ring-white/10">
          <p className="text-sm font-medium text-ink">{s.title}</p>
          {(() => {
            // "+ a, b" lists extra tools without chips, so they count too.
            const n = s.ids.length + (s.extra.startsWith('+') ? s.extra.slice(1).split(',').length : 0)
            return <p className="mb-2.5 text-xs text-muted">{n} tool{n > 1 ? 's' : ''}{s.extra && !s.extra.startsWith('+') ? ` · ${s.extra}` : ''}</p>
          })()}
          <Chips ids={s.ids} {...p} />
          {s.extra.startsWith('+') && <p className="mt-1.5 text-xs text-muted">{s.extra}</p>}
          <p className="mt-2.5 text-sm text-ink-2">{s.note}</p>
        </div>
      ))}
    </div>
  )
}

// Each package-manager note's "+ how" / "- instead" properties, side by side.
const FEATURES = [
  { key: 'lockfile', title: 'Lockfile' },
  { key: 'pythonInstall', title: 'Installs Python' },
  { key: 'publishing', title: 'Builds and publishes' },
  { key: 'taskRunner', title: 'Task scripts' },
] as const
// Tools and issues the notes mention as the way around a missing feature.
const LINKS: Record<string, string> = {
  poethepoet: 'https://github.com/nat-n/poethepoet',
  just: 'https://github.com/casey/just',
  'hatch-pip-compile': 'https://github.com/juftin/hatch-pip-compile',
  twine: 'https://github.com/pypa/twine',
}
const LINKABLE = new RegExp(`([\\w.-]+/[\\w.-]+#\\d+)|\\b(${Object.keys(LINKS).join('|')})\\b`, 'g')
function Linked({ text }: { text: string }) {
  const parts: ReactNode[] = []
  let last = 0
  for (const m of text.matchAll(LINKABLE)) {
    const [repo, n] = m[1]?.split('#') ?? []
    const href = m[1] ? `https://github.com/${repo}/issues/${n}` : LINKS[m[2]]
    parts.push(text.slice(last, m.index), <a key={m.index} href={href} target="_blank" rel="noreferrer" className="underline decoration-white/30 underline-offset-2 hover:text-ink">{m[0]}</a>)
    last = m.index + m[0].length
  }
  return <>{[...parts, text.slice(last)]}</>
}
function Feature({ value }: { value?: string }) {
  if (!value) return <span className="text-muted">?</span>
  const yes = value.startsWith('+')
  const detail = value.replace(/^[+-]\s*/, '').replace(/\s*https?:\/\/\S+/g, '')
  return (
    <>
      <span className={`font-medium ${yes ? 'text-gc' : 'text-muted'}`}>{yes ? 'Yes' : 'No'}</span>
      {detail && <span className="mt-0.5 block text-xs text-ink-2"><Linked text={detail} /></span>}
    </>
  )
}
function Compare(p: Pick) {
  const rows = inCat('py-package-manager').sort((a, b) => (b.rankFit ?? 0) - (a.rankFit ?? 0) || b.stars - a.stars)
  const th = 'px-3 py-2.5 font-medium whitespace-nowrap'
  return (
    <div className="overflow-x-auto rounded-xl bg-surface ring-1 ring-white/10">
      <table className="w-full min-w-[60rem] text-left text-sm">
        <thead className="text-xs text-muted">
          <tr className="border-b border-grid">
            <th className={th}>Tool</th>
            <th className={th}>Fit</th>
            <th className={th}>Written in</th>
            {FEATURES.map((f) => <th key={f.key} className={th}>{f.title}</th>)}
            <th className={th}>Stars</th>
            <th className={th}>Since</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-grid align-top">
          {rows.map((t) => (
            <tr key={t.id}>
              <td className="px-3 py-2.5"><ToolChip id={t.id} {...p} /></td>
              <td className="px-3 py-2.5 text-ink tabular-nums">{t.rankFit ?? '–'}<span className="text-muted">/10</span></td>
              <td className="px-3 py-2.5 text-ink-2">{t.lang}</td>
              {FEATURES.map((f) => <td key={f.key} className="px-3 py-2.5"><Feature value={t[f.key]} /></td>)}
              <td className="px-3 py-2.5 text-ink-2 tabular-nums">{(t.stars / 1000).toFixed(1)}k</td>
              <td className="px-3 py-2.5 text-ink-2 tabular-nums">{t.year}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function PyPackagingPage() {
  return (
    <ToolsPage
      cats={['py-package-manager', 'py-version-manager']}
      first="uv"
      concepts={[
        { title: 'Which one should I use?', lead: 'Short answer: uv for anything new, pixi when you need conda packages, and keep a Poetry setup that works. Find your situation below.', node: (s, p) => <Chooser items={PKG_CHOICES} note={<>Python packaging spent a decade split across pip, virtualenv, pip-tools, pyenv and Poetry. uv folded most of them into one tool in 2024; the older tools still work and still have reasons to exist.</>} selected={s} onPick={p} /> },
        { title: 'One tool or five', lead: 'The same job, installing Python, isolating a project, pinning and publishing its dependencies, done by different numbers of tools.', node: (s, p) => <Stacks selected={s} onPick={p} /> },
        { title: 'Side by side', lead: 'Every package manager on what it covers: a lockfile, installing Python itself, building and publishing, and named task scripts like npm scripts. Sorted by fit.', node: (s, p) => <Compare selected={s} onPick={p} /> },
      ]}
      timelineNote="mise and asdf are general version managers, also listed on the JavaScript Runtimes page."
    />
  )
}

// ---------- Lint & format ----------
const LINT_CHOICES: Choice[] = [
  { when: 'you’re starting a project', pick: ['ruff'], label: 'Ruff, for linting and formatting', why: 'One fast binary with hundreds of rules and a Black-compatible formatter; one config in pyproject.toml.', main: true },
  { when: 'your project already uses Black', pick: ['black', 'ruff'], label: 'Keep Black, or switch to ruff format', why: 'Ruff’s formatter matches Black on more than 99.9% of lines (Astral’s figure), so switching is a near-empty diff.' },
  { when: 'you rely on Flake8 plugins', pick: ['flake8', 'ruff'], label: 'Check them against Ruff', why: 'Ruff reimplements most popular Flake8 plugins; keep Flake8 only for a plugin it lacks.' },
  { when: 'you want deeper checks: design, duplicate code, unused arguments', pick: ['pylint'], label: 'Add Pylint', why: 'Slower and noisier, but its inference catches things Ruff’s rules don’t. Run it in CI next to Ruff.' },
  { when: 'you want to tune the formatting style', pick: ['yapf'], label: 'YAPF', why: 'Black and Ruff are deliberately not configurable; YAPF has knobs for nearly everything.' },
  { when: 'you only need sorted imports', pick: ['isort', 'ruff'], label: 'Ruff’s I rules, or isort', why: 'Ruff sorts imports with isort-compatible settings; isort itself is fine in older setups.' },
]
const REPLACED = [
  { old: 'Flake8 + plugins', ids: ['flake8'], now: 'ruff check' },
  { old: 'isort', ids: ['isort'], now: 'ruff check --select I' },
  { old: 'pyupgrade, autoflake', ids: [], now: 'ruff check --fix' },
  { old: 'Black', ids: ['black'], now: 'ruff format' },
]
function Replaced(p: Pick) {
  return (
    <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
      <ul className="divide-y divide-grid">
        {REPLACED.map((r) => (
          <li key={r.old} className="grid items-center gap-2 py-2.5 sm:grid-cols-[1fr_auto_1fr]">
            <span className="flex flex-wrap items-center gap-2 text-sm text-ink-2">
              {r.ids.length ? <Chips ids={r.ids} {...p} /> : null}
              {!r.ids.length && r.old}
            </span>
            <span className="text-muted" aria-hidden>→</span>
            <span className="flex items-center gap-2">
              {TOOL.ruff && <BrandIcon id="ruff" name="Ruff" size={16} />}
              <code className="font-mono text-xs text-ink">{r.now}</code>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-muted">Pylint has no full Ruff equivalent yet, which is why it is still worth running for deeper checks.</p>
    </div>
  )
}

export function PyQualityPage() {
  return (
    <ToolsPage
      cats={['py-linter', 'py-formatter']}
      first="ruff"
      concepts={[
        { title: 'Which one should I use?', lead: 'Short answer: Ruff for both linting and formatting, plus Pylint if you want deeper checks. Find your situation below.', node: (s, p) => <Chooser items={LINT_CHOICES} note={<>Formatting and linting no longer need four tools. Type checking is a separate job: see the Type checkers page.</>} selected={s} onPick={p} /> },
        { title: 'What Ruff replaced', lead: 'Ruff reimplemented the classic Python lint and format stack in Rust, behind one command.', node: (s, p) => <Replaced selected={s} onPick={p} /> },
      ]}
    />
  )
}

// ---------- Type checkers ----------
const TYPE_CHOICES: Choice[] = [
  { when: 'you use VS Code', pick: ['pyright'], label: 'Pyright, through Pylance', why: 'Already built into the Python extension; fast, with good inference for unannotated code.', main: true },
  { when: 'you use another editor (Neovim, Zed, Helix, Sublime)', pick: ['basedpyright'], label: 'basedpyright', why: 'Pyright plus the Pylance-only editor features, open source and installable from PyPI.' },
  { when: 'your CI already runs mypy, or you use its plugins (Django, SQLAlchemy)', pick: ['mypy', 'zuban'], label: 'Keep mypy, or try Zuban', why: 'mypy’s plugin ecosystem has no equivalent elsewhere; Zuban has a mypy-compatible mode that runs much faster.' },
  { when: 'your codebase is huge and checks are slow', pick: ['pyrefly'], label: 'Pyrefly', why: 'Rust, stable since 1.0 in May 2026, and runs on Instagram’s 20-million-line codebase.' },
  { when: 'you want the fastest checker, or you’re already on Ruff and uv', pick: ['ty'], label: 'ty', why: 'Stable since 1.0 (December 2026) and fastest in Astral’s benchmarks, with Pydantic, Django and pytest support built in. A baseline file lets CI fail only on new errors while you migrate.' },
  { when: 'you used Pyre', pick: ['pyre-check', 'pyrefly'], label: 'Move to Pyrefly', why: 'Pyre was archived in June 2026; Pyrefly is its successor from the same team.' },
]
const GENS = [
  { lang: 'Python', note: 'the reference, since 2012' },
  { lang: 'TypeScript', note: 'fast enough for editors' },
  { lang: 'OCaml', note: 'Meta’s first attempt' },
  { lang: 'Rust', note: 'the 2025 wave' },
]
function Generations(p: Pick) {
  const all = inCat('py-type-checker')
  return (
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
      {GENS.map((g) => {
        const ids = all.filter((t) => t.lang === g.lang).sort((a, b) => a.year - b.year)
        return (
          <div key={g.lang} className="rounded-lg bg-surface p-3 ring-1 ring-white/10">
            <p className="text-sm font-medium text-ink">Written in {g.lang}</p>
            <p className="mb-2.5 text-xs text-muted">{g.note}</p>
            <Chips ids={ids.map((t) => t.id)} {...p} />
            <p className="mt-2 text-xs text-muted">{ids.map((t) => `${t.name} ${t.year}${t.archived ? ' (archived)' : ''}`).join(' · ')}</p>
          </div>
        )
      })}
    </div>
  )
}

export function PyTypesPage() {
  return (
    <ToolsPage
      cats={['py-type-checker']}
      first="pyright"
      concepts={[
        { title: 'Which one should I use?', lead: 'Short answer: Pyright (or basedpyright outside VS Code) or ty in the editor, ty or Pyrefly when speed matters, and keep mypy in CI if it already works. Find your situation below.', node: (s, p) => <Chooser items={TYPE_CHOICES} note={<>Checkers disagree on edge cases, so pick one for CI and use the same one in the editor where you can. All of them read the same type hints; none of them change how the code runs.</>} selected={s} onPick={p} /> },
        { title: 'Four generations', lead: 'Each wave of type checkers was rewritten in a faster language, mostly to make editor feedback instant on large codebases. The Rust wave reached stable releases in 2026: Pyrefly 1.0 in May, ty 1.0 in December.', node: (s, p) => <Generations selected={s} onPick={p} /> },
      ]}
      timelineNote="ty’s stars are on its issue tracker; its code lives in the Ruff repository."
    />
  )
}
