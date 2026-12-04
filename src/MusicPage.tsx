import { Codecs } from './Codecs.tsx'
import { Section } from './Section.tsx'

// How each way of playing music on the Pi's speaker (IQaudIO DAC) treats the audio, hop by hop.
// lossy: data thrown away for good; lossless: a bit-exact copy of whatever it was given (it can't undo an earlier lossy step);
// pcm: decoded samples; either: depends on the source.
type Kind = 'lossy' | 'lossless' | 'pcm' | 'either'
type Hop = { at: string; format: string; kind: Kind }
type Setup = {
  id: string
  name: string
  now?: boolean
  hops: Hop[]
  best: string
  lossless: boolean
  extraHops: number
  more: boolean // plays more than Spotify (Jellyfin, radio, local files)
  catch: string
}

const SETUPS: Setup[] = [
  {
    id: 'raspotify',
    name: 'raspotify (librespot)',
    now: true,
    hops: [
      { at: 'Spotify', format: 'Ogg Vorbis 320 kbps', kind: 'lossy' },
      { at: 'librespot on the Pi', format: 'decoded to PCM', kind: 'pcm' },
      { at: 'IQaudIO DAC', format: '16-bit / 44.1 kHz', kind: 'pcm' },
    ],
    best: 'Vorbis 320 kbps',
    lossless: false,
    extraHops: 0,
    more: false,
    catch: 'Spotify only. Simplest and very stable.',
  },
  {
    id: 'ma-librespot',
    name: 'Music Assistant + go-librespot → Squeezelite',
    hops: [
      { at: 'Spotify', format: 'Ogg Vorbis 320 kbps', kind: 'lossy' },
      { at: 'go-librespot in Music Assistant', format: 'decoded to PCM', kind: 'pcm' },
      { at: 'Music Assistant → Squeezelite', format: 'exact copy of the decoded Vorbis', kind: 'lossless' },
      { at: 'IQaudIO DAC', format: '16-bit / 44.1 kHz', kind: 'pcm' },
    ],
    best: 'Vorbis 320 kbps',
    lossless: false,
    extraHops: 1,
    more: true,
    catch: 'Sounds the same as raspotify. go-librespot is meant for Premium accounts made before Dec 2024.',
  },
  {
    id: 'ma-soloist',
    name: 'Music Assistant + Soloist → Squeezelite',
    hops: [
      { at: 'Spotify', format: 'Very high, 320 kbps (no Lossless in Ukraine)', kind: 'lossy' },
      { at: 'Soloist in Music Assistant', format: 'decoded to PCM', kind: 'pcm' },
      { at: 'Music Assistant → Squeezelite', format: 'exact copy of the decoded stream', kind: 'lossless' },
      { at: 'IQaudIO DAC', format: '16-bit / 44.1 kHz', kind: 'pcm' },
    ],
    best: '320 kbps, like the rest',
    lossless: false,
    extraHops: 1,
    more: true,
    catch: 'Its Lossless (24-bit) only works where Spotify offers it, not in Ukraine yet (Dec 2026). Needs a personal Spotify API key; Spotify’s terms don’t clearly allow it.',
  },
  {
    id: 'ma-airplay',
    name: 'Music Assistant → AirPlay speaker (Bedroom)',
    hops: [
      { at: 'Any source', format: 'lossy or lossless, as the source gives it', kind: 'either' },
      { at: 'Music Assistant', format: 'decoded to PCM', kind: 'pcm' },
      { at: 'AirPlay', format: 'ALAC 16-bit / 44.1 kHz', kind: 'lossless' },
      { at: 'Speaker', format: '16-bit / 44.1 kHz', kind: 'pcm' },
    ],
    best: 'CD quality (16-bit)',
    lossless: true,
    extraHops: 1,
    more: true,
    catch: 'Lossless, but capped at 16-bit, so 24-bit sources lose their extra bits.',
  },
  {
    id: 'ma-local',
    name: 'Jellyfin / local FLAC via Music Assistant → Squeezelite',
    hops: [
      { at: 'Your files', format: 'FLAC, often 16-bit, sometimes hi-res', kind: 'lossless' },
      { at: 'Music Assistant', format: 'decoded, resampled only if the player needs it', kind: 'pcm' },
      { at: 'Music Assistant → Squeezelite', format: 'lossless over the LAN', kind: 'lossless' },
      { at: 'IQaudIO DAC', format: 'up to 24-bit / 192 kHz', kind: 'pcm' },
    ],
    best: 'The file itself',
    lossless: true,
    extraHops: 1,
    more: true,
    catch: 'Only as good as the files: a FLAC ripped from an MP3 is still an MP3.',
  },
]

const KIND: Record<Kind, { label: string; dot: string; text: string }> = {
  lossy: { label: 'Lossy', dot: 'bg-manual', text: 'text-manual' },
  lossless: { label: 'Lossless: an exact copy of what it got', dot: 'bg-own', text: 'text-own' },
  pcm: { label: 'Decoded PCM', dot: 'bg-gc', text: 'text-gc' },
  either: { label: 'Depends on the source', dot: 'bg-muted', text: 'text-ink-2' },
}

const Yes = ({ on }: { on: boolean }) => <span className={on ? 'text-own' : 'text-muted'}>{on ? 'Yes' : 'No'}</span>

export function MusicPage() {
  return (
    <>
      <Section n="01" title="Signal paths" lead="Every hop from the service to the speaker. Once a step is lossy, nothing later brings the detail back: a lossless hop after it, like FLAC to Squeezelite, only copies the already-lossy audio exactly.">
        <div className="mb-6 flex flex-wrap gap-4 text-xs text-ink-2">
          {Object.values(KIND).map((k) => (
            <span key={k.label} className="flex items-center gap-2"><span className={`size-2.5 rounded-full ${k.dot}`} />{k.label}</span>
          ))}
        </div>
        <div className="flex flex-col gap-3">
          {SETUPS.map((s) => (
            <div key={s.id} className="rounded-lg bg-surface p-4 ring-1 ring-white/10">
              <p className="mb-3 flex flex-wrap items-baseline gap-2 text-sm font-medium text-ink">
                {s.name}
                {s.now && <span className="rounded bg-raised px-1.5 py-0.5 text-xs font-normal text-ink-2">now</span>}
              </p>
              <ol className="flex flex-col gap-2 md:flex-row md:items-stretch">
                {s.hops.map((h, i) => (
                  <li key={h.at} className="flex items-center gap-2 md:flex-1">
                    <div className="flex-1 rounded-md bg-raised p-2.5 ring-1 ring-white/5">
                      <p className="flex items-center gap-2 text-xs text-muted"><span className={`size-2 shrink-0 rounded-full ${KIND[h.kind].dot}`} />{h.at}</p>
                      <p className={`mt-1 text-sm ${KIND[h.kind].text}`}>{h.format}</p>
                    </div>
                    {i < s.hops.length - 1 && <span aria-hidden="true" className="text-muted max-md:hidden">→</span>}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </Section>

      <Section n="02" title="Side by side" lead="What reaches the DAC in each setup, and what you pay for it, with a Spotify account in Ukraine, where Spotify Lossless isn’t offered yet.">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-separate border-spacing-y-[2px] text-sm">
            <thead>
              <tr className="text-left text-xs font-medium text-muted">
                <th className="pb-2 font-medium">Setup</th>
                <th className="pb-2 font-medium">Best quality at the DAC</th>
                <th className="pb-2 text-center font-medium">Lossless end to end</th>
                <th className="pb-2 text-center font-medium">Extra hops</th>
                <th className="pb-2 text-center font-medium">More than Spotify</th>
                <th className="pb-2 font-medium">Catch</th>
              </tr>
            </thead>
            <tbody>
              {SETUPS.map((s) => (
                <tr key={s.id} className="bg-surface">
                  <td className="rounded-l-md p-2.5 text-ink">{s.name}</td>
                  <td className="p-2.5 text-ink-2">{s.best}</td>
                  <td className="p-2.5 text-center"><Yes on={s.lossless} /></td>
                  <td className="p-2.5 text-center text-ink-2 tabular-nums">{s.extraHops}</td>
                  <td className="p-2.5 text-center"><Yes on={s.more} /></td>
                  <td className="rounded-r-md p-2.5 text-ink-2">{s.catch}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section n="03" title="How lossy codecs throw sound away" lead="MP3, AAC and Vorbis all shrink music the same way: drop what your ears probably won’t notice. Pick a codec to see what goes from one moment of a song.">
        <Codecs />
      </Section>

      <Section n="04" title="What you can actually hear" lead="The format is rarely the weak link. Roughly in order of how much each one changes the sound:">
        <ol className="max-w-3xl list-decimal space-y-3 pl-5 text-ink-2">
          <li><b className="text-ink">Speakers and the room.</b> They change the sound far more than any step above.</li>
          <li><b className="text-ink">Loudness normalization.</b> On in both raspotify and the Spotify Connect plugin. It turns loud masters down; switch it off for untouched levels.</li>
          <li><b className="text-ink">Software volume.</b> Turning volume down in software, not on the DAC or amp, throws away bits; keep the digital volume high and turn down the amplifier.</li>
          <li><b className="text-ink">Lossy vs lossless.</b> Vorbis 320 kbps against lossless is hard to tell apart on most systems, even in blind tests.</li>
          <li><b className="text-ink">Extra hops.</b> Lossless hops over the LAN don’t change the sound; they add a little delay and one more thing that can break.</li>
        </ol>
      </Section>
    </>
  )
}
