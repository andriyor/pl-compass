// Reads the web-framework and ORM notes from the Obsidian vault into src/frameworks.json and src/orms.json.
// Usage: pnpm sync [path-to-vault-PL-folder]
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { parse } from 'yaml'

const root = process.argv[2] ?? new URL('../../md/personal-notes/dev/PL', import.meta.url).pathname
const LANG = { Python: 'python', TypeScript: 'ts', JavaScript: 'js', Go: 'go', Rust: 'rust', Java: 'java', Kotlin: 'kotlin', 'C#': 'csharp', PHP: 'php', Elixir: 'elixir', Ruby: 'ruby' }
// Display names where the note's file name is lower-case or carries a disambiguation.
const NAMES = {
  fastapi: 'FastAPI', tornado: 'Tornado', sanic: 'Sanic', starlette: 'Starlette', falcon: 'Falcon', litestar: 'Litestar', 'django-ninja': 'Django Ninja', nest: 'NestJS', express: 'Express', fastify: 'Fastify', koa: 'Koa', hono: 'Hono', adonisjs: 'AdonisJS', egg: 'Egg', fresh: 'Fresh', restify: 'Restify', elysia: 'Elysia', trpc: 'tRPC', feathers: 'Feathers', encore: 'Encore', 'Rocket (Rust)': 'Rocket',
  sqlalchemy: 'SQLAlchemy', 'tortoise-orm': 'Tortoise ORM', piccolo: 'Piccolo', sqlmodel: 'SQLModel', peewee: 'Peewee', prisma: 'Prisma', typeorm: 'TypeORM', drizzle: 'Drizzle', sequelize: 'Sequelize', 'mikro-orm': 'MikroORM', objection: 'Objection.js', lucid: 'Lucid', kysely: 'Kysely', knex: 'Knex', mongoose: 'Mongoose', 'Bun (Go ORM)': 'Bun',
}
const KINDS = {
  'web-framework': { out: 'frameworks.json', fields: ['async', 'typings', 'validation', 'openapi', 'websocket', 'graphql', 'orm', 'templates', 'auth', 'cli'], extra: (fm, file) => {
    for (const k of ['speed', 'ease']) if (![1, 2, 3, 4, 5].includes(fm[k])) throw new Error(`${file}: ${k} must be 1-5`)
    return { size: fm.size ?? '', speed: fm.speed, ease: fm.ease, builtOn: fm.built_on ?? '' }
  } },
  orm: { out: 'orms.json', fields: ['async', 'typings', 'migrations', 'postgis'], extra: (fm, file) => {
    for (const k of ['kind', 'pattern', 'databases']) if (!fm[k]) throw new Error(`${file}: needs ${k}`)
    return { kind: fm.kind, pattern: fm.pattern, databases: fm.databases }
  } },
}

const walk = (dir) => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : f.endsWith('.md') ? [join(dir, f)] : []))
const out = Object.fromEntries(Object.keys(KINDS).map((k) => [k, []]))

for (const file of walk(root)) {
  const text = readFileSync(file, 'utf8')
  const m = text.match(/^---\n([\s\S]*?)\n---/)
  if (!m) continue
  let fm
  try {
    fm = parse(m[1])
  } catch (e) {
    throw new Error(`Bad frontmatter in ${file}: ${e.message}`)
  }
  const kind = KINDS[fm?.type]
  if (!kind) continue
  const stem = basename(file, '.md')
  const lang = LANG[fm.language]
  if (!lang) throw new Error(`${file}: unknown language "${fm.language}"`)
  if (typeof fm.stars !== 'number' || !fm.repo || !fm.verdict) throw new Error(`${file}: needs stars, repo and verdict`)
  out[fm.type].push({
    id: stem.replace(/\s*\(.*\)/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-+$/, ''),
    name: NAMES[stem] ?? stem,
    lang,
    verdict: fm.verdict,
    repo: fm.repo,
    stars: fm.stars,
    starsAsOf: String(fm.stars_as_of ?? ''),
    lastPush: String(fm.last_push ?? ''),
    year: Number(fm.first_release),
    ...kind.extra(fm, file),
    features: Object.fromEntries(kind.fields.map((k) => [k, fm[k] == null ? '' : String(fm[k])])),
  })
}
for (const [type, items] of Object.entries(out)) {
  items.sort((a, b) => b.stars - a.stars)
  const ids = items.map((f) => f.id)
  if (new Set(ids).size !== ids.length) throw new Error(`duplicate ${type} ids`)
  writeFileSync(new URL(`../src/${KINDS[type].out}`, import.meta.url), JSON.stringify(items, null, 2) + '\n')
  console.log(`wrote ${items.length} ${type} notes to src/${KINDS[type].out}`)
}
