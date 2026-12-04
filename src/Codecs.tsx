import { useState } from 'react'

// How a lossy codec decides what to throw away, on an illustrative spectrum: one moment of music as a few tones.
// Three rules: too quiet to hear at all, hidden next to a louder tone (masking), or above the codec's high-frequency cutoff.
// Lower bitrates raise the bar (more is called inaudible) and cut lower.

type Codec = { id: string; name: string; where: string; kbps: number; cutoff: number | null; raise: number; lossless?: boolean }
// shortcut: cutoffs and raises are typical encoder defaults, rounded; real encoders vary by version and setting.
const CODECS: Codec[] = [
  { id: 'mp3-128', name: 'MP3 128 kbps', where: 'Old downloads, YouTube rips', kbps: 128, cutoff: 16000, raise: 8 },
  { id: 'aac-256', name: 'AAC 256 kbps', where: 'iTunes Store, YouTube Music, Bluetooth', kbps: 256, cutoff: 19500, raise: 3 },
  { id: 'mp3-320', name: 'MP3 320 kbps', where: 'Best-quality MP3', kbps: 320, cutoff: 20000, raise: 2 },
  { id: 'vorbis-320', name: 'Ogg Vorbis 320 kbps', where: 'Spotify “Very high”, librespot', kbps: 320, cutoff: null, raise: 1 },
  { id: 'flac', name: 'FLAC', where: 'Lossless: Jellyfin rips; Spotify Lossless outside Ukraine', kbps: 900, cutoff: null, raise: 0, lossless: true },
]

// One moment of a song: bass, a loud vocal note and its quiet neighbours, cymbals up high.
const TONES = [
  { f: 60, db: 72 }, { f: 110, db: 46 }, { f: 220, db: 58 }, { f: 440, db: 82 }, { f: 520, db: 52 },
  { f: 1000, db: 62 }, { f: 2500, db: 66 }, { f: 2900, db: 40 }, { f: 5000, db: 48 }, { f: 8000, db: 38 },
  { f: 11000, db: 30 }, { f: 14000, db: 26 }, { f: 17000, db: 22 }, { f: 19000, db: 19 },
]

// Quietest sound you can hear at each frequency (Terhardt's curve, softened at the top so the cutoff stays visible).
const hearing = (f: number) => {
  const k = f / 1000
  return 3.64 * k ** -0.8 - 6.5 * Math.exp(-0.6 * (k - 3.3) ** 2) + 1e-3 * k ** 3.3
}
// A loud tone hides quieter ones near it: steeply below it, gently above it (in octaves).
const masked = (f: number, by: { f: number; db: number }) => {
  const oct = Math.log2(f / by.f)
  return by.db - 14 - (oct < 0 ? -oct * 27 : oct * 12)
}
const threshold = (f: number, codec: Codec, skip?: number) =>
  Math.max(hearing(f), ...TONES.filter((_, i) => i !== skip).map((t) => masked(f, t))) + codec.raise

const W = 720, H = 260, L = 36, B = 28
const x = (f: number) => L + ((Math.log10(f) - Math.log10(20)) / 3) * (W - L - 8)
const y = (db: number) => H - B - (Math.max(0, Math.min(100, db)) / 100) * (H - B - 8)
const FREQS = [20, 100, 1000, 10000, 20000]
const fmt = (f: number) => (f >= 1000 ? `${f / 1000}k` : `${f}`)

export function Codecs() {
  const [id, setId] = useState('vorbis-320')
  const c = CODECS.find((k) => k.id === id)!
  const fate = TONES.map((t, i) =>
    c.lossless ? 'kept' : c.cutoff && t.f > c.cutoff ? 'cut' : t.db < threshold(t.f, c, i) ? 'masked' : 'kept',
  )
  const curve = Array.from({ length: 120 }, (_, i) => 20 * 1000 ** (i / 119))
  const path = curve.map((f, i) => `${i ? 'L' : 'M'}${x(f).toFixed(1)},${y(threshold(f, c)).toFixed(1)}`).join('')
  const dropped = fate.filter((s) => s !== 'kept').length

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Codec">
        {CODECS.map((k) => (
          <button
            key={k.id}
            onClick={() => setId(k.id)}
            aria-pressed={k.id === id}
            className={`rounded-md px-3 py-1.5 text-sm ring-1 transition ${k.id === id ? 'bg-ink text-page ring-ink' : 'bg-surface text-ink-2 ring-white/10 hover:text-ink'}`}
          >
            {k.name}
          </button>
        ))}
      </div>

      <div className="rounded-lg bg-surface p-4 ring-1 ring-white/10">
        <p className="mb-1 text-sm text-ink">
          {c.name} <span className="text-muted">· {c.where}</span>
        </p>
        <p className="mb-3 text-sm text-ink-2" aria-live="polite">
          {c.lossless ? 'Keeps every tone: FLAC packs the samples smaller, like a zip, and unpacks them exactly.' : `Throws away ${dropped} of ${TONES.length} tones in this moment.`}
        </p>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Spectrum with ${c.name}: ${TONES.length - dropped} tones kept, ${dropped} discarded`}>
          {FREQS.map((f) => (
            <g key={f}>
              <line x1={x(f)} x2={x(f)} y1={8} y2={H - B} className="stroke-grid" />
              <text x={x(f)} y={H - 8} textAnchor={f === 20000 ? 'end' : 'middle'} className="fill-muted text-[11px]">{fmt(f)} Hz</text>
            </g>
          ))}
          <text x={4} y={14} className="fill-muted text-[11px]">loud</text>
          <text x={4} y={H - B} className="fill-muted text-[11px]">quiet</text>
          {c.cutoff && (
            <g>
              <rect x={x(c.cutoff)} y={8} width={x(20000) - x(c.cutoff) + 8} height={H - B - 8} className="fill-manual/15" />
              <text x={x(c.cutoff) - 4} y={22} textAnchor="end" className="fill-manual text-[11px]">cut above {fmt(c.cutoff)} →</text>
            </g>
          )}
          {!c.lossless && (
            <>
              <path d={`${path}L${x(20000)},${H - B}L${x(20)},${H - B}Z`} className="fill-white/5" />
              <path d={path} className="fill-none stroke-ink-2" strokeDasharray="4 3" />
            </>
          )}
          {TONES.map((t, i) => {
            const kept = fate[i] === 'kept'
            return (
              <g key={t.f}>
                <line x1={x(t.f)} x2={x(t.f)} y1={H - B} y2={y(t.db)} strokeWidth={3} strokeDasharray={kept ? undefined : '3 3'} className={kept ? 'stroke-own' : 'stroke-manual/60'} />
                <circle cx={x(t.f)} cy={y(t.db)} r={4} className={kept ? 'fill-own' : 'fill-page stroke-manual'} />
              </g>
            )
          })}
        </svg>
        <div className="mt-3 flex flex-wrap gap-4 text-xs text-ink-2">
          <span className="flex items-center gap-2"><span className="size-2.5 rounded-full bg-own" />Kept</span>
          <span className="flex items-center gap-2"><span className="size-2.5 rounded-full ring-1 ring-manual" />Thrown away</span>
          {!c.lossless && <span className="flex items-center gap-2"><span className="w-4 border-t border-dashed border-ink-2" />Below this line counts as inaudible</span>}
          <span className="text-muted">Illustrative, not measured.</span>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {[
          ['Too quiet to hear', 'Your ears barely register very low bass and very high treble at low volume, so it isn’t stored.'],
          ['Hidden by a louder sound', 'A loud note masks quieter ones close to it, mostly just above it in pitch. That’s the dashed bump around 440 Hz.'],
          ['Cut off at the top', 'Above the cutoff everything goes. Lower bitrates cut lower: 128 kbps MP3 usually stops around 16 kHz.'],
        ].map(([t, d]) => (
          <div key={t} className="rounded-lg bg-surface p-4 ring-1 ring-white/10">
            <p className="text-sm font-medium text-ink">{t}</p>
            <p className="mt-1 text-sm text-ink-2">{d}</p>
          </div>
        ))}
      </div>

      <div>
        <p className="mb-2 text-sm text-ink-2">Data per second, against an uncompressed CD (1,411 kbps)</p>
        <div className="flex flex-col gap-1.5">
          {[...CODECS, { id: 'cd', name: 'CD / WAV', kbps: 1411, lossless: true }].map((k) => (
            <div key={k.id} className="grid grid-cols-[9rem_1fr_4.5rem] items-center gap-3 text-sm">
              <span className={k.id === id ? 'text-ink' : 'text-ink-2'}>{k.name}</span>
              <span className="h-3 rounded-sm bg-raised">
                <span className={`block h-full rounded-sm ${k.lossless ? 'bg-own' : 'bg-manual'}`} style={{ width: `${(k.kbps / 1411) * 100}%` }} />
              </span>
              <span className="text-right text-muted tabular-nums">{k.id === 'flac' ? '~900' : k.kbps} kbps</span>
            </div>
          ))}
        </div>
      </div>

      <dl className="grid gap-x-6 gap-y-3 text-sm md:grid-cols-2">
        {[
          ['MP3 (1993)', 'The first one everywhere. Fine at 320 kbps, audibly dull at 128.'],
          ['AAC (1997)', 'MP3’s successor: same quality at a lower bitrate. Apple, YouTube, Bluetooth.'],
          ['Ogg Vorbis (2000)', 'Open and royalty-free. Ogg is the box, Vorbis the codec inside. What Spotify streams.'],
          ['FLAC (2001)', 'Lossless: about 60% the size of the CD, decoded back bit for bit.'],
        ].map(([t, d]) => (
          <div key={t}>
            <dt className="font-medium text-ink">{t}</dt>
            <dd className="text-ink-2">{d}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
