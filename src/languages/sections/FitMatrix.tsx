import { LangIcon } from '../../components/LangIcon.tsx'
import { DOMAIN_IDS, DOMAINS, GROUPS, LANG_IDS, LANGS, type Domain, type FitNote, type LangId } from '../languages.ts'
import { ViaNote } from '../ViaNote.tsx'

// One entry per distinct note, listing every language and domain that shares it.
const NOTES: { note: FitNote; langs: LangId[]; domains: Domain[] }[] = []
for (const id of LANG_IDS)
  for (const d of DOMAIN_IDS) {
    const note = LANGS[id].fitNote?.[d]
    if (!note) continue
    let e = NOTES.find((x) => x.note === note)
    if (!e) NOTES.push((e = { note, langs: [], domains: [] }))
    if (!e.langs.includes(id)) e.langs.push(id)
    if (!e.domains.includes(d)) e.domains.push(d)
  }

function NoteMark({ n, inline }: { n: number; inline?: boolean }) {
  return (
    <span
      aria-label={`note ${n}`}
      className={`grid size-4 shrink-0 place-items-center rounded-full bg-ink text-[10px] leading-none font-bold text-page ${inline ? 'mt-0.5' : 'absolute -top-1.5 -right-1.5 shadow ring-2 ring-surface'}`}
    >
      {n}
    </span>
  )
}

// Sequential blue, stepped for the dark surface: brighter = better fit.
const FILL = ['#232322', '#184f95', '#2a78d6', '#86b6ef']
const INK = ['#898781', '#f0efec', '#ffffff', '#0b0b0b']
const WORD = ['—', 'meh', 'good', 'great']

export function FitMatrix({ domain, active, onActive }: { domain: Domain; active: LangId; onActive: (id: LangId) => void }) {
  return (
    <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[920px] border-separate border-spacing-[2px] text-sm">
          <thead>
            <tr>
              <th className="text-left align-bottom font-normal text-muted">Language</th>
              {DOMAIN_IDS.map((d) => (
                <th key={d} className={`w-24 pb-2 text-center align-bottom text-xs font-medium ${d === domain ? 'text-ink' : 'text-muted'}`}>
                  {DOMAINS[d]}
                  {d === domain && <span className="mx-auto mt-1 block h-0.5 w-8 rounded bg-ink" />}
                </th>
              ))}
            </tr>
          </thead>
          {GROUPS.map((g) => (
            <tbody key={g.title}>
              <tr>
                <td colSpan={DOMAIN_IDS.length + 1} className="pt-4 pb-1 text-xs font-medium tracking-wide text-muted uppercase">{g.title}</td>
              </tr>
              {g.ids.map((id) => {
                const on = id === active
                return (
                  <tr key={id} tabIndex={0} onMouseEnter={() => onActive(id)} onFocus={() => onActive(id)} className="cursor-pointer">
                    <td className={`py-1 pr-3 transition-colors ${on ? 'text-ink' : 'text-ink-2'}`}>
                      <span className="flex items-center gap-2">
                        <LangIcon id={id} size={16} />
                        {LANGS[id].name}
                      </span>
                    </td>
                    {DOMAIN_IDS.map((d) => {
                      const v = LANGS[id].fit[d]
                      return (
                        <td key={d} className="p-0">
                          <div
                            className="relative rounded-[4px] py-1 text-center text-xs font-medium transition-[filter]"
                            style={{ background: FILL[v], color: INK[v], filter: on || d === domain ? 'none' : 'brightness(0.7)' }}
                          >
                            {WORD[v]}
                            {LANGS[id].fitNote?.[d] && <NoteMark n={NOTES.findIndex((x) => x.note === LANGS[id].fitNote![d]) + 1} />}
                          </div>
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
      <p className="mt-4 text-sm text-ink-2">The column you picked in the chooser stays bright. These ratings are the chooser’s main input.</p>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {NOTES.map((n, i) => (
          <li key={i} className="flex gap-3 rounded-lg bg-raised/60 p-3 ring-1 ring-white/5">
            <NoteMark n={i + 1} inline />
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink">
                {n.langs.map((id) => (
                  <span key={id} className="flex items-center gap-1.5">
                    <LangIcon id={id} size={16} />
                    {LANGS[id].name}
                  </span>
                ))}
                <span className="text-xs text-muted">on {n.domains.map((d) => DOMAINS[d]).join(', ')}</span>
              </p>
              <ViaNote note={n.note} className="mt-2" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
