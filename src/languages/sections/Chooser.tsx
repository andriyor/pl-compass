import { FRAMEWORKS } from '../../frameworks/frameworks.ts'
import { LangIcon } from '../../components/LangIcon.tsx'
import { ViaNote } from '../ViaNote.tsx'
import { DOMAIN_IDS, DOMAINS, LANGS, swatch } from '../languages.ts'
import type { Answers, Score } from '../recommend.ts'

type Option<K extends keyof Answers> = { value: Answers[K]; label: string }
const QUESTIONS: { [K in keyof Answers]: { q: string; options: Option<K>[] } } = {
  build: { q: 'What do you want to build?', options: DOMAIN_IDS.map((d) => ({ value: d, label: DOMAINS[d] })) },
  priority: {
    q: 'What matters most?',
    options: [
      { value: 'ship', label: 'Ship fast' },
      { value: 'speed', label: 'Runtime speed' },
      { value: 'safety', label: 'Catch bugs early' },
    ],
  },
  typing: {
    q: 'Types?',
    options: [
      { value: 'dynamic', label: 'Rather not' },
      { value: 'any', label: 'Don’t care' },
      { value: 'static', label: 'Yes, static types' },
    ],
  },
  goal: {
    q: 'Why this language?',
    options: [
      { value: 'job', label: 'For a job' },
      { value: 'learn', label: 'To learn new ideas' },
      { value: 'side', label: 'Side project' },
    ],
  },
  runtime: {
    q: 'How long does each run last?',
    options: [
      { value: 'short', label: 'Short: CLI, serverless' },
      { value: 'any', label: 'Don’t care' },
      { value: 'long', label: 'Long: a server' },
    ],
  },
  load: {
    q: 'Lots of concurrent connections?',
    options: [
      { value: 'normal', label: 'Normal load' },
      { value: 'many', label: 'Yes, thousands at once' },
    ],
  },
  knows: {
    q: 'What do you already know?',
    options: [
      { value: 'js', label: 'JS / TS' },
      { value: 'python', label: 'Python' },
      { value: 'none', label: 'Neither' },
    ],
  },
}

const SHOWN = 8

export function Chooser({ answers, scores, onChange, onPick, onFrameworks }: { answers: Answers; scores: Score[]; onChange: (a: Answers) => void; onPick: (id: Score['id']) => void; onFrameworks: (id: Score['id']) => void }) {
  const [first] = scores
  const topNote = LANGS[first.id].fitNote?.[answers.build]

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-5">
        {(Object.keys(QUESTIONS) as (keyof Answers)[]).map((k) => (
          <fieldset key={k}>
            <legend className="mb-2 text-sm text-ink-2">{QUESTIONS[k].q}</legend>
            <div className="flex flex-wrap gap-1 rounded-lg bg-surface p-1 ring-1 ring-white/10">
              {QUESTIONS[k].options.map((o) => {
                const on = answers[k] === o.value
                return (
                  <button
                    key={String(o.value)}
                    aria-pressed={on}
                    onClick={() => onChange({ ...answers, [k]: o.value })}
                    className={`flex-1 rounded-md px-3 py-1.5 text-sm whitespace-nowrap transition ${on ? 'bg-ink text-page shadow' : 'text-ink-2 hover:bg-raised'}`}
                  >
                    {o.label}
                  </button>
                )
              })}
            </div>
          </fieldset>
        ))}
      </div>

      <div className="rounded-xl bg-surface p-5 ring-1 ring-white/10">
        <p className="text-xs uppercase tracking-wide text-muted">Recommendation</p>
        <p className="mt-1 flex items-center gap-3 text-3xl font-semibold">
          <LangIcon id={first.id} size={32} />
          {LANGS[first.id].name}
        </p>
        {topNote && <ViaNote note={topNote} className="mt-3" />}
        {FRAMEWORKS.some((f) => f.lang === first.id) && (
          <button onClick={() => onFrameworks(first.id)} className="mt-3 text-sm text-ink-2 underline decoration-axis underline-offset-2 hover:text-ink hover:decoration-ink-2">
            Frameworks for {LANGS[first.id].name} →
          </button>
        )}

        <ul className="mt-6 space-y-2.5" aria-label="Fit score per language">
          {scores.slice(0, SHOWN).map((s) => (
            <li key={s.id}>
              <button onClick={() => onPick(s.id)} className="grid w-full grid-cols-[8rem_1fr_2.5rem] items-center gap-3 text-left text-sm">
                <span className="flex items-center gap-2 text-ink-2">
                  <LangIcon id={s.id} size={16} />
                  {LANGS[s.id].name}
                </span>
                <span className="h-3 rounded-full bg-grid">
                  <span className="block h-full rounded-full transition-all duration-500" style={{ ...swatch(LANGS[s.id].memory), width: `${s.score}%` }} />
                </span>
                <span className="text-right tabular-nums text-ink">{s.score}</span>
              </button>
              {s.id !== first.id && LANGS[s.id].fitNote?.[answers.build] && <ViaNote note={LANGS[s.id].fitNote![answers.build]!} className="mt-1.5 ml-[1.375rem]" />}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-muted">
          {scores.length - SHOWN} more below · bar colour is the memory model · click a bar to show it on the map
        </p>

        <h4 className="mt-6 text-sm font-medium">Why {LANGS[first.id].name}</h4>
        <ul className="mt-2 space-y-1 text-sm text-ink-2">
          {first.why.map((w) => (
            <li key={w} className={w.startsWith('+') ? '' : 'text-muted'}>{w}</li>
          ))}
        </ul>
        <p className="mt-5 text-xs text-muted">Teaching heuristic, not a benchmark.</p>
      </div>
    </div>
  )
}
