import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import { ErrorBoundary } from './components/ErrorBoundary.tsx'
import { siGithub } from 'simple-icons'
import { TREE } from './frameworks/frameworks.ts'
import type { LangId } from './languages/languages.ts'
import { Hero } from './components/Section.tsx'
import { CommandPalette } from './CommandPalette.tsx'
import { parseHash } from './hash.ts'
import { HEROES, isTab, type Tab } from './heroes.tsx'
import { SiteNav, SubNav } from './SiteNav.tsx'

// Every tab loads on demand, so a visit downloads only the page it opens.
const py = (name: 'PyPackagingPage' | 'PyQualityPage' | 'PyTypesPage') => lazy(() => import('./tools/PyToolPages.tsx').then((m) => ({ default: m[name] })))
const PyPackagingPage = py('PyPackagingPage')
const PyQualityPage = py('PyQualityPage')
const PyTypesPage = py('PyTypesPage')
const TerminalsPage = lazy(() => import('./terminals/TerminalsPage.tsx').then((m) => ({ default: m.TerminalsPage })))
const BrowsersPage = lazy(() => import('./browsers/BrowsersPage.tsx').then((m) => ({ default: m.BrowsersPage })))
const EditorsPage = lazy(() => import('./editors/EditorsPage.tsx').then((m) => ({ default: m.EditorsPage })))
const SetupPage = lazy(() => import('./setup/SetupPage.tsx').then((m) => ({ default: m.SetupPage })))
const ObsidianSetupPage = lazy(() => import('./setup/SetupPage.tsx').then((m) => ({ default: m.ObsidianSetupPage })))
const FileManagersPage = lazy(() => import('./file-managers/FileManagersPage.tsx').then((m) => ({ default: m.FileManagersPage })))
const ApiClientsPage = lazy(() => import('./api-clients/ApiClientsPage.tsx').then((m) => ({ default: m.ApiClientsPage })))
const HomePage = lazy(() => import('./HomePage.tsx').then((m) => ({ default: m.HomePage })))
const IosSetupPage = lazy(() => import('./setup/SetupPage.tsx').then((m) => ({ default: m.IosSetupPage })))
const AgentClisPage = lazy(() => import('./agent-clis/AgentClisPage.tsx').then((m) => ({ default: m.AgentClisPage })))
const FinancePage = lazy(() => import('./setup/FinancePage.tsx').then((m) => ({ default: m.FinancePage })))
const MusicPage = lazy(() => import('./setup/MusicPage.tsx').then((m) => ({ default: m.MusicPage })))
const HomelabPage = lazy(() => import('./setup/SetupPage.tsx').then((m) => ({ default: m.HomelabPage })))
const RoomPage = lazy(() => import('./room/RoomPage.tsx').then((m) => ({ default: m.RoomPage })))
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
const ApiStylesPage = lazy(() => import('./api-styles/ApiStylesPage.tsx').then((m) => ({ default: m.ApiStylesPage })))
const PyImportsPage = lazy(() => import('./py-imports/PyImportsPage.tsx').then((m) => ({ default: m.PyImportsPage })))
const ModulesPage = lazy(() => import('./js-modules/ModulesPage.tsx').then((m) => ({ default: m.ModulesPage })))
const PackagesPage = lazy(() => import('./packages/PackagesPage.tsx').then((m) => ({ default: m.PackagesPage })))
const LanguagesPage = lazy(() => import('./languages/LanguagesPage.tsx').then((m) => ({ default: m.LanguagesPage })))
const QueuesPage = lazy(() => import('./queues/QueuesPage.tsx').then((m) => ({ default: m.QueuesPage })))
const ServerlessPage = lazy(() => import('./serverless/ServerlessPage.tsx').then((m) => ({ default: m.ServerlessPage })))
const ObservabilityPage = lazy(() => import('./observability/ObservabilityPage.tsx').then((m) => ({ default: m.ObservabilityPage })))
const OrmsPage = lazy(() => import('./orms/OrmsPage.tsx').then((m) => ({ default: m.OrmsPage })))

export default function App() {
  // The tab lives in the URL hash (#frameworks, #terminals/some-section) so it can be linked to.
  const fromHash = (): Tab => {
    const { tab } = parseHash()
    return isTab(tab) ? tab : 'home'
  }
  const [tab, setTab] = useState<Tab>(fromHash)
  // One ecosystem filter shared by the Frameworks and ORMs tabs, so links between them land filtered.
  const [group, setGroup] = useState('All')
  useEffect(() => {
    const onHash = () => {
      setTab(fromHash())
      // Same tab, other section: the page doesn't remount, so scroll here.
      const { section } = parseHash()
      if (section) document.getElementById(section)?.scrollIntoView()
    }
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

  const pages: Record<Tab, ReactNode> = {
    home: <HomePage go={(t) => go(t as Tab)} />,
    frameworks: <FrameworksPage group={group} onGroup={setGroup} onOrms={ormsFor} />,
    frontend: <FrontendPage />,
    gui: <GuiPage group={group} onGroup={setGroup} />,
    runtimes: <RuntimesPage />,
    'js-modules': <ModulesPage />,
    build: <BuildPage />,
    quality: <QualityPage />,
    testing: <TestingPage />,
    packages: <PackagesPage />,
    'py-packaging': <PyPackagingPage />,
    'py-quality': <PyQualityPage />,
    'py-types': <PyTypesPage />,
    'py-imports': <PyImportsPage />,
    editors: <EditorsPage />,
    terminals: <TerminalsPage />,
    browsers: <BrowsersPage />,
    'agent-clis': <AgentClisPage />,
    'file-managers': <FileManagersPage />,
    'api-clients': <ApiClientsPage />,
    productivity: <ProductivityPage />,
    setup: <SetupPage />,
    'setup-obsidian': <ObsidianSetupPage />,
    'setup-homelab': <HomelabPage />,
    'setup-music': <MusicPage />,
    'setup-room': <RoomPage />,
    'setup-ios': <IosSetupPage />,
    'setup-finance': <FinancePage />,
    databases: <DatabasesPage />,
    'api-styles': <ApiStylesPage />,
    queues: <QueuesPage />,
    observability: <ObservabilityPage />,
    serverless: <ServerlessPage />,
    orms: <OrmsPage group={group} onGroup={setGroup} onFrameworks={frameworksFor} />,
    languages: <LanguagesPage onFrameworks={frameworksFor} />,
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
          <div className="flex items-center gap-4">
            <CommandPalette go={(t) => go(t as Tab)} />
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
        </div>
        <SubNav tab={tab} go={(t) => go(t as Tab)} />
        <Hero {...HEROES[tab]} />
      </header>

      {/* Keyed by tab, so moving to another tab clears a crashed page. */}
      <ErrorBoundary key={tab} what="This page">
        <Suspense fallback={<p className="py-14 text-sm text-muted">Loading…</p>}>
          {pages[tab]}
        </Suspense>
      </ErrorBoundary>
    </main>
  )
}
