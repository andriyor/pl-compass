import { LangIcon } from '../../components/LangIcon.tsx'
import { LANG_IDS, LANGS, MEMORY, type LangId } from '../languages.ts'

const W = 760
const H = 420
const M = { l: 64, r: 28, t: 24, b: 48 }
const pw = W - M.l - M.r
const ph = H - M.t - M.b
const Y0 = 1970
const Y1 = 2026
const S0 = Math.log10(300)
const S1 = Math.log10(200_000)
const X = (year: number) => M.l + ((year - Y0) / (Y1 - Y0)) * pw
const Y = (stars: number) => M.t + (1 - (Math.log10(stars) - S0) / (S1 - S0)) * ph

// Label side per language, tuned so neighbours don't collide (default: right of the dot).
const LABEL: Partial<Record<LangId, { side: 'left' | 'right' | 'below'; dy?: number }>> = {
  go: { side: 'left' }, ts: { side: 'left', dy: 16 }, java: { side: 'left' }, js: { side: 'left', dy: 12 },
  kotlin: { side: 'left' }, zig: { side: 'left' }, elixir: { side: 'left' }, dart: { side: 'right', dy: 8 },
  php: { side: 'right', dy: -10 }, ruby: { side: 'right', dy: 24 }, haskell: { side: 'right' },
}

export function Timeline({ active, onActive }: { active: LangId; onActive: (id: LangId) => void }) {
  return (
    <div className="rounded-xl bg-surface p-3 ring-1 ring-white/10">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Languages by first release year and GitHub stars">
        {[1000, 10_000, 100_000].map((s) => (
          <g key={s}>
            <line x1={M.l} x2={M.l + pw} y1={Y(s)} y2={Y(s)} stroke="#2c2c2a" />
            <text x={M.l - 8} y={Y(s) + 4} fontSize={11} fill="#898781" textAnchor="end">{s >= 1000 ? `${s / 1000}k` : s}</text>
          </g>
        ))}
        {[1970, 1980, 1990, 2000, 2010, 2020].map((y) => (
          <g key={y}>
            <line x1={X(y)} x2={X(y)} y1={M.t} y2={M.t + ph} stroke="#2c2c2a" />
            <text x={X(y)} y={M.t + ph + 18} fontSize={11} fill="#898781" textAnchor="middle">{y}</text>
          </g>
        ))}
        <line x1={M.l} x2={M.l + pw} y1={M.t + ph} y2={M.t + ph} stroke="#383835" />
        <text x={X(1998)} y={H - 6} fontSize={12} fill="#c3c2b7" textAnchor="middle">First release →</text>
        <text transform={`translate(16 ${M.t + ph / 2}) rotate(-90)`} fontSize={12} fill="#c3c2b7" textAnchor="middle">GitHub stars (log) →</text>

        {LANG_IDS.map((id) => {
          const l = LANGS[id]
          const on = id === active
          const lab = LABEL[id] ?? { side: 'right' as const }
          const cx = X(l.year)
          const cy = Y(l.stars)
          const dy = lab.side === 'below' ? 24 : (lab.dy ?? 4)
          // icon then text, laid out away from the dot on the chosen side
          const iconX = lab.side === 'left' ? cx - 25 : lab.side === 'right' ? cx + 12 : cx - (l.name.length * 12 * 0.58) / 2 - 10
          const textX = lab.side === 'left' ? cx - 29 : lab.side === 'right' ? cx + 29 : iconX + 17
          return (
            <g key={id} tabIndex={0} role="button" aria-label={`${l.name}, ${l.year}, ${l.stars} stars`} onMouseEnter={() => onActive(id)} onFocus={() => onActive(id)} className="cursor-pointer">
              <circle cx={cx} cy={cy} r={on ? 9 : 6} fill={l.memory === 'arc' ? '#1a1a19' : MEMORY[l.memory].color} stroke={on ? '#f0efec' : MEMORY[l.memory].color} strokeWidth={on ? 2.5 : 1.5} className="transition-all duration-200" />
              <LangIcon id={id} size={13} x={iconX} y={cy + dy - 10} className="pointer-events-none" />
              <text x={textX} y={cy + dy} fontSize={12} fontWeight={on ? 700 : 500} fill={on ? '#f0efec' : '#c3c2b7'} textAnchor={lab.side === 'left' ? 'end' : 'start'} paintOrder="stroke" stroke="#1a1a19" strokeWidth={4} className="pointer-events-none">
                {l.name}
              </text>
            </g>
          )
        })}
      </svg>
      <p className="px-2 pt-1 pb-2 text-xs text-muted">
        Stars of the linked compiler, runtime or spec repo on 2026-11-30, not popularity: JavaScript’s spec repo, C’s GCC mirror and Haskell’s GHC mirror get few stars, and Zig counts only its new Codeberg home.
      </p>
    </div>
  )
}
