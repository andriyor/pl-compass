import { useState } from 'react'
import { BrandIcon } from '../components/BrandIcon.tsx'
import { DetailStack, FitList, Questions, type Question } from '../components/Picker.tsx'
import { Section } from '../components/Section.tsx'
import { detail, level } from '../terminals/terminals.ts'
import { BROWSER as BY_ID, BROWSERS, ENGINES, FEATURES, MEMORY, MEMORY_TABS, TAB_MANAGERS, recommend, withTabFeatures, type Answers, type Browser } from './browsers.ts'

const QUESTIONS: Question<Answers>[] = [
  { key: 'focus', wide: true, label: 'What matters most?', options: [['tabs', 'Lots of tabs, organised'], ['memory', 'Low memory with many tabs'], ['open', 'Open source']] },
  { key: 'engine', label: 'Engine?', options: [['any', 'Any'], ['Blink', 'Chromium (Chrome extensions)'], ['other', 'Not Chromium']] },
  { key: 'open', label: 'Open source?', options: [['yes', 'Required'], ['any', 'Don’t care']] },
  { key: 'phone', label: 'Same browser on the phone?', options: [['any', 'Don’t care'], ['android', 'Android'], ['ios', 'iPhone']] },
]

const Logo = ({ id, size = 20 }: { id: string; size?: number }) => <BrandIcon id={`br-${id}`} name={BY_ID[id]?.name ?? id} size={size} />
const fmt = (n: number) => (n >= 1_000_000 ? `${n / 1_000_000}M` : n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n))
const openSource = (b: Browser) => ['closed', 'partly open', 'open source'][level(b.openSource)] ?? ''
const shutDate = (b: Browser) => b.discontinued.slice(0, 10)
const tags = (b: Browser) => [b.discontinued && `shuts down ${shutDate(b)}`, b.engine, openSource(b), b.use].filter(Boolean)
const CELL = [
  { bg: 'transparent', ink: '#52514e', mark: '·' },
  { bg: '#232322', ink: '#898781', mark: '–' },
  { bg: '#184f95', ink: '#f0efec', mark: '◐' },
  { bg: '#86b6ef', ink: '#0b0b0b', mark: '✓' },
]

function Detail({ id }: { id: string }) {
  const b = BY_ID[id]
  const rows: [string, string][] = [
    ['Engine', b.engine],
    ['Based on', b.basedOn],
    ['Source', detail(b.openSource) || openSource(b)],
    ['Written in', b.lang],
    ['Platforms', b.platforms.join(', ')],
    ['Stars', b.stars === null ? '' : fmt(b.stars)],
    ['Verdict', b.verdict],
    ['Shuts down', b.discontinued.replace(/^\d{4}-\d{2}-\d{2}:\s*/, `${shutDate(b)}: `)],
  ]
  const feats = FEATURES.filter(([k]) => b.features[k] != null)
  return (
    <div className="rounded-xl bg-surface p-5 ring-1 ring-white/10">
      <div className="flex items-center gap-3">
        <Logo id={b.id} size={32} />
        <div>
          <p className="text-lg font-semibold text-ink">{b.name}</p>
          <p className="text-xs text-muted">#{b.rank} in my ranking</p>
        </div>
      </div>
      <dl className="mt-4 grid grid-cols-[6.5rem_1fr] gap-x-3 gap-y-1.5 text-sm">
        {rows.filter(([, v]) => v).map(([k, v]) => (
          <div key={k} className="contents"><dt className="text-muted">{k}</dt><dd className="break-words text-ink-2">{v}</dd></div>
        ))}
      </dl>
      {feats.length > 0 && (
        <ul className="mt-4 space-y-1 text-xs">
          {feats.map(([k, label]) => {
            const lv = level(b.features[k])
            return (
              <li key={k} className={`flex gap-1.5 ${lv > 0 ? 'text-ink-2' : 'text-muted'}`}>
                <span className="w-3 shrink-0 text-center" style={{ color: lv > 0 ? '#86b6ef' : '#898781' }}>{CELL[lv + 1].mark}</span>
                <span className="min-w-0 break-words">{label}{detail(b.features[k]) && <span className="text-muted"> · {detail(b.features[k])}</span>}</span>
              </li>
            )
          })}
        </ul>
      )}
      <div className="mt-4 flex gap-4 text-xs">
        {b.repo && <a href={b.repo} target="_blank" rel="noopener noreferrer" className="text-ink-2 underline decoration-axis underline-offset-2 hover:text-ink">GitHub</a>}
        {b.site && <a href={b.site} target="_blank" rel="noopener noreferrer" className="text-ink-2 underline decoration-axis underline-offset-2 hover:text-ink">Website</a>}
      </div>
    </div>
  )
}

const Chip = ({ id, selected, onPick }: { id: string; selected: string; onPick: (id: string) => void }) => (
  <button onMouseEnter={() => onPick(id)} onFocus={() => onPick(id)} onClick={() => onPick(id)} className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs transition ${id === selected ? 'bg-raised text-ink ring-2 ring-ink' : 'bg-raised/60 text-ink-2 ring-1 ring-white/5 hover:bg-raised'}`}>
    <Logo id={id} size={14} />{BY_ID[id].name}
  </button>
)

const BARS = [
  ['empty', '1 empty tab', '#52514e'],
  ['loaded', `${MEMORY_TABS} tabs loaded`, '#86b6ef'],
  ['restored', `same ${MEMORY_TABS} after restart`, '#e3a857'],
] as const
const MAX_GB = Math.max(...MEMORY.map((m) => m.loaded))

export function BrowsersPage() {
  const [answers, setAnswers] = useState<Answers>({ os: ['mac'], phone: 'any', focus: 'tabs', engine: 'any', open: 'any' })
  const results = recommend(answers)
  const [selected, setSelected] = useState(BROWSERS[0].id)
  const ids = BROWSERS.map((b) => b.id)
  const matrix = withTabFeatures()
  return (
    <>
      <Section n="01" title="Which one for me?" lead="Answer five questions; the list re-ranks as you go. Platforms filter the list, and browsers that are shutting down never show; scores use the tab features recorded in the notes, my memory test, the licence and my ranking.">
        <Questions answers={answers} onChange={setAnswers} questions={QUESTIONS} osHint="pick one or more, to use the same browser everywhere" />
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <FitList fits={results.map(({ b, score, why }) => ({ id: b.id, name: b.name, icon: `br-${b.id}`, score, why }))} selected={selected} onPick={setSelected} empty="No browser matches all five answers. Try fewer platforms, “Any” engine or “Don’t care”." />
          <DetailStack ids={ids} selected={selected}>{(id) => <Detail id={id} />}</DetailStack>
        </div>
      </Section>

      <Section n="02" title="Ranked" lead={`${BROWSERS.length} browsers in my own order, from the one I use every day down. Pick one for the details and the tab features its note records.`}>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <ol className="max-h-[34rem] space-y-1 overflow-y-auto pr-1">
            {BROWSERS.map((b) => {
              const on = b.id === selected
              return (
                <li key={b.id}>
                  <button onMouseEnter={() => setSelected(b.id)} onFocus={() => setSelected(b.id)} onClick={() => setSelected(b.id)} className={`grid w-full grid-cols-[1.75rem_1fr_auto] items-center gap-3 rounded-lg px-2.5 py-2 text-left text-sm transition ${on ? 'bg-surface ring-2 ring-ink' : 'bg-surface/50 ring-1 ring-white/5 hover:bg-surface'}`}>
                    <span className="font-mono text-xs text-muted tabular-nums">{b.rank}</span>
                    <span className="flex min-w-0 items-center gap-2.5 text-ink"><Logo id={b.id} /><span className="truncate">{b.name}</span></span>
                    <span className="hidden gap-1 sm:flex">{tags(b).map((t) => <span key={t} className="rounded-full bg-raised px-1.5 py-px text-[10px] text-muted">{t}</span>)}</span>
                  </button>
                </li>
              )
            })}
          </ol>
          <DetailStack ids={ids} selected={selected}>{(id) => <Detail id={id} />}</DetailStack>
        </div>
      </Section>

      <Section n="03" title="The engine underneath" lead="Most browsers are a new interface on one of three engines. The engine decides how pages render and which bugs you share; the shell decides tabs, sidebars and sync.">
        <div className="grid gap-4 md:grid-cols-2">
          {ENGINES.map((e) => {
            const items = BROWSERS.filter((b) => b.engine === e.title)
            if (!items.length) return null
            return (
              <div key={e.title || 'none'} className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
                <p className="flex items-baseline gap-2 text-sm font-medium text-ink">{e.title || 'Not recorded'}<span className="text-xs font-normal text-muted">{items.length}</span></p>
                <p className="mb-2.5 text-xs text-muted">{e.sub}</p>
                <div className="flex flex-wrap gap-1.5">{items.map((b) => <Chip key={b.id} id={b.id} selected={selected} onPick={setSelected} />)}</div>
              </div>
            )
          })}
        </div>
      </Section>

      <Section n="04" title="Tab features" lead={`The ${matrix.length} browsers whose notes record tab features, in my order. Hover a cell for the note behind it.`}>
        <div className="overflow-x-auto rounded-xl bg-surface p-4 ring-1 ring-white/10">
          <table className="w-full min-w-[760px] border-separate border-spacing-[2px] text-sm">
            <thead>
              <tr>
                <th className="text-left font-normal text-muted">Browser</th>
                {FEATURES.map(([k, label]) => <th key={k} className="w-[10%] pb-2 text-center text-xs font-medium text-muted">{label}</th>)}
              </tr>
            </thead>
            <tbody>
              {matrix.map((b) => {
                const on = b.id === selected
                return (
                  <tr key={b.id} tabIndex={0} onMouseEnter={() => setSelected(b.id)} onFocus={() => setSelected(b.id)} className="cursor-pointer">
                    <td className={`py-1 pr-3 whitespace-nowrap ${on ? 'text-ink' : 'text-ink-2'}`}><span className="flex items-center gap-2"><Logo id={b.id} />{b.name}</span></td>
                    {FEATURES.map(([k, label]) => {
                      const v = b.features[k] ?? ''
                      const c = CELL[level(v) + 1]
                      return (
                        <td key={k} className="p-0">
                          <div title={`${label}: ${detail(v) || (v ? v : 'not recorded')}`} className="rounded-[4px] py-1 text-center text-xs" style={{ background: c.bg, color: c.ink, filter: on ? 'none' : 'brightness(0.85)' }}>{c.mark}</div>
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

      <Section n="05" title="Hundreds of tabs after a restart" lead={`My own test: ${MEMORY_TABS} Wikipedia articles open, then the browser quit and reopened with its last session. Every browser brings all ${MEMORY_TABS} tabs back, but loads only a few, so restored tabs cost almost nothing until you click them.`}>
        <div className="rounded-xl bg-surface p-5 ring-1 ring-white/10">
          <div className="mb-4 flex flex-wrap gap-4 text-xs text-ink-2">
            {BARS.map(([k, label, color]) => <span key={k} className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm" style={{ background: color }} />{label}</span>)}
          </div>
          <div className="space-y-5">
            {MEMORY.map((m) => (
              <div key={m.id} className="grid gap-3 sm:grid-cols-[8rem_1fr]">
                <div className="flex items-center gap-2 text-sm text-ink"><BrandIcon id={`br-${m.id}`} name={m.name} size={18} />{m.name}<span className="text-xs text-muted">{m.version}</span></div>
                <div className="space-y-1">
                  {BARS.map(([k, label, color]) => (
                    <div key={k} className="flex items-center gap-2" title={`${label}: ${m[k]} GB`}>
                      <div className="h-3 rounded-sm" style={{ width: `${Math.max(0.5, (m[k] / MAX_GB) * 100)}%`, background: color }} />
                      <span className="shrink-0 font-mono text-[11px] text-muted tabular-nums">{m[k]} GB{k === 'restored' ? ` · ${m.loadedOnRestore} of ${MEMORY_TABS} loaded` : ''}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        <ul className="mt-4 max-w-3xl list-disc space-y-1.5 pl-5 text-sm text-ink-2">
          <li>Edge and Chrome load about 20 tabs right away; Firefox and Safari only the one you’re looking at. The rest load when clicked.</li>
          <li>A loaded Wikipedia tab costs about 38 MB in Chrome and Edge. Firefox shares processes between tabs, so 200 cost half as much; Safari gives every tab its own, so they cost the most.</li>
          <li>Tabs you open after the restart stay loaded until the browser’s memory saver puts them to sleep, so memory climbs through the day.</li>
          <li>The saved session for 200 tabs is about 1.1 MB on disk in Chrome and Edge and 70 KB in Firefox. Heavier sites (YouTube, Gmail) cost several times more per loaded tab.</li>
        </ul>
      </Section>

      <Section n="06" title="Saving tabs out of the browser" lead="If the browser keeps its session, a tab manager is a backup and a place to search, not a memory saver. These are the ones I compared, by number of users; sync is where they differ most.">
        <div className="overflow-x-auto rounded-xl bg-surface p-4 ring-1 ring-white/10">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="text-left text-xs text-muted">
                <th className="pb-2 font-medium">Extension</th>
                <th className="pb-2 font-medium">Users</th>
                <th className="pb-2 font-medium">Sync</th>
                <th className="pb-2 font-medium">Price</th>
                <th className="pb-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="align-top">
              {TAB_MANAGERS.map((t) => (
                <tr key={t.id} className="border-t border-grid">
                  <td className="py-2 pr-3 whitespace-nowrap text-ink">{t.site ? <a href={t.site} target="_blank" rel="noopener noreferrer" className="underline decoration-axis underline-offset-2 hover:decoration-ink-2">{t.name}</a> : t.name}</td>
                  <td className="py-2 pr-3 font-mono text-xs whitespace-nowrap text-ink-2 tabular-nums">{t.users === null ? (t.stars === null ? '' : `${fmt(t.stars)} ★`) : fmt(t.users)}</td>
                  <td className="py-2 pr-3 text-xs text-ink-2"><span className={t.sync ? (t.syncFree ? 'text-[#86b6ef]' : 'text-ink') : 'text-muted'}>{t.sync ? (t.syncFree ? 'free' : 'paid') : 'none'}</span>{t.syncHow && <span className="block text-muted">{t.syncHow}</span>}</td>
                  <td className="py-2 pr-3 text-xs text-ink-2">{t.price}</td>
                  <td className="py-2 text-xs text-ink-2">{t.archived ? 'archived' : t.mv3 === false ? 'Manifest V2, no longer runs in Chrome' : `updated ${t.lastUpdate}`}{t.problems && <span className="block text-muted">{t.problems}</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </>
  )
}
