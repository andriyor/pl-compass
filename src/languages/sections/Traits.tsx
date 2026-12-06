import { LangIcon } from '../../components/LangIcon.tsx'
import { GROUPS, LANGS, MEMORY, swatch, type LangId } from '../languages.ts'

const NULL_SAFE = { yes: 'safe', 'opt-in': 'opt-in', no: 'null / nil' }

export function Traits({ active, onActive }: { active: LangId; onActive: (id: LangId) => void }) {
  return (
    <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[960px] text-sm">
          <thead className="text-left text-xs text-muted">
            <tr>
              {['Language', 'Memory', 'Typing', 'Runs as', 'Concurrency', 'Errors', 'Null', 'Packages'].map((h) => (
                <th key={h} className="pr-4 pb-2 font-normal">{h}</th>
              ))}
            </tr>
          </thead>
          {GROUPS.map((g) => (
            <tbody key={g.title} className="border-t border-grid">
              {g.ids.map((id) => {
                const l = LANGS[id]
                const on = id === active
                return (
                  <tr
                    key={id}
                    tabIndex={0}
                    onMouseEnter={() => onActive(id)}
                    onFocus={() => onActive(id)}
                    className={`cursor-pointer transition-colors ${on ? 'bg-raised text-ink' : 'text-ink-2'}`}
                  >
                    <td className="py-1.5 pr-4 pl-2">
                      <span className="flex items-center gap-2 whitespace-nowrap">
                        <LangIcon id={id} size={16} />
                        {l.name}
                      </span>
                    </td>
                    <td className="pr-4 whitespace-nowrap">
                      <span className="flex items-center gap-2">
                        <span className="size-2.5 shrink-0 rounded-full" style={swatch(l.memory)} />
                        {MEMORY[l.memory].label.replace(' (ARC)', '')}
                      </span>
                    </td>
                    <td className="pr-4">{l.typing}</td>
                    <td className="pr-4">{l.runs}</td>
                    <td className="pr-4">{l.concurrency}</td>
                    <td className="pr-4">{l.errors}</td>
                    <td className={`pr-4 whitespace-nowrap ${l.nullSafe === 'yes' ? 'text-[#5fc49c]' : l.nullSafe === 'no' ? 'text-muted' : ''}`}>{NULL_SAFE[l.nullSafe]}</td>
                    <td className="pr-2">{l.packages}</td>
                  </tr>
                )
              })}
            </tbody>
          ))}
        </table>
      </div>
      <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
        {Object.values(MEMORY).map((m) => (
          <div key={m.label} className="border-l-2 pl-3" style={{ borderColor: m.color }}>
            <dt className="font-medium text-ink">{m.label}</dt>
            <dd className="text-ink-2">{m.note}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
