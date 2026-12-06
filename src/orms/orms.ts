import data from './orms.json' with { type: 'json' }
import { FRAMEWORKS, TREE } from '../frameworks/frameworks.ts'
import type { LangId } from '../languages/languages.ts'

// Generated from the Obsidian vault by `pnpm sync`; edit the notes, not the JSON.
export type OrmFeature = 'async' | 'typings' | 'migrations' | 'postgis'
export type Orm = {
  id: string
  name: string
  lang: LangId
  verdict: string
  repo: string
  stars: number
  starsAsOf: string
  lastPush: string
  year: number
  kind: string
  pattern: string
  databases: string
  features: Record<OrmFeature, string>
}

export const ORMS = data as Orm[]
export const ORM = Object.fromEntries(ORMS.map((o) => [o.id, o])) as Record<string, Orm>

// Same ecosystem groups as the Frameworks tab, keeping only those with ORMs.
export const ORM_GROUPS = TREE.map(({ title, langs }) => ({ title, langs, ids: ORMS.filter((o) => langs.includes(o.lang)).map((o) => o.id) })).filter((g) => g.ids.length)

// How much SQL you write, from "models hide it" to "you write it".
export const ABSTRACTION = [
  { title: 'Models hide SQL', sub: 'active record: the object saves itself' },
  { title: 'Mapped objects', sub: 'data mapper: a session saves plain objects' },
  { title: 'Schema → generated client', sub: 'a schema file generates the API' },
  { title: 'SQL-shaped code', sub: 'query builders that read like SQL' },
  { title: 'You write SQL', sub: 'tools check or generate code from it' },
]
export function abstraction(o: Orm): number {
  const k = o.kind.toLowerCase()
  const p = o.pattern.toLowerCase()
  if (k.includes('sql →') || k === 'sql toolkit') return 4
  if (k === 'query builder' || p.startsWith('sql-first') || p.includes('query builder')) return 3
  if (p.startsWith('schema-first')) return 2
  if (p.startsWith('data mapper')) return 1
  if (p.startsWith('active record') || p.startsWith('schema-based')) return 0
  return -1
}

// Type safety, from untyped up to queries checked at compile time.
export const SAFETY = [
  { title: 'Loose or untyped', sub: 'types are missing or too broad to catch mistakes' },
  { title: 'Typed models', sub: 'models are typed; queries are checked a little' },
  { title: 'Generated from a schema', sub: 'a code generator writes exact types' },
  { title: 'Inferred, no codegen', sub: 'types flow from schema code, nothing to regenerate' },
  { title: 'Checked at compile time', sub: 'queries are verified against the database schema' },
]
export function safety(o: Orm): number {
  const t = o.features.typings.toLowerCase()
  if (t.includes('compile time')) return 4
  if (t.includes('inferred')) return 3
  if (t.includes('generated')) return 2
  if (t.startsWith('-') || t.startsWith('+-') || t.includes('loose')) return 0
  if (t.startsWith('+')) return 1
  return -1
}

// Databases, parsed from the free-text property; "same as X" borrows X's list.
export const DBS = ['PostgreSQL', 'MySQL', 'SQLite', 'SQL Server', 'Oracle', 'MongoDB'] as const
export type Db = (typeof DBS)[number]
const ALL_SQL: Db[] = ['PostgreSQL', 'MySQL', 'SQLite', 'SQL Server', 'Oracle']
export function databases(o: Orm, seen = new Set<string>()): { dbs: Set<Db>; other: string[] } {
  const raw = o.databases.trim()
  const same = raw.match(/^same as (.+)$/i)
  if (same) {
    const base = ORMS.find((x) => x.name.toLowerCase() === same[1].toLowerCase())
    if (base && !seen.has(base.id)) return databases(base, new Set([...seen, o.id]))
  }
  if (/almost every sql/i.test(raw)) return { dbs: new Set(ALL_SQL), other: [] }
  const dbs = new Set<Db>()
  const other: string[] = []
  for (const part of raw.split(',').map((s) => s.trim()).filter(Boolean)) {
    const hit = DBS.find((d) => part.toLowerCase() === d.toLowerCase()) ?? (part.toLowerCase() === 'mariadb' ? 'MySQL' : undefined)
    if (hit) dbs.add(hit)
    else other.push(part)
  }
  return { dbs, other }
}
// Frameworks whose "orm" property names this ORM (e.g. NestJS → TypeORM, Gin → GORM).
export const usedBy = (o: Orm) => FRAMEWORKS.filter((f) => new RegExp(`\\b${o.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(f.features.orm)).map((f) => f.id)

// ORMs that belong to one framework.
export const PART_OF: Record<string, string> = { 'django-orm': 'django', lucid: 'adonisjs' }
