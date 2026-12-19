import { Wrench } from 'lucide-react'
import { siActualbudget, siClaudecode, siFireflyiii, siGooglegemini, siOpencode, siBruno, siClickhouse, siHoppscotch, siObsidian, siPostgresql, siPostman, siRedis, siSqlite, siThings, siTodoist, siYaak } from 'simple-icons'
import { BrandIcon } from './components/BrandIcon.tsx'
import { LangIcon } from './components/LangIcon.tsx'
import type { LangId } from './languages/languages.ts'
import { Section } from './components/Section.tsx'
import { TREE, type Node } from './nav.ts'

// A few logos per card (symbols, not wordmarks, which shrink to nothing at this size): a LOGOS key, a language, or a logo given directly (Simple Icons or an image in public/).
type Logo = string | { lang: LangId } | { path: string; color: string } | { img: string }
const si = (i: { path: string; hex: string }) => ({ path: i.path, color: `#${i.hex}` })
const ICONS: Record<string, Logo[]> = {
  languages: [{ lang: 'ts' }, { lang: 'python' }, { lang: 'rust' }, { lang: 'swift' }],
  frontend: ['react', 'vue', 'svelte', 'solid'],
  runtimes: ['js-node', 'deno', 'bun'],
  'js-modules': [{ lang: 'js' }, { lang: 'ts' }],
  packages: ['npm', 'pnpm', 'yarn', 'bun-install'],
  build: ['vite', 'esbuild', 'rolldown', 'swc'],
  quality: ['eslint', 'prettier', 'biome', 'oxlint'],
  testing: ['vitest', 'jest', 'mocha'],
  'py-packaging': ['uv', 'poetry', 'pdm', 'pip'],
  'py-quality': ['ruff'],
  'py-imports': [{ lang: 'python' }],
  'py-types': ['ty', 'pyrefly'],
  frameworks: ['nest', 'fastapi', 'spring-boot', 'rails'],
  orms: ['prisma', 'drizzle', 'typeorm', 'hibernate'],
  'api-styles': ['graphql', 'openapi', 'trpc'],
  queues: ['mq-kafka', 'mq-rabbitmq', 'mq-nats', 'mq-redis'],
  serverless: ['faas-aws-lambda', 'faas-cloudflare-workers', 'faas-cloud-run', 'faas-vercel-functions'],
  observability: ['obs-prometheus', 'obs-grafana', 'obs-datadog', 'obs-opentelemetry'],
  databases: [si(siSqlite), si(siPostgresql), si(siRedis), si(siClickhouse)],
  gui: ['flutter', 'electron', 'tauri', 'qt'],
  editors: ['ed-zed', 'ed-vscode', 'ed-jetbrains-webstorm', 'ed-sublime'],
  terminals: ['tm-rex', 'tm-ghostty', 'tm-iterm2', 'tm-kitty'],
  browsers: ['br-edge', 'br-chrome', 'br-firefox', 'br-safari'],
  'agent-clis': [si(siClaudecode), { img: 'logos/agent-cli/codex.png' }, { path: siOpencode.path, color: '#f0efec' }, si(siGooglegemini)],
  'api-clients': [si(siBruno), si(siYaak), si(siPostman), { path: siHoppscotch.path, color: '#f0efec' }],
  'file-managers': ['fm-commander-one', 'fm-forklift', 'fm-octal', 'fm-finder'],
  productivity: [si(siObsidian), si(siTodoist), si(siThings)],
  setup: [{ img: 'logos/setup/zed.png' }, { img: 'logos/rex.png' }, { img: 'logos/setup/raycast.png' }],
  'setup-obsidian': [{ img: 'logos/setup/obsidian.png' }],
  'setup-homelab': [{ img: 'logos/homelab/homeassistant.png' }, { img: 'logos/homelab/jellyfin.png' }, { img: 'logos/homelab/adguardhome.png' }],
  'setup-music': [{ img: 'logos/homelab/jellyfin.png' }],
  'setup-finance': [si(siActualbudget), si(siFireflyiii)],
  'setup-ios': [{ img: 'logos/ios/klipschcontrol.png' }, { img: 'logos/ios/tailscale.svg' }],
}
// Each logo sits on the same tile, so glyphs and app icons (which carry their own padding) read as one size.
const Icon = ({ l }: { l: Logo }) => (
  <span className="grid size-7 place-items-center rounded-md bg-raised ring-1 ring-white/10">
    {typeof l === 'string' ? <BrandIcon id={l} name={l} size={18} /> : 'lang' in l ? <LangIcon id={l.lang} size={18} /> : <BrandIcon id="" name="" size={'img' in l ? 22 : 18} logo={l} />}
  </span>
)

// One line per page; the cards follow the nav tree, so a new tab only needs a line here.
const BLURB: Record<string, string> = {
  languages: 'Nineteen languages on one map: speed, learning curve, memory model and what each is for.',
  frontend: 'Front-end libraries and meta-frameworks: what builds on what and how each updates the page.',
  runtimes: 'Node, Deno and Bun, TypeScript runners and version managers.',
  'js-modules': 'Every way to import in JavaScript, ES modules against CommonJS, and how Node picks between them.',
  packages: 'npm, pnpm, Yarn and Bun: how dependencies land on disk, and monorepo support.',
  build: 'Bundlers, compilers and parsers, and how much of the toolchain is now native.',
  quality: 'Linters and formatters, from ESLint and Prettier to the Rust tools replacing them.',
  testing: 'Test runners and libraries: what each includes and where it runs.',
  'py-packaging': 'Python package and version managers, and which to pick for an app or a library.',
  'py-imports': 'Every way to import, how sys.path finds a module, and why relative imports fail when run as a script.',
  'py-quality': 'From Pylint, Flake8 and Black to Ruff, which now does most of their work.',
  'py-types': 'mypy, Pyright and the Rust-based type checkers: editor, CI and maturity.',
  frameworks: 'Web frameworks across languages: what each is built on and what comes in the box.',
  orms: 'ORMs, query builders and SQL tools: how much SQL you write and how far types protect you.',
  'api-styles': 'REST, GraphQL, gRPC, WebSocket, SSE, webhooks and more: how each looks on the wire and when to pick it.',
  queues: 'Queues, logs and pub/sub: Kafka partitions and replicas, and RabbitMQ, NATS, SQS and the rest compared.',
  serverless: 'Cold starts, triggers, Lambda against an always-on server, and Lambda, Workers, Cloud Run and the rest compared.',
  observability: 'Metrics, logs and traces, which alarm notices a failing service, and CloudWatch, Datadog, Prometheus and the rest compared.',
  databases: 'When to reach for SQLite, PostgreSQL, ClickHouse and friends, and how they fit together.',
  gui: 'Desktop, mobile and terminal UI libraries: how they draw and where they run.',
  editors: 'Code editors ranked for TypeScript and Markdown, and which one fits you.',
  terminals: 'Terminal emulators ranked for macOS, and the engines under them.',
  browsers: 'Browsers ranked for daily use, tab features, and the memory of 200 restored tabs.',
  'agent-clis': 'Claude Code, Codex, OpenCode and the rest: models, subscriptions, hooks, MCP and sandboxing.',
  'api-clients': 'Bruno, Yaak, Postman and the rest: features, plain-file storage and AI agents.',
  'file-managers': 'Dual-pane file managers for the Mac: SFTP, archives and folder sizes.',
  productivity: 'Tools for notes, tasks and habits, with time tracking only when there’s a reason.',
  setup: 'The Mac apps and CLI tools I use every day.',
  'setup-obsidian': 'The theme, plugins and hotkeys behind my notes and journal.',
  'setup-homelab': 'The services a Raspberry Pi runs at home, in Docker.',
  'setup-music': 'raspotify, Music Assistant and AirPlay: what each hop does to the sound.',
  'setup-room': 'My room in 3D, with speakers to compare at their real size.',
  'setup-finance': 'Budgeting apps ranked for automatic monobank import on iPhone and web.',
  'setup-ios': 'The iPhone apps I rely on: one I built, and Tailscale.',
}

// Every page under a node, with the labels between the node and the page (Languages, JavaScript) as its trail.
const leaves = (n: Node, trail: string[] = []): { tab: string; label: string; trail: string[] }[] =>
  n.tab ? [{ tab: n.tab, label: n.label, trail }] : n.children!.flatMap((c) => leaves(c, c.tab ? trail : [...trail, c.label]))

// Pages grouped by their nearest branch (JavaScript, Python, Back end); pages sitting right under the section share `rest`.
const groups = (top: Node, rest: string) => {
  const out = new Map<string, ReturnType<typeof leaves>>()
  for (const l of leaves(top)) {
    const title = l.trail.at(-1) ?? rest
    out.set(title, [...(out.get(title) ?? []), l])
  }
  return [...out]
}

const LEADS: Record<string, string> = {
  Dev: 'The language, its tooling, the back end, the database and the tools you write it in.',
  Productivity: 'The personal tools around the work.',
  'My setup': 'What I actually chose and run, mostly generated from my config files.',
}
// Heading for the pages that sit directly under a section, when it has groups too.
const REST: Record<string, string> = { Dev: 'Data, UI and tools' }
// Headings reuse the tab icons; the leftover group has no tab, so it gets a wrench.
const ICON_OF = new Map<string, Node['icon']>()
const walk = (n: Node) => { ICON_OF.set(n.label, n.icon); n.children?.forEach(walk) }
TREE.forEach(walk)
ICON_OF.set('Data, UI and tools', Wrench)
const headIcon = (label: string, size: number) => {
  const I = ICON_OF.get(label)
  return I && <I size={size} />
}

export function HomePage({ go }: { go: (tab: string) => void }) {
  return (
    <>
      {TREE.map((top, n) => {
        const gs = groups(top, REST[top.label] ?? '')
        return (
          <Section key={top.label} n={String(n + 1).padStart(2, '0')} title={top.label} lead={LEADS[top.label]} icon={headIcon(top.label, 22)}>
            <div className="space-y-6">
              {gs.map(([title, ls]) => (
                <div key={title}>
                  {gs.length > 1 && <h3 className="mb-2 flex items-center gap-2 text-[11px] font-medium tracking-[0.14em] text-muted uppercase">{headIcon(title, 14)}{title}</h3>}
                  <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {ls.map((l) => (
                      <li key={l.tab}>
                        <a
                          href={`#${l.tab}`}
                          onClick={(e) => {
                            e.preventDefault()
                            go(l.tab)
                          }}
                          className="block h-full rounded-lg bg-surface p-4 ring-1 ring-white/10 transition hover:bg-raised hover:ring-white/20"
                        >
                          <span className="mb-2 flex gap-1.5">{ICONS[l.tab]?.map((i, k) => <Icon key={k} l={i} />)}</span>
                          <span className="block text-sm font-medium text-ink">{l.label} →</span>
                          <span className="mt-1 block text-xs text-ink-2">{BLURB[l.tab]}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Section>
        )
      })}
    </>
  )
}
