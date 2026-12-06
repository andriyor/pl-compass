import { lazy, Suspense, useEffect, useState } from 'react'
import { siGithub } from 'simple-icons'
import { FRAMEWORKS, TREE } from './frameworks/frameworks.ts'
import { FRONTS } from './frontend/frontends.ts'
import { API_CLIENTS } from './api-clients/apiclients.ts'
import FILE_MANAGERS from './file-managers/filemanagers.json' with { type: 'json' }
import { GUIS } from './gui/guis.ts'
import { ORMS } from './orms/orms.ts'
import { PMS } from './packages/packages.ts'
import { LangIcon } from './components/LangIcon.tsx'
import { Group, Section } from './components/Section.tsx'
import { SiteNav, SubNav } from './SiteNav.tsx'
import { LANG_IDS, LANGS, type LangId } from './languages/languages.ts'
import { markerFor, recommend, type Answers } from './languages/recommend.ts'
import { Chooser } from './languages/sections/Chooser.tsx'
import { Concurrency } from './languages/sections/Concurrency.tsx'
import { ErrorHandling } from './languages/sections/ErrorHandling.tsx'
import { Execution } from './languages/sections/Execution.tsx'
import { FitMatrix } from './languages/sections/FitMatrix.tsx'
import { LangMap } from './languages/sections/LangMap.tsx'
import { MemoryChart } from './languages/sections/MemoryChart.tsx'
import { MemoryModels } from './languages/sections/MemoryModels.tsx'
import { Paradigms } from './languages/sections/Paradigms.tsx'
import { Timeline } from './languages/sections/Timeline.tsx'
import { Traits } from './languages/sections/Traits.tsx'
import { TypeInference } from './languages/sections/TypeInference.tsx'
import { TypeSafety } from './languages/sections/TypeSafety.tsx'

// The extra tabs load on demand, so the Languages tab doesn't download their code.
const py = (name: 'PyPackagingPage' | 'PyQualityPage' | 'PyTypesPage') => lazy(() => import('./tools/PyToolPages.tsx').then((m) => ({ default: m[name] })))
const PyPackagingPage = py('PyPackagingPage')
const PyQualityPage = py('PyQualityPage')
const PyTypesPage = py('PyTypesPage')
const TerminalsPage = lazy(() => import('./terminals/TerminalsPage.tsx').then((m) => ({ default: m.TerminalsPage })))
const EditorsPage = lazy(() => import('./editors/EditorsPage.tsx').then((m) => ({ default: m.EditorsPage })))
const SetupPage = lazy(() => import('./setup/SetupPage.tsx').then((m) => ({ default: m.SetupPage })))
const ObsidianSetupPage = lazy(() => import('./setup/SetupPage.tsx').then((m) => ({ default: m.ObsidianSetupPage })))
const FileManagersPage = lazy(() => import('./file-managers/FileManagersPage.tsx').then((m) => ({ default: m.FileManagersPage })))
const ApiClientsPage = lazy(() => import('./api-clients/ApiClientsPage.tsx').then((m) => ({ default: m.ApiClientsPage })))
const HomePage = lazy(() => import('./HomePage.tsx').then((m) => ({ default: m.HomePage })))
const IosSetupPage = lazy(() => import('./setup/SetupPage.tsx').then((m) => ({ default: m.IosSetupPage })))
const MusicPage = lazy(() => import('./setup/MusicPage.tsx').then((m) => ({ default: m.MusicPage })))
const HomelabPage = lazy(() => import('./setup/SetupPage.tsx').then((m) => ({ default: m.HomelabPage })))
const ProductivityPage = lazy(() => import('./productivity/ProductivityPage.tsx').then((m) => ({ default: m.ProductivityPage })))
const DatabasesPage = lazy(() => import('./db/DatabasesPage.tsx').then((m) => ({ default: m.DatabasesPage })))
const FrameworksPage = lazy(() => import('./frameworks/FrameworksPage.tsx').then((m) => ({ default: m.FrameworksPage })))
const FrontendPage = lazy(() => import('./frontend/FrontendPage.tsx').then((m) => ({ default: m.FrontendPage })))
const GuiPage = lazy(() => import('./gui/GuiPage.tsx').then((m) => ({ default: m.GuiPage })))
const tool = (name: 'RuntimesPage' | 'BuildPage' | 'QualityPage' | 'TestingPage') => lazy(() => import('./tools/JsToolPages.tsx').then((m) => ({ default: m[name] })))
const RuntimesPage = tool('RuntimesPage')
const BuildPage = tool('BuildPage')
const QualityPage = tool('QualityPage')
const TestingPage = tool('TestingPage')
const PackagesPage = lazy(() => import('./packages/PackagesPage.tsx').then((m) => ({ default: m.PackagesPage })))
const OrmsPage = lazy(() => import('./orms/OrmsPage.tsx').then((m) => ({ default: m.OrmsPage })))

const TABS = ['home', 'languages', 'frontend', 'runtimes', 'packages', 'build', 'quality', 'testing', 'py-packaging', 'py-quality', 'py-types', 'frameworks', 'orms', 'databases', 'gui', 'editors', 'terminals', 'api-clients', 'file-managers', 'productivity', 'setup', 'setup-obsidian', 'setup-homelab', 'setup-music', 'setup-ios'] as const
type Tab = (typeof TABS)[number]

export default function App() {
  const [answers, setAnswers] = useState<Answers>({ build: 'back', priority: 'ship', typing: 'any', goal: 'learn', knows: 'js', runtime: 'any', load: 'normal' })
  const [active, setActive] = useState<LangId>('ts')
  const scores = recommend(answers)
  // The tab lives in the URL hash (#frameworks, #orms) so it can be linked to.
  const fromHash = (): Tab => (TABS.includes(location.hash.slice(1) as Tab) ? (location.hash.slice(1) as Tab) : 'home')
  const [tab, setTab] = useState<Tab>(fromHash)
  // One ecosystem filter shared by the Frameworks and ORMs tabs, so links between them land filtered.
  const [group, setGroup] = useState('All')
  useEffect(() => {
    const onHash = () => setTab(fromHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  const go = (t: Tab) => {
    history.replaceState(null, '', t === 'home' ? location.pathname + location.search : `#${t}`)
    setTab(t)
    window.scrollTo({ top: 0 })
  }
  const groupOf = (id: string) => TREE.find((g) => g.langs.includes(id as LangId))?.title ?? 'All'
  const frameworksFor = (id: string) => {
    setGroup(groupOf(id))
    go('frameworks')
  }
  const ormsFor = (id: string) => {
    setGroup(groupOf(id))
    go('orms')
  }

  return (
    <main className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
      <header className="pt-16 pb-12">
        <div className="flex flex-wrap items-start justify-between gap-3 text-sm font-medium tracking-wide text-muted sm:items-center">
          {/* On phones the name sits above the nav, so the nav and its menus start at the page margin. */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
            <a href="./" onClick={(e) => { e.preventDefault(); go('home') }} className="hover:text-ink" aria-current={tab === 'home' ? 'page' : undefined}>STACK COMPASS</a>
            <SiteNav tab={tab} go={(t) => go(t as Tab)} />
          </div>
          <a
            href="https://github.com/andriyor/pl-compass"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 hover:text-ink"
          >
            <svg viewBox="0 0 24 24" width={18} height={18} fill="currentColor" aria-hidden="true">
              <path d={siGithub.path} />
            </svg>
            GitHub
            <svg viewBox="0 0 24 24" width={14} height={14} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            </svg>
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </div>
        <SubNav tab={tab} go={(t) => go(t as Tab)} />
        {tab === 'home' ? (
          <>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
              Choose each layer of a stack by the <span className="text-gc">job</span>.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-ink-2">
              Visual guides for picking languages, tooling, frameworks, databases and the apps around the work, and the setup I ended up with.
            </p>
          </>
        ) : tab === 'languages' ? (
          <>
        <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
              Pick the language by the <span className="text-gc">job</span>,
              <br />
              not by the <span className="text-manual">hype</span>.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-ink-2">
              Nineteen languages on one map: how fast they run, how hard they are to learn, how they manage memory and what they are good for. Answer seven questions to see which one fits.
            </p>
            <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-3 text-sm text-muted">
              {LANG_IDS.map((id) => (
                <li key={id}>
                  <button onClick={() => setActive(id)} className={`flex items-center gap-2 hover:text-ink ${id === active ? 'text-ink' : ''}`}>
                    <LangIcon id={id} size={18} />
                    {LANGS[id].name}
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : tab === 'frontend' ? (
          <>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
              Re-render, <span className="text-gc">compile</span>, or send <span className="text-manual">HTML</span>?
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-ink-2">
              {FRONTS.length} front-end libraries, frameworks and meta-frameworks: what builds on what, how each updates the page, and what comes in the box.
            </p>
          </>
        ) : tab === 'gui' ? (
          <>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
              Borrow a <span className="text-gc">browser</span>, or draw it <span className="text-manual">yourself</span>?
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-ink-2">
              {GUIS.length} desktop, mobile, embedded and terminal UI libraries across {new Set(GUIS.map((g) => g.lang)).size} languages: how they draw, and where they run.
            </p>
          </>
        ) : tab === 'runtimes' ? (
          <>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
              Where your <span className="text-gc">JavaScript</span> actually runs.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-ink-2">
             Runtimes, TypeScript runners and Node version managers: the engine under each, how TypeScript gets run, and how versions switch.
            </p>
          </>
        ) : tab === 'build' ? (
          <>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
              From <span className="text-gc">source</span> to <span className="text-manual">bundle</span>.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-ink-2">
             Bundlers, compilers and parsers: which step each does, what it is built on, and how much is now native.
            </p>
          </>
        ) : tab === 'quality' ? (
          <>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
              Lint, format, <span className="text-gc">check types</span>.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-ink-2">
             Linters, formatters and type checkers, from ESLint and Prettier to the Rust toolchains replacing them.
            </p>
          </>
        ) : tab === 'testing' ? (
          <>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
              Runner, assertions, <span className="text-gc">mocks</span>.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-ink-2">
             Test runners and libraries: what each includes and where it runs.
            </p>
          </>
        ) : tab === 'packages' ? (
          <>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
              Same <span className="text-gc">package.json</span>, very different <span className="text-manual">node_modules</span>.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-ink-2">
              {PMS.length} JavaScript package managers: how they lay dependencies out on disk, what they include for monorepos, and how they rank.
            </p>
          </>
        ) : tab === 'py-packaging' ? (
          <>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
              One tool where there used to be <span className="text-gc">five</span>.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-ink-2">
              Python package managers and version managers: what each one replaces, and which to pick for an app, a library or a data-science stack.
            </p>
          </>
        ) : tab === 'py-quality' ? (
          <>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
              Lint and format, <span className="text-gc">mostly in one</span>.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-ink-2">
              Python linters and formatters, from Pylint, Flake8 and Black to Ruff, which now does the work of most of them.
            </p>
          </>
        ) : tab === 'py-types' ? (
          <>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
              Same type hints, <span className="text-manual">different</span> checkers.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-ink-2">
              Python type checkers from mypy to the Rust wave that went stable in 2026: which to run in the editor, which in CI, and how far each has matured.
            </p>
          </>
        ) : tab === 'editors' ? (
          <>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
              The editor is where you <span className="text-gc">live</span>.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-ink-2">
              Code editors and IDEs ranked for everyday TypeScript and Markdown work: how each is built, which to pick, and how VS Code, Zed and WebStorm compare on the details.
            </p>
          </>
        ) : tab === 'terminals' ? (
          <>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
              Same shell, a different <span className="text-gc">window</span>.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-ink-2">
              Terminal emulators ranked for macOS, which to pick on each OS, and the handful of engines nearly all of them are built on.
            </p>
          </>
        ) : tab === 'file-managers' ? (
          <>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
              Two panes, one <span className="text-gc">keyboard</span>.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-ink-2">
              {FILE_MANAGERS.length} desktop file managers ranked for my Mac: native first, then dual pane, SFTP, archives as folders and folder sizes.
            </p>
          </>
        ) : tab === 'api-clients' ? (
          <>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
              Send a request, keep it in <span className="text-gc">git</span>.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-ink-2">
              {API_CLIENTS.length} API clients ranked by features and by how modern they are: which keep requests as plain files, which need an account, and how well an AI agent can drive them.
            </p>
          </>
        ) : tab === 'setup' ? (
          <>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
              What’s actually <span className="text-gc">on my Mac</span>.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-ink-2">
              The other tabs are about choosing; this one is what I chose and use day to day, most of it installed from my{' '}
              <a href="https://github.com/andriyor/environment/blob/master/mac/Brewfile" target="_blank" rel="noopener noreferrer" className="underline decoration-axis underline-offset-4 hover:decoration-ink-2">Brewfile</a>, and the ones with a guide on this site link to it.
            </p>
          </>
        ) : tab === 'setup-obsidian' ? (
          <>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
              My <span className="text-gc">Obsidian</span>, as configured.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-ink-2">
              The theme, plugins and hotkeys behind my notes, journal and tasks, from the{' '}
              <a href="https://github.com/andriyor/environment/tree/master/obsidian" target="_blank" rel="noopener noreferrer" className="underline decoration-axis underline-offset-4 hover:decoration-ink-2">config backup</a>. How Obsidian compares with other note apps is on the <a href="#productivity" className="underline decoration-axis underline-offset-4 hover:decoration-ink-2">Productivity</a> tab.
            </p>
          </>
        ) : tab === 'setup-homelab' ? (
          <>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
              A <span className="text-gc">Raspberry Pi</span> that runs the house.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-ink-2">
              Home automation, media, DNS blocking, monitoring and my own small apps, all in Docker on one Pi, from the{' '}
              <a href="https://github.com/andriyor/environment/tree/master/raspbery" target="_blank" rel="noopener noreferrer" className="underline decoration-axis underline-offset-4 hover:decoration-ink-2">compose files</a>.
            </p>
          </>
        ) : tab === 'setup-music' ? (
          <>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
              Same song, different <span className="text-gc">path</span>.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-ink-2">
              Ways to get music to the Pi’s speaker, raspotify, Music Assistant and AirPlay, and what each hop does to the sound, for a Spotify account in Ukraine.
            </p>
          </>
        ) : tab === 'setup-ios' ? (
          <>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
              On my <span className="text-gc">iPhone</span>.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-ink-2">
              A short list on purpose: the app I wrote for my speakers, and Tailscale for reaching the Pi from outside.
            </p>
          </>
        ) : tab === 'productivity' ? (
          <>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
              The best tool is the one <span className="text-notes">you’ll still use</span> next month.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-ink-2">
              Pick tools for the jobs you actually need, <b className="text-notes">notes</b>, <b className="text-tasks">tasks</b> and <b className="text-habits">habits</b>, by how you work, not by feature lists. <b className="text-time">Time tracking is optional</b>: use it when you have a clear reason, like billing or estimating.
            </p>
          </>
        ) : tab === 'databases' ? (
          <>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
              Run the business with <span className="text-pg">OLTP</span>.
              <br />
              Understand it with <span className="text-ch">OLAP</span>.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-ink-2">
              When to reach for <b className="text-lite">SQLite</b>, <b className="text-pg">PostgreSQL</b>, <b className="text-ink">MySQL</b>, <b className="text-ink">TimescaleDB</b>,{' '}
              <b className="text-ch">ClickHouse</b>, <b className="text-ink">DuckDB</b> and <b className="text-ink">Cube</b>, explained by how data moves, not by feature lists.
            </p>
          </>
        ) : tab === 'orms' ? (
          <>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
              How far from <span className="text-gc">SQL</span> do you want to be?
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-ink-2">
              {ORMS.length} ORMs, query builders and SQL tools across {new Set(ORMS.map((o) => o.lang)).size} languages: how much SQL you write, how much the types protect you, and which databases they reach.
            </p>
          </>
        ) : (
          <>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
              Same language, <span className="text-gc">different</span> frameworks.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-ink-2">
              {FRAMEWORKS.length} web frameworks across {new Set(FRAMEWORKS.map((f) => f.lang)).size} languages: what each one is built on, and what it includes out of the box.
            </p>
          </>
        )}
      </header>

      <Suspense fallback={<p className="py-14 text-sm text-muted">Loading…</p>}>
      {tab === 'home' ? (
        <HomePage go={(t) => go(t as Tab)} />
      ) : tab === 'frameworks' ? (
        <FrameworksPage group={group} onGroup={setGroup} onOrms={ormsFor} />
      ) : tab === 'frontend' ? (
        <FrontendPage />
      ) : tab === 'gui' ? (
        <GuiPage group={group} onGroup={setGroup} />
      ) : tab === 'runtimes' ? (
        <RuntimesPage />
      ) : tab === 'build' ? (
        <BuildPage />
      ) : tab === 'quality' ? (
        <QualityPage />
      ) : tab === 'testing' ? (
        <TestingPage />
      ) : tab === 'packages' ? (
        <PackagesPage />
      ) : tab === 'py-packaging' ? (
        <PyPackagingPage />
      ) : tab === 'py-quality' ? (
        <PyQualityPage />
      ) : tab === 'py-types' ? (
        <PyTypesPage />
      ) : tab === 'editors' ? (
        <EditorsPage />
      ) : tab === 'terminals' ? (
        <TerminalsPage />
      ) : tab === 'file-managers' ? (
        <FileManagersPage />
      ) : tab === 'api-clients' ? (
        <ApiClientsPage />
      ) : tab === 'productivity' ? (
        <ProductivityPage />
      ) : tab === 'setup' ? (
        <SetupPage />
      ) : tab === 'setup-obsidian' ? (
        <ObsidianSetupPage />
      ) : tab === 'setup-homelab' ? (
        <HomelabPage />
      ) : tab === 'setup-music' ? (
        <MusicPage />
      ) : tab === 'setup-ios' ? (
        <IosSetupPage />
      ) : tab === 'databases' ? (
        <DatabasesPage />
      ) : tab === 'orms' ? (
        <OrmsPage group={group} onGroup={setGroup} onFrameworks={frameworksFor} />
      ) : (
        <>
          <Group title="Choose a language" />

          <Section n="01" title="The map" lead="Runtime speed left to right, ease of learning bottom to top. Colour is how the language manages memory, the trade-off behind most of the spread.">
            <LangMap marker={markerFor(scores)} active={active} onActive={setActive} />
          </Section>

          <Section n="02" title="Which one for me?" lead="Answer seven questions. The “you” ring on the map above moves to where your best matches sit.">
            <Chooser answers={answers} scores={scores} onChange={setAnswers} onPick={setActive} onFrameworks={frameworksFor} />
          </Section>

          <Section n="03" title="What each one is for" lead="Where each language is a natural choice. Hover a row to show it on the map.">
            <FitMatrix domain={answers.build} active={active} onActive={setActive} />
          </Section>

          <Group title="Understand the concepts" />

          <Section n="04" title="Paradigms" lead="Three ways to organise the same code: as steps, as objects, or as functions over values. Watch one small task solved each way, then see where each language sits between them.">
            <Paradigms active={active} onActive={setActive} />
          </Section>

          <Section n="05" title="Interpreter, JIT, AOT" lead="How source code becomes something the CPU runs, and when that happens: before you ship or while the program runs. The map’s speed axis follows from this.">
            <Execution active={active} onActive={setActive} />
          </Section>

          <Section n="06" title="Type safety" lead="When type errors are caught, and whether the language quietly converts one type into another. The safest corner is static and strong, ideally with null safety on top. Hover a language to see what &quot;1&quot; + 1 does in it.">
            <TypeSafety active={active} onActive={setActive} />
          </Section>

          <Section n="07" title="Type inference" lead="How much of the typing the compiler does for you. Step through each example to watch types appear as the checker works them out, and see which code they were deduced from.">
            <TypeInference active={active} onActive={setActive} />
          </Section>

          <Section n="08" title="Error handling" lead="Four ways a failure deep in the code reaches the place that can deal with it. Pick a model to watch the error travel up the call stack.">
            <ErrorHandling active={active} onActive={setActive} />
          </Section>

          <Section n="09" title="Memory management" lead="Who frees memory, and when. Step through the same few lines under each model to see references come and go, and what goes wrong when it fails.">
            <MemoryModels active={active} onActive={setActive} />
          </Section>

          <Section n="10" title="Concurrency" lead="Four ways to keep many tasks going at once. The same three tasks run under each model; watch which thread runs what, and what happens while a task waits on I/O.">
            <Concurrency active={active} onActive={setActive} />
          </Section>

          <Section n="11" title="Memory at scale" lead="How much memory a runtime needs to keep many concurrent tasks waiting, from one to a million. A cheap task means a server can hold more open connections. Lines are hand-picked default runtimes; colour is the memory model.">
            <MemoryChart active={active} onActive={setActive} />
          </Section>

          <Group title="Reference" />

          <Section n="12" title="Traits side by side" lead="Everything above in one table: memory, types, how code runs, concurrency, errors, null safety and packages. These are the columns of the old Airtable comparison.">
            <Traits active={active} onActive={setActive} />
          </Section>

          <Section n="13" title="Age and attention" lead="When each language first shipped against the stars on its main repo. Old languages keep their code in mailing lists and mirrors, so stars favour the young.">
            <Timeline active={active} onActive={setActive} />
          </Section>
        </>
      )}
      </Suspense>
    </main>
  )
}
