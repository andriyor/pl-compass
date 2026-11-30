import { useState } from 'react'
import { LangIcon } from '../LangIcon.tsx'
import { LANG_IDS, LANGS, MEMORY, MEMORY_IDS, swatch, type LangId } from '../languages.ts'

const W = 760
const H = 520
const M = { l: 64, r: 44, t: 24, b: 60 }
const pw = W - M.l - M.r
const ph = H - M.t - M.b
const X = (v: number) => M.l + v * pw
const Y = (v: number) => M.t + (1 - v) * ph

// Nudge labels that would collide with a neighbour (dx in px, anchor side).
const LABEL: Partial<Record<LangId, { dx: number; dy: number; anchor: 'start' | 'end' }>> = {
  c: { dx: 14, dy: 4, anchor: 'start' },
  cpp: { dx: -14, dy: 4, anchor: 'end' },
  zig: { dx: -14, dy: 4, anchor: 'end' },
  rust: { dx: -14, dy: 4, anchor: 'end' },
  carbon: { dx: -14, dy: 4, anchor: 'end' },
  ts: { dx: 14, dy: 12, anchor: 'start' },
  js: { dx: 14, dy: 0, anchor: 'start' },
  rescript: { dx: 14, dy: 4, anchor: 'start' },
  java: { dx: -14, dy: 4, anchor: 'end' },
  kotlin: { dx: 14, dy: 4, anchor: 'start' },
  csharp: { dx: 14, dy: 10, anchor: 'start' },
  objc: { dx: -14, dy: 4, anchor: 'end' },
  go: { dx: 14, dy: 4, anchor: 'start' },
  julia: { dx: 14, dy: 4, anchor: 'start' },
  swift: { dx: 14, dy: 4, anchor: 'start' },
}

export function LangMap({ marker, active, onActive }: { marker: { x: number; y: number }; active: LangId; onActive: (id: LangId) => void }) {
  const [memory, setMemory] = useState<keyof typeof MEMORY | null>(null)
  const l = LANGS[active]

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,1.2fr)]">
      <div className="rounded-xl bg-surface p-3 ring-1 ring-white/10">
        <ul className="flex flex-wrap gap-x-5 gap-y-2 px-2 pt-1 pb-2 text-xs text-ink-2">
          {MEMORY_IDS.map((m) => (
            <li key={m}>
              <button
                onMouseEnter={() => setMemory(m)}
                onMouseLeave={() => setMemory(null)}
                onFocus={() => setMemory(m)}
                onBlur={() => setMemory(null)}
                className="flex items-center gap-2 hover:text-ink"
              >
                <span className="size-2.5 rounded-full" style={swatch(m)} />
                {MEMORY[m].label}
              </button>
            </li>
          ))}
        </ul>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Map of languages by runtime speed and ease of learning">
          {[0.25, 0.5, 0.75].map((v) => (
            <g key={v}>
              <line x1={X(v)} x2={X(v)} y1={M.t} y2={M.t + ph} stroke="#2c2c2a" />
              <line x1={M.l} x2={M.l + pw} y1={Y(v)} y2={Y(v)} stroke="#2c2c2a" />
            </g>
          ))}
          <line x1={M.l} x2={M.l + pw} y1={M.t + ph} y2={M.t + ph} stroke="#383835" />
          <line x1={M.l} x2={M.l} y1={M.t} y2={M.t + ph} stroke="#383835" />
          {/* quadrant names */}
          <text x={X(0.02)} y={Y(0.97)} fontSize={12} fontWeight={600} fill="#898781" letterSpacing="0.08em">EASY · SLOWER</text>
          <text x={X(0.98)} y={Y(0.97)} fontSize={12} fontWeight={600} fill="#898781" textAnchor="end" letterSpacing="0.08em">EASY · FAST</text>
          <text x={X(0.02)} y={Y(0.03)} fontSize={12} fontWeight={600} fill="#898781" letterSpacing="0.08em">HARD · SLOWER</text>
          <text x={X(0.98)} y={Y(0.03)} fontSize={12} fontWeight={600} fill="#898781" textAnchor="end" letterSpacing="0.08em">HARD · FAST</text>

          {[
            [0, 'interpreted', 'start'],
            [0.5, 'JIT / VM', 'middle'],
            [1, 'native, no runtime', 'end'],
          ].map(([v, t, a]) => (
            <text key={t} x={X(v as number)} y={H - 34} fontSize={12} fill="#898781" textAnchor={a as 'start'}>{t}</text>
          ))}
          <text x={X(0.5)} y={H - 12} fontSize={12} fill="#c3c2b7" textAnchor="middle">Runtime speed →</text>
          <text transform={`translate(20 ${Y(0.5)}) rotate(-90)`} fontSize={12} fill="#c3c2b7" textAnchor="middle">Ease of learning →</text>

          {/* "you" marker driven by the chooser */}
          <g style={{ transform: `translate(${X(marker.x)}px, ${Y(marker.y)}px)`, transition: 'transform 500ms cubic-bezier(.2,.8,.2,1)' }} className="pointer-events-none">
            <circle r={18} fill="none" stroke="#f0efec" strokeOpacity={0.45} strokeWidth={2} strokeDasharray="4 4" />
            <circle r={5} fill="#f0efec" stroke="#1a1a19" strokeWidth={2} />
            <text y={-24} fontSize={12} fill="#f0efec" fontWeight={600} textAnchor="middle" paintOrder="stroke" stroke="#1a1a19" strokeWidth={4}>you</text>
          </g>
          {LANG_IDS.map((id) => {
            const g = LANGS[id]
            const on = active === id
            const dim = memory !== null && g.memory !== memory
            const lab = LABEL[id] ?? { dx: 14, dy: 4, anchor: 'start' as const }
            const fill = g.memory === 'arc' ? '#1a1a19' : MEMORY[g.memory].color
            return (
              <g
                key={id}
                tabIndex={0}
                role="button"
                aria-label={g.name}
                onMouseEnter={() => onActive(id)}
                onFocus={() => onActive(id)}
                onClick={() => onActive(id)}
                className="cursor-pointer outline-none transition-opacity duration-200"
                opacity={dim ? 0.18 : g.maturity === 'stable' ? 1 : 0.6}
              >
                <circle cx={X(g.perf)} cy={Y(g.ease)} r={on ? 11 : 8} fill={fill} fillOpacity={on ? 1 : 0.85} stroke={on ? '#f0efec' : MEMORY[g.memory].color} strokeWidth={on ? 2.5 : 1.5} strokeDasharray={g.maturity === 'stable' ? undefined : '3 2'} className="transition-all duration-200" />
                <LangIcon id={id} size={14} x={X(g.perf) + lab.dx + (lab.anchor === 'end' ? -14 : 0)} y={Y(g.ease) + lab.dy - 11} className="pointer-events-none" />
                <text
                  x={X(g.perf) + lab.dx + (lab.anchor === 'end' ? -18 : 18)}
                  y={Y(g.ease) + lab.dy}
                  fontSize={13}
                  fontWeight={on ? 700 : 500}
                  fill={on ? '#f0efec' : '#c3c2b7'}
                  textAnchor={lab.anchor}
                  paintOrder="stroke"
                  stroke="#1a1a19"
                  strokeWidth={4}
                  className="pointer-events-none"
                >
                  {g.name}
                </text>
              </g>
            )
          })}

        </svg>
      </div>

      <aside className="rounded-xl bg-surface p-5 ring-1 ring-white/10" aria-live="polite">
        <div className="flex items-center gap-2">
          <LangIcon id={active} size={22} />
          <h3 className="text-lg font-semibold">{l.name}</h3>
          <span className="ml-auto font-mono text-sm text-muted">{l.year}</span>
        </div>
        <p className="mt-2 flex items-center gap-2 text-xs uppercase tracking-wide text-muted">
          <span className="size-2.5 rounded-full" style={swatch(l.memory)} />
          {MEMORY[l.memory].label} · {l.typing} typing
        </p>
        <p className="mt-4 text-ink-2">{l.verdict}</p>
        <dl className="mt-5 grid grid-cols-[6.5rem_1fr] gap-x-3 gap-y-1.5 text-sm">
          {[
            ['Runs as', l.runs],
            ['Concurrency', l.concurrency],
            ['Errors', l.errors],
            ['Packages', l.packages],
          ].map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-muted">{k}</dt>
              <dd className="text-ink-2">{v}</dd>
            </div>
          ))}
        </dl>
        {l.maturity !== 'stable' && (
          <p className="mt-4 border-l-2 border-axis pl-3 text-sm text-ink-2">{l.maturity === 'experimental' ? 'Experimental: no stable release yet.' : 'Esoteric: made for fun.'}</p>
        )}
        <a href={l.repo} target="_blank" rel="noopener noreferrer" className="mt-5 inline-block text-sm text-ink-2 underline decoration-axis underline-offset-2 hover:decoration-ink-2">
          {l.repo.replace('https://', '')}
        </a>
        <p className="mt-6 text-xs text-muted">Hand-placed from common benchmarks and experience, not measured. Hover a legend entry to filter by memory model.</p>
      </aside>
    </div>
  )
}
