import data from './frontends.json' with { type: 'json' }
import type { LangId } from '../languages/languages.ts'

// Generated from the Obsidian vault by `pnpm sync`; edit the notes, not the JSON.
export type FrontFeature = 'ssr' | 'routing' | 'state' | 'typescript' | 'web_components'
export type Front = {
  id: string
  name: string
  lang: LangId
  verdict: string
  repo: string
  stars: number
  starsAsOf: string
  lastPush: string
  year: number
  category: string
  builtOn: string
  backedBy: string
  rendering: string
  templating: string
  reactivity: string
  features: Record<FrontFeature, string>
}

export const FRONTS = data as Front[]
export const FRONT = Object.fromEntries(FRONTS.map((f) => [f.id, f])) as Record<string, Front>

export const FEATURES: { key: FrontFeature; label: string }[] = [
  { key: 'ssr', label: 'SSR' },
  { key: 'routing', label: 'Routing' },
  { key: 'state', label: 'State' },
  { key: 'typescript', label: 'TypeScript' },
  { key: 'web_components', label: 'Web components' },
]
export const level = (v: string): 0 | 1 | 2 => (v.startsWith('+-') ? 1 : v.startsWith('+') ? 2 : 0)
export const detail = (v: string) => v.replace(/^[+-]+\s*/, '')

// Meta-frameworks nest under the library they build on (Next.js under React).
export const parentOf = (f: Front) => FRONTS.find((p) => p.id !== f.id && p.name === f.builtOn)?.id
export const childrenOf = (id: string) => FRONTS.filter((f) => parentOf(f) === id).map((f) => f.id)

export const KINDS = [
  { title: 'UI libraries', sub: 'components and reactivity; meta-frameworks build on them' },
  { title: 'App frameworks', sub: 'router, forms, DI and conventions in one box' },
  { title: 'Web components', sub: 'standard custom elements that work in any framework' },
  { title: 'HTML-first', sub: 'sprinkle behaviour onto server-rendered HTML' },
  { title: 'Content sites', sub: 'framework-agnostic, ships little JS by default' },
] as const
export function kind(f: Front): number {
  const c = f.category.toLowerCase()
  if (c.includes('web components')) return 2
  if (c.includes('html-first')) return 3
  if (c.includes('app framework')) return 1
  if (c.includes('meta-framework') && !parentOf(f) && !c.includes('ui library')) return 4
  return 0
}

// How a library turns state changes into DOM updates. Meta-frameworks inherit theirs.
export const RENDER = [
  { title: 'Virtual DOM', sub: 're-render, diff, patch' },
  { title: 'Compiled', sub: 'a compiler writes the DOM updates' },
  { title: 'Fine-grained signals', sub: 'only the changed node updates' },
  { title: 'Resumable', sub: 'no hydration; code loads on interaction' },
  { title: 'Template instructions', sub: 'templates compiled to update instructions (Ivy, Glimmer)' },
  { title: 'Template literals', sub: 'web-component templates patch only dynamic parts' },
  { title: 'Direct DOM', sub: 'bindings or attributes on the real DOM' },
  { title: 'Server HTML', sub: 'the server renders, the client swaps or hydrates islands' },
] as const
export function render(f: Front): number {
  const r = f.rendering.toLowerCase()
  if (parentOf(f)) return -1
  if (r.includes('resumable')) return 3
  if (r.startsWith('server')) return 7
  if (r.includes('virtual dom') && !r.includes('no virtual dom')) return 0
  if (r.includes('fine-grained')) return 2
  if (r.startsWith('compiled')) return 1
  if (r.includes('incremental dom') || r.includes('glimmer')) return 4
  if (r.includes('lit-html') || r.includes('template') || r.includes('html templates')) return 5
  if (r.includes('real dom')) return 6
  return -1
}
