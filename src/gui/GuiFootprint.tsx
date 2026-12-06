import { DRAWS, GUI, draws } from './guis.ts'
import { BrandIcon } from '../components/BrandIcon.tsx'

// Measured by Elanis/web-to-desktop-framework-comparison (GitHub CI, README of 2026-11), empty app.
// Size: macOS arm64 build, except Flutter (Windows x64). Memory: macOS arm64 release build, median of the
// app's process and its children; Neutralino has only a debug figure. Flutter's memory is debug-only (JIT), so it is left out.
const SOURCE = 'https://github.com/Elanis/web-to-desktop-framework-comparison'
const MEASURED: { id: string; size: number; mem?: number; memDebug?: boolean; sizeNote?: string }[] = [
  { id: 'nw-js', size: 423, mem: 657 },
  { id: 'electron', size: 268, mem: 370 },
  { id: 'neutralinojs', size: 2, mem: 180, memDebug: true },
  { id: 'wails', size: 8, mem: 101 },
  { id: 'tauri', size: 5, mem: 96 },
  { id: 'flutter', size: 25, sizeNote: 'Windows x64' },
]

// Rough idle memory of a hello-world app per drawing group, in MB: an order-of-magnitude guide, not a measurement.
const RANGE: [number, number][] = [
  [100, 600], // bundles a browser
  [30, 200], // system webview (the OS web engine runs in extra processes)
  [0, 0], // runs in a browser: it's a tab in the user's browser
  [20, 80], // native widgets
  [10, 60], // classic toolkits
  [20, 150], // own renderer
  [5, 40], // immediate mode
  [2, 20], // terminal
]

const LOG0 = 0 // log10(1 MB)
const LOG1 = 3 // log10(1000 MB)
const pct = (mb: number) => `${((Math.log10(Math.max(mb, 1)) - LOG0) / (LOG1 - LOG0)) * 100}%`
const TICKS = [1, 10, 100, 1000]

function Axis() {
  return (
    <div className="relative mt-1 h-4 text-[10px] text-muted">
      {TICKS.map((t) => (
        <span key={t} className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: pct(t) }}>
          {t >= 1000 ? '1 GB' : `${t} MB`}
        </span>
      ))}
    </div>
  )
}

function Bars({ title, rows }: { title: string; rows: { id: string; v?: number; note?: string; hatch?: boolean }[] }) {
  return (
    <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
      <p className="mb-3 text-sm font-medium text-ink">{title}</p>
      <ul className="space-y-2">
        {rows.map(({ id, v, note, hatch }) => (
          <li key={id} className="grid grid-cols-[8.5rem_1fr_4.5rem] items-center gap-3 text-sm">
            <span className="flex items-center gap-2 text-ink-2">
              <BrandIcon id={id} name={GUI[id].name} size={16} />
              {GUI[id].name}
            </span>
            <span className="relative h-3.5 rounded-sm bg-grid">
              {TICKS.slice(1, -1).map((t) => <span key={t} className="absolute top-0 bottom-0 w-px bg-axis" style={{ left: pct(t) }} />)}
              {v !== undefined && (
                <span
                  className="absolute top-0 bottom-0 left-0 rounded-sm"
                  style={{ width: pct(v), background: hatch ? 'repeating-linear-gradient(45deg,#3987e5 0 3px,transparent 3px 6px)' : draws(GUI[id]) === 0 ? '#d95926' : '#3987e5', boxShadow: hatch ? 'inset 0 0 0 1px #3987e5' : undefined }}
                />
              )}
            </span>
            <span className="text-right text-xs text-ink-2 tabular-nums">{v === undefined ? '—' : v >= 1000 ? `${(v / 1000).toFixed(1)} GB` : `${v} MB`}{note ? '*' : ''}</span>
          </li>
        ))}
      </ul>
      <div className="grid grid-cols-[8.5rem_1fr_4.5rem] gap-3">
        <span />
        <Axis />
      </div>
    </div>
  )
}

export function GuiFootprint({ visible }: { visible: string[] }) {
  const groups = DRAWS.map((d, i) => ({ ...d, i, ids: visible.filter((id) => draws(GUI[id]) === i) })).filter((g) => g.ids.length && RANGE[g.i][1] > 0)
  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <Bars title="App size (empty app)" rows={MEASURED.map((m) => ({ id: m.id, v: m.size, note: m.sizeNote }))} />
        <Bars title="Memory while running (empty app)" rows={MEASURED.map((m) => ({ id: m.id, v: m.mem, hatch: m.memDebug }))} />
      </div>
      <p className="-mt-2 text-xs text-muted">
        Measured on GitHub CI by{' '}
        <a href={SOURCE} target="_blank" rel="noopener noreferrer" className="text-ink-2 underline decoration-axis underline-offset-2 hover:decoration-ink-2">
          web-to-desktop-framework-comparison
        </a>
        , log scale. Orange ships Chromium, blue uses the system webview or its own renderer. Memory is the release build on macOS arm64, counting child processes (the OS web engine runs there); hatched = debug build only. * Flutter size is Windows x64; its memory figure is debug-only, so it’s left out. CI numbers swing between runs: compare frameworks, not exact megabytes.
      </p>

      <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
        <p className="text-sm font-medium text-ink">Rough memory by how it draws</p>
        <p className="mb-4 text-xs text-muted">Order of magnitude for an idle hello-world app; an estimate, not a measurement. Real apps grow with what they show.</p>
        <ul className="space-y-3">
          {groups.map((g) => {
            const [lo, hi] = RANGE[g.i]
            return (
              <li key={g.title} className="grid grid-cols-[9.5rem_1fr] items-center gap-3 text-sm">
                <span className="text-ink-2">{g.title}</span>
                <span>
                  <span className="relative block h-3.5 rounded-sm bg-grid">
                    {TICKS.slice(1, -1).map((t) => <span key={t} className="absolute top-0 bottom-0 w-px bg-axis" style={{ left: pct(t) }} />)}
                    <span className="absolute top-0 bottom-0 rounded-sm" style={{ left: pct(lo), width: `calc(${pct(hi)} - ${pct(lo)})`, background: g.i === 0 ? '#d95926' : '#3987e5', opacity: 0.85 }} />
                    <span className="absolute -top-0.5 text-[10px] text-ink whitespace-nowrap" style={{ left: `calc(${pct(hi)} + 6px)` }}>
                      {lo}–{hi} MB
                    </span>
                  </span>
                  <span className="mt-1 block text-xs text-muted">{g.ids.slice(0, 6).map((id) => GUI[id].name).join(', ')}{g.ids.length > 6 ? ` +${g.ids.length - 6}` : ''}</span>
                </span>
              </li>
            )
          })}
        </ul>
        <div className="grid grid-cols-[9.5rem_1fr] gap-3">
          <span />
          <Axis />
        </div>
        <p className="mt-3 text-xs text-muted">“Runs in a browser” (NiceGUI, go-app) is left out: the app is a tab in the user’s browser, so it costs a tab, not a process.</p>
      </div>
    </div>
  )
}

