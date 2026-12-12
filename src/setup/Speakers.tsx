// How low and how loud each kind of speaker plays, from makers' specs and reviews (as of Dec 2026).
// Bass extension is the number that differs most between them; everything here reaches the top of hearing, so the
// range is cut at 20 kHz. Specs are ±3 dB unless the row says otherwise, so they're only roughly comparable.
type Row = { kind: string; example: string; low: number; db?: number; how: string; approx?: boolean; tag?: string }
const ROWS: Row[] = [
  { kind: 'Laptop speakers', example: 'MacBook Pro 15″', low: 125, how: 'rolls off around 120–130 Hz, a user’s measurement', approx: true },
  { kind: 'Small desk speakers', example: 'Creative Pebble', low: 100, how: '100 Hz – 17 kHz, maker’s spec' },
  { kind: 'Bluetooth speaker', example: 'JBL Flip 6', low: 75, how: 'bass extension 75 Hz, RTINGS measurement (spec says 63 Hz)' },
  { kind: 'Passive bookshelf + amp', example: 'KEF LS50 Meta', low: 79, db: 106, how: '79 Hz – 28 kHz; 47 Hz at −6 dB' },
  { kind: 'Powered bookshelf', example: 'Klipsch The Fives', low: 50, db: 109, how: '50 Hz – 25 kHz, built-in amps and DAC' },
  { kind: 'Passive floorstanders + amp', example: 'KEF Q750', low: 48, db: 111, how: '48 Hz – 28 kHz' },
  { kind: 'Big 3-way bookshelf + amp', example: 'JBL L100 Classic', low: 40, tag: '−6 dB', how: '40 Hz – 40 kHz at −6 dB, from a 12″ woofer' },
  { kind: 'Floorstanders + a subwoofer', example: 'KEF Kube 10 MIE', low: 24, db: 111, how: 'the sub plays 24–140 Hz' },
]
// What lives in the bottom octaves, so the bars mean something.
const MARKS: [number, string][] = [[41, 'bass guitar low E'], [60, 'kick drum']]

const W = 760
const M = { l: 220, r: 64, t: 30, b: 40 }
const ROW = 40
const H = M.t + ROWS.length * ROW + M.b
const F0 = Math.log10(20)
const F1 = Math.log10(20000)
const X = (hz: number) => M.l + ((Math.log10(hz) - F0) / (F1 - F0)) * (W - M.l - M.r)
const TICKS: [number, string][] = [[20, '20 Hz'], [50, '50'], [100, '100'], [200, '200'], [500, '500'], [1000, '1k'], [5000, '5k'], [20000, '20 kHz']]

export function Speakers() {
  return (
    <div className="mb-6 rounded-xl bg-surface p-3 ring-1 ring-white/10">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Frequency range of each kind of speaker, log scale from 20 Hz to 20 kHz">
        {TICKS.map(([hz, label]) => (
          <g key={hz}>
            <line x1={X(hz)} x2={X(hz)} y1={M.t} y2={H - M.b} stroke="#2c2c2a" />
            <text x={X(hz)} y={H - M.b + 16} fontSize={11} fill="#898781" textAnchor="middle">{label}</text>
          </g>
        ))}
        {MARKS.map(([hz, label], i) => (
          <g key={hz}>
            <line x1={X(hz)} x2={X(hz)} y1={M.t - 4} y2={H - M.b} stroke="#c3c2b7" strokeOpacity={0.35} strokeDasharray="2 3" />
            <text x={X(hz)} y={M.t - 8} fontSize={10.5} fill="#c3c2b7" textAnchor={i === 0 ? 'end' : 'start'}>{label} {hz} Hz</text>
          </g>
        ))}
        <text x={M.l} y={H - 6} fontSize={12} fill="#c3c2b7">Frequency (log) →  the bar starts where the bass runs out</text>
        {ROWS.map((r, i) => {
          const y = M.t + i * ROW + 9
          return (
            <g key={r.kind}>
              <text x={M.l - 10} y={y + 10} fontSize={12} fill="#f0efec" textAnchor="end">{r.kind}</text>
              <text x={M.l - 10} y={y + 23} fontSize={10.5} fill="#898781" textAnchor="end">{r.example}</text>
              <rect x={X(r.low)} y={y} width={X(20000) - X(r.low)} height={20} rx={3} fill="var(--color-own)" fillOpacity={r.approx ? 0.35 : 0.85}
                stroke={r.approx ? 'var(--color-own)' : 'none'} strokeDasharray="3 3">
                <title>{`${r.kind} (${r.example}): ${r.how}`}</title>
              </rect>
              <text x={X(r.low) + 6} y={y + 14} fontSize={11} fontWeight={600} fill={r.approx ? '#c3c2b7' : '#0f0f0e'}>{r.low} Hz{r.approx ? ' (approx.)' : ''}{r.tag ? ` (${r.tag})` : ''}</text>
              {r.db && <text x={W - M.r + 8} y={y + 14} fontSize={11} fill="#c3c2b7">{r.db} dB</text>}
            </g>
          )
        })}
        <text x={W - M.r + 8} y={M.t - 8} fontSize={10.5} fill="#898781">max out</text>
      </svg>
      <p className="px-1 pt-1 text-xs text-muted">
        Makers’ ±3 dB specs unless noted; hover a bar for the source figure. Max output is the loudest at 1 m, where the maker gives it (Klipsch quotes a stereo pair; makers measure it differently, so treat it as rough).
        Over two octaves of bass separate laptop speakers from floorstanders with a sub, and that’s most of what you hear as “fuller”; the
        room adds or cancels as much again below 200 Hz.
      </p>
    </div>
  )
}

// The same setups by how they feel, not how they measure: my rough 1–5 judgement from listening and reviews, relative to
// each other, in a living room at a fairly loud volume. Drums are where the gap shows: a kick drum's thump is 50–100 Hz
// pushed hard, and only big woofers in a big box (or a sub) move enough air for it to land in your chest at volume.
const FEELS = ['Bass you feel', 'Drum punch', 'Loud without strain', 'Stereo image', 'Voices and detail', 'Fills a room'] as const
const FEEL: { kind: string; scores: number[]; like: string }[] = [
  { kind: 'Laptop speakers', scores: [1, 1, 1, 2, 3, 1], like: 'Voices and melody are there; drums are clicks and the bass line is gone.' },
  { kind: 'Small desk speakers', scores: [1, 1, 1, 2, 2, 1], like: 'Background music at the desk, a little warmer than the laptop.' },
  { kind: 'Bluetooth speaker', scores: [2, 2, 2, 1, 3, 2], like: 'Fun and boomy close up; one box, so no stereo, and the bass thins out as you turn it up.' },
  { kind: 'Passive bookshelf + amp', scores: [2, 3, 3, 5, 5, 3], like: 'Clear and precise, the band hangs between the speakers; the kick has snap but little weight.' },
  { kind: 'Powered bookshelf', scores: [3, 3, 4, 3, 4, 3], like: 'Full and lively in a small room; the kick is heard more than felt, and at party volume the bass is held back.' },
  { kind: 'Passive floorstanders + amp', scores: [4, 4, 5, 4, 4, 4], like: 'Kick drums thump and toms have body; you start to feel the music through the floor, not just hear it.' },
  { kind: 'Big 3-way bookshelf + amp', scores: [4, 5, 5, 3, 4, 4], like: 'The classic rock-hi-fi sound: the 12″ woofer makes kicks and snares slam, lively and loud, with a looser stereo image than the KEFs.' },
  { kind: 'Floorstanders + a subwoofer', scores: [5, 5, 5, 4, 4, 5], like: 'The chest-and-trousers feeling of a live kit or a club, at any volume.' },
]

export function SpeakerFeel() {
  return (
    <div className="mb-6 overflow-x-auto rounded-xl bg-surface p-3 ring-1 ring-white/10">
      <table className="w-full min-w-[760px] text-sm">
        <thead>
          <tr className="text-left text-xs text-muted">
            <th className="pb-2 font-medium">How it feels</th>
            {FEELS.map((f) => <th key={f} className="pb-2 text-center font-medium">{f}</th>)}
          </tr>
        </thead>
        <tbody>
          {FEEL.map((r) => (
            <tr key={r.kind} className="border-t border-white/5 align-top">
              <td className="py-2.5 pr-4">
                <div className="text-ink">{r.kind} <span className="text-xs text-muted">{ROWS.find((x) => x.kind === r.kind)?.example}</span></div>
                <div className="mt-0.5 max-w-xs text-xs text-ink-2">{r.like}</div>
              </td>
              {r.scores.map((n, i) => (
                <td key={FEELS[i]} className="py-3 text-center" aria-label={`${FEELS[i]}: ${n} of 5`}>
                  <span className="inline-flex gap-1" aria-hidden="true">
                    {[1, 2, 3, 4, 5].map((d) => <span key={d} className={`size-2 rounded-full ${d <= n ? 'bg-own' : 'bg-white/10'}`} />)}
                  </span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="px-1 pt-2 text-xs text-muted">
        My rough judgement, 1–5 relative to each other, not a measurement. Why floorstanders hit harder than The Fives on drums: The Fives has
        one small woofer per side, and its Dynamic Bass EQ eases the bass off as the volume goes up, so the small woofer doesn’t distort; floorstanders
        have bigger woofers in a much bigger box, driven by a separate amp, so the kick’s 50–100 Hz punch holds up when it’s loud.
      </p>
    </div>
  )
}
