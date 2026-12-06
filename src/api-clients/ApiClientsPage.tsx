import { useState } from 'react'
import { siBruno, siHoppscotch, siHttpie, siInsomnia, siPostman, siYaak } from 'simple-icons'
import { BrandIcon } from '../components/BrandIcon.tsx'
import { DetailStack } from '../components/Picker.tsx'
import { Section } from '../components/Section.tsx'
import { API_CLIENT, API_CLIENTS, API_FEATURES, LANG_NAMES, OS_NAMES, type ApiClient } from './apiclients.ts'
import { detail, level } from '../terminals/terminals.ts'

// Simple Icons logos where one exists; dark ones get the page ink so they show on the dark surface.
const light = (hex: string) => {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.3 ? '#f0efec' : `#${hex}`
}
const LOGO: Record<string, { path: string; color: string }> = Object.fromEntries(
  ([['bruno', siBruno], ['yaak', siYaak], ['postman', siPostman], ['insomnia', siInsomnia], ['hoppscotch', siHoppscotch], ['httpie', siHttpie]] as const).map(([id, i]) => [id, { path: i.path, color: light(i.hex) }]),
)
// The rest use their own app icon or favicon from the repo or site (public/logos/api/). Insomnium (repo is a zip) and NativeRest (site down) have none.
const IMG: Record<string, string> = { testfully: 'logos/api/testfully.svg', ...Object.fromEntries(['requestly', 'apidog', 'paw', 'thunder', 'firecamp', 'keyrunner', 'restfox', 'apidash', 'getapi', 'milkman', 'zaku', 'tinyrequest'].map((id) => [id, `logos/api/${id}.png`])) }
const Logo = ({ c, size = 20 }: { c: ApiClient; size?: number }) => <BrandIcon id={`api-${c.id}`} name={c.name} size={size} logo={LOGO[c.id] ?? (IMG[c.id] ? { img: IMG[c.id] } : undefined)} />

const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n))
const tags = (c: ApiClient) => [c.openSource ? 'open source' : 'closed', c.local && 'local, no account', c.native && 'native'].filter(Boolean) as string[]

const CELL = [
  { bg: '#232322', ink: '#898781', mark: '–', word: 'no' },
  { bg: '#184f95', ink: '#f0efec', mark: '◐', word: 'partly' },
  { bg: '#86b6ef', ink: '#0b0b0b', mark: '✓', word: 'yes' },
]

function Detail({ id }: { id: string }) {
  const c = API_CLIENT[id]
  const rows: [string, string][] = [
    ['Written in', c.lang.split(',').map((l) => LANG_NAMES[l.trim()] ?? l).join(', ')],
    ['Runs on', c.platforms.map((p) => OS_NAMES[p] ?? p).join(', ')],
    ['Requests on disk', c.store],
    ['AI agents', c.ai],
    ['Paid tier', c.features.pro_version ? 'yes' : ''],
  ]
  const known = API_FEATURES.filter(([k]) => c.features[k])
  return (
    <div className="rounded-xl bg-surface p-5 ring-1 ring-white/10">
      <div className="flex items-center gap-3">
        <Logo c={c} size={32} />
        <div>
          <p className="text-lg font-semibold text-ink">{c.name}</p>
          <p className="text-xs text-muted">#{c.rankFeatures} by features · #{c.rankModernity} by modernity{c.stars !== null && ` · ${fmt(c.stars)}★`}</p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">{tags(c).map((t) => <span key={t} className="rounded-full bg-raised px-2 py-0.5 text-[11px] text-ink-2">{t}</span>)}</div>
      <dl className="mt-4 grid grid-cols-[7.5rem_1fr] gap-x-3 gap-y-1.5 text-sm">
        {rows.filter(([, v]) => v).map(([k, v]) => (
          <div key={k} className="contents"><dt className="text-muted">{k}</dt><dd className="text-ink-2">{v}</dd></div>
        ))}
      </dl>
      {known.length > 0 && (
        <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
          {known.map(([k, label]) => {
            const v = level(c.features[k])
            return <li key={k} className="flex items-center gap-1.5 text-ink-2" title={detail(c.features[k]) || undefined}><span className="w-3 text-center" style={{ color: CELL[Math.max(v, 0)].bg === '#232322' ? '#898781' : '#86b6ef' }}>{CELL[Math.max(v, 0)].mark}</span>{label}</li>
          })}
        </ul>
      )}
      <div className="mt-4 flex gap-4 text-xs">
        {c.repo && <a href={c.repo} target="_blank" rel="noopener noreferrer" className="text-ink-2 underline decoration-axis underline-offset-2 hover:text-ink">GitHub</a>}
        {c.site && <a href={c.site} target="_blank" rel="noopener noreferrer" className="text-ink-2 underline decoration-axis underline-offset-2 hover:text-ink">Website</a>}
      </div>
    </div>
  )
}

// Features rank against modernity rank: both are ours, 1 is best, so the best of both sits top left.
function RankMap({ selected, onPick }: { selected: string; onPick: (id: string) => void }) {
  const n = API_CLIENTS.length
  const W = 720, H = 420, L = 44, B = 36, T = 14, R = 16
  const x = (r: number) => L + ((r - 1) / (n - 1)) * (W - L - R)
  const y = (r: number) => T + ((r - 1) / (n - 1)) * (H - T - B)
  return (
    <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="min-w-[560px]" role="img" aria-label="API clients by features rank and modernity rank">
          <line x1={L} x2={W - R} y1={H - B} y2={H - B} stroke="#383835" />
          <line x1={L} x2={L} y1={T} y2={H - B} stroke="#383835" />
          <text x={L} y={H - 10} className="fill-muted text-[11px]">← more modern</text>
          <text x={W - R} y={H - 10} textAnchor="end" className="fill-muted text-[11px]">older →</text>
          <text x={12} y={T + 8} className="fill-muted text-[11px]" transform={`rotate(-90 12 ${T + 8})`} textAnchor="end">more features ↑</text>
          {API_CLIENTS.map((c) => {
            const on = c.id === selected
            const cx = x(c.rankModernity), cy = y(c.rankFeatures)
            return (
              <g key={c.id} onMouseEnter={() => onPick(c.id)} onClick={() => onPick(c.id)} className="cursor-pointer">
                <circle cx={cx} cy={cy} r={14} fill="transparent" />
                <circle cx={cx} cy={cy} r={on ? 6 : 4.5} fill={c.openSource ? '#3987e5' : '#898781'} stroke="#1a1a19" strokeWidth={2} />
                {/* labels near the right edge go on the left of the dot so they aren't cut off */}
                <text x={cx > W * 0.78 ? cx - 9 : cx + 9} y={cy + 4} textAnchor={cx > W * 0.78 ? 'end' : 'start'} className={`text-[11px] ${on ? 'fill-ink font-semibold' : 'fill-ink-2'}`}>{c.name}</text>
                <title>{`${c.name}: #${c.rankFeatures} by features, #${c.rankModernity} by modernity`}</title>
              </g>
            )
          })}
        </svg>
      </div>
      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        <span className="flex items-center gap-1.5"><i className="inline-block size-2.5 rounded-full bg-[#3987e5]" />open source</span>
        <span className="flex items-center gap-1.5"><i className="inline-block size-2.5 rounded-full bg-muted" />closed source</span>
        <span>Both axes are our rankings, 1 = best.</span>
      </p>
    </div>
  )
}

export function ApiClientsPage() {
  const [selected, setSelected] = useState(API_CLIENTS[0].id)
  const recorded = API_CLIENTS.filter((c) => API_FEATURES.some(([k]) => c.features[k]))
  return (
    <>
      <Section n="01" title="Ranked" lead="API clients ranked by the features that matter for day-to-day API work: scripting, chaining requests, saving responses and running tests from the CLI. Pick one for the details.">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <ol className="space-y-1">
            {API_CLIENTS.map((c) => {
              const on = c.id === selected
              return (
                <li key={c.id}>
                  <button onMouseEnter={() => setSelected(c.id)} onFocus={() => setSelected(c.id)} onClick={() => setSelected(c.id)} className={`grid w-full grid-cols-[1.75rem_1fr_auto] items-center gap-3 rounded-lg px-2.5 py-2 text-left text-sm transition ${on ? 'bg-surface ring-2 ring-ink' : 'bg-surface/50 ring-1 ring-white/5 hover:bg-surface'}`}>
                    <span className="font-mono text-xs text-muted tabular-nums">{c.rankFeatures}</span>
                    <span className="flex min-w-0 items-center gap-2.5 text-ink">
                      <Logo c={c} />
                      <span className="truncate">{c.name}</span>
                      {c.stars !== null && <span className="shrink-0 font-mono text-[11px] text-muted tabular-nums">{fmt(c.stars)}★</span>}
                    </span>
                    <span className="hidden gap-1 sm:flex">{tags(c).map((t) => <span key={t} className="rounded-full bg-raised px-1.5 py-px text-[10px] text-muted">{t}</span>)}</span>
                  </button>
                </li>
              )
            })}
          </ol>
          <DetailStack ids={API_CLIENTS.map((c) => c.id)} selected={selected}>{(id) => <Detail id={id} />}</DetailStack>
        </div>
      </Section>

      <Section n="02" title="Features" lead={`The ${recorded.length} clients with features recorded, against the features the ranking is built on. Hover a cell for the details.`}>
        <div className="overflow-x-auto rounded-xl bg-surface p-4 ring-1 ring-white/10">
          <table className="w-full min-w-[760px] border-separate border-spacing-[2px] text-sm">
            <thead>
              <tr>
                <th className="text-left font-normal text-muted">Client</th>
                {API_FEATURES.map(([k, label]) => <th key={k} className="w-24 pb-2 text-center align-bottom text-xs font-medium text-muted">{label}</th>)}
              </tr>
            </thead>
            <tbody>
              {recorded.map((c) => {
                const on = c.id === selected
                return (
                  <tr key={c.id} tabIndex={0} onMouseEnter={() => setSelected(c.id)} onFocus={() => setSelected(c.id)} className="cursor-pointer">
                    <td className={`py-1 pr-3 whitespace-nowrap ${on ? 'text-ink' : 'text-ink-2'}`}><span className="flex items-center gap-2"><Logo c={c} />{c.name}</span></td>
                    {API_FEATURES.map(([k, label]) => {
                      const v = level(c.features[k])
                      return (
                        <td key={k} className="p-0">
                          {v < 0 ? (
                            <div className="rounded-[4px] py-1 text-center text-xs text-muted/50" title={`${label}: not recorded`}>·</div>
                          ) : (
                            <div className="rounded-[4px] py-1 text-center text-xs font-medium" style={{ background: CELL[v].bg, color: CELL[v].ink, filter: on ? 'none' : 'brightness(0.8)' }} title={`${label}: ${CELL[v].word}${detail(c.features[k]) ? ` (${detail(c.features[k])})` : ''}`}>
                              {CELL[v].mark}
                            </div>
                          )}
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-muted">✓ yes · ◐ partly · – no · · not recorded</p>
        </div>
      </Section>

      <Section n="03" title="Features against modernity" lead="Where each client sits on both of our rankings. Yaak and Bruno lead on both; Postman has the features but feels the oldest. Hover a dot for its two ranks.">
        <RankMap selected={selected} onPick={setSelected} />
      </Section>
    </>
  )
}
