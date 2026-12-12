import { Fragment, type ReactNode } from 'react'
import { BrandIcon } from '../components/BrandIcon.tsx'
import { Codecs } from './Codecs.tsx'
import { SpeakerFeel, Speakers } from './Speakers.tsx'
import { Section } from '../components/Section.tsx'

// How each way of playing music on the Pi's speaker (IQaudIO DAC) treats the audio, hop by hop.
// lossy: data thrown away for good; lossless: a bit-exact copy of whatever it was given (it can't undo an earlier lossy step);
// pcm: decoded samples; either: depends on the source.
type Kind = 'lossy' | 'lossless' | 'pcm' | 'either'
type Hop = { at: string; format: string; kind: Kind }
type Setup = {
  id: string
  name: string
  now?: boolean
  group: keyof typeof GROUPS
  hops: Hop[]
  note?: string // shown under the path
  best: string
  lossless: boolean | 'flac' // 'flac': only when the source is your own lossless files
  extraHops: number
  more: boolean // plays more than Spotify (Jellyfin, radio, local files)
  catch: string
}

const GROUPS = {
  direct: 'Straight to the DAC',
  pi: 'Through Music Assistant to the Pi speaker',
  other: 'Through Music Assistant to another speaker',
}

const SETUPS: Setup[] = [
  {
    id: 'raspotify',
    group: 'direct',
    name: 'Standalone engine: raspotify (librespot), go-librespot or Soloist',
    now: true,
    hops: [
      { at: 'Spotify', format: 'Ogg Vorbis 320 kbps', kind: 'lossy' },
      { at: 'Engine on the Pi (librespot now)', format: 'decoded to PCM', kind: 'pcm' },
      { at: 'IQaudIO DAC', format: '16-bit / 44.1 kHz', kind: 'pcm' },
    ],
    note: 'raspotify is what runs now. go-librespot or Soloist running on their own, outside Music Assistant, take the same path: the engine decodes the stream and plays it on the DAC, with no server or player in between. go-librespot can use ALSA like librespot; Soloist has no direct audio output, so it needs a PulseAudio or PipeWire server in front of the DAC. With a Spotify account in Ukraine all three get the same 320 kbps.',
    best: 'Vorbis 320 kbps',
    lossless: false,
    extraHops: 0,
    more: false,
    catch: 'Spotify only. Simplest and very stable.',
  },
  {
    id: 'ma-engine',
    group: 'pi',
    name: 'Spotify Connect: Music Assistant + go-librespot / Soloist → Sendspin',
    now: true,
    hops: [
      { at: 'Spotify', format: '320 kbps (Vorbis for go-librespot; no Lossless in Ukraine)', kind: 'lossy' },
      { at: 'go-librespot / Soloist in Music Assistant', format: 'decoded to PCM', kind: 'pcm' },
      { at: 'Music Assistant → Sendspin', format: 'FLAC/PCM: exact copy of the decoded stream', kind: 'lossless' },
      { at: 'IQaudIO DAC', format: '16-bit / 44.1 kHz', kind: 'pcm' },
    ],
    best: '320 kbps',
    lossless: false,
    extraHops: 1,
    more: true,
    catch: 'Sounds the same as raspotify. go-librespot and Soloist differ in account limits and setup: see 02.',
  },
  {
    id: 'ma-spotify',
    group: 'pi',
    name: 'Music Assistant’s Spotify provider (librespot) → Sendspin',
    hops: [
      { at: 'Spotify', format: 'Ogg Vorbis 320 kbps', kind: 'lossy' },
      { at: 'Music Assistant (librespot fetches, Music Assistant decodes)', format: 'decoded to PCM', kind: 'pcm' },
      { at: 'Music Assistant → Sendspin', format: 'FLAC/PCM: exact copy of the decoded Vorbis', kind: 'lossless' },
      { at: 'IQaudIO DAC', format: '16-bit / 44.1 kHz', kind: 'pcm' },
    ],
    note: 'You pick the music in Music Assistant’s app or web UI, or Home Assistant asks for it (a dashboard card, an automation, a voice command). Music Assistant fetches each track itself, one librespot run per track (Soloist if chosen at setup), so no Spotify Connect device is involved. Home Assistant has no audio output of its own, so this is how it plays on the Pi.',
    best: 'Vorbis 320 kbps',
    lossless: false,
    extraHops: 1,
    more: true,
    catch: 'You pick music in Music Assistant or Home Assistant, not in the Spotify app. Like go-librespot, librespot doesn’t work for Spotify accounts made since Dec 2024; Soloist does.',
  },
  {
    id: 'ma-local',
    group: 'pi',
    name: 'Jellyfin / local FLAC via Music Assistant → Sendspin',
    hops: [
      { at: 'Your files', format: 'FLAC, often 16-bit, sometimes hi-res', kind: 'lossless' },
      { at: 'Music Assistant', format: 'decoded, resampled only if the player needs it', kind: 'pcm' },
      { at: 'Music Assistant → Sendspin', format: 'FLAC/PCM: lossless over the LAN', kind: 'lossless' },
      { at: 'IQaudIO DAC', format: 'up to 24-bit / 192 kHz', kind: 'pcm' },
    ],
    best: 'The file itself',
    lossless: true,
    extraHops: 1,
    more: true,
    catch: 'Only as good as the files: a FLAC ripped from an MP3 is still an MP3.',
  },
  {
    id: 'ma-airplay',
    group: 'other',
    name: 'Music Assistant → AirPlay speaker (Bedroom)',
    hops: [
      { at: 'Spotify or your files', format: 'Spotify: Vorbis 320 kbps · FLAC: lossless', kind: 'either' },
      { at: 'Music Assistant', format: 'decoded to PCM', kind: 'pcm' },
      { at: 'AirPlay', format: 'ALAC 16-bit / 44.1 kHz', kind: 'lossless' },
      { at: 'Speaker', format: '16-bit / 44.1 kHz', kind: 'pcm' },
    ],
    best: 'Spotify: 320 kbps · FLAC: CD quality',
    lossless: 'flac',
    extraHops: 1,
    more: true,
    catch: 'AirPlay itself is lossless but capped at 16-bit; it can only pass on what the source gives, so Spotify stays 320 kbps.',
  },
]

// The player that would put Music Assistant's audio on the Pi's DAC. As of Dec 2026.
const Ext = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="underline decoration-axis underline-offset-2 hover:text-ink">{children}</a>
)

// Music services, from my music-service notes (Obsidian base), plus what Music Assistant's provider streams. As of Dec 2026.
type Service = { name: string; href: string; pick?: boolean; ukraine: ReactNode; lossless: ReactNode; ma: ReactNode; pi: ReactNode; verdict: ReactNode }
const SERVICES: Service[] = [
  { name: 'Spotify', href: 'https://www.spotify.com', pick: true, ukraine: 'Yes', lossless: 'Not in Ukraine (as of June 2026)', ma: 'Vorbis 320 kbps', pi: 'raspotify, go-librespot or Soloist', verdict: 'Pay for it: the widest device support and the best recommendations and playlists' },
  { name: 'Apple Music', href: 'https://music.apple.com', ukraine: 'Yes', lossless: 'Yes, ALAC in Apple’s own apps', ma: 'AAC 256 kbps: the provider plays the lossy stream', pi: 'AirPlay from an Apple device (shairport-sync)', verdict: 'Comes with Apple TV; cleaner UI and lyrics; use it when lossless matters, on Apple devices' },
  { name: 'Deezer', href: 'https://www.deezer.com', ukraine: 'Listed', lossless: 'Unclear: HiFi reported missing in Ukraine (April 2025)', ma: 'FLAC if the account has lossless, otherwise MP3', pi: 'Only through Music Assistant', verdict: 'Check HiFi in the app before paying' },
  { name: 'YouTube Music', href: 'https://music.youtube.com', ukraine: 'Yes, in YouTube Premium (179 UAH a month since late 2026)', lossless: 'No', ma: 'AAC; the provider is in beta', pi: 'Only through Music Assistant', verdict: 'Not in my notes yet; worth it only if paying for YouTube Premium anyway' },
  { name: 'SoundCloud', href: 'https://soundcloud.com', ukraine: 'Not checked', lossless: 'No, 256 kbps AAC at best', ma: 'MP3', pi: 'Only through Music Assistant', verdict: 'For tracks missing elsewhere' },
  { name: 'Tidal', href: 'https://tidal.com', ukraine: 'No', lossless: 'Yes, FLAC', ma: 'FLAC', pi: <>Through Music Assistant, or <Ext href="https://github.com/GioF71/tidal-connect">tidal-connect</Ext></>, verdict: 'Best fit on paper, not usable in Ukraine' },
  { name: 'Qobuz', href: 'https://www.qobuz.com', ukraine: 'No, and it can’t be paid for from here', lossless: 'Yes, FLAC up to hi-res', ma: 'FLAC', pi: 'Only through Music Assistant', verdict: 'Not in its 26 countries' },
]

const PLAYERS: [string, ReactNode, ReactNode][] = [
  ['What it is', <><Ext href="https://github.com/ralph-irving/squeezelite">Squeezelite</Ext>: a player for Logitech’s Squeezebox (slimproto) protocol</>, <><Ext href="https://www.sendspin-audio.com">Sendspin</Ext>: Music Assistant’s own open protocol, from 2025</>],
  ['Released', '2013, by Adrian Smith; maintained by Ralph Irving since 2015', <>2025 (<Ext href="https://github.com/Sendspin/spec">spec</Ext> from June); the Pi player, sendspin-cpp-cli, from August 2026</>],
  ['Open source', <>Yes, <Ext href="https://github.com/ralph-irving/squeezelite/blob/master/LICENSE.txt">GPL-3.0</Ext></>, <>Yes: an <Ext href="https://github.com/Sendspin/spec">open spec</Ext>, and Apache-2.0 code on both ends. Music Assistant speaks it through <Ext href="https://github.com/Sendspin/aiosendspin">aiosendspin</Ext>; the Pi player is <Ext href="https://github.com/Sendspin/sendspin-cpp-cli">sendspin-cpp-cli</Ext>, which the Local Audio app builds</>],
  ['Maturity', 'Over 10 years old, on countless Pis; in Debian (apt install squeezelite)', 'New; the Pi client (Music Assistant’s Local Audio app) is marked experimental'],
  ['In Music Assistant', 'Built-in provider, switched on by hand; the docs call it legacy support', 'Built in, nothing to set up; the browser players already use it'],
  ['Audio', 'Lossless (FLAC or PCM)', 'Lossless or compressed, as the client asks; many ask for 16-bit'],
  ['Multiroom sync', 'Between Squeezelite players', 'Designed for it, across web, ESPHome and Pi players'],
  ['Extras', 'Audio only', 'Also meant to carry track info, artwork and visualizations to screens'],
  ['On the Pi', 'One apt package and a config file', <>A Docker container from the <Ext href="https://github.com/music-assistant/local-audio-addon">Local Audio app repo</Ext></>],
]

// Which Spotify Connect engine plays on the Pi, for a Spotify account in Ukraine. As of Dec 2026.

const ENGINES: [string, ReactNode, ReactNode, ReactNode][] = [
  ['Quality in Ukraine', 'Vorbis 320 kbps', 'Vorbis 320 kbps', '320 kbps, the same'],
  ['Lossless', 'Never', 'Never', 'Where Spotify offers it, which isn’t Ukraine yet'],
  ['Who makes it', 'Community, reverse-engineered', 'Community, reverse-engineered; bundled with Music Assistant', 'Spotify’s own official engine'],
  ['Released', 'librespot 2015, raspotify 2017', <>2023 (<Ext href="https://github.com/devgianlu/go-librespot/releases/tag/v0.0.1">v0.0.1</Ext>); in Music Assistant since June 2026</>, <>August 2026 (<Ext href="https://developer.spotify.com/blog/2026-08-13-introducing-spotify-soloist">announcement</Ext>)</>],
  ['Open source', <>Yes: <Ext href="https://github.com/librespot-org/librespot">librespot</Ext> and <Ext href="https://github.com/dtcooper/raspotify">raspotify</Ext> are MIT-licensed</>, <>Yes: <Ext href="https://github.com/devgianlu/go-librespot">go-librespot</Ext> is GPL-3.0</>, <>No: a closed binary that Music Assistant downloads from Spotify, which doesn’t let it be bundled (<Ext href="https://developer.spotify.com/documentation/soloist">Soloist docs</Ext>)</>],
  ['Setup', 'Already running, plays straight to the DAC', 'Needs Music Assistant and a player like Sendspin; no key, no download', 'Needs Music Assistant, a player like Sendspin, and a personal Spotify API key'],
  ['Track skip, measured', 'New track plays in about 0.3 s, as Spotify reports it; nothing sits between it and the speaker', <>About 7.7 s; 5.5 s with my <Ext href="https://github.com/music-assistant/server/pull/8537">pending fix</Ext></>, <>New track sounds in 3 to 8 s; 1.4 to 3.6 s with my <Ext href="https://github.com/music-assistant/server/pull/8549">pending fix</Ext>. Soloist itself switches in about 0.45 s; the rest is Music Assistant’s audio path</>],
  ['Terms', 'Unofficial, but widely used for years', 'Unofficial, like raspotify', 'Music Assistant’s docs say Spotify’s terms don’t clearly allow it'],
  ['Breakage risk', 'Spotify protocol changes sometimes break it until it’s patched', 'The same as raspotify', <>Lower for Spotify changes, but on my Pi it froze silently after any interruption until the plugin was reloaded; my <Ext href="https://github.com/music-assistant/server/pull/8549">pending fix</Ext> stops that</>],
  ['Account', 'Meant for Premium accounts made before Dec 2024; mine works', 'Meant for accounts made before Dec 2024', 'Any Premium account'],
  ['MPRIS (D-Bus, media keys)', <>Not yet: an MPRIS pull request is open in librespot (<Ext href="https://github.com/librespot-org/librespot/pull/1778">#1778</Ext>), not merged</>, <><Ext href="https://github.com/devgianlu/go-librespot">Yes</Ext>, with <code>mpris_enabled: true</code>, when run on its own; Music Assistant leaves it off and drives go-librespot through its API</>, 'Not that I found'],
  ['Plays more than Spotify', 'No', 'Yes, through Music Assistant: Jellyfin, radio, AirPlay groups', 'Yes, the same'],
]

const IPHONE: [string, ...ReactNode[]][] = [
  ['Install', 'App Store, updates itself', 'Sideloaded, patched IPA; no jailbreak'],
  ['Keeps working', 'Always', 'Re-sign every 7 days with a free Apple ID (Sideloadly can do it over Wi‑Fi), or a paid certificate for a year'],
  ['Version', 'Latest', 'Pinned to the version Chroma targets (9.2.4)'],
  ['Player design', 'Spotify’s', 'Redesigned for iOS 26, close to Apple Music’s player'],  ['Lyrics', 'Synced', 'More sources (Musixmatch, KuGou, QQ Music), translations, kept offline'],
  ['Genius meanings', 'No', 'Hold a line → Meaning'],
  ['Premium, ads, downloads', 'Your plan', 'Same: nothing unlocked'],
  ['Risk', 'None', 'Unofficial client, against Spotify’s terms'],
]

const KIND: Record<Kind, { label: string; dot: string; text: string }> = {
  lossy: { label: 'Lossy', dot: 'bg-manual', text: 'text-manual' },
  lossless: { label: 'Lossless: an exact copy of what it got', dot: 'bg-own', text: 'text-own' },
  pcm: { label: 'Decoded PCM', dot: 'bg-gc', text: 'text-gc' },
  either: { label: 'Depends on the source', dot: 'bg-muted', text: 'text-ink-2' },
}

const Yes = ({ on }: { on: boolean | 'flac' }) =>
  on === 'flac' ? <span className="text-ink-2">With FLAC files</span> : <span className={on ? 'text-own' : 'text-muted'}>{on ? 'Yes' : 'No'}</span>

// Comparison table, one column per option; `pick` marks my choice.
// A side question, collapsed so the tables stay the main read.
const TERMS: [string, string][] = [
  ['PCM', 'Raw, uncompressed audio: a list of sample values the DAC turns into sound. Every format is decoded to PCM before it plays.'],
  ['16-bit / 44.1 kHz', 'PCM resolution: 44,100 samples a second, each a 16-bit number. That is CD quality; 24-bit / 96 kHz and up is “hi-res”.'],
  ['Lossy', 'Compression that throws away sound judged hard to hear, to make files small: Ogg Vorbis, MP3, AAC. What is dropped never comes back.'],
  ['Lossless', 'Compression that keeps every sample, like a zip file: FLAC, ALAC. Decoding gives back the exact PCM it started from.'],
  ['kbps', 'Kilobits per second, how much data a stream uses. For lossy formats, more usually means closer to the original; 320 kbps is Spotify’s top lossy quality.'],
  ['Ogg Vorbis', 'The lossy format Spotify streams to librespot and go-librespot.'],
  ['FLAC / ALAC', 'Lossless formats. FLAC is the open one used by Jellyfin and Sendspin; ALAC is Apple’s, used by AirPlay.'],
  ['DAC', 'Digital-to-analog converter: the chip that turns PCM into the voltage that drives the speaker. Here, the IQaudIO board on the Pi.'],
  ['Engine', 'The program that logs in to Spotify and fetches and decodes tracks: librespot (raspotify), go-librespot or Soloist.'],
  ['Spotify Connect', 'Spotify’s remote-control protocol: the device shows up in the Spotify app, and the app tells it what to play.'],
]

const Why = ({ q, children }: { q: string; children: ReactNode }) => (
  <details className="group mt-3 max-w-3xl rounded-md bg-surface ring-1 ring-white/5">
    <summary className="flex cursor-pointer list-none items-center gap-2 p-3 text-sm font-medium text-ink [&::-webkit-details-marker]:hidden">
      <span aria-hidden="true" className="text-muted transition-transform group-open:rotate-90">›</span>
      {q}
    </summary>
    <p className="px-3 pb-3 pl-7 text-sm text-ink-2">{children}</p>
  </details>
)

const Compare = ({ cols, pick, rows }: { cols: string[]; pick: number; rows: [string, ...ReactNode[]][] }) => (
  <div className="overflow-x-auto">
    <table className="w-full min-w-[640px] border-separate border-spacing-y-[2px] text-sm">
      <thead>
        <tr className="text-left text-xs font-medium text-muted">
          <th className="w-40 pb-2 font-medium" />
          {cols.map((c, i) => (
            <th key={c} className="pb-2 font-medium">
              {c}
              {i === pick && <span className="ml-1 rounded bg-raised px-1.5 py-0.5 font-normal text-own">my pick</span>}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([k, ...cells]) => (
          <tr key={k} className="bg-surface">
            <th scope="row" className="rounded-l-md p-2.5 text-left font-normal text-muted">{k}</th>
            {cells.map((c, i) => (
              <td key={i} className={`p-2.5 text-ink-2 ${i === cells.length - 1 ? 'rounded-r-md' : ''}`}>{c}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)

export function MusicPage() {
  return (
    <>
      <Section n="01" title="Which music service" lead="What I want from one: it works and can be paid for from Ukraine, plays on many devices including the Pi, has good recommendations and playlists, a clean UI with good lyrics, lossless, and a desktop app. No service has all of it here.">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-separate border-spacing-y-[2px] text-sm">
            <thead>
              <tr className="text-left text-xs font-medium text-muted">
                <th className="pb-2 font-medium">Service</th>
                <th className="pb-2 font-medium">In Ukraine</th>
                <th className="pb-2 font-medium">Lossless</th>
                <th className="pb-2 font-medium">Through Music Assistant</th>
                <th className="pb-2 font-medium">On the Pi</th>
                <th className="pb-2 font-medium">Verdict</th>
              </tr>
            </thead>
            <tbody>
              {SERVICES.map((v) => (
                <tr key={v.name} className="bg-surface">
                  <td className="rounded-l-md p-2.5 whitespace-nowrap text-ink">
                    <span className="inline-flex items-center gap-2">
                      <BrandIcon id={`music-${v.name.toLowerCase().replaceAll(' ', '-')}`} name={v.name} size={16} />
                      <Ext href={v.href}>{v.name}</Ext>
                    </span>
                    {v.pick && <span className="ml-1 rounded bg-raised px-1.5 py-0.5 text-xs font-normal text-own">my pick</span>}
                  </td>
                  <td className="p-2.5 text-ink-2">{v.ukraine}</td>
                  <td className="p-2.5 text-ink-2">{v.lossless}</td>
                  <td className="p-2.5 text-ink-2">{v.ma}</td>
                  <td className="p-2.5 text-ink-2">{v.pi}</td>
                  <td className="rounded-r-md p-2.5 text-ink-2">{v.verdict}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 max-w-3xl text-sm text-ink-2">Lossless on Spotify needed two things that were both missing: Ukraine is not a <Ext href="https://community.spotify.com/t5/Music-Discussion/Spotify-LossLess-in-Ukraine/td-p/7338824">Lossless market</Ext>, and <Ext href="https://github.com/librespot-org/librespot/issues/1580">librespot has no lossless support</Ext>. Soloist removes the second; the first still stands. Apple Music is lossless in Apple’s apps, but Music Assistant plays its AAC stream, so on the Pi it’s no better than Spotify.</p>
        <p className="mt-3 max-w-3xl text-sm text-ink-2">Music Assistant only plays the quality the account gets: Deezer’s FLAC needs HiFi on the account, and Tidal and Qobuz can’t be used from Ukraine at all. Google Play Music, once on this list, <Ext href="https://techcrunch.com/2020/08/05/google-play-music-to-shut-down-starting-in-september-will-disappear-by-december">shut down in 2020</Ext>.</p>
      </Section>

      <Section n="02" title="raspotify, go-librespot or Soloist" lead="Three ways to play Spotify on the Pi: raspotify on its own, or Music Assistant’s Spotify Connect plugin with the community go-librespot engine or Spotify’s official Soloist. With a Spotify account in Ukraine all three get the same 320 kbps stream, so Soloist’s main advantage, Lossless, doesn’t apply yet.">
        <Compare cols={['raspotify (librespot)', 'Music Assistant + go-librespot', 'Music Assistant + Soloist']} pick={0} rows={ENGINES} />
        <p className="mt-4 max-w-3xl text-sm text-ink-2">Soloist becomes worth it if Spotify launches Lossless in Ukraine, if librespot stops working with my account, or if I want the Pi speaker in Music Assistant anyway, for Jellyfin or grouping with Bedroom. go-librespot needs no API key, but its skips are the slowest of the three.</p>
        <Why q="Why not librespot in Music Assistant?">It was, until June 2026 (<Ext href="https://github.com/music-assistant/server/pull/4384">PR #4384</Ext>). librespot has no control API: Music Assistant read its state from environment variables and log lines, and could only send play, pause or volume through Spotify’s Web API, which led to playback not starting and volume drifting. go-librespot’s local REST and WebSocket API lets Music Assistant drive it directly. Its slower skips above come from how Music Assistant paces the audio, not from go-librespot itself. librespot is still bundled for playing Spotify tracks from inside Music Assistant, one track at a time, where no remote control is needed. raspotify never hits the problem, since the Spotify app controls it and Music Assistant isn’t involved.</Why>
        <Why q="Why not Soloist on its own, without Music Assistant?">It would skip about as fast as raspotify (it reports the new track in about 0.45 s, against raspotify’s 0.3 s; the extra 1 to 3 s comes from Music Assistant and Sendspin), and as Spotify’s own client it survives protocol changes that break librespot. But with a Spotify account in Ukraine it gets the same 320 kbps, so it sounds no better. It has no direct audio output, so it needs PulseAudio or PipeWire on the Pi holding the DAC, which raspotify and Sendspin now share by releasing it when idle: that could break the setup that works. Its builds expire after 90 days, which Music Assistant handles but a standalone install leaves to me. Worth it only if Spotify Lossless reaches Ukraine or librespot stops working, and even then Soloist inside Music Assistant covers both.</Why>
      </Section>

      <Section n="03" title="Signal paths" lead="Every hop from the service to the speaker. Once a step is lossy, nothing later brings the detail back: a lossless hop after it, like FLAC to Sendspin, only copies the already-lossy audio exactly.">
        <div className="mb-6 flex flex-wrap gap-4 text-xs text-ink-2">
          {Object.values(KIND).map((k) => (
            <span key={k.label} className="flex items-center gap-2"><span className={`size-2.5 rounded-full ${k.dot}`} />{k.label}</span>
          ))}
        </div>
        <div className="flex flex-col gap-8">
          {Object.entries(GROUPS).map(([g, label]) => (
            <div key={g}>
              <h3 className="mb-3 text-xs font-medium uppercase tracking-wide text-muted">{label}</h3>
              <div className="flex flex-col gap-3">
              {SETUPS.filter((s) => s.group === g).map((s) => (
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
                  {s.note && <p className="mt-3 max-w-3xl text-xs text-ink-2">{s.note}</p>}
                </div>
              ))}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section n="04" title="Side by side" lead="What reaches the DAC in each setup, and what you pay for it, with a Spotify account in Ukraine, where Spotify Lossless isn’t offered yet.">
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

      <Section n="05" title="Squeezelite or Sendspin" lead="The Music Assistant setups need a player on the Pi to drive the DAC. Both are lossless, so they sound the same; Squeezelite is the safe legacy option; Sendspin is the protocol Music Assistant is building on, with track info and artwork on top. Set it to a lossless format, since it also offers compressed ones.">
        <Compare cols={['Squeezelite', 'Sendspin']} pick={1} rows={PLAYERS} />
        <Why q="Why a player at all?">Music Assistant doesn’t play audio itself. It’s a server that streams to players over the network, and it has no output for the sound card next to it, so to Music Assistant the DAC on the same Pi is just another network player, and Sendspin is what makes it one. Soloist or go-librespot only feed audio into Music Assistant, as a source like a radio station or a Jellyfin track: the path is Spotify app → engine → Music Assistant → Sendspin → DAC. raspotify skips all of that, since librespot plays straight into the DAC, which is also why its skips are faster: there’s no Music Assistant pipeline or Sendspin buffer to fill. The longer path is what makes the Pi speaker a full Music Assistant player, with Jellyfin, grouping with Bedroom, and one queue and volume for everything.</Why>
        <p className="mt-3 max-w-3xl text-sm text-ink-2">If the Local Audio app proves flaky on the Pi, Squeezelite is a drop-in fallback: both only feed the same DAC, so nothing else in the chain changes.</p>
      </Section>

      <Section n="06" title="How lossy codecs throw sound away" lead="MP3, AAC and Vorbis all shrink music the same way: drop what your ears probably won’t notice. Pick a codec to see what goes from one moment of a song.">
        <Codecs />
      </Section>

      <Section n="07" title="What you can actually hear" lead="The format is rarely the weak link. Roughly in order of how much each one changes the sound:">
        <SpeakerFeel />
        <Speakers />
        <ol className="max-w-3xl list-decimal space-y-3 pl-5 text-ink-2">
          <li><b className="text-ink">Speakers and the room.</b> They change the sound far more than any step above.</li>
          <li><b className="text-ink">Loudness normalization.</b> On in both raspotify and the Spotify Connect plugin. It turns loud masters down; switch it off for untouched levels.</li>
          <li><b className="text-ink">Software volume.</b> Turning volume down in software, not on the DAC or amp, throws away bits; keep the digital volume high and turn down the amplifier.</li>
          <li><b className="text-ink">Lossy vs lossless.</b> Vorbis 320 kbps against lossless is hard to tell apart on most systems, even in blind tests.</li>
          <li><b className="text-ink">Extra hops.</b> Lossless hops over the LAN don’t change the sound; they add a little delay and one more thing that can break.</li>
        </ol>
      </Section>

      <Section n="08" title="Lyrics and meanings" lead="Synced lyrics with what each line means, beside the player, without switching to Genius in another tab.">
        <p className="max-w-3xl text-sm text-ink-2"><Ext href="https://liner-lyrics.pages.dev/">Liner</Ext> is a free browser extension for <Ext href="https://chromewebstore.google.com/detail/liner/fdohongbfbkokpbhilhommlimlilnnan">Chrome</Ext> and <Ext href="https://addons.mozilla.org/firefox/addon/liner/">Firefox</Ext>. It docks a panel next to the Spotify web player (also YouTube Music, Apple Music, Tidal and SoundCloud) with lyrics that follow the song line by line. Lines with a Genius annotation are highlighted, and tapping one shows its meaning under it, translated if you like. It only works with players in the browser, not the Spotify desktop app, so play Spotify at open.spotify.com and pop the panel out into its own window if needed. Spotify’s own lyrics are synced but have no meanings.</p>
      </Section>

      <Section n="09" title="Spotify on iPhone: Chroma" lead="Chroma is an unofficial patch for the Spotify iOS app: a redesigned player, more lyrics sources and Genius line meanings. It unlocks no Premium features, blocks no ads and downloads no music. No jailbreak needed, but the app has to be sideloaded and re-signed.">
        <p className="mb-4 max-w-3xl text-sm text-ink-2">Why I use it: I prefer Apple Music’s player design, but I want Spotify’s playlists and catalog, and Spotify Connect to play on the Pi and other speakers. Chroma gives the Apple-style player on top of Spotify.</p>
        <Compare cols={['Spotify from the App Store', 'Chroma']} pick={1} rows={IPHONE} />
        <ol className="mt-4 max-w-3xl list-decimal space-y-2 pl-5 text-sm text-ink-2">
          <li>Get a decrypted Spotify IPA of the version Chroma targets (9.2.4 for Chroma 1.2.0). The App Store copy, even downloaded with <Ext href="https://github.com/majd/ipatool">ipatool</Ext>, is FairPlay-encrypted and won’t run once patched; decrypting needs TrollDecrypt on a TrollStore or jailbroken iPhone, which an iPhone 17 on iOS 26 can’t be. I took a decrypted copy from <Ext href="https://armconverter.com/store/us/app/spotify-music-and-podcasts/id324684580?bundleId=com.spotify.client">ARM Converter’s store</Ext>, a third-party site, so it’s someone else’s build.</li>
          <li>Patch it at <Ext href="https://chroma.pw/patch">chroma.pw/patch</Ext>: the page patches the IPA in the browser and saves the result.</li>
          <li>Sign and install it with <Ext href="https://sideloadly.io/">Sideloadly</Ext> on a Mac, iPhone connected by cable, with my own Apple ID.</li>
          <li>Apple first refused with error 403 <code>PLA_NOT_ACCEPTED</code>: accept the latest Program License Agreement at <Ext href="https://developer.apple.com/account">developer.apple.com/account</Ext>, even on a free account.</li>
          <li>Then the official Spotify already on the phone blocked the install (<code>MismatchedApplicationIdentifierEntitlement</code>). Either delete it, or change the bundle ID in Sideloadly’s advanced options to one outside <code>com.spotify.*</code>, which Apple keeps for Spotify.</li>
          <li>On the iPhone, turn on Developer Mode (Settings → Privacy &amp; Security) and trust the Apple ID under Settings → General → VPN &amp; Device Management.</li>
          <li>For Genius meanings: switch Chroma to the Redesigned look, turn on Chroma Settings → Lyrics → Line meanings, then hold a lyric line and pick Meaning.</li>
        </ol>
      </Section>

      <Section n="10" title="Terms" lead="The words used on this page, in plain terms.">
        <dl className="grid max-w-3xl gap-x-6 gap-y-3 rounded-lg bg-surface p-4 text-sm ring-1 ring-white/10 sm:grid-cols-[max-content_1fr]">
          {TERMS.map(([t, d]) => (
            <Fragment key={t}>
              <dt className="font-medium text-ink">{t}</dt>
              <dd className="text-ink-2">{d}</dd>
            </Fragment>
          ))}
        </dl>
      </Section>
    </>
  )
}
