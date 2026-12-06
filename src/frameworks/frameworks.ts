import data from './frameworks.json' with { type: 'json' }
import type { LangId } from '../languages/languages.ts'

// Generated from the Obsidian vault by `pnpm sync`; edit the notes, not the JSON.
export type Feature = 'async' | 'typings' | 'validation' | 'openapi' | 'websocket' | 'graphql' | 'orm' | 'templates' | 'auth' | 'cli'
export type Framework = {
  id: string
  name: string
  lang: LangId
  verdict: string
  repo: string
  stars: number
  starsAsOf: string
  lastPush: string
  year: number
  size: string
  speed: 1 | 2 | 3 | 4 | 5 // hand-rated, 5 = fastest
  ease: 1 | 2 | 3 | 4 | 5 // hand-rated, 5 = quickest to get productive in
  builtOn: string
  features: Record<Feature, string>
}

export const FRAMEWORKS = data as Framework[]
export const FW = Object.fromEntries(FRAMEWORKS.map((f) => [f.id, f])) as Record<string, Framework>

export const FEATURES: { key: Feature; label: string }[] = [
  { key: 'async', label: 'Async' },
  { key: 'typings', label: 'Types' },
  { key: 'validation', label: 'Validation' },
  { key: 'openapi', label: 'OpenAPI' },
  { key: 'websocket', label: 'WebSocket' },
  { key: 'graphql', label: 'GraphQL' },
  { key: 'orm', label: 'ORM' },
  { key: 'templates', label: 'Templates' },
  { key: 'auth', label: 'Auth' },
  { key: 'cli', label: 'CLI' },
]

// "+" built in or first-party, "+-" partly, "-" not included (a community option may follow).
export const level = (v: string): 0 | 1 | 2 => (v.startsWith('+-') ? 1 : v.startsWith('+') ? 2 : 0)
export const detail = (v: string) => v.replace(/^[+-]+\s*/, '')

// What each framework is built on. Roots are foundations (servers, runtimes, standards);
// `fw` marks a framework node. Every framework appears exactly once (checked by a test).
export type Node = { label?: string; fw?: string; note?: string; children?: Node[] }
export const TREE: { title: string; langs: LangId[]; roots: Node[] }[] = [
  {
    title: 'Python',
    langs: ['python'],
    roots: [
      { label: 'ASGI', children: [{ fw: 'starlette', children: [{ fw: 'fastapi' }] }, { fw: 'litestar' }] },
      { label: 'WSGI / ASGI', children: [{ fw: 'django', children: [{ fw: 'django-ninja' }] }, { fw: 'falcon' }] },
      { label: 'WSGI (Werkzeug)', children: [{ fw: 'flask' }] },
      { label: 'asyncio', children: [{ fw: 'aiohttp' }] },
      { label: 'own server', children: [{ fw: 'tornado' }, { fw: 'sanic' }] },
    ],
  },
  {
    title: 'JavaScript / TypeScript',
    langs: ['js', 'ts'],
    roots: [
      {
        label: 'Node http',
        children: [
          { fw: 'express', children: [{ fw: 'nest', note: 'or on Fastify' }] },
          { fw: 'fastify' },
          { fw: 'koa', children: [{ fw: 'egg' }, { fw: 'feathers', note: 'or on Express' }] },
          { fw: 'hapi' },
          { fw: 'restify' },
          { fw: 'adonisjs' },
        ],
      },
      { label: 'Web standards (Fetch API)', children: [{ fw: 'hono' }] },
      { label: 'Bun', children: [{ fw: 'elysia' }] },
      { label: 'Deno', children: [{ fw: 'fresh' }] },
      { label: 'any server, via adapters', children: [{ fw: 'trpc' }] },
      { label: 'own Rust runtime', children: [{ fw: 'encore' }] },
    ],
  },
  {
    title: 'Go',
    langs: ['go'],
    roots: [
      { label: 'net/http (standard library)', children: [{ fw: 'gin' }, { fw: 'echo' }, { fw: 'chi' }] },
      { label: 'fasthttp', note: 'not net/http compatible', children: [{ fw: 'fiber' }] },
    ],
  },
  {
    title: 'Rust',
    langs: ['rust'],
    roots: [{ label: 'Tokio', children: [{ label: 'Hyper', children: [{ fw: 'axum', note: '+ Tower' }, { fw: 'rocket' }] }, { fw: 'actix-web' }] }],
  },
  {
    title: 'JVM',
    langs: ['java', 'kotlin'],
    roots: [
      { label: 'Spring Framework', children: [{ fw: 'spring-boot' }] },
      { label: 'Vert.x', children: [{ fw: 'quarkus' }] },
      { label: 'Netty + coroutines', children: [{ fw: 'ktor' }] },
    ],
  },
  { title: '.NET', langs: ['csharp'], roots: [{ label: 'Kestrel', children: [{ fw: 'asp-net-core' }] }] },
  {
    title: 'PHP',
    langs: ['php'],
    roots: [
      { label: 'Symfony components', children: [{ fw: 'symfony' }, { fw: 'laravel' }] },
      { label: 'C extension', children: [{ fw: 'phalcon' }] },
    ],
  },
  { title: 'Elixir', langs: ['elixir'], roots: [{ label: 'BEAM + Plug', children: [{ fw: 'phoenix' }] }] },
  { title: 'Ruby', langs: ['ruby'], roots: [{ label: 'Rack', children: [{ fw: 'rails' }] }] },
]

export const treeIds = (nodes: Node[]): string[] => nodes.flatMap((n) => [...(n.fw ? [n.fw] : []), ...treeIds(n.children ?? [])])

// Path from a root to a framework, to highlight what it stands on.
export function pathTo(id: string, nodes: Node[], trail: Node[] = []): Node[] | null {
  for (const n of nodes) {
    const t = [...trail, n]
    if (n.fw === id) return t
    const found = pathTo(id, n.children ?? [], t)
    if (found) return found
  }
  return null
}
