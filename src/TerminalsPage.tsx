import { useState } from 'react'
import { BrandIcon } from './BrandIcon.tsx'
import { Section } from './Section.tsx'
import { ENGINES, TERM, TERMINALS, detail, engineOf, level, recommend, verdictTone, type Answers, type Os } from './terminals.ts'
import { Chooser, type Choice } from './ToolConcepts.tsx'

const Logo = ({ id, size = 20 }: { id: string; size?: number }) => <BrandIcon id={`tm-${id}`} name={TERM[id].name} size={size} />
const TONE = { ok: 'bg-[#199e70]/20 text-[#5fc49c]', fail: 'bg-[#d95926]/20 text-[#e5794d]', check: 'bg-[#3987e5]/20 text-[#86b6ef]', '': 'bg-raised text-muted' }

function Chip({ id, selected, onPick }: { id: string; selected: string; onPick: (id: string) => void }) {
  const on = id === selected
  return (
    <button onMouseEnter={() => onPick(id)} onFocus={() => onPick(id)} onClick={() => onPick(id)} className={`inline-flex items-center gap-1.5 rounded-full py-1 pr-2.5 pl-2 text-xs transition ${on ? 'bg-surface text-ink ring-2 ring-ink' : 'bg-surface/80 text-ink-2 ring-1 ring-white/10 hover:text-ink'}`}>
      <Logo id={id} size={16} />
      {TERM[id].name}
    </button>
  )
}

function Detail({ id }: { id: string }) {
  const t = TERM[id]
  const facts = [
    ['Made by', t.company],
    ['Written in', t.lang],
    ['UI', t.gui],
    ['Engine', t.engine],
    ['GPU', t.gpu ? detail(t.gpu) || 'yes' : ''],
    ['Platforms', t.platformsNote || t.platforms.join(', ')],
    ['Licence', t.license],
    ['Config', t.config],
    ['Claude Code', t.claudeCompat],
  ].filter(([, v]) => v)
  return (
    <aside className="h-full rounded-xl bg-surface p-5 ring-1 ring-white/10">
      <div className="flex items-center gap-2">
        <Logo id={id} size={32} />
        <h3 className="text-xl font-semibold">{t.name}</h3>
        {t.rankMac !== null && <span className="ml-auto font-mono text-sm text-muted">#{t.rankMac} on macOS</span>}
      </div>
      {t.verdict && <p className={`mt-3 inline-block rounded-full px-2.5 py-0.5 text-xs ${TONE[verdictTone(t.verdict)]}`}>{t.verdict}</p>}
      <dl className="mt-4 grid grid-cols-[6.5rem_1fr] gap-x-3 gap-y-1.5 text-sm">
        {facts.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-muted">{k}</dt>
            <dd className="break-words text-ink-2">{v}</dd>
          </div>
        ))}
      </dl>
      {t.whyNot && (
        <p className="mt-4 rounded-lg bg-raised p-3 text-sm text-ink-2">
          <span className="mb-1 block text-xs tracking-wide text-muted uppercase">Why not</span>
          {t.whyNot.length > 260 ? t.whyNot.slice(0, 257).trimEnd() + '…' : t.whyNot}
        </p>
      )}
      {t.cons && (
        <p className="mt-3 text-sm text-ink-2">
          <span className="mb-1 block text-xs tracking-wide text-muted uppercase">Rough edges</span>
          {t.cons}
        </p>
      )}
      {t.review && (() => {
        const [url, ...rest] = t.review.split(' ')
        return (
          <p className="mt-3 text-sm text-ink-2">
            <span className="text-muted">Review: </span>
            <a href={url} target="_blank" rel="noopener noreferrer" className="underline decoration-axis underline-offset-2 hover:decoration-ink-2">{rest.join(' ').replace(/[()]/g, '') || 'video'}</a>
          </p>
        )
      })()}
      {t.stars !== null && <p className="mt-4 text-sm text-ink-2">{t.stars.toLocaleString('en')} stars</p>}
      {(t.site || t.repo) && (
        <a href={t.site || t.repo} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm text-ink-2 underline decoration-axis underline-offset-2 hover:decoration-ink-2">
          {(t.site || t.repo).replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
        </a>
      )}
    </aside>
  )
}

const CHOICES: Choice[] = [
  { when: 'you want one good terminal on macOS or Linux', pick: ['tm-ghostty'], label: 'Ghostty', why: 'Fast, GPU-rendered, with a real native UI on each OS (AppKit on macOS, GTK on Linux), tabs, splits and search, and a simple config file.', main: true },
  { when: 'you want tmux-style persistent sessions without tmux, across machines and your phone', pick: ['tm-rex'], label: 'Rex', why: 'From Ghostty’s creator, on libghostty: sessions live on a Rex server and survive closing the app, Lua config, a CLI for every action, a built-in Tailscale tunnel and an iOS app. Free but not open source, still in beta, and no keyboard copy mode yet.' },
  { when: 'you run many AI coding agents side by side', pick: ['tm-cmux', 'tm-rex'], label: 'cmux, or Rex', why: 'Both show which agent is running, blocked or waiting and notify you when one needs you; cmux is open source, Rex adds persistent sessions.' },
  { when: 'you want macOS power features: profiles, triggers, tmux integration', pick: ['tm-iterm2'], label: 'iTerm2', why: 'The long-time macOS favourite with the deepest settings, at the cost of speed and a busier UI.' },
  { when: 'you want the same config on macOS, Linux and Windows, with a multiplexer built in', pick: ['tm-wezterm'], label: 'WezTerm', why: 'Lua configuration, splits, tabs and SSH domains everywhere; the config can do almost anything.' },
  { when: 'you want the fastest minimal terminal and use tmux anyway', pick: ['tm-alacritty', 'tm-kitty'], label: 'Alacritty or kitty', why: 'Alacritty leaves tabs and splits to tmux by design; kitty adds layouts and its own image protocol.' },
  { when: 'you’re on Windows', pick: ['tm-windows-terminal'], label: 'Windows Terminal', why: 'The default on Windows 11: tabs, panes, profiles for PowerShell, WSL and SSH.' },
  { when: 'you want the terminal that fits your Linux desktop', pick: ['tm-ptyxis', 'tm-konsole'], label: 'Ptyxis or GNOME Console, Konsole on KDE', why: 'Follow the desktop’s look and settings; all GNOME terminals share the VTE engine.' },
  { when: 'you want a drop-down terminal on a hotkey', pick: ['tm-guake', 'tm-yakuake'], label: 'Guake, Yakuake or Tilda', why: 'Quake-style terminals that slide down from the top of the screen.' },
  { when: 'you mostly manage SSH and SFTP connections', pick: ['tm-tabby', 'tm-electerm'], label: 'Tabby or electerm', why: 'Saved hosts, SFTP and serial in a GUI; Electron-based, so heavier than native terminals.' },
]

const OSES: [Os, string][] = [['mac', 'macOS'], ['linux', 'Linux'], ['windows', 'Windows']]
type Single = Exclude<keyof Answers, 'os'>
const QUESTIONS: { key: Single; label: string; options: [Answers[Single], string][] }[] = [
  { key: 'focus', label: 'What matters most?', options: [['speed', 'Fast and minimal'], ['features', 'Tabs, splits, search'], ['agents', 'AI agents in many panes'], ['remote', 'Sessions that survive and follow me'], ['ssh', 'Saved SSH hosts'], ['dropdown', 'Drop-down on a hotkey']] },
  { key: 'open', label: 'Open source?', options: [['yes', 'Required'], ['any', 'Don’t care']] },
  { key: 'electron', label: 'Electron?', options: [['no', 'Native only'], ['ok', 'Electron is fine']] },
]

export function TerminalsPage() {
  const [answers, setAnswers] = useState<Answers>({ os: ['mac'], focus: 'features', open: 'any', electron: 'ok' })
  // At least one OS stays selected; picking several keeps only terminals that run on all of them.
  const toggleOs = (o: Os) => {
    const next = answers.os.includes(o) ? answers.os.filter((x) => x !== o) : [...answers.os, o]
    if (next.length) setAnswers({ ...answers, os: OSES.map(([k]) => k).filter((k) => next.includes(k)) })
  }
  const results = recommend(answers)
  const top = results.slice(0, 12)
  const ids = TERMINALS.map((t) => t.id)
  const [picked, setPicked] = useState(results[0]?.t.id ?? ids[0])
  const best = results[0]?.score ?? 1
  const pick = (id: string) => setPicked(id.replace(/^tm-/, ''))
  const MUST = [
    { k: 'tabs', label: 'Tabs' },
    { k: 'split_tabs', label: 'Splits' },
    { k: 'search', label: 'Search' },
    { k: 'notifications', label: 'Notifications' },
  ]

  return (
    <>
      <Section n="01" title="Which one for me?" lead="Answer four questions; the list re-ranks as you go. Scores come from the notes: platforms, licence, the features recorded for each terminal and, on macOS, the notes’ own ranking.">
        <div className="mb-5 grid gap-x-8 gap-y-3 rounded-xl bg-surface p-4 ring-1 ring-white/10 md:grid-cols-2">
          <div className="md:col-span-2">
            <p className="mb-1.5 text-xs tracking-wide text-muted uppercase">Which OS? <span className="normal-case tracking-normal">pick one or more, to use the same terminal everywhere</span></p>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Operating systems">
              {OSES.map(([o, label]) => {
                const on = answers.os.includes(o)
                return (
                  <button key={o} role="checkbox" aria-checked={on} onClick={() => toggleOs(o)} className={`rounded-full border px-3 py-1 text-sm transition ${on ? 'border-ink bg-ink text-page' : 'border-axis text-ink-2 hover:border-muted'}`}>
                    {on ? '✓ ' : ''}{label}
                  </button>
                )
              })}
            </div>
          </div>
          {QUESTIONS.map((q) => (
            <div key={q.key} className={q.key === 'focus' ? 'md:col-span-2' : ''}>
              <p className="mb-1.5 text-xs tracking-wide text-muted uppercase">{q.label}</p>
              <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={q.label}>
                {q.options.map(([v, label]) => {
                  const on = answers[q.key] === v
                  return (
                    <button key={v} role="radio" aria-checked={on} onClick={() => setAnswers({ ...answers, [q.key]: v })} className={`rounded-full border px-3 py-1 text-sm transition ${on ? 'border-ink bg-ink text-page' : 'border-axis text-ink-2 hover:border-muted'}`}>
                      {label}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <ol className="space-y-1" aria-live="polite">
            {top.map(({ t, score, why }, i) => {
              const on = t.id === picked
              return (
                <li key={t.id}>
                  <button onMouseEnter={() => setPicked(t.id)} onFocus={() => setPicked(t.id)} onClick={() => setPicked(t.id)} className={`grid w-full grid-cols-[1.5rem_1fr_5rem] items-center gap-3 rounded-lg px-2.5 py-2 text-left text-sm transition ${on ? 'bg-surface ring-2 ring-ink' : 'bg-surface/50 ring-1 ring-white/5 hover:bg-surface'}`}>
                    <span className="font-mono text-xs text-muted tabular-nums">{i + 1}</span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-2.5 text-ink">
                        <Logo id={t.id} />
                        <span className="truncate">{t.name}</span>
                        {i === 0 && <span className="rounded-full bg-[#3987e5] px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[#0b0b0b] uppercase">best fit</span>}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-muted">{why.filter((w) => w.startsWith('+')).slice(0, 3).map((w) => w.slice(2)).join(' · ') || 'no matching features recorded'}</span>
                    </span>
                    <span className="h-1.5 rounded-full bg-raised">
                      <span className="block h-full rounded-full bg-[#3987e5] transition-all duration-300" style={{ width: `${Math.max(6, (score / best) * 100)}%` }} />
                    </span>
                  </button>
                </li>
              )
            })}
            {!top.length && <li className="rounded-lg bg-surface p-4 text-sm text-muted">No terminal in the notes matches all four answers. Try “Don’t care” or “Electron is fine”.</li>}
            {results.length > top.length && <li className="px-2.5 pt-1 text-xs text-muted">{results.length - top.length} more match with lower scores.</li>}
          </ol>
          {/* All panels share one grid cell so hovering never moves the page. */}
          <div className="grid lg:sticky lg:top-6 lg:self-start" aria-live="polite">
            {ids.map((id) => (
              <div key={id} className={`[grid-area:1/1] ${id === picked ? '' : 'invisible'}`} aria-hidden={id !== picked}>
                <Detail id={id} />
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section n="02" title="At a glance" lead="The same advice as a table. Short answer: Ghostty for almost everyone on macOS and Linux, Windows Terminal on Windows, and cmux if your day is AI agents in many panes. Find your situation below.">
        <Chooser items={CHOICES} nameOf={(id) => TERM[id.replace(/^tm-/, '')]?.name} note={<>Speed differences between modern terminals are small in practice. What matters day to day is native feel, tabs, splits, search and how the config works.</>} selected={`tm-${picked}`} onPick={pick} />
      </Section>

      <Section n="03" title="The engine underneath" lead="A terminal is two parts: an engine that understands escape codes and keeps the screen, and an app that draws tabs and windows around it. Most new terminals reuse an engine instead of writing one.">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {ENGINES.map((e, i) => {
            const items = TERMINALS.filter((t) => engineOf(t) === i)
            return (
              <div key={e.title} className="rounded-lg bg-surface p-3 ring-1 ring-white/10">
                <p className="flex items-baseline gap-2 text-sm font-medium text-ink">{e.title}<span className="text-xs font-normal text-muted">{items.length}</span></p>
                <p className="mb-2.5 text-xs text-muted">{e.sub}</p>
                <div className="flex flex-wrap gap-1.5">{items.map((t) => <Chip key={t.id} id={t.id} selected={picked} onPick={setPicked} />)}</div>
              </div>
            )
          })}
        </div>
      </Section>

      <Section n="04" title="The must-haves" lead="Your current top matches against the basic features, as recorded in the notes. Hover a cell for the note behind it.">
        <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] border-separate border-spacing-[2px] text-sm">
              <thead>
                <tr>
                  <th className="text-left font-normal text-muted">Terminal</th>
                  {['Native app', 'Open source', ...MUST.map((m) => m.label)].map((h) => (
                    <th key={h} className="w-[13%] pb-2 text-center text-xs font-medium text-muted">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {top.map(({ t }) => {
                  const on = t.id === picked
                  // Open source only when the licence names an OSI licence; "proprietary" and "closed beta" count as closed.
                  const closed = !/\b(MIT|GPL|AGPL|LGPL|Apache|BSD|MPL)\b/i.test(t.license)
                  const cells: [number, string][] = [
                    [t.nativeApp ? 2 : 0, t.gui || (t.nativeApp ? 'native' : 'not native')],
                    [closed ? 0 : 2, t.license || 'not recorded'],
                    ...MUST.map((m): [number, string] => [level(t.features[m.k] ?? ''), detail(t.features[m.k] ?? '')]),
                  ]
                  return (
                    <tr key={t.id} tabIndex={0} onMouseEnter={() => setPicked(t.id)} onFocus={() => setPicked(t.id)} className="cursor-pointer">
                      <td className={`py-1 pr-3 whitespace-nowrap ${on ? 'text-ink' : 'text-ink-2'}`}>
                        <span className="flex items-center gap-2"><Logo id={t.id} />{t.name}</span>
                      </td>
                      {cells.map(([lv, d], i) => {
                        const c = [
                          { bg: 'transparent', ink: '#52514e', mark: '·' },
                          { bg: '#232322', ink: '#898781', mark: '–' },
                          { bg: '#184f95', ink: '#f0efec', mark: '◐' },
                          { bg: '#86b6ef', ink: '#0b0b0b', mark: '✓' },
                        ][lv + 1]
                        return (
                          <td key={i} className="p-0">
                            <div title={d || 'not in the note'} className="rounded-[4px] py-1 text-center text-xs" style={{ background: c.bg, color: c.ink, filter: on ? 'none' : 'brightness(0.85)' }}>{c.mark}</div>
                          </td>
                        )
                      })}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-muted">✓ yes · ◐ partly · – no · · not in the note</p>
        </div>
      </Section>
    </>
  )
}
