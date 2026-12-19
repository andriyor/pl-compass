import type { ReactNode } from 'react'
import AGENTS from './agent-clis/agentclis.json' with { type: 'json' }
import { API_CLIENTS } from './api-clients/apiclients.ts'
import BROWSERS from './browsers/browsers.json' with { type: 'json' }
import FILE_MANAGERS from './file-managers/filemanagers.json' with { type: 'json' }
import { FRAMEWORKS } from './frameworks/frameworks.ts'
import { FRONTS } from './frontend/frontends.ts'
import { GUIS } from './gui/guis.ts'
import { ORMS } from './orms/orms.ts'
import { QUEUES } from './queues/queues.ts'
import { TOOLS as OBS_TOOLS } from './observability/tools.ts'
import { PLATFORMS as FAAS } from './serverless/platforms.ts'
import { PMS } from './packages/packages.ts'
import FINANCE_APPS from './setup/financeapps.json' with { type: 'json' }

// The headline and lead above each tab. Its keys are the tab ids, which also live in the URL hash.
export const HEROES = {
  home: {
    title: <>Choose each layer of a stack by the <span className="text-gc">job</span>.</>,
    lead: <>Visual guides for picking languages, tooling, frameworks, databases and the apps around the work, and the setup I ended up with.</>,
  },
  languages: {
    title: (
      <>
        Pick the language by the <span className="text-gc">job</span>,
        <br />
        not by the <span className="text-manual">hype</span>.
      </>
    ),
    lead: <>Nineteen languages on one map: how fast they run, how hard they are to learn, how they manage memory and what they are good for. Answer seven questions to see which one fits.</>,
  },
  frontend: {
    title: <>Re-render, <span className="text-gc">compile</span>, or send <span className="text-manual">HTML</span>?</>,
    lead: <>{FRONTS.length} front-end libraries, frameworks and meta-frameworks: what builds on what, how each updates the page, and what comes in the box.</>,
  },
  gui: {
    title: <>Borrow a <span className="text-gc">browser</span>, or draw it <span className="text-manual">yourself</span>?</>,
    lead: <>{GUIS.length} desktop, mobile, embedded and terminal UI libraries across {new Set(GUIS.map((g) => g.lang)).size} languages: how they draw, and where they run.</>,
  },
  runtimes: {
    title: <>Where your <span className="text-gc">JavaScript</span> actually runs.</>,
    lead: <>Runtimes, TypeScript runners and Node version managers: the engine under each, how TypeScript gets run, and how versions switch.</>,
  },
  'js-modules': {
    title: <>Eleven ways to <span className="text-gc">import</span>, two module <span className="text-manual">systems</span>.</>,
    lead: <>Named, default, namespace, dynamic, JSON and the rest, what each gives you back, how ES modules differ from CommonJS, and how Node decides which one a file is.</>,
  },
  build: {
    title: <>From <span className="text-gc">source</span> to <span className="text-manual">bundle</span>.</>,
    lead: <>Bundlers, compilers and parsers: which step each does, what it is built on, and how much is now native.</>,
  },
  quality: {
    title: <>Lint, format, <span className="text-gc">check types</span>.</>,
    lead: <>Linters, formatters and type checkers, from ESLint and Prettier to the Rust toolchains replacing them.</>,
  },
  testing: {
    title: <>Runner, assertions, <span className="text-gc">mocks</span>.</>,
    lead: <>Test runners and libraries: what each includes and where it runs.</>,
  },
  packages: {
    title: <>Same <span className="text-gc">package.json</span>, very different <span className="text-manual">node_modules</span>.</>,
    lead: <>{PMS.length} JavaScript package managers: how they lay dependencies out on disk, what they include for monorepos, and how they rank.</>,
  },
  'py-packaging': {
    title: <>One tool where there used to be <span className="text-gc">five</span>.</>,
    lead: <>Python package managers and version managers: what each one replaces, and which to pick for an app, a library or a data-science stack.</>,
  },
  'py-imports': {
    title: <><span className="text-gc">import</span> looks on sys.path, not next to the <span className="text-manual">file</span>.</>,
    lead: <>Every way to import in Python, how Python finds a module, why the same import works with python -m and fails as a script, and how it all differs from JavaScript.</>,
  },
  'py-quality': {
    title: <>Lint and format, <span className="text-gc">mostly in one</span>.</>,
    lead: <>Python linters and formatters, from Pylint, Flake8 and Black to Ruff, which now does the work of most of them.</>,
  },
  'py-types': {
    title: <>Same type hints, <span className="text-manual">different</span> checkers.</>,
    lead: <>Python type checkers from mypy to the Rust wave that went stable in 2026: which to run in the editor, which in CI, and how far each has matured.</>,
  },
  editors: {
    title: <>The editor is where you <span className="text-gc">live</span>.</>,
    lead: <>Code editors and IDEs ranked for everyday TypeScript and Markdown work: how each is built, which to pick, and how VS Code, Zed and WebStorm compare on the details.</>,
  },
  terminals: {
    title: <>Same shell, a different <span className="text-gc">window</span>.</>,
    lead: <>Terminal emulators ranked for macOS, which to pick on each OS, and the handful of engines nearly all of them are built on.</>,
  },
  browsers: {
    title: <>Keep the tabs, <span className="text-gc">not the memory</span>.</>,
    lead: <>{BROWSERS.length} browsers ranked for my daily use, the engines under them, their tab features, and what hundreds of tabs really cost after a restart.</>,
  },
  'agent-clis': {
    title: <>An <span className="text-gc">agent</span> in the terminal.</>,
    lead: <>{AGENTS.length} coding agents that run in the terminal, ranked for my everyday use: which models and subscriptions they take, how far they extend, and the features I compare them on.</>,
  },
  'file-managers': {
    title: <>Two panes, one <span className="text-gc">keyboard</span>.</>,
    lead: <>{FILE_MANAGERS.length} desktop file managers ranked for my Mac: native first, then dual pane, SFTP, archives as folders and folder sizes.</>,
  },
  'api-clients': {
    title: <>Send a request, keep it in <span className="text-gc">git</span>.</>,
    lead: <>{API_CLIENTS.length} API clients ranked by features and by how modern they are: which keep requests as plain files, which need an account, and how well an AI agent can drive them.</>,
  },
  setup: {
    title: <>What’s actually <span className="text-gc">on my Mac</span>.</>,
    lead: (
      <>
        The other tabs are about choosing; this one is what I chose and use day to day, most of it installed from my{' '}
        <a href="https://github.com/andriyor/environment/blob/master/mac/Brewfile" target="_blank" rel="noopener noreferrer" className="underline decoration-axis underline-offset-4 hover:decoration-ink-2">Brewfile</a>, and the ones with a guide on this site link to it.
      </>
    ),
  },
  'setup-obsidian': {
    title: <>My <span className="text-gc">Obsidian</span>, as configured.</>,
    lead: (
      <>
        The theme, plugins and hotkeys behind my notes, journal and tasks, from the{' '}
        <a href="https://github.com/andriyor/environment/tree/master/obsidian" target="_blank" rel="noopener noreferrer" className="underline decoration-axis underline-offset-4 hover:decoration-ink-2">config backup</a>. How Obsidian compares with other note apps is on the <a href="#productivity" className="underline decoration-axis underline-offset-4 hover:decoration-ink-2">Productivity</a> tab.
      </>
    ),
  },
  'setup-homelab': {
    title: <>A <span className="text-gc">Raspberry Pi</span> that runs the house.</>,
    lead: (
      <>
        Home automation, media, DNS blocking, monitoring and my own small apps, all in Docker on one Pi, from the{' '}
        <a href="https://github.com/andriyor/environment/tree/master/raspbery" target="_blank" rel="noopener noreferrer" className="underline decoration-axis underline-offset-4 hover:decoration-ink-2">compose files</a>.
      </>
    ),
  },
  'setup-music': {
    title: <>Same song, different <span className="text-gc">path</span>.</>,
    lead: <>Ways to get music to the Pi’s speaker, raspotify, Music Assistant and AirPlay, and what each hop does to the sound, for a Spotify account in Ukraine.</>,
  },
  'setup-room': {
    title: <>Where the <span className="text-gc">sound</span> lands.</>,
    lead: <>My 3.4 × 4.5 m room in 3D, with the speakers I’m weighing up on stands, so their size and the listening triangle can be judged before buying.</>,
  },
  'setup-ios': {
    title: <>On my <span className="text-gc">iPhone</span>.</>,
    lead: <>A short list on purpose: the app I wrote for my speakers, and Tailscale for reaching the Pi from outside.</>,
  },
  'setup-finance': {
    title: <>Where the <span className="text-gc">money</span> goes.</>,
    lead: <>{FINANCE_APPS.length} budgeting apps I tried or looked at, ranked for one job: pulling my monobank transactions in automatically, on the iPhone and the web.</>,
  },
  productivity: {
    title: <>The best tool is the one <span className="text-notes">you’ll still use</span> next month.</>,
    lead: <>Pick tools for the jobs you actually need, <b className="text-notes">notes</b>, <b className="text-tasks">tasks</b> and <b className="text-habits">habits</b>, by how you work, not by feature lists. <b className="text-time">Time tracking is optional</b>: use it when you have a clear reason, like billing or estimating.</>,
  },
  databases: {
    title: (
      <>
        Run the business with <span className="text-pg">OLTP</span>.
        <br />
        Understand it with <span className="text-ch">OLAP</span>.
      </>
    ),
    lead: (
      <>
        When to reach for <b className="text-lite">SQLite</b>, <b className="text-pg">PostgreSQL</b>, <b className="text-ink">MySQL</b>, <b className="text-ink">TimescaleDB</b>,{' '}
        <b className="text-ch">ClickHouse</b>, <b className="text-ink">DuckDB</b> and <b className="text-ink">Cube</b>, explained by how data moves, not by feature lists.
      </>
    ),
  },
  'api-styles': {
    title: <>Ask for a <span className="text-gc">resource</span>, a query, or a <span className="text-manual">function</span>?</>,
    lead: <>REST, GraphQL, gRPC, tRPC, JSON-RPC, SOAP, WebSocket, server-sent events and webhooks: what each one looks like on the wire, what it is good at, and which to pick.</>,
  },
  queues: {
    title: <>Delete it, <span className="text-gc">keep</span> it, or never <span className="text-manual">store</span> it?</>,
    lead: <>Queues, logs and pub/sub: what happens to a message after it is read, how Kafka splits a topic into partitions and survives a broker dying, and {QUEUES.length} tools from my notes side by side.</>,
  },
  observability: {
    title: <>Did it <span className="text-ch">break</span>, and would anyone <span className="text-gc">know</span>?</>,
    lead: <>Metrics, logs and traces: what each one tells you, which alarm actually fires when a service fails, and {OBS_TOOLS.length} tools from CloudWatch to Prometheus side by side.</>,
  },
  serverless: {
    title: <>No server, until a <span className="text-ch">request</span> starts one.</>,
    lead: <>How a function starts cold and stays warm, what can trigger it, when Lambda is cheaper than a server, and {FAAS.length} platforms from Lambda to Knative side by side.</>,
  },
  orms: {
    title: <>How far from <span className="text-gc">SQL</span> do you want to be?</>,
    lead: <>{ORMS.length} ORMs, query builders and SQL tools across {new Set(ORMS.map((o) => o.lang)).size} languages: how much SQL you write, how much the types protect you, and which databases they reach.</>,
  },
  frameworks: {
    title: <>Same language, <span className="text-gc">different</span> frameworks.</>,
    lead: <>{FRAMEWORKS.length} web frameworks across {new Set(FRAMEWORKS.map((f) => f.lang)).size} languages: what each one is built on, and what it includes out of the box.</>,
  },
} satisfies Record<string, { title: ReactNode; lead: ReactNode }>

export type Tab = keyof typeof HEROES
export const isTab = (t: string): t is Tab => Object.hasOwn(HEROES, t)
