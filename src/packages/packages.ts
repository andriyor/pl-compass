import data from './packages.json' with { type: 'json' }
import type { LangId } from '../languages/languages.ts'

// Generated from the Obsidian vault by `pnpm sync`; edit the notes, not the JSON.
export type PmFeature =
  | 'hoisted_mode' | 'symlink_store_mode' | 'pnp_mode' | 'isolated_mode'
  | 'parallel' | 'catalogs' | 'interactive_update' | 'disable_scripts' | 'patch' | 'dedupe' | 'disk_space' | 'version_constraints' | 'npx'
export type Pm = {
  id: string
  name: string
  lang: LangId
  verdict: string
  repo: string
  stars: number
  starsAsOf: string
  lastPush: string
  year: number
  rankFit: number
  byOrg: string
  configFile: string
  performance: string
  site: string
  features: Record<PmFeature, string>
}

export const PMS = [...(data as Pm[])].sort((a, b) => b.rankFit - a.rankFit || b.stars - a.stars)
export const PM = Object.fromEntries(PMS.map((p) => [p.id, p])) as Record<string, Pm>

export const LAYOUTS: { key: PmFeature; title: string }[] = [
  { key: 'hoisted_mode', title: 'Hoisted' },
  { key: 'symlink_store_mode', title: 'Symlinked store' },
  { key: 'pnp_mode', title: 'Plug’n’Play' },
  { key: 'isolated_mode', title: 'Isolated' },
]
export const BOX: { key: PmFeature; label: string }[] = [
  { key: 'parallel', label: 'Parallel workspace runs' },
  { key: 'catalogs', label: 'Catalogs' },
  { key: 'interactive_update', label: 'Interactive update' },
  { key: 'disable_scripts', label: 'Blocks install scripts' },
  { key: 'patch', label: 'Patch a dependency' },
  { key: 'dedupe', label: 'Dedupe' },
  { key: 'disk_space', label: 'Shared store on disk' },
  { key: 'version_constraints', label: 'Version constraints' },
  { key: 'npx', label: 'dlx / npx runner' },
]

// -1: the note says nothing; 0 no; 1 partly; 2 yes.
export const level = (v: string): -1 | 0 | 1 | 2 => (!v ? -1 : v.startsWith('+-') ? 1 : v.startsWith('+') ? 2 : 0)
export const detail = (v: string) => v.replace(/^[+-]+\s*/, '')
