import { useState } from 'react'
import { BrandIcon } from '../components/BrandIcon.tsx'
import { DetailStack, FitList, Questions, type Question } from '../components/Picker.tsx'
import { Section } from '../components/Section.tsx'
import { FILE_MANAGER as BY_ID, FILE_MANAGERS, recommend, type Answers, type FileManager } from './filemanagers.ts'

const Logo = ({ f, size = 20 }: { f: FileManager; size?: number }) => <BrandIcon id={`fm-${f.id}`} name={f.name} size={size} />

const QUESTIONS: Question<Answers>[] = [
  { key: 'focus', wide: true, label: 'What do you do most?', options: [['servers', 'Work on servers over SFTP'], ['cleanup', 'Find what fills the disk'], ['archives', 'Open archives like folders'], ['keyboard', 'Move files between two panes']] },
  { key: 'price', label: 'Price?', options: [['free', 'Free only'], ['any', 'Paid is fine']] },
  { key: 'open', label: 'Open source?', options: [['yes', 'Required'], ['any', 'Don’t care']] },
]

const MACOS = { native: 'native app', cross: 'cross-platform', no: 'no macOS build' } as const
const REQS = [
  ['dualPane', 'Dual pane'],
  ['sftp', 'SFTP'],
  ['archive', 'Archives'],
  ['folderSize', 'Folder size'],
] as const
const tags = (f: FileManager) => [f.inUse && 'in use', MACOS[f.macos as keyof typeof MACOS], f.openSource && 'open source', !f.maintained && 'unmaintained'].filter(Boolean) as string[]
const price = (f: FileManager) => (f.price === null ? '' : f.price === 0 ? 'free' : `$${f.price}`)
const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n))

function Detail({ id }: { id: string }) {
  const f = BY_ID[id]
  const rows: [string, string][] = [
    ['Score', `${f.score} of 6`],
    ['macOS', MACOS[f.macos as keyof typeof MACOS]],
    ['Written in', f.lang],
    ['Price', price(f)],
    ['Stars', f.stars === null ? '' : fmt(f.stars)],
  ]
  return (
    <div className="rounded-xl bg-surface p-5 ring-1 ring-white/10">
      <div className="flex items-center gap-3">
        <Logo f={f} size={32} />
        <div>
          <p className="text-lg font-semibold text-ink">{f.name}</p>
          <p className="text-xs text-muted">#{f.rank} for my Mac</p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">{tags(f).map((t) => <span key={t} className="rounded-full bg-raised px-2 py-0.5 text-[11px] text-ink-2">{t}</span>)}</div>
      <dl className="mt-4 grid grid-cols-[7.5rem_1fr] gap-x-3 gap-y-1.5 text-sm">
        {rows.filter(([, v]) => v).map(([k, v]) => (
          <div key={k} className="contents"><dt className="text-muted">{k}</dt><dd className="text-ink-2">{v}</dd></div>
        ))}
      </dl>
      <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
        {REQS.map(([k, label]) => (
          <li key={k} className={`flex items-center gap-1.5 ${f[k] ? 'text-ink-2' : 'text-muted'}`}><span className="w-3 text-center" style={{ color: f[k] ? '#86b6ef' : '#898781' }}>{f[k] ? '✓' : '–'}</span>{label}</li>
        ))}
      </ul>
      <div className="mt-4 flex gap-4 text-xs">
        {f.repo && <a href={f.repo} target="_blank" rel="noopener noreferrer" className="text-ink-2 underline decoration-axis underline-offset-2 hover:text-ink">GitHub</a>}
        {f.site && <a href={f.site} target="_blank" rel="noopener noreferrer" className="text-ink-2 underline decoration-axis underline-offset-2 hover:text-ink">Website</a>}
      </div>
    </div>
  )
}

export function FileManagersPage() {
  const [answers, setAnswers] = useState<Answers>({ os: ['mac'], focus: 'servers', price: 'any', open: 'any' })
  const results = recommend(answers)
  const [selected, setSelected] = useState(FILE_MANAGERS[0].id)
  const ids = FILE_MANAGERS.map((f) => f.id)
  const mac = FILE_MANAGERS.filter((f) => f.macos !== 'no')
  return (
    <>
      <Section n="01" title="Which one for me?" lead="Answer four questions; the list re-ranks as you go. Scores use platforms, price, licence, the requirements recorded for each app and, on macOS, my ranking below.">
        <Questions answers={answers} onChange={setAnswers} questions={QUESTIONS} osHint="pick one or more, to use the same file manager everywhere" />
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <FitList fits={results.map(({ f, score, why }) => ({ id: f.id, name: f.name, icon: `fm-${f.id}`, score, why }))} selected={selected} onPick={setSelected} empty="No file manager matches all four answers. Try “Paid is fine” or “Don’t care”." />
          <DetailStack ids={ids} selected={selected}>{(id) => <Detail id={id} />}</DetailStack>
        </div>
      </Section>

      <Section n="02" title="Ranked" lead="Desktop file managers ranked for my Mac. A native macOS app scores 2 and a cross-platform one 1, plus a point each for dual pane, SFTP, archives as folders and recursive folder size. Ties go to the maintained app. Pick one for the details.">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <ol className="space-y-1">
            {FILE_MANAGERS.map((f) => {
              const on = f.id === selected
              return (
                <li key={f.id}>
                  <button onMouseEnter={() => setSelected(f.id)} onFocus={() => setSelected(f.id)} onClick={() => setSelected(f.id)} className={`grid w-full grid-cols-[1.75rem_1fr_auto] items-center gap-3 rounded-lg px-2.5 py-2 text-left text-sm transition ${on ? 'bg-surface ring-2 ring-ink' : 'bg-surface/50 ring-1 ring-white/5 hover:bg-surface'} ${f.macos === 'no' ? 'opacity-60' : ''}`}>
                    <span className="font-mono text-xs text-muted tabular-nums">{f.rank}</span>
                    <span className="flex min-w-0 items-center gap-2.5 text-ink">
                      <Logo f={f} />
                      <span className="truncate">{f.name}</span>
                      <span className="shrink-0 font-mono text-[11px] text-muted tabular-nums">{f.score}/6</span>
                    </span>
                    <span className="hidden gap-1 sm:flex">{tags(f).map((t) => <span key={t} className="rounded-full bg-raised px-1.5 py-px text-[10px] text-muted">{t}</span>)}</span>
                  </button>
                </li>
              )
            })}
          </ol>
          <DetailStack ids={ids} selected={selected}>{(id) => <Detail id={id} />}</DetailStack>
        </div>
      </Section>

      <Section n="03" title="Requirements" lead={`The ${mac.length} that run on macOS, against the four requirements. A dash means not there or not checked yet.`}>
        <div className="overflow-x-auto rounded-xl bg-surface p-4 ring-1 ring-white/10">
          <table className="w-full min-w-[560px] border-separate border-spacing-[2px] text-sm">
            <thead>
              <tr>
                <th className="text-left font-normal text-muted">App</th>
                {REQS.map(([k, label]) => <th key={k} className="w-24 pb-2 text-center text-xs font-medium text-muted">{label}</th>)}
              </tr>
            </thead>
            <tbody>
              {mac.map((f) => {
                const on = f.id === selected
                return (
                  <tr key={f.id} tabIndex={0} onMouseEnter={() => setSelected(f.id)} onFocus={() => setSelected(f.id)} className="cursor-pointer">
                    <td className={`py-1 pr-3 whitespace-nowrap ${on ? 'text-ink' : 'text-ink-2'}`}><span className="flex items-center gap-2"><Logo f={f} />{f.name}</span></td>
                    {REQS.map(([k, label]) => (
                      <td key={k} className="p-0">
                        <div className="rounded-[4px] py-1 text-center text-xs font-medium" style={{ background: f[k] ? '#86b6ef' : '#232322', color: f[k] ? '#0b0b0b' : '#898781', filter: on ? 'none' : 'brightness(0.8)' }} title={`${label}: ${f[k] ? 'yes' : 'no or not checked'}`}>
                          {f[k] ? '✓' : '–'}
                        </div>
                      </td>
                    ))}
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
