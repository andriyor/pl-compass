import { useState } from 'react'
import { siActualbudget, siFireflyiii, siGhostfolio } from 'simple-icons'
import { BrandIcon } from '../components/BrandIcon.tsx'
import { DetailStack, FitList, Questions, type Question } from '../components/Picker.tsx'
import { Section } from '../components/Section.tsx'
import { APPS, BY_ID, recommend, type Answers, type App } from './finance.ts'

const QUESTIONS: Question<Answers>[] = [
  { key: 'focus', wide: true, label: 'What matters most after import?', options: [['budget', 'Monthly budget per category'], ['goals', 'Savings goals'], ['currency', 'Switching currency'], ['ai', 'MCP or API for an AI agent']] },
  { key: 'monobank', wide: true, label: 'Monobank import?', options: [['direct', 'Built in'], ['auto', 'Automatic, a self-hosted bridge is fine'], ['any', 'CSV or manual is fine']] },
  { key: 'phone', label: 'Phone?', options: [['iphone', 'iPhone'], ['android', 'Android'], ['any', 'Don’t care']] },
  { key: 'hosting', label: 'Hosting?', options: [['hosted', 'Hosted for me'], ['self', 'I self-host'], ['any', 'Either']] },
  { key: 'open', label: 'Open source?', options: [['yes', 'Required'], ['any', 'Don’t care']] },
  { key: 'russian', label: 'Russian apps?', options: [['exclude', 'Exclude'], ['any', 'Don’t care']] },
]

const MONOBANK: Record<string, string> = { direct: 'automatic, built in', bridge: 'automatic, through a self-hosted bridge', csv: 'CSV statement import', broken: 'had a sync, stopped working', none: 'manual entry only', unknown: 'not checked' }
const IOS: Record<string, string> = { official: 'native app', 'third-party': 'third-party client', testflight: 'TestFlight beta', 'web only': 'web only', none: 'none', unknown: 'not checked' }
const BUDGET: Record<string, string> = { category: 'per category', total: 'one total', yes: 'yes, type not checked', none: 'none', unknown: 'not checked' }
const CURRENCY: Record<string, string> = { quick: 'one click on the dashboard', settings: 'in settings, totals converted', fixed: 'fixed at setup', 'per budget': 'one per budget', none: 'single currency', multi: 'multi-currency, switching not checked', unknown: 'not checked' }
const REFUNDS: Record<string, string> = { auto: 'paired with the purchase automatically', link: 'you link it to the purchase', category: 'lowers the category you put it in', income: 'counted as income', unknown: 'not checked' }
const SHARING: Record<string, string> = { yes: 'yes, each with their own login', beta: 'in beta', none: 'one user', unknown: 'not checked' }
const ETA: Record<string, string> = { deadline: 'from a deadline', pace: 'from your saving pace', both: 'deadline or pace', none: 'no', unknown: 'not checked' }

// Each requirement column: 2 = met, 1 = partly, 0 = no or not checked.
const REQS: [string, string, (a: App) => 0 | 1 | 2][] = [
  ['monobank', 'Monobank sync', (a) => (a.monobank === 'direct' ? 2 : a.monobank === 'bridge' ? 1 : 0)],
  ['ios', 'iPhone app', (a) => (a.ios === 'official' ? 2 : a.ios === 'third-party' || a.ios === 'testflight' ? 1 : 0)],
  ['web', 'Web', (a) => (a.platforms.includes('web') ? 2 : a.platforms.includes('mac') ? 1 : 0)],
  ['budget', 'Category budget', (a) => (a.monthlyBudget === 'category' ? 2 : a.monthlyBudget === 'total' || a.monthlyBudget === 'yes' ? 1 : 0)],
  ['goals', 'Goals', (a) => (a.goals === 'yes' ? 2 : 0)],
  ['currency', 'Switch currency', (a) => (a.currency === 'quick' ? 2 : a.currency === 'settings' ? 1 : 0)],
  ['refunds', 'Refunds', (a) => (a.refunds === 'auto' ? 2 : a.refunds === 'link' || a.refunds === 'category' ? 1 : 0)],
  ['mcp', 'MCP or API', (a) => (a.mcp ? 2 : 0)],
]
const CELL = [
  { bg: '#232322', fg: '#898781', mark: '–' },
  { bg: '#3d5675', fg: '#f0efec', mark: '~' },
  { bg: '#86b6ef', fg: '#0b0b0b', mark: '✓' },
]

const tags = (a: App) => [a.russian && 'Russian', a.selfHost && 'self-hosted', a.openSource && 'open source'].filter(Boolean) as string[]
const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n))
// Simple Icons logos for the three whose iOS link is a third-party client; the rest use their fetched app icon, or a letter badge.
const LOGO: Record<string, { path: string; color: string }> = Object.fromEntries(
  ([['actual', siActualbudget], ['firefly-iii', siFireflyiii], ['ghostfolio', siGhostfolio]] as const).map(([id, i]) => [id, { path: i.path, color: `#${i.hex}` }]),
)
const logoOf = (a: App) => LOGO[a.id] ?? (a.icon ? { img: a.icon } : undefined)
const Logo = ({ a, size = 20 }: { a: App; size?: number }) => <BrandIcon id="" name={a.name} size={size} logo={logoOf(a)} />

function Detail({ id }: { id: string }) {
  const a = BY_ID[id]
  const rows: [string, string][] = [
    ['Monobank', MONOBANK[a.monobank]],
    ['iPhone', IOS[a.ios]],
    ['Platforms', a.platforms.join(', ')],
    ['Monthly budget', BUDGET[a.monthlyBudget]],
    ['Savings goals', a.goals === 'yes' ? `yes, ETA ${ETA[a.goalEta]}` : a.goals === 'none' ? 'no' : 'not checked'],
    ['Display currency', CURRENCY[a.currency]],
    ['Refunds', REFUNDS[a.refunds]],
    ['Shared budget', SHARING[a.sharing]],
    ['Stars', a.stars === null ? '' : fmt(a.stars)],
  ]
  return (
    <div className="rounded-xl bg-surface p-5 ring-1 ring-white/10">
      <div className="flex items-center gap-3">
        <Logo a={a} size={32} />
        <div>
          <p className="text-lg font-semibold text-ink">{a.name}</p>
          <p className="text-xs text-muted">{a.rank} of 10 for my needs</p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">{tags(a).map((t) => <span key={t} className="rounded-full bg-raised px-2 py-0.5 text-[11px] text-ink-2">{t}</span>)}</div>
      <dl className="mt-4 grid grid-cols-[8.5rem_1fr] gap-x-3 gap-y-1.5 text-sm">
        {rows.filter(([, v]) => v).map(([k, v]) => (
          <div key={k} className="contents"><dt className="text-muted">{k}</dt><dd className="text-ink-2">{v}</dd></div>
        ))}
      </dl>
      <div className="mt-4 flex gap-4 text-xs">
        {a.repo && <a href={a.repo} target="_blank" rel="noopener noreferrer" className="text-ink-2 underline decoration-axis underline-offset-2 hover:text-ink">GitHub</a>}
        {a.site && <a href={a.site} target="_blank" rel="noopener noreferrer" className="text-ink-2 underline decoration-axis underline-offset-2 hover:text-ink">Website</a>}
      </div>
    </div>
  )
}

export function FinancePage() {
  const [answers, setAnswers] = useState<Answers>({ monobank: 'auto', phone: 'iphone', hosting: 'any', focus: 'budget', open: 'any', russian: 'exclude' })
  const results = recommend(answers)
  const [selected, setSelected] = useState(APPS[0].id)
  const ids = APPS.map((a) => a.id)
  const pick = (id: string) => ({ onMouseEnter: () => setSelected(id), onFocus: () => setSelected(id), onClick: () => setSelected(id) })
  return (
    <>
      <Section n="01" title="Which one for me?" lead="Answer six questions; the list re-ranks as you go. Scores use how each app gets monobank transactions, the phone apps, the features recorded for it and my ranking below.">
        <Questions answers={answers} onChange={setAnswers} questions={QUESTIONS} />
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <FitList fits={results.map(({ a, score, why }) => ({ id: a.id, name: a.name, icon: '', logo: logoOf(a), score, why }))} selected={selected} onPick={setSelected} empty="No app matches all six answers. Try “CSV or manual is fine” or “Either”." />
          <DetailStack ids={ids} selected={selected}>{(id) => <Detail id={id} />}</DetailStack>
        </div>
      </Section>

      <Section n="02" title="Ranked" lead="Ranked 1–10 against what I need, not how good each app is in general. Must-haves come first: automatic monobank import, an iPhone app plus web or Mac, and still being developed. Then categories, monthly budgets per category, reports, MCP or API, and switching the display currency. Price is ignored. Pick one for the details.">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <ol className="space-y-1">
            {APPS.map((a) => (
              <li key={a.id}>
                <button {...pick(a.id)} className={`grid w-full grid-cols-[1.75rem_1fr_auto] items-center gap-3 rounded-lg px-2.5 py-2 text-left text-sm transition ${a.id === selected ? 'bg-surface ring-2 ring-ink' : 'bg-surface/50 ring-1 ring-white/5 hover:bg-surface'}`}>
                  <span className="font-mono text-xs text-muted tabular-nums">{a.rank}</span>
                  <span className="flex min-w-0 items-center gap-2.5 text-ink"><Logo a={a} /><span className="truncate">{a.name}</span></span>
                  <span className="hidden gap-1 sm:flex">{tags(a).map((t) => <span key={t} className="rounded-full bg-raised px-1.5 py-px text-[10px] text-muted">{t}</span>)}</span>
                </button>
              </li>
            ))}
          </ol>
          <DetailStack ids={ids} selected={selected}>{(id) => <Detail id={id} />}</DetailStack>
        </div>
      </Section>

      <Section n="03" title="Requirements" lead="Each app against the features I check. ✓ is there, ~ is partly there (monobank through a bridge, a third-party iPhone client, a Mac app but no web version, a single monthly limit, currency switched in settings, a refund you link or categorize by hand), and a dash is missing or not checked yet.">
        <div className="overflow-x-auto rounded-xl bg-surface p-4 ring-1 ring-white/10">
          <table className="w-full min-w-[760px] border-separate border-spacing-[2px] text-sm">
            <thead>
              <tr>
                <th className="text-left font-normal text-muted">App</th>
                {REQS.map(([k, label]) => <th key={k} className="w-24 pb-2 text-center text-xs font-medium text-muted">{label}</th>)}
              </tr>
            </thead>
            <tbody>
              {APPS.map((a) => {
                const on = a.id === selected
                return (
                  <tr key={a.id} tabIndex={0} {...pick(a.id)} className="cursor-pointer">
                    <td className={`py-1 pr-3 whitespace-nowrap ${on ? 'text-ink' : 'text-ink-2'}`}><span className="flex items-center gap-2"><Logo a={a} />{a.name}</span></td>
                    {REQS.map(([k, label, level]) => {
                      const c = CELL[level(a)]
                      return (
                        <td key={k} className="p-0">
                          <div className="rounded-[4px] py-1 text-center text-xs font-medium" style={{ background: c.bg, color: c.fg, filter: on ? 'none' : 'brightness(0.8)' }} title={label}>{c.mark}</div>
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Section>
    </>
  )
}
