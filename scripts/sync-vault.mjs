// Reads the framework, front-end, ORM, GUI and database notes from the Obsidian vault into src/*.json.
// Usage: pnpm sync [path-to-vault-PL-folder]
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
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
  'bun install': 'Bun', aube: 'aube', nub: 'nub', upm: 'upm', npm: 'npm', pnpm: 'pnpm',
  postgres: 'PostgreSQL', MySQL_maria: 'MySQL', neo4j: 'Neo4j', ElasticSearch: 'Elasticsearch', cube: 'Cube', Kafka: 'Kafka',
  sqlalchemy: 'SQLAlchemy', 'tortoise-orm': 'Tortoise ORM', piccolo: 'Piccolo', sqlmodel: 'SQLModel', peewee: 'Peewee', prisma: 'Prisma', typeorm: 'TypeORM', drizzle: 'Drizzle', sequelize: 'Sequelize', 'mikro-orm': 'MikroORM', objection: 'Objection.js', lucid: 'Lucid', kysely: 'Kysely', knex: 'Knex', mongoose: 'Mongoose', 'Bun (Go ORM)': 'Bun',
}
const KINDS = {
  'web-framework': { out: 'frameworks.json', fields: ['async', 'typings', 'validation', 'openapi', 'websocket', 'graphql', 'orm', 'templates', 'auth', 'cli'], extra: (fm, file) => {
    for (const k of ['speed', 'ease']) if (![1, 2, 3, 4, 5].includes(fm[k])) throw new Error(`${file}: ${k} must be 1-5`)
    return { size: fm.size ?? '', speed: fm.speed, ease: fm.ease, builtOn: fm.built_on ?? '' }
  } },
  gui: { out: 'guis.json', fields: ['mobile', 'web'], optionalStars: true, extra: (fm, file) => {
    for (const k of ['ui', 'renderer', 'style', 'platforms']) if (!fm[k]) throw new Error(`${file}: needs ${k}`)
    return { ui: fm.ui, renderer: fm.renderer, style: fm.style, platforms: fm.platforms, writtenIn: fm.written_in ?? '' }
  } },
  frontend: { out: 'frontends.json', fields: ['ssr', 'routing', 'state', 'typescript', 'web_components'], extra: (fm, file) => {
    for (const k of ['category', 'rendering', 'templating', 'reactivity']) if (!fm[k]) throw new Error(`${file}: needs ${k}`)
    return { category: fm.category, builtOn: fm.built_on ?? '', backedBy: fm.backed_by ?? '', rendering: fm.rendering, templating: fm.templating, reactivity: fm.reactivity }
  } },
  // Package-manager notes predate the shared property names, so `map` renames theirs before the checks.
  'package-manager': { out: 'packages.json', map: (fm) => ({ ...fm, language: { ts: 'TypeScript', js: 'JavaScript', rust: 'Rust', zig: 'Zig' }[fm.written_in], repo: fm.github, first_release: fm.first_commit }),
    fields: ['hoisted_mode', 'symlink_store_mode', 'pnp_mode', 'isolated_mode', 'parallel', 'catalogs', 'interactive_update', 'disable_scripts', 'patch', 'dedupe', 'disk_space', 'version_constraints', 'npx'],
    extra: (fm, file) => {
      if (typeof fm.rank_fit !== 'number' || !fm.first_release) throw new Error(`${file}: needs rank_fit and first_commit`)
      return { rankFit: fm.rank_fit, byOrg: fm.by_org ?? '', configFile: fm.config_file ?? '', performance: fm.performance ?? '', site: fm.site ?? '' }
    } },
  // One note per JS tool; `js_tool` lists its categories. Only `compass: true` notes go on the site.
  // `language` is kept as written (Shell, Go, Zig…): these tabs show brand logos, not language icons.
  'js-tool': { out: 'tools.json', only: (fm) => fm.compass === true, rawLanguage: true, fields: [], extra: (fm, file) => {
    if (!Array.isArray(fm.js_tool) || !fm.js_tool.length || !fm.first_release) throw new Error(`${file}: needs js_tool and first_release`)
    return { categories: fm.js_tool, builtOn: fm.built_on ?? '', engine: fm.engine ?? '', role: fm.role ?? '', site: fm.site ?? '', repoNote: fm.repo_note ?? '' }
  } },
  // The vault holds every database; only the ones marked `compass: true` go on the site.
  database: { out: 'databases.json', only: (fm) => fm.compass === true, fields: ['replication', 'partitioning', 'sharding'], extra: (fm, file) => {
    for (const k of ['model', 'deployment', 'first_release']) if (!fm[k]) throw new Error(`${file}: needs ${k}`)
    return { model: fm.model, deployment: fm.deployment }
  } },
  orm: { out: 'orms.json', fields: ['async', 'typings', 'migrations', 'postgis'], extra: (fm, file) => {
    for (const k of ['kind', 'pattern', 'databases']) if (!fm[k]) throw new Error(`${file}: needs ${k}`)
    return { kind: fm.kind, pattern: fm.pattern, databases: fm.databases }
  } },
}

// Obsidian ignores dot-files and dot-folders, so the sync does too.
const walk = (dir) => readdirSync(dir).filter((f) => !f.startsWith('.')).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : f.endsWith('.md') ? [join(dir, f)] : []))
const out = Object.fromEntries(Object.keys(KINDS).map((k) => [k, []]))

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
for (const [type, items] of Object.entries(out)) {
  items.sort((a, b) => (b.stars ?? 0) - (a.stars ?? 0))
  const ids = items.map((f) => f.id)
  if (new Set(ids).size !== ids.length) throw new Error(`duplicate ${type} ids`)
  writeFileSync(new URL(`../src/${KINDS[type].out}`, import.meta.url), JSON.stringify(items, null, 2) + '\n')
  console.log(`wrote ${items.length} ${type} notes to src/${KINDS[type].out}`)
}
