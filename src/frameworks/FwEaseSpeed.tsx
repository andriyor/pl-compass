import { FW } from './frameworks.ts'
import { BrandIcon } from '../components/BrandIcon.tsx'

const LEVELS = [5, 4, 3, 2, 1] as const
const SPEED = ['', 'slowest', 'slow', 'middle', 'fast', 'fastest']
const EASE = ['', 'hardest', 'hard', 'middle', 'easy', 'easiest']

// Cells tint toward the easy-and-fast corner (top right).
const tint = (speed: number, ease: number) => {
  const t = (speed + ease - 2) / 8
  return `rgba(57, 135, 229, ${0.04 + t * 0.22})`
}

export function FwEaseSpeed({ ids, selected, onPick }: { ids: string[]; selected: string; onPick: (id: string) => void }) {
  const fws = ids.map((id) => FW[id])
  const at = (speed: number, ease: number) => fws.filter((f) => f.speed === speed && f.ease === ease).sort((a, b) => b.stars - a.stars)
  const sel = FW[selected]
  return (
    <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
      <div className="overflow-x-auto">
        <div className="grid min-w-[760px] grid-cols-[4.5rem_repeat(5,minmax(0,1fr))] gap-1.5">
          {LEVELS.map((ease) => (
            <div key={ease} className="contents">
              <div className="flex flex-col justify-center pr-1 text-right text-xs text-muted">{EASE[ease]}</div>
              {[1, 2, 3, 4, 5].map((speed) => (
                <div key={speed} className="flex min-h-20 flex-wrap content-start gap-1 rounded-lg p-1.5 ring-1 ring-white/5" style={{ background: tint(speed, ease) }}>
                  {at(speed, ease).map((f) => {
                    const on = f.id === selected
                    return (
                      <button
                        key={f.id}
                        onMouseEnter={() => onPick(f.id)}
                        onFocus={() => onPick(f.id)}
                        onClick={() => onPick(f.id)}
                        className={`inline-flex items-center gap-1 rounded-full py-0.5 pr-2 pl-1.5 text-xs transition ${on ? 'bg-surface text-ink ring-2 ring-ink' : 'bg-surface/80 text-ink-2 ring-1 ring-white/10 hover:text-ink'}`}
                      >
                        <BrandIcon id={f.id} name={f.name} size={16} />
                        {f.name}
                      </button>
                    )
                  })}
                </div>
              ))}
            </div>
          ))}
          <div />
          {[1, 2, 3, 4, 5].map((s) => (
            <div key={s} className="pt-1 text-center text-xs text-muted">{SPEED[s]}</div>
          ))}
          <div />
          <div className="col-span-5 text-center text-xs text-ink-2">Runtime speed →</div>
        </div>
      </div>
      <p className="mt-2 text-xs text-ink-2">Rows: how quickly you get productive, language included (↑ easier).</p>
      <p className="mt-3 text-sm text-ink-2" aria-live="polite">
        <b className="font-medium text-ink">{sel.name}</b> · speed {SPEED[sel.speed]} · learning {EASE[sel.ease]}
        <span className="block text-xs text-muted">Hand-rated 1–5, speed roughly following public benchmark rankings (TechEmpower). In real apps the database usually matters more than the framework.</span>
      </p>
    </div>
  )
}
