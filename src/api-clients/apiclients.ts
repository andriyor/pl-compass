import data from './apiclients.json' with { type: 'json' }

// Generated from the Obsidian vault by `pnpm sync` (every `type: api-client` note); edit the notes, not the JSON.
export type ApiClient = {
  id: string
  name: string
  rankFeatures: number // our ranking by features, 1 = best
  rankModernity: number // our ranking by how modern it is, 1 = most
  stars: number | null
  repo: string
  site: string
  lang: string
  platforms: string[]
  openSource: boolean
  local: boolean // works without an account, data on disk
  native: boolean
  store: string // how requests are kept on disk
  ai: string // how an AI agent can work with it
  features: Record<string, string> // "+", "-", "+-" with optional detail, or "" when not recorded
}

export const API_CLIENTS = data as ApiClient[]
export const API_CLIENT = Object.fromEntries(API_CLIENTS.map((c) => [c.id, c]))

// Matrix columns; `pro_version` is a paid tier, not a feature, so it shows only in the detail panel.
export const API_FEATURES: [string, string][] = [
  ['scripting', 'Scripting'],
  ['fs_in_script', 'Files in scripts'],
  ['request_chaining', 'Request chaining'],
  ['save_response', 'Save responses'],
  ['mock_server', 'Mock server'],
  ['json_path_search', 'JSONPath search'],
  ['clickable_links', 'Clickable links'],
  ['cli_tests', 'CLI test runs'],
]

export const LANG_NAMES: Record<string, string> = { js: 'JavaScript', ts: 'TypeScript', rust: 'Rust', java: 'Java', c: 'C' }
export const OS_NAMES: Record<string, string> = { mac: 'macOS', windows: 'Windows', linux: 'Linux' }
