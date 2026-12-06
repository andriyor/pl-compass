import type { ReactNode } from 'react'
import { BrandIcon } from './BrandIcon.tsx'

export type Pick = { selected: string; onPick: (id: string) => void }

// A hover-to-pick chip used by every tab; `icon` is the logo key when it differs from the id (`ed-zed`, `tm-rex`).
export function Chip({ id, name, icon = id, small, children, selected, onPick }: Pick & { id: string; name: string; icon?: string; small?: boolean; children?: ReactNode }) {
  const on = id === selected
  return (
    <button
      onMouseEnter={() => onPick(id)}
      onFocus={() => onPick(id)}
      onClick={() => onPick(id)}
      className={`inline-flex items-center gap-1.5 rounded-full py-1 pr-2.5 pl-2 transition ${small ? 'text-[11px]' : 'text-xs'} ${on ? 'bg-surface text-ink ring-2 ring-ink' : 'bg-surface/80 text-ink-2 ring-1 ring-white/10 hover:text-ink'}`}
    >
      <BrandIcon id={icon} name={name} size={16} />
      {name}
      {children}
    </button>
  )
}

// Every panel sits in one grid cell and only the selected one shows, so the cell keeps the tallest panel's height and hovering never moves the page.
export const DetailStack = ({ ids, selected, children }: { ids: string[]; selected: string; children: (id: string) => ReactNode }) => (
  <div className="grid lg:sticky lg:top-6 lg:self-start" aria-live="polite">
    {ids.map((id) => (
      <div key={id} className={`[grid-area:1/1] ${id === selected ? '' : 'invisible'}`} aria-hidden={id !== selected}>
        {children(id)}
      </div>
    ))}
  </div>
)

// ---------- "Which one for me?": questions on top, a live-ranked list below ----------
type Os = 'mac' | 'linux' | 'windows'
const OSES: [Os, string][] = [['mac', 'macOS'], ['linux', 'Linux'], ['windows', 'Windows']]
const pill = (on: boolean) => `rounded-full border px-3 py-1 text-sm transition ${on ? 'border-ink bg-ink text-page' : 'border-axis text-ink-2 hover:border-muted'}`
export type Question<A> = { [K in Exclude<keyof A, 'os'>]: { key: K; label: string; options: [A[K], string][]; wide?: boolean } }[Exclude<keyof A, 'os'>]

// The OS row is multi-select: picking several keeps only apps that run on all of them. At least one stays selected.
// Pickers whose answers carry no `os` (phone apps) get no OS row.
export function Questions<A extends object>({ answers, onChange, questions, osHint }: { answers: A; onChange: (a: A) => void; questions: Question<A>[]; osHint?: string }) {
  const os = (answers as { os?: Os[] }).os
  const picked = os ?? []
  const toggleOs = (o: Os) => {
    const next = picked.includes(o) ? picked.filter((x) => x !== o) : [...picked, o]
    if (next.length) onChange({ ...answers, os: OSES.map(([k]) => k).filter((k) => next.includes(k)) })
  }
  return (
    <div className="mb-5 grid gap-x-8 gap-y-3 rounded-xl bg-surface p-4 ring-1 ring-white/10 md:grid-cols-2">
      {os && <div className="md:col-span-2">
        <p className="mb-1.5 text-xs tracking-wide text-muted uppercase">Which OS? <span className="normal-case tracking-normal">{osHint}</span></p>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Operating systems">
          {OSES.map(([o, label]) => {
            const on = picked.includes(o)
            return <button key={o} role="checkbox" aria-checked={on} onClick={() => toggleOs(o)} className={pill(on)}>{on ? '✓ ' : ''}{label}</button>
          })}
        </div>
      </div>}
      {questions.map((q) => (
        <div key={String(q.key)} className={q.wide ? 'md:col-span-2' : ''}>
          <p className="mb-1.5 text-xs tracking-wide text-muted uppercase">{q.label}</p>
          <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={q.label}>
            {q.options.map(([v, label]) => {
              const on = answers[q.key] === v
              return <button key={String(v)} role="radio" aria-checked={on} onClick={() => onChange({ ...answers, [q.key]: v })} className={pill(on)}>{label}</button>
            })}
          </div>
        </div>
      ))}
    </div>
  )
}

export type Fit = { id: string; name: string; icon: string; logo?: Parameters<typeof BrandIcon>[0]['logo']; score: number; why: string[] }
// The top matches with their best reasons and a bar relative to the leader.
export function FitList({ fits, top = 12, empty, ...p }: Pick & { fits: Fit[]; top?: number; empty: ReactNode }) {
  const best = fits[0]?.score ?? 1
  return (
    <ol className="space-y-1" aria-live="polite">
      {fits.slice(0, top).map((f, i) => {
        const on = f.id === p.selected
        return (
          <li key={f.id}>
            <button onMouseEnter={() => p.onPick(f.id)} onFocus={() => p.onPick(f.id)} onClick={() => p.onPick(f.id)} className={`grid w-full grid-cols-[1.5rem_1fr_5rem] items-center gap-3 rounded-lg px-2.5 py-2 text-left text-sm transition ${on ? 'bg-surface ring-2 ring-ink' : 'bg-surface/50 ring-1 ring-white/5 hover:bg-surface'}`}>
              <span className="font-mono text-xs text-muted tabular-nums">{i + 1}</span>
              <span className="min-w-0">
                <span className="flex items-center gap-2.5 text-ink">
                  <BrandIcon id={f.icon} name={f.name} size={20} logo={f.logo} />
                  <span className="truncate">{f.name}</span>
                  {i === 0 && <span className="rounded-full bg-[#3987e5] px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[#0b0b0b] uppercase">best fit</span>}
                </span>
                <span className="mt-0.5 block truncate text-xs text-muted">{f.why.filter((w) => w.startsWith('+')).slice(0, 3).map((w) => w.slice(2)).join(' · ') || 'no matching features recorded'}</span>
              </span>
              <span className="h-1.5 rounded-full bg-raised">
                <span className="block h-full rounded-full bg-[#3987e5] transition-all duration-300" style={{ width: `${Math.max(6, (f.score / best) * 100)}%` }} />
              </span>
            </button>
          </li>
        )
      })}
      {!fits.length && <li className="rounded-lg bg-surface p-4 text-sm text-muted">{empty}</li>}
      {fits.length > top && <li className="px-2.5 pt-1 text-xs text-muted">{fits.length - top} more match with lower scores.</li>}
    </ol>
  )
}
