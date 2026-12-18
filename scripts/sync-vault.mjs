// Reads the framework, front-end, ORM, GUI and database notes from the Obsidian vault into the page folders under src/ (src/frameworks/frameworks.json and so on).
// Usage: pnpm sync [path-to-vault-PL-folder]
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { parse } from 'yaml'

const root = process.argv[2] ?? new URL('../../md/personal-notes', import.meta.url).pathname
const LANG = { Python: 'python', TypeScript: 'ts', JavaScript: 'js', Go: 'go', Rust: 'rust', Java: 'java', Kotlin: 'kotlin', 'C#': 'csharp', PHP: 'php', Elixir: 'elixir', Ruby: 'ruby', Dart: 'dart', C: 'c', 'C++': 'cpp', Zig: 'zig' }
// Display names where the note's file name is lower-case or carries a disambiguation.
const NAMES = {
  fastapi: 'FastAPI', tornado: 'Tornado', sanic: 'Sanic', starlette: 'Starlette', falcon: 'Falcon', litestar: 'Litestar', 'django-ninja': 'Django Ninja', nest: 'NestJS', express: 'Express', fastify: 'Fastify', koa: 'Koa', hono: 'Hono', adonisjs: 'AdonisJS', egg: 'Egg', fresh: 'Fresh', restify: 'Restify', elysia: 'Elysia', trpc: 'tRPC', feathers: 'Feathers', encore: 'Encore', 'Rocket (Rust)': 'Rocket',
  flutter: 'Flutter', electron: 'Electron', imgui: 'Dear ImGui', 'nw.js': 'NW.js', neutralinojs: 'Neutralinojs', 'react-native-windows': 'React Native for Windows', 'react-native-macos': 'React Native for macOS', cefpython: 'CEF Python', 'MAUI (.NET)': '.NET MAUI',
  react: 'React', Vue: 'Vue', angular: 'Angular', svelte: 'Svelte', ember: 'Ember', next: 'Next.js', preact: 'Preact', solid: 'Solid', lit: 'Lit', stencil: 'Stencil', riot: 'Riot', mithril: 'Mithril', ripple: 'Ripple', polymer: 'Polymer', qwik: 'Qwik', alpine: 'Alpine.js', inferno: 'Inferno', marko: 'Marko', aurelia: 'Aurelia', sveltekit: 'SvelteKit', 'react-router': 'React Router',
  vite: 'Vite', parcel: 'Parcel', rollup: 'Rollup', eslint: 'ESLint', vitest: 'Vitest', bun: 'Bun', JS_Node: 'Node.js', 'Volta (Node version manager)': 'Volta', 'TypeScript compiler': 'tsc',
  uv: 'uv', poetry: 'Poetry', pdm: 'PDM', hatch: 'Hatch', pipenv: 'Pipenv', rye: 'Rye', pip: 'pip', 'pip-tools': 'pip-tools', pixi: 'pixi',
  'bun install': 'Bun', aube: 'aube', nub: 'nub', upm: 'upm', npm: 'npm', pnpm: 'pnpm',
  postgres: 'PostgreSQL', MySQL_maria: 'MySQL', neo4j: 'Neo4j', ElasticSearch: 'Elasticsearch', cube: 'Cube', Kafka: 'Kafka',
  sqlalchemy: 'SQLAlchemy', 'tortoise-orm': 'Tortoise ORM', piccolo: 'Piccolo', sqlmodel: 'SQLModel', peewee: 'Peewee', prisma: 'Prisma', typeorm: 'TypeORM', drizzle: 'Drizzle', sequelize: 'Sequelize', 'mikro-orm': 'MikroORM', objection: 'Objection.js', lucid: 'Lucid', kysely: 'Kysely', knex: 'Knex', mongoose: 'Mongoose', 'Bun (Go ORM)': 'Bun',
}
const KINDS = {
  'web-framework': { out: 'frameworks/frameworks.json', fields: ['async', 'typings', 'validation', 'openapi', 'websocket', 'graphql', 'orm', 'templates', 'auth', 'cli'], extra: (fm, file) => {
    for (const k of ['speed', 'ease']) if (![1, 2, 3, 4, 5].includes(fm[k])) throw new Error(`${file}: ${k} must be 1-5`)
    return { size: fm.size ?? '', speed: fm.speed, ease: fm.ease, builtOn: fm.built_on ?? '' }
  } },
  gui: { out: 'gui/guis.json', fields: ['mobile', 'web'], optionalStars: true, extra: (fm, file) => {
    for (const k of ['ui', 'renderer', 'style', 'platforms']) if (!fm[k]) throw new Error(`${file}: needs ${k}`)
    return { ui: fm.ui, renderer: fm.renderer, style: fm.style, platforms: fm.platforms, writtenIn: fm.written_in ?? '' }
  } },
  frontend: { out: 'frontend/frontends.json', fields: ['ssr', 'routing', 'state', 'typescript', 'web_components'], extra: (fm, file) => {
    for (const k of ['category', 'rendering', 'templating', 'reactivity']) if (!fm[k]) throw new Error(`${file}: needs ${k}`)
    return { category: fm.category, builtOn: fm.built_on ?? '', backedBy: fm.backed_by ?? '', rendering: fm.rendering, templating: fm.templating, reactivity: fm.reactivity }
  } },
  // Package-manager notes predate the shared property names, so `map` renames theirs before the checks.
  'package-manager': { out: 'packages/packages.json', map: (fm) => ({ ...fm, language: { ts: 'TypeScript', js: 'JavaScript', rust: 'Rust', zig: 'Zig' }[fm.written_in], repo: fm.github, first_release: fm.first_commit }),
    fields: ['hoisted_mode', 'symlink_store_mode', 'pnp_mode', 'isolated_mode', 'parallel', 'catalogs', 'interactive_update', 'disable_scripts', 'patch', 'dedupe', 'disk_space', 'version_constraints', 'npx'],
    extra: (fm, file) => {
      if (typeof fm.rank_fit !== 'number' || !fm.first_release) throw new Error(`${file}: needs rank_fit and first_commit`)
      return { rankFit: fm.rank_fit, byOrg: fm.by_org ?? '', configFile: fm.config_file ?? '', performance: fm.performance ?? '', site: fm.site ?? '' }
    } },
  // One note per JS tool; `js_tool` lists its categories. Only `compass: true` notes go on the site.
  // `language` is kept as written (Shell, Go, Zig…): these tabs show brand logos, not language icons.
  'js-tool': { out: 'tools/tools.json', only: (fm) => fm.compass === true, rawLanguage: true, fields: [], extra: (fm, file) => {
    if (!Array.isArray(fm.js_tool) || !fm.js_tool.length || !fm.first_release) throw new Error(`${file}: needs js_tool and first_release`)
    return { categories: fm.js_tool, builtOn: fm.built_on ?? '', engine: fm.engine ?? '', role: fm.role ?? '', site: fm.site ?? '', repoNote: fm.repo_note ?? '' }
  } },
  // The vault holds every database; only the ones marked `compass: true` go on the site.
  database: { out: 'db/databases.json', only: (fm) => fm.compass === true, fields: ['replication', 'partitioning', 'sharding'], extra: (fm, file) => {
    for (const k of ['model', 'deployment', 'first_release']) if (!fm[k]) throw new Error(`${file}: needs ${k}`)
    return { model: fm.model, deployment: fm.deployment }
  } },
  orm: { out: 'orms/orms.json', fields: ['async', 'typings', 'migrations', 'postgis'], extra: (fm, file) => {
    for (const k of ['kind', 'pattern', 'databases']) if (!fm[k]) throw new Error(`${file}: needs ${k}`)
    return { kind: fm.kind, pattern: fm.pattern, databases: fm.databases }
  } },
}

// Obsidian ignores dot-files and dot-folders, so the sync does too.
const walk = (dir) => readdirSync(dir).filter((f) => !f.startsWith('.')).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : f.endsWith('.md') ? [join(dir, f)] : []))
const out = Object.fromEntries(Object.keys(KINDS).map((k) => [k, []]))
// Python tooling: py-tool notes, Python package managers, and any other note tagged with `py_tool` (uv, mise, asdf).
const py = []
const PY_LANG = { python: 'Python', rust: 'Rust' }
// Editors: every `type: editor` note goes on the site; ranks and feature values are the note author's own.
const editors = []
const EDITOR_NAMES = { 'jetbrains-webstorm': 'WebStorm', vscode: 'VS Code', zed: 'Zed', kate: 'Kate', lapce: 'Lapce', eclipse: 'Eclipse', pulsar: 'Pulsar', 'lite-xl': 'Lite XL', geany: 'Geany', codelite: 'CodeLite', KomodoEdit: 'Komodo Edit', ninja: 'NINJA-IDE', cursor: 'Cursor', windsurf: 'Windsurf', kiro: 'Kiro', antigravity: 'Antigravity', sublime: 'Sublime Text', nova: 'Nova', notepadqq: 'Notepadqq', 'gnome-builder': 'GNOME Builder', pluma: 'Pluma', atom: 'Atom', brackets: 'Brackets', lite: 'lite', oni2: 'Onivim 2', LightTable: 'Light Table', openidea: 'OpenIDEA', rscode: 'RSCode' }
const EDITOR_META = new Set(['type', 'created', 'rank', 'stars', 'lang', 'native', 'terminal_engine', 'platforms', 'open_source', 'archived', 'paid', 'ai', 'require_login', 'kind', 'company', 'why_not', 'repo', 'site', 'last_update', 'supported_langs', 'sub_usd_month', 'sub_active', 'sub_reason', 'first_release', 'first_release_approx', 'ended'])
// Browsers: every `type: browser` note; `rank` is the note author's own. Tab managers: every `type: tab-manager` note.
const browsers = []
const tabManagers = []
const BROWSER_NAMES = { chrome: 'Chrome', firefox: 'Firefox', vivaldi: 'Vivaldi', zen: 'Zen', ora: 'Ora', sigmaos: 'SigmaOS', beam: 'Beam', 'horse browser': 'Horse', kosmik: 'Kosmik', wavebox: 'Wavebox', mirror: 'Mirror', surf: 'Surf', fellou: 'Fellou', helium: 'Helium', floorp: 'Floorp', ladybird: 'Ladybird', midori: 'Midori', mullvad: 'Mullvad Browser', dooble: 'Dooble', qutebrowser: 'qutebrowser', bromite: 'Bromite', epiphany: 'GNOME Web', min: 'Min', wexond: 'Wexond', beaker: 'Beaker', 'ungoogled-chromium': 'ungoogled-chromium', blitz: 'Blitz', verso: 'Verso', netsurf: 'NetSurf', 'samsung browser': 'Samsung Internet', 'UC browser': 'UC Browser', 'Brave Browser': 'Brave', 'Ecosia Browser': 'Ecosia', 'Kiwi Browser (Chrome)': 'Kiwi', Tor: 'Tor Browser', Yandex: 'Yandex Browser', Epiphany: 'GNOME Web' }
const BROWSER_ENGINES = { blink: 'Blink', gecko: 'Gecko', webkit: 'WebKit', servo: 'Servo', electron: 'Electron' }
const BROWSER_FEATURES = ['vertical_tabs', 'vertical_tabs_pinned', 'nested_tabs', 'pins_across_spaces', 'workspaces', 'tabs_grouping', 'profiles', 'command_palette', 'memory_saver']
// Terminal emulators: every `type: terminal-emulator` note; `rank_mac` and `verdict` are the note author's own.
const terminals = []
const TERM_NAMES = { alacritty: 'Alacritty', ghostty: 'Ghostty', wezterm: 'WezTerm', hyper: 'Hyper', tabby: 'Tabby', guake: 'Guake', tilda: 'Tilda', tilix: 'Tilix', konsole: 'Konsole', yakuake: 'Yakuake', 'gnome-terminal': 'GNOME Terminal', lxterminal: 'LXTerminal', 'mate-terminal': 'MATE Terminal', 'xfce4-terminal': 'Xfce Terminal', ptyxis: 'Ptyxis', 'deepin-terminal': 'Deepin Terminal', rex: 'Rex' }
const TERM_FEATURES = ['tabs', 'split_tabs', 'search', 'vi_mode', 'context_menu', 'icon_support', 'image_preview', 'sixel', 'url_support', 'transparent', 'notifications', 'ssh_manager', 'dropdown', 'multiplexer', 'raspberry', 'cli', 'command_palette', 'floating_panes', 'remote', 'agent_status']
// API clients: every `type: api-client` note. Only front matter is read: the notes' prose and subscription fields stay private.
const apiClients = []
const API_NAMES = { bruno: 'Bruno', yaak: 'Yaak', postman: 'Postman', insomnia: 'Insomnia', hoppscotch: 'Hoppscotch', requestly: 'Requestly', apidog: 'Apidog', paw: 'Paw', testfully: 'Testfully', Thunder: 'Thunder Client',
  firecamp: 'Firecamp', insomnium: 'Insomnium', HTTPie: 'HTTPie', keyrunner: 'KeyRunner', Restfox: 'Restfox', apidash: 'API Dash', getapi: 'GetAPI', milkman: 'Milkman', NativeRest: 'NativeRest', zaku: 'Zaku', TinyRequest: 'TinyRequest' }
const API_FEATURES = ['scripting', 'fs_in_script', 'request_chaining', 'save_response', 'mock_server', 'json_path_search', 'clickable_links', 'cli_tests', 'pro_version']
// Shorthand in a note that reads badly on its own.
const API_STORE = { 'the same structure': 'plain-text files, one per request, in the same folders as the app', '-': 'no local files' }
// File managers: every `type: file-manager` note. Front matter only; `rank` and the requirement fields are the note author's own.
const fileManagers = []
const FM_NAMES = { cocoatech: 'Path Finder', 'nimble-commander': 'Nimble Commander', doublecmd: 'Double Commander', mucommander: 'muCommander', marta: 'Marta', finder: 'Finder', fman: 'fman', fileside: 'Fileside', 'file-commander': 'File Commander', freeman: 'Freeman', dolphin: 'Dolphin', nautilus: 'Nautilus', krusader: 'Krusader', polo: 'Polo', 'sigma-file-manager': 'Sigma File Manager', 'pcmanfm-qt': 'PCManFM-Qt', filegator: 'FileGator', '4pane': '4Pane', FarManager: 'Far Manager' }
// Finance apps: every `type: finance-app` note. Enum fields only: the notes' text fields (verdict, price, sync) are in Ukrainian and stay in the vault.
const financeApps = []
const FIN_NAMES = { actual: 'Actual', bluecoins: 'Bluecoins', 'budget-board': 'Budget Board', budgetbakers: 'Wallet by BudgetBakers', 'cash book': 'Cash Book', coinkeeper: 'CoinKeeper', dimeApp: 'Dime', ezbookkeeping: 'ezBookkeeping', ghostfolio: 'Ghostfolio', keepard: 'Keepard', lunchmoney: 'Lunch Money', monefy: 'Monefy', 'money flow': 'Money Flow', 'money lover': 'Money Lover', 'money manager - orange dog': 'Money Manager (Orange Dog)', 'money manager - realbyyte': 'Money Manager (Realbyte)', paisa: 'Paisa', securo: 'Securo', skarbo: 'Skarbo', spendee: 'Spendee', 'zen money': 'ZenMoney', 'приват бюджет': 'Privat Budget', 'BILL Spend & Expense (Divvy)': 'BILL Spend & Expense' }
// Agent CLIs: every `type: agent-cli` note. Front matter only, without the subscription fields; feature values keep their "+ (detail)" form.
const agentClis = []
const AGENT_NAMES = { claude: 'Claude Code', codex: 'Codex CLI', 'gemini-cli': 'Gemini CLI', opencode: 'OpenCode', 'pi-mono': 'Pi', qwen: 'Qwen Code', goose: 'Goose', aider: 'Aider', 'hermes-agent': 'Hermes Agent', antigravity: 'Antigravity CLI', fx: 'fx', 'kimi-code': 'Kimi Code CLI' }
const AGENT_FEATURES = ['subscription_login', 'local_models', 'mcp', 'skills', 'hooks', 'plugins', 'sandbox', 'subagents', 'headless', 'statusline', 'notifications', 'prompt_suggestions', 'browser_extension', 'agents_md']
const str = (v) => (v == null ? '' : Array.isArray(v) ? v.join(' · ') : String(v))
// Queues and streams: every note with an `mq` property (the message brokers folder, plus Kafka and Redis, which stay `type: database`).
const queues = []
const MQ_KINDS = ['log', 'broker', 'queue', 'pubsub', 'job-queue', 'library', 'managed']
const MQ_FIELDS = ['delivery', 'ordering', 'replay', 'consume', 'protocol']
// Observability tools: every note with an `obs` property (the observability folder, plus Prometheus, Grafana and friends,
// which keep `type: server-monitoring`, and Elasticsearch and VictoriaMetrics, which stay `type: database`).
const observability = []
const OBS_KINDS = ['cloud', 'hosted', 'self-hosted', 'standard']
const OBS_SIGNALS = ['metrics', 'logs', 'traces', 'errors', 'alerts', 'dashboards']
// CDC tools: every note with a `cdc` property (the cdc folder).
const cdcTools = []
const CDC_KINDS = ['connector', 'pipeline', 'managed', 'built-in']
// Serverless platforms: every note with a `faas` property (the serverless folder).
const faas = []
const FAAS_KINDS = ['functions', 'edge', 'platform', 'containers', 'self-hosted']
const FAAS_TRIGGERS = ['http', 'queue', 'schedule', 'storage', 'database']
const OBS_NAMES = { prometheus: 'Prometheus', grafana: 'Grafana', netdata: 'Netdata', beszel: 'Beszel', zabbix: 'Zabbix' }
// "key: how" list entries, where key must be one of `allowed` (and not `not`).
const howList = (file, prop, list, allowed, not) => (list ?? []).map((s) => {
  const [key, ...how] = String(s).split(':')
  if (!allowed.includes(key.trim()) || key.trim() === not || !how.length) throw new Error(`${file}: ${prop} entries are "key: how" with key one of ${allowed.join(', ')}`)
  return { key: key.trim(), how: how.join(':').trim() }
})

for (const file of walk(root)) {
  const text = readFileSync(file, 'utf8')
  const m = text.match(/^---\n([\s\S]*?)\n---/)
  if (!m) continue
  let fm
  try {
    fm = parse(m[1])
  } catch (e) {
    // A broken note of a type we read must stop the sync; anything else in the vault is only reported.
    if (new RegExp(`^type:\\s*["']?(${Object.keys(KINDS).join('|')})["']?\\s*$`, 'm').test(m[1])) throw new Error(`Bad frontmatter in ${file}: ${e.message}`)
    console.warn(`skipped (bad frontmatter, not a synced type): ${file}`)
    continue
  }
  if (fm?.mq != null) {
    if (!MQ_KINDS.includes(fm.mq)) throw new Error(`${file}: mq must be one of ${MQ_KINDS.join(', ')}`)
    for (const k of ['verdict', 'first_release', ...MQ_FIELDS]) if (!fm[k]) throw new Error(`${file}: queue note needs ${k}`)
    // `mq_also` lists the other kinds it can act as, each "kind: how".
    const also = (fm.mq_also ?? []).map((s) => {
      const [kind, ...how] = String(s).split(':')
      if (!MQ_KINDS.includes(kind.trim()) || kind.trim() === fm.mq || !how.length) throw new Error(`${file}: mq_also entries are "kind: how" with another kind`)
      return { kind: kind.trim(), how: how.join(':').trim() }
    })
    const stem = basename(file, '.md')
    queues.push({
      id: stem.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: NAMES[stem] ?? stem,
      kind: fm.mq,
      verdict: fm.verdict,
      lang: str(fm.language),
      repo: str(fm.repo),
      site: str(fm.site),
      stars: typeof fm.stars === 'number' ? fm.stars : null,
      year: Number(fm.first_release),
      also,
      ...Object.fromEntries(MQ_FIELDS.map((k) => [k, str(fm[k])])),
    })
  }
  if (fm?.cdc != null) {
    if (!CDC_KINDS.includes(fm.cdc)) throw new Error(`${file}: cdc must be one of ${CDC_KINDS.join(', ')}`)
    for (const k of ['verdict', 'first_release', 'sources', 'targets', 'kafka', 'run']) if (!fm[k]) throw new Error(`${file}: CDC note needs ${k}`)
    if (!['yes', 'no', 'optional'].includes(fm.kafka)) throw new Error(`${file}: kafka must be yes, no or optional`)
    const stem = basename(file, '.md')
    cdcTools.push({
      id: stem.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: stem,
      kind: fm.cdc,
      verdict: fm.verdict,
      sources: fm.sources.map(String),
      targets: str(fm.targets),
      kafka: fm.kafka,
      run: str(fm.run),
      status: str(fm.status),
      license: str(fm.license),
      lang: str(fm.language),
      repo: str(fm.repo),
      site: str(fm.site),
      stars: typeof fm.stars === 'number' ? fm.stars : null,
      year: Number(fm.first_release),
    })
  }
  if (fm?.faas != null) {
    if (!FAAS_KINDS.includes(fm.faas)) throw new Error(`${file}: faas must be one of ${FAAS_KINDS.join(', ')}`)
    for (const k of ['verdict', 'first_release', 'runtimes', 'triggers', 'concurrency', 'scale_to_zero', 'cold_start', 'pricing']) if (!fm[k]) throw new Error(`${file}: serverless note needs ${k}`)
    const triggers = fm.triggers.map(String)
    if (triggers.some((x) => !FAAS_TRIGGERS.includes(x))) throw new Error(`${file}: triggers must be from ${FAAS_TRIGGERS.join(', ')}`)
    if (!['one', 'many'].includes(fm.concurrency)) throw new Error(`${file}: concurrency must be one or many`)
    if (!['yes', 'no', 'paid'].includes(fm.scale_to_zero)) throw new Error(`${file}: scale_to_zero must be yes, no or paid`)
    if (fm.faas_cloud != null && !['aws', 'azure', 'gcp'].includes(fm.faas_cloud)) throw new Error(`${file}: faas_cloud must be aws, azure or gcp`)
    const stem = basename(file, '.md')
    faas.push({
      id: stem.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-+$/, ''),
      name: stem,
      kind: fm.faas,
      cloud: str(fm.faas_cloud),
      verdict: fm.verdict,
      runtimes: str(fm.runtimes),
      triggers,
      maxDuration: str(fm.max_duration),
      memory: str(fm.memory),
      concurrency: fm.concurrency,
      scaleToZero: fm.scale_to_zero,
      coldStart: str(fm.cold_start),
      pricing: str(fm.pricing),
      license: str(fm.license),
      lang: str(fm.language),
      repo: str(fm.repo),
      site: str(fm.site),
      stars: typeof fm.stars === 'number' ? fm.stars : null,
      year: Number(fm.first_release),
    })
  }
  if (fm?.obs != null) {
    if (!OBS_KINDS.includes(fm.obs)) throw new Error(`${file}: obs must be one of ${OBS_KINDS.join(', ')}`)
    for (const k of ['verdict', 'first_release', 'query', 'pricing', 'obs_signals']) if (!fm[k]) throw new Error(`${file}: observability note needs ${k}`)
    const signals = fm.obs_signals.map(String)
    if (signals.some((x) => !OBS_SIGNALS.includes(x))) throw new Error(`${file}: obs_signals must be from ${OBS_SIGNALS.join(', ')}`)
    const addon = howList(file, 'obs_addon', fm.obs_addon, OBS_SIGNALS)
    if (addon.some((a) => signals.includes(a.key))) throw new Error(`${file}: a signal is in both obs_signals and obs_addon`)
    const stem = basename(file, '.md')
    observability.push({
      id: stem.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: OBS_NAMES[stem] ?? NAMES[stem] ?? stem,
      kind: fm.obs,
      also: howList(file, 'obs_also', fm.obs_also, OBS_KINDS, fm.obs),
      signals,
      addon,
      verdict: fm.verdict,
      query: str(fm.query),
      retention: str(fm.retention),
      pricing: str(fm.pricing),
      license: str(fm.license),
      lang: str(fm.language ?? fm.backend_lang),
      repo: str(fm.repo ?? fm.github),
      site: str(fm.site),
      stars: typeof fm.stars === 'number' ? fm.stars : null,
      year: Number(fm.first_release),
    })
  }
  if (fm?.compass === true && (fm.type === 'py-tool' || fm.type === 'python-package-manager' || Array.isArray(fm.py_tool))) {
    const stem = basename(file, '.md')
    const categories = [...(fm.py_tool ?? []), ...(fm.type === 'python-package-manager' ? ['package-manager'] : [])]
    const year = fm.first_release ?? fm.first_commit
    const repo = fm.repo ?? fm.github
    const lang = fm.language ?? PY_LANG[fm.written_in]
    if (!categories.length || !year || !repo || !lang || !fm.verdict || typeof fm.stars !== 'number') throw new Error(`${file}: Python tool needs categories, year, repo, language, verdict and stars`)
    py.push({
      id: stem.replace(/\s*\(.*\)/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-+$/, ''),
      name: NAMES[stem] ?? stem,
      lang,
      verdict: fm.verdict,
      repo,
      stars: fm.stars,
      starsAsOf: String(fm.stars_as_of ?? ''),
      lastPush: String(fm.last_push ?? ''),
      year: Number(year),
      categories,
      builtOn: fm.built_on ?? '',
      engine: '',
      role: '',
      site: fm.site ?? '',
      repoNote: fm.repo_note ?? '',
      rankFit: fm.rank_fit ?? null,
      archived: fm.archived === true,
      // "+ how" or "- why not" comparison properties of the package-manager notes
      taskRunner: fm.task_runner ?? '',
      lockfile: fm.lockfile ?? '',
      pythonInstall: fm.python_install ?? '',
      publishing: fm.publishing ?? '',
    })
  }
  if (fm?.type === 'api-client') {
    const stem = basename(file, '.md')
    if (typeof fm.rank_features !== 'number' || typeof fm.rank_modernity !== 'number') throw new Error(`${file}: needs rank_features and rank_modernity`)
    apiClients.push({
      id: stem.toLowerCase(),
      name: API_NAMES[stem] ?? stem,
      rankFeatures: fm.rank_features,
      rankModernity: fm.rank_modernity,
      // A star count only means something with a repo behind it (Postman's note counts a side repo).
      stars: fm.repo && typeof fm.stars === 'number' ? fm.stars : null,
      repo: str(fm.repo),
      site: str(fm.site),
      lang: str(fm.language),
      platforms: Array.isArray(fm.platform) ? fm.platform : [],
      openSource: fm.open_source === true,
      local: fm.local === true,
      native: fm.native === true,
      store: API_STORE[str(fm.request_store)] ?? str(fm.request_store),
      ai: str(fm.ai_agent),
      features: Object.fromEntries(API_FEATURES.map((k) => [k, str(fm[k])])),
    })
    continue
  }
  if (fm?.type === 'agent-cli') {
    const stem = basename(file, '.md')
    if (typeof fm.rank !== 'number' || !fm.verdict || !['vendor', 'agnostic'].includes(fm.kind)) throw new Error(`${file}: needs rank, verdict and kind (vendor or agnostic)`)
    const id = stem.replace(/-mono$/, '')
    agentClis.push({
      id,
      name: AGENT_NAMES[stem] ?? stem,
      rank: fm.rank,
      // vendor: the model maker's own CLI; agnostic: a harness for any provider's models
      kind: fm.kind,
      verdict: fm.verdict,
      models: str(fm.models),
      openSource: str(fm.open_source),
      ide: str(fm.ide_integration),
      animation: str(fm.animation),
      ade: Array.isArray(fm.ade_support) ? fm.ade_support : [],
      stars: typeof fm.stars === 'number' ? fm.stars : null,
      starsAsOf: str(fm.stars_as_of),
      lang: str(fm.language),
      repo: str(fm.repo),
      features: Object.fromEntries(AGENT_FEATURES.map((k) => [k, str(fm[k])])),
      // Org avatars fetched into public/logos/agent-cli/<id>.png where Simple Icons has no logo.
      icon: existsSync(new URL(`../public/logos/agent-cli/${id}.png`, import.meta.url)) ? `logos/agent-cli/${id}.png` : '',
    })
    continue
  }
  if (fm?.type === 'finance-app') {
    const stem = basename(file, '.md')
    if (typeof fm.rank !== 'number') throw new Error(`${file}: needs rank`)
    const name = FIN_NAMES[stem] ?? stem
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    financeApps.push({
      id,
      name,
      rank: fm.rank,
      monobank: str(fm.monobank) || 'unknown',
      monthlyBudget: str(fm.monthly_budget) || 'unknown',
      goals: str(fm.goals) || 'unknown',
      goalEta: str(fm.goal_eta) || 'unknown',
      refunds: str(fm.refunds) || 'unknown',
      sharing: str(fm.sharing) || 'unknown',
      currency: str(fm.display_currency) || 'unknown',
      ios: str(fm.ios_app_type) || 'unknown',
      platforms: Array.isArray(fm.platform) ? fm.platform : [],
      selfHost: fm.self_host === true,
      // true, false, or null when not checked
      russian: typeof fm.russian === 'boolean' ? fm.russian : null,
      openSource: fm.opensource === true,
      customCategories: fm.custom_categories === true,
      mcp: Boolean(fm.mcp),
      stars: fm.github && typeof fm.stars === 'number' ? fm.stars : null,
      repo: str(fm.github),
      site: str(fm.url ?? fm.website),
      // App icons fetched into public/logos/finance/<id>.png or .svg (App Store artwork, else the site's or repo's icon).
      icon: ['png', 'svg'].map((ext) => `logos/finance/${id}.${ext}`).find((f) => existsSync(new URL(`../public/${f}`, import.meta.url))) ?? '',
    })
    continue
  }
  if (fm?.type === 'file-manager') {
    const stem = basename(file, '.md')
    if (typeof fm.rank !== 'number' || !['native', 'cross', 'no'].includes(fm.macos)) throw new Error(`${file}: needs rank and macos (native, cross or no)`)
    const yes = (k) => fm[k] === true
    fileManagers.push({
      id: stem.toLowerCase().replace(/\+/g, 'p').replace(/[^a-z0-9]+/g, '-'),
      name: FM_NAMES[stem] ?? stem,
      rank: fm.rank,
      // Same score as the vault's file-managers.base: macOS native 2 / cross 1, then a point per requirement met.
      score: { native: 2, cross: 1, no: 0 }[fm.macos] + ['dual_pane', 'sftp', 'archive', 'folder_size'].filter(yes).length,
      macos: fm.macos,
      dualPane: yes('dual_pane'),
      sftp: yes('sftp'),
      archive: yes('archive'),
      folderSize: yes('folder_size'),
      maintained: fm.maintained !== false,
      inUse: yes('in_use'),
      openSource: yes('open_source'),
      price: typeof fm.price_usd === 'number' ? fm.price_usd : null,
      stars: fm.repo && typeof fm.stars === 'number' ? fm.stars : null,
      repo: str(fm.repo),
      site: str(fm.homepage),
      lang: str(fm.language),
      platforms: Array.isArray(fm.platform) ? fm.platform.map((p) => (p === 'macos' ? 'mac' : p)) : [],
    })
    continue
  }
  if (fm?.type === 'browser') {
    const stem = basename(file, '.md')
    browsers.push({
      id: stem.replace(/\s*\(.*\)/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-+$/, ''),
      name: BROWSER_NAMES[stem] ?? stem,
      rank: fm.rank,
      engine: BROWSER_ENGINES[String(fm.engine ?? '').toLowerCase()] ?? '',
      basedOn: str(fm.based_on),
      openSource: str(fm.open_source),
      stars: typeof fm.stars === 'number' ? fm.stars : null,
      lang: str(fm.language),
      verdict: str(fm.verdict),
      use: str(fm.use),
      discontinued: str(fm.discontinued), // "YYYY-MM-DD: why", the date it stops or stopped working
      platforms: Array.isArray(fm.platform) ? fm.platform : [],
      repo: str(fm.repo),
      site: str(fm.site),
      features: Object.fromEntries(BROWSER_FEATURES.filter((k) => fm[k] != null).map((k) => [k, str(fm[k])])),
    })
    continue
  }
  if (fm?.type === 'tab-manager') {
    const stem = basename(file, '.md')
    tabManagers.push({
      id: stem.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: stem,
      users: typeof fm.users === 'number' ? fm.users : null,
      stars: typeof fm.stars === 'number' ? fm.stars : null,
      price: str(fm.price),
      sync: fm.sync === true,
      syncFree: fm.sync_free === true,
      syncHow: str(fm.sync_how),
      mv3: fm.mv3 == null ? null : fm.mv3 === true,
      openSource: fm.open_source === true,
      archived: fm.archived === true,
      lastUpdate: str(fm.last_update),
      browsers: Array.isArray(fm.browsers) ? fm.browsers : [],
      problems: str(fm.problems),
      site: str(fm.site || fm.store || fm.repo),
    })
    continue
  }
  if (fm?.type === 'terminal-emulator') {
    const stem = basename(file, '.md')
    terminals.push({
      id: stem.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-+$/, ''),
      name: TERM_NAMES[stem] ?? stem,
      rankMac: typeof fm.rank_mac === 'number' ? fm.rank_mac : null,
      stars: typeof fm.stars === 'number' ? fm.stars : null,
      lang: str(fm.lang),
      gui: str(fm.gui),
      engine: str(fm.engine),
      nativeApp: fm.native_app === true,
      license: str(fm.license),
      platforms: Array.isArray(fm.platforms) ? fm.platforms : [],
      gpu: str(fm.gpu),
      config: str(fm.config),
      verdict: str(fm.verdict),
      claudeCompat: str(fm.claude_compat),
      repo: str(fm.repo),
      site: str(fm.site),
      lastCommit: str(fm.last_commit),
      lastRelease: str(fm.last_release),
      company: str(fm.company),
      platformsNote: str(fm.platforms_note),
      availability: str(fm.availability),
      cons: str(fm.cons),
      review: str(fm.review),
      features: Object.fromEntries(TERM_FEATURES.filter((k) => fm[k] != null).map((k) => [k, str(fm[k])])),
    })
    continue
  }
  if (fm?.type === 'editor') {
    const stem = basename(file, '.md')
    editors.push({
      id: stem.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-+$/, ''),
      name: EDITOR_NAMES[stem] ?? stem,
      rank: typeof fm.rank === 'number' ? fm.rank : null,
      stars: typeof fm.stars === 'number' ? fm.stars : null,
      lang: str(fm.lang),
      native: str(fm.native),
      terminalEngine: str(fm.terminal_engine),
      platforms: Array.isArray(fm.platforms) ? fm.platforms : [],
      openSource: fm.open_source === true,
      archived: fm.archived === true,
      paid: str(fm.paid),
      ai: str(fm.ai),
      requireLogin: str(fm.require_login),
      kind: str(fm.kind),
      company: str(fm.company),
      repo: str(fm.repo),
      site: str(fm.site),
      lastUpdate: str(fm.last_update),
      year: fm.first_release ? Number(fm.first_release) : null,
      yearApprox: fm.first_release_approx === true,
      ended: fm.ended ? Number(fm.ended) : null,
      features: Object.fromEntries(Object.entries(fm).filter(([k]) => !EDITOR_META.has(k)).map(([k, v]) => [k, str(v)])),
    })
    continue
  }
  const type = fm?.frontend === true ? 'frontend' : fm?.type
  const kind = KINDS[type]
  if (!kind || (kind.only && !kind.only(fm))) continue
  if (kind.map) fm = kind.map(fm)
  const stem = basename(file, '.md')
  const lang = kind.rawLanguage ? fm.language : LANG[fm.language]
  if (!lang) throw new Error(`${file}: unknown language "${fm.language}"`)
  if (!fm.repo || !fm.verdict) throw new Error(`${file}: needs repo and verdict`)
  if (typeof fm.stars !== 'number' && !(kind.optionalStars && fm.stars == null)) throw new Error(`${file}: needs stars`)
  out[type].push({
    id: stem.replace(/\s*\(.*\)/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-+$/, ''),
    name: NAMES[stem] ?? stem,
    lang,
    verdict: fm.verdict,
    repo: fm.repo,
    stars: fm.stars ?? null,
    starsAsOf: String(fm.stars_as_of ?? ''),
    lastPush: String(fm.last_push ?? ''),
    year: fm.first_release ? Number(fm.first_release) : null,
    ...kind.extra(fm, file),
    // A list property keeps its first line's +/- and joins the rest as detail.
    features: Object.fromEntries(kind.fields.map((k) => [k, fm[k] == null ? '' : Array.isArray(fm[k]) ? fm[k].join(' · ') : String(fm[k])])),
  })
}
queues.sort((a, b) => (b.stars ?? 0) - (a.stars ?? 0))
writeFileSync(new URL('../src/queues/queues.json', import.meta.url), JSON.stringify(queues, null, 2) + '\n')
console.log(`wrote ${queues.length} queue notes to src/queues/queues.json`)
cdcTools.sort((a, b) => (b.stars ?? 0) - (a.stars ?? 0))
writeFileSync(new URL('../src/queues/cdc-tools.json', import.meta.url), JSON.stringify(cdcTools, null, 2) + '\n')
console.log(`wrote ${cdcTools.length} CDC tool notes to src/queues/cdc-tools.json`)
writeFileSync(new URL('../src/serverless/platforms.json', import.meta.url), JSON.stringify(faas.sort((a, b) => a.year - b.year), null, 2) + '\n')
console.log(`wrote ${faas.length} serverless notes to src/serverless/platforms.json`)
observability.sort((a, b) => (b.stars ?? 0) - (a.stars ?? 0))
writeFileSync(new URL('../src/observability/tools.json', import.meta.url), JSON.stringify(observability, null, 2) + '\n')
console.log(`wrote ${observability.length} observability notes to src/observability/tools.json`)
apiClients.sort((a, b) => a.rankFeatures - b.rankFeatures)
writeFileSync(new URL('../src/api-clients/apiclients.json', import.meta.url), JSON.stringify(apiClients, null, 2) + '\n')
console.log(`wrote ${apiClients.length} API client notes to src/api-clients/apiclients.json`)
fileManagers.sort((a, b) => a.rank - b.rank)
writeFileSync(new URL('../src/file-managers/filemanagers.json', import.meta.url), JSON.stringify(fileManagers, null, 2) + '\n')
console.log(`wrote ${fileManagers.length} file manager notes to src/file-managers/filemanagers.json`)
agentClis.sort((a, b) => a.rank - b.rank || (b.stars ?? 0) - (a.stars ?? 0))
writeFileSync(new URL('../src/agent-clis/agentclis.json', import.meta.url), JSON.stringify(agentClis, null, 2) + '\n')
console.log(`wrote ${agentClis.length} agent CLI notes to src/agent-clis/agentclis.json`)
financeApps.sort((a, b) => b.rank - a.rank || (b.stars ?? 0) - (a.stars ?? 0) || a.name.localeCompare(b.name))
writeFileSync(new URL('../src/setup/financeapps.json', import.meta.url), JSON.stringify(financeApps, null, 2) + '\n')
console.log(`wrote ${financeApps.length} finance app notes to src/setup/financeapps.json`)
browsers.sort((a, b) => a.rank - b.rank)
writeFileSync(new URL('../src/browsers/browsers.json', import.meta.url), JSON.stringify(browsers, null, 2) + '\n')
console.log(`wrote ${browsers.length} browser notes to src/browsers/browsers.json`)
tabManagers.sort((a, b) => (b.users ?? 0) - (a.users ?? 0))
writeFileSync(new URL('../src/browsers/tabmanagers.json', import.meta.url), JSON.stringify(tabManagers, null, 2) + '\n')
console.log(`wrote ${tabManagers.length} tab manager notes to src/browsers/tabmanagers.json`)
terminals.sort((a, b) => (a.rankMac ?? 99) - (b.rankMac ?? 99) || (b.stars ?? 0) - (a.stars ?? 0))
writeFileSync(new URL('../src/terminals/terminals.json', import.meta.url), JSON.stringify(terminals, null, 2) + '\n')
console.log(`wrote ${terminals.length} terminal notes to src/terminals/terminals.json`)
editors.sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99) || (b.stars ?? 0) - (a.stars ?? 0))
writeFileSync(new URL('../src/editors/editors.json', import.meta.url), JSON.stringify(editors, null, 2) + '\n')
console.log(`wrote ${editors.length} editor notes to src/editors/editors.json`)
py.sort((a, b) => b.stars - a.stars)
writeFileSync(new URL('../src/tools/pytools.json', import.meta.url), JSON.stringify(py, null, 2) + '\n')
console.log(`wrote ${py.length} Python tool notes to src/tools/pytools.json`)
for (const [type, items] of Object.entries(out)) {
  items.sort((a, b) => (b.stars ?? 0) - (a.stars ?? 0))
  const ids = items.map((f) => f.id)
  if (new Set(ids).size !== ids.length) throw new Error(`duplicate ${type} ids`)
  writeFileSync(new URL(`../src/${KINDS[type].out}`, import.meta.url), JSON.stringify(items, null, 2) + '\n')
  console.log(`wrote ${items.length} ${type} notes to src/${KINDS[type].out}`)
}
