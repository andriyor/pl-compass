import { FW, type Framework } from './frameworks.ts'
import { LangIcon } from './LangIcon.tsx'

// For Python, colour by the server model from the WSGI / ASGI section; otherwise one colour.
const PY_MODEL: Record<string, 'ASGI' | 'WSGI' | 'own loop'> = {
  fastapi: 'ASGI', starlette: 'ASGI', litestar: 'ASGI',
  django: 'WSGI', flask: 'WSGI', falcon: 'WSGI', 'django-ninja': 'WSGI',
  aiohttp: 'own loop', tornado: 'own loop', sanic: 'own loop',
}
const MODEL_COLOR = { ASGI: '#3987e5', WSGI: '#d95926', 'own loop': '#199e70' }
const MODEL_NOTE = { ASGI: 'ASGI', WSGI: 'WSGI (Django and Falcon also ASGI)', 'own loop': 'asyncio-native or own server' }

const W = 760
const H = 420
const M = { l: 64, r: 40, t: 24, b: 48 }
const pw = W - M.l - M.r
const ph = H - M.t - M.b

export function FwTimeline({ ids, selected, onPick }: { ids: string[]; selected: string; onPick: (id: string) => void }) {
  const fws = ids.map((id) => FW[id])
  const python = fws.length > 0 && fws.every((f) => f.lang === 'python')
  const years = fws.map((f) => f.year)
  const y0 = Math.min(...years) - 1
  const y1 = Math.max(...years) + 1
  const s0 = Math.log10(Math.min(...fws.map((f) => f.stars)) / 1.6)
  const s1 = Math.log10(Math.max(...fws.map((f) => f.stars)) * 1.6)
  const X = (y: number) => M.l + ((y - y0) / (y1 - y0)) * pw
  const Y = (s: number) => M.t + (1 - (Math.log10(s) - s0) / (s1 - s0)) * ph
  const color = (f: Framework) => (python ? MODEL_COLOR[PY_MODEL[f.id]] : '#3987e5')

  // Labels sit right of their dot (left near the right edge); nudge apart vertically where they collide.
  // With many frameworks, label only the most-starred ones (and the selected one); the rest stay dots.
  const named = new Set(fws.length <= 16 ? ids : [...fws].sort((a, b) => b.stars - a.stars).slice(0, 14).map((f) => f.id))
  named.add(selected)
  const labels = fws
    .filter((f) => named.has(f.id))
    .map((f) => ({ f, x: X(f.year), y: Y(f.stars), ly: Y(f.stars) + 4, left: X(f.year) > W - M.r - 120 }))
    .sort((a, b) => a.y - b.y)
  // Two labels collide when their horizontal spans overlap and they sit within one line of each other.
  const span = (l: (typeof labels)[number]) => {
    const w = l.f.name.length * 7 + (python ? 14 : 32)
    return l.left ? [l.x - w, l.x] : [l.x, l.x + w]
  }
  for (let iter = 0; iter < 80; iter++)
    for (let i = 0; i < labels.length; i++)
      for (let j = i + 1; j < labels.length; j++) {
        const a = labels[i]
        const b = labels[j]
        const [a0, a1] = span(a)
        const [b0, b1] = span(b)
        if (a0 < b1 && b0 < a1 && Math.abs(a.ly - b.ly) < 15) {
          const push = (15 - Math.abs(a.ly - b.ly)) / 2 + 0.5
          if (a.ly <= b.ly) {
            a.ly -= push
            b.ly += push
          } else {
            a.ly += push
            b.ly -= push
          }
        }
      }

  const yearTicks = Array.from({ length: y1 - y0 + 1 }, (_, i) => y0 + i).filter((y) => y % (y1 - y0 > 16 ? 4 : 2) === 0)
  const starTicks = [1000, 3000, 10_000, 30_000, 100_000].filter((s) => Math.log10(s) > s0 && Math.log10(s) < s1)
  const sel = FW[selected]

  return (
    <div className="rounded-xl bg-surface p-3 ring-1 ring-white/10">
      {python && (
        <ul className="flex flex-wrap gap-x-5 gap-y-2 px-2 pt-1 pb-2 text-xs text-ink-2">
          {(Object.keys(MODEL_COLOR) as (keyof typeof MODEL_COLOR)[]).map((k) => (
            <li key={k} className="flex items-center gap-2">
              <span className="size-2.5 rounded-full" style={{ background: MODEL_COLOR[k] }} />
              {MODEL_NOTE[k]}
            </li>
          ))}
        </ul>
      )}
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Frameworks by first release year and GitHub stars">
        {starTicks.map((s) => (
          <g key={s}>
            <line x1={M.l} x2={M.l + pw} y1={Y(s)} y2={Y(s)} stroke="#2c2c2a" />
            <text x={M.l - 8} y={Y(s) + 4} fontSize={11} fill="#898781" textAnchor="end">{s / 1000}k</text>
          </g>
        ))}
        {yearTicks.map((y) => (
          <g key={y}>
            <line x1={X(y)} x2={X(y)} y1={M.t} y2={M.t + ph} stroke="#2c2c2a" />
            <text x={X(y)} y={M.t + ph + 18} fontSize={11} fill="#898781" textAnchor="middle">{y}</text>
          </g>
        ))}
        <line x1={M.l} x2={M.l + pw} y1={M.t + ph} y2={M.t + ph} stroke="#383835" />
        <text x={M.l + pw / 2} y={H - 6} fontSize={12} fill="#c3c2b7" textAnchor="middle">First release →</text>
        <text transform={`translate(16 ${M.t + ph / 2}) rotate(-90)`} fontSize={12} fill="#c3c2b7" textAnchor="middle">GitHub stars (log) →</text>
        {fws
          .filter((f) => !named.has(f.id))
          .map((f) => (
            <circle key={f.id} cx={X(f.year)} cy={Y(f.stars)} r={5} fill={color(f)} fillOpacity={0.7} stroke="#1a1a19" strokeWidth={1.5} tabIndex={0} role="button" aria-label={`${f.name}, ${f.year}, ${f.stars} stars`} onMouseEnter={() => onPick(f.id)} onFocus={() => onPick(f.id)} onClick={() => onPick(f.id)} className="cursor-pointer" />
          ))}
        {labels.map(({ f, x, y, ly, left }) => {
          const on = f.id === selected
          return (
            <g key={f.id} tabIndex={0} role="button" aria-label={`${f.name}, ${f.year}, ${f.stars} stars`} onMouseEnter={() => onPick(f.id)} onFocus={() => onPick(f.id)} onClick={() => onPick(f.id)} className="cursor-pointer">
              <circle cx={x} cy={y} r={on ? 9 : 6.5} fill={color(f)} stroke={on ? '#f0efec' : '#1a1a19'} strokeWidth={on ? 2.5 : 1.5} className="transition-all duration-200" />
              {Math.abs(ly - (y + 4)) > 6 && <line x1={x + (left ? -8 : 8)} x2={x + (left ? -14 : 14)} y1={y} y2={ly - 4} stroke="#383835" />}
              {!python && <LangIcon id={f.lang} size={12} x={left ? x - 28 : x + 14} y={ly - 10} className="pointer-events-none" />}
              <text x={left ? x - (python ? 14 : 32) : x + (python ? 14 : 30)} y={ly} fontSize={12} fontWeight={on ? 700 : 500} fill={on ? '#f0efec' : '#c3c2b7'} textAnchor={left ? 'end' : 'start'} paintOrder="stroke" stroke="#1a1a19" strokeWidth={4} className="pointer-events-none">
                {f.name}
              </text>
            </g>
          )
        })}
      </svg>
      <p className="px-2 pt-1 pb-2 text-sm text-ink-2" aria-live="polite">
        <b className="font-medium text-ink">{sel.name}</b> · first released {sel.year} · {sel.stars.toLocaleString('en')} stars · last push {sel.lastPush}
        <span className="block text-xs text-muted">Stars on {sel.starsAsOf}: attention, not usage. Older frameworks collected stars before GitHub was popular.</span>
      </p>
    </div>
  )
}
