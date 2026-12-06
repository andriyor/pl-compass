import { useState } from 'react'
import { siClaudecode, siGooglegemini, siKimi, siOpencode, siQwen, siVercel } from 'simple-icons'
import { BrandIcon } from '../components/BrandIcon.tsx'
import { DetailStack } from '../components/Picker.tsx'
import { Section } from '../components/Section.tsx'
import data from './agentclis.json' with { type: 'json' }

// Generated from the Obsidian vault by `pnpm sync` (every `type: agent-cli` note); edit the notes, not the JSON.
type Agent = (typeof data)[number]
type Feature = keyof Agent['features']
export const AGENTS = data as Agent[]
const BY_ID = Object.fromEntries(AGENTS.map((a) => [a.id, a]))
const KINDS = [
  ['vendor', 'From the model makers', 'Built by the company behind the models, tied to its models and subscription.'],
  ['agnostic', 'Any model', 'Harnesses that drive models from many providers, often local ones too.'],
] as const
const GROUPS = KINDS.map(([kind, title, lead]) => ({ kind, title, lead, agents: AGENTS.filter((a) => a.kind === kind) }))

const LOGO: Record<string, { path: string; color: string }> = Object.fromEntries(
  ([['claude', siClaudecode], ['gemini-cli', siGooglegemini], ['opencode', siOpencode], ['qwen', siQwen], ['fx', siVercel], ['kimi-code', siKimi]] as const).map(([id, i]) => [id, { path: i.path, color: i.hex === '000000' ? '#f0efec' : `#${i.hex}` }]),
)
const Logo = ({ a, size = 20 }: { a: Agent; size?: number }) => <BrandIcon id="" name={a.name} size={size} logo={LOGO[a.id] ?? (a.icon ? { img: a.icon } : undefined)} />

const FEATURES: [Feature, string][] = [
  ['subscription_login', 'Subscription'],
  ['local_models', 'Local models'],
  ['mcp', 'MCP'],
  ['skills', 'Skills'],
  ['hooks', 'Hooks'],
  ['plugins', 'Plugins'],
  ['subagents', 'Subagents'],
  ['sandbox', 'Sandbox'],
  ['headless', 'Headless'],
  ['statusline', 'Status line'],
  ['notifications', 'Notifications'],
  ['prompt_suggestions', 'Suggestions'],
  ['browser_extension', 'Browser'],
  ['agents_md', 'AGENTS.md'],
]
// The notes write "+ (how)", "- (why not)", "?" for not checked, or plain text for something in between ("via hooks").
// A subscription value is the plan name itself, so any text there counts as yes.
type Level = 'yes' | 'some' | 'no' | 'unknown'
const level = (k: Feature, v: string): Level => {
  const t = v.trim()
  if (t.startsWith('?')) return 'unknown'
  if (!t || t.startsWith('-') || /^no\b/.test(t)) return 'no'
  if (t.startsWith('+') || k === 'subscription_login') return 'yes'
  return 'some'
}
const CELL: Record<Level, { bg: string; fg: string; mark: string }> = {
  yes: { bg: '#86b6ef', fg: '#0b0b0b', mark: '✓' },
  some: { bg: '#3d5675', fg: '#f0efec', mark: '~' },
  no: { bg: '#232322', fg: '#898781', mark: '–' },
  unknown: { bg: '#232322', fg: '#898781', mark: '?' },
}
// "+ (Ollama)" reads better as "Ollama" in the details.
const detail = (v: string) => v.replace(/^[+-]\s*\((.*)\)$/, '$1').replace(/^\+\s*/, 'yes ').replace(/^-$/, 'no').trim()
const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n))
const tags = (a: Agent) => [a.openSource.startsWith('no') ? 'proprietary' : 'open source', ...(a.lang ? [a.lang] : [])]

function Detail({ id }: { id: string }) {
  const a = BY_ID[id]
  const rows: [string, string][] = [
    ['Models', a.models],
    ['Subscription', detail(a.features.subscription_login)],
    ['Local models', detail(a.features.local_models)],
    ['Sandbox', detail(a.features.sandbox)],
    ['IDE', a.ide],
    ['Licence', a.openSource],
    ['UI', a.animation],
    ['Agent apps', a.ade.join(', ')],
    ['Stars', a.stars === null ? '' : `${fmt(a.stars)}${a.starsAsOf ? ` (${a.starsAsOf})` : ''}`],
  ]
  return (
    <div className="rounded-xl bg-surface p-5 ring-1 ring-white/10">
      <div className="flex items-center gap-3">
        <Logo a={a} size={32} />
        <div>
          <p className="text-lg font-semibold text-ink">{a.name}</p>
          <p className="text-xs text-muted">#{a.rank} in my ranking</p>
        </div>
      </div>
      <p className="mt-3 text-sm text-ink-2">{a.verdict}</p>
      <dl className="mt-4 grid grid-cols-[7rem_1fr] gap-x-3 gap-y-1.5 text-sm">
        {rows.filter(([, v]) => v && v !== '?').map(([k, v]) => (
          <div key={k} className="contents"><dt className="text-muted">{k}</dt><dd className="text-ink-2">{v}</dd></div>
        ))}
      </dl>
      {a.repo && <a href={a.repo} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-xs text-ink-2 underline decoration-axis underline-offset-2 hover:text-ink">GitHub</a>}
    </div>
  )
}

export function AgentClisPage() {
  const [selected, setSelected] = useState(AGENTS[0].id)
  const ids = AGENTS.map((a) => a.id)
  const pick = (id: string) => ({ onMouseEnter: () => setSelected(id), onFocus: () => setSelected(id), onClick: () => setSelected(id) })
  return (
    <>
      <Section n="01" title="Ranked" lead="Coding agents that run in the terminal, split into the model makers’ own CLIs and the harnesses that take any model, and ranked for my everyday use: how far each one extends (hooks, subagents, MCP, plugins), which models and subscriptions it takes, and whether it is still moving. Pick one for the details.">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <div className="space-y-6">
            {GROUPS.map((g) => (
              <div key={g.kind}>
                <h3 className="mb-1 text-[11px] font-medium tracking-[0.14em] text-muted uppercase">{g.title}</h3>
                <p className="mb-2 text-xs text-ink-2">{g.lead}</p>
                <ol className="space-y-1">
                  {g.agents.map((a) => (
                    <li key={a.id}>
                      <button {...pick(a.id)} className={`grid w-full grid-cols-[1.75rem_1fr_auto] items-center gap-3 rounded-lg px-2.5 py-2 text-left text-sm transition ${a.id === selected ? 'bg-surface ring-2 ring-ink' : 'bg-surface/50 ring-1 ring-white/5 hover:bg-surface'}`}>
                        <span className="font-mono text-xs text-muted tabular-nums">{a.rank}</span>
                        <span className="min-w-0">
                          <span className="flex items-center gap-2.5 text-ink"><Logo a={a} /><span className="truncate">{a.name}</span></span>
                          <span className="mt-0.5 block truncate text-xs text-muted">{a.verdict}</span>
                        </span>
                        <span className="hidden gap-1 sm:flex">{tags(a).map((t) => <span key={t} className="rounded-full bg-raised px-1.5 py-px text-[10px] text-muted">{t}</span>)}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
          <DetailStack ids={ids} selected={selected}>{(id) => <Detail id={id} />}</DetailStack>
        </div>
      </Section>

      <Section n="02" title="Features" lead="Each agent against the features I compare. ✓ is there, ~ is there in some form (through a plugin or hook, or a different file name), a dash is missing and ? is not checked yet. Hover a cell for the note.">
        <div className="overflow-x-auto rounded-xl bg-surface p-4 ring-1 ring-white/10">
          <table className="w-full min-w-[960px] border-separate border-spacing-[2px] text-sm">
            <thead>
              <tr>
                <th className="text-left font-normal text-muted">Agent</th>
                {FEATURES.map(([k, label]) => <th key={k} className="pb-2 text-center text-[11px] font-medium text-muted">{label}</th>)}
              </tr>
            </thead>
            {GROUPS.map((g) => (
              <tbody key={g.kind}>
                <tr><td colSpan={FEATURES.length + 1} className="pt-3 pb-1 text-[11px] font-medium tracking-[0.14em] text-muted uppercase">{g.title}</td></tr>
                {g.agents.map((a) => {
                  const on = a.id === selected
                  return (
                    <tr key={a.id} tabIndex={0} {...pick(a.id)} className="cursor-pointer">
                      <td className={`py-1 pr-3 whitespace-nowrap ${on ? 'text-ink' : 'text-ink-2'}`}><span className="flex items-center gap-2"><Logo a={a} />{a.name}</span></td>
                      {FEATURES.map(([k, label]) => {
                        const v = a.features[k]
                        const c = CELL[level(k, v)]
                        return (
                          <td key={k} className="p-0">
                            <div className="rounded-[4px] py-1 text-center text-xs font-medium" style={{ background: c.bg, color: c.fg, filter: on ? 'none' : 'brightness(0.8)' }} title={`${label}: ${v || 'not recorded'}`}>{c.mark}</div>
                          </td>
                        )
                      })}
                    </tr>
                  )
                })}
              </tbody>
            ))}
          </table>
        </div>
      </Section>
    </>
  )
}
