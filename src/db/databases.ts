import data from './databases.json' with { type: 'json' }
import type { LangId } from '../languages/languages.ts'

// Generated from the Obsidian vault by `pnpm sync` (notes with `type: database` and `compass: true`); edit the notes, not the JSON.
export type ScaleFeature = 'replication' | 'partitioning' | 'sharding'
export type Db = {
  id: string
  name: string
  lang: LangId
  verdict: string
  repo: string
  stars: number
  starsAsOf: string
  lastPush: string
  year: number
  model: string
  deployment: string
  features: Record<ScaleFeature, string>
}

export const DBS = data as Db[]
export const SCALE: { key: ScaleFeature; label: string }[] = [
  { key: 'replication', label: 'Replicas' },
  { key: 'partitioning', label: 'Partitioning' },
  { key: 'sharding', label: 'Sharding' },
]
export const level = (v: string): 0 | 1 | 2 => (v.startsWith('+-') ? 1 : v.startsWith('+') ? 2 : 0)
export const detail = (v: string) => v.replace(/^[+-]+\s*/, '')
// Databases whose notes rate replication, partitioning and sharding.
export const scaled = () => DBS.filter((d) => SCALE.every(({ key }) => d.features[key]))
