import { useState } from 'react'
import { BrandIcon } from '../components/BrandIcon.tsx'
import { Section } from '../components/Section.tsx'
import { ENGINES, TERM, TERMINALS, detail, engineOf, level, recommend, staleMonths, verdictTone, type Answers } from './terminals.ts'
import { Chooser, type Choice } from '../components/ToolConcepts.tsx'
import { Chip as BaseChip, DetailStack, FitList, Questions, type Pick, type Question } from '../components/Picker.tsx'

const Logo = ({ id, size = 20 }: { id: string; size?: number }) => <BrandIcon id={`tm-${id}`} name={TERM[id].name} size={size} />
const TONE = { ok: 'bg-[#199e70]/20 text-[#5fc49c]', fail: 'bg-[#d95926]/20 text-[#e5794d]', check: 'bg-[#3987e5]/20 text-[#86b6ef]', '': 'bg-raised text-muted' }

const Chip = ({ id, ...p }: Pick & { id: string }) => <BaseChip id={id} name={TERM[id].name} icon={`tm-${id}`} {...p} />

function Detail({ id }: { id: string }) {
  const t = TERM[id]
  const stale = staleMonths(t.lastRelease)
  const facts = [
    ['Made by', t.company],
    ['Written in', t.lang],
    ['UI', t.gui],
    ['Engine', t.engine],
    ['GPU', t.gpu ? detail(t.gpu) || 'yes' : ''],
    ['Platforms', t.platformsNote || t.platforms.join(', ')],
    ['Availability', t.availability],
    ['Licence', t.license],
    ['Config', t.config],
    ['Claude Code', t.claudeCompat],
    ['Last release', stale === null ? '' : `${t.lastRelease}, ${stale} months ago`],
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
  { when: 'you want tmux-style persistent sessions without tmux, across machines and your phone', pick: ['tm-rex'], label: 'Rex', why: 'From Ghostty’s creator, on libghostty: sessions live on a Rex server and survive closing the app, Lua config, a CLI for every action, a built-in Tailscale tunnel and an iOS app for enrolled testers. Free but not open source, and not available to everyone yet: an invite-only beta via its mailing list. No keyboard copy mode yet.' },
  { when: 'you run many AI coding agents side by side', pick: ['tm-cmux', 'tm-rex'], label: 'cmux, or Rex', why: 'Both show which agent is running, blocked or waiting and notify you when one needs you; cmux is open source and available now, Rex adds persistent sessions but is invite-only for now.' },
  { when: 'you want macOS power features: profiles, triggers, tmux integration', pick: ['tm-iterm2'], label: 'iTerm2', why: 'The long-time macOS favourite with the deepest settings, at the cost of speed and a busier UI.' },
  { when: 'you want the same config on macOS, Linux and Windows, with a multiplexer built in', pick: ['tm-wezterm'], label: 'WezTerm', why: 'Lua configuration, splits, tabs and SSH domains everywhere; the config can do almost anything.' },
  { when: 'you want the fastest minimal terminal and use tmux anyway', pick: ['tm-alacritty', 'tm-kitty'], label: 'Alacritty or kitty', why: 'Alacritty leaves tabs and splits to tmux by design; kitty adds layouts and its own image protocol.' },
  { when: 'you’re on Windows', pick: ['tm-windows-terminal'], label: 'Windows Terminal', why: 'The default on Windows 11: tabs, panes, profiles for PowerShell, WSL and SSH.' },
  { when: 'you want the terminal that fits your Linux desktop', pick: ['tm-ptyxis', 'tm-konsole'], label: 'Ptyxis or GNOME Console, Konsole on KDE', why: 'Follow the desktop’s look and settings; all GNOME terminals share the VTE engine.' },
  { when: 'you want a drop-down terminal on a hotkey', pick: ['tm-guake', 'tm-yakuake'], label: 'Guake, Yakuake or Tilda', why: 'Quake-style terminals that slide down from the top of the screen.' },
  { when: 'you mostly manage SSH and SFTP connections', pick: ['tm-tabby', 'tm-electerm'], label: 'Tabby or electerm', why: 'Saved hosts, SFTP and serial in a GUI; Electron-based, so heavier than native terminals.' },
]

const IDE_OR_NOT = [
  {
    title: 'Why a separate terminal',
    items: [
      ['Survives the IDE', 'Restarting, reloading or crashing the IDE kills its terminals with your dev servers and agent sessions; a separate terminal, with tmux even more, keeps them and lets you reattach over SSH.'],
      ['One setup everywhere', 'The same tabs, splits, keys and prompt whatever editor you open today; built-in terminals are each configured differently.'],
      ['Features land first', 'Images, hyperlinks, triggers, shell integration and desktop notifications arrive in Ghostty, kitty and iTerm2 first: Zed only shows OSC 9 notifications since mid-2026, and JetBrains reads them but doesn’t show them yet.'],
      ['Room and focus', 'Its own window or second screen instead of a panel taking space from the code, or a hotkey drop-down.'],
      ['No key clashes', 'The IDE takes keys like Ctrl+R, Ctrl+W, Alt and arrow combinations, or Esc, before the shell and TUI apps see them.'],
      ['AI agents', 'Claude Code and Codex are TUIs: they notify natively only in some terminals, and agent terminals like cmux or Rex show which session is waiting on you.'],
      ['Performance', 'Heavy log output in an Electron IDE’s terminal can slow the editor; a native terminal keeps that load apart.'],
    ],
  },
  {
    title: 'Why the IDE’s terminal',
    items: [
      ['Project context', 'Opens in the project folder with its environment: venv, nvm, remote host or container.'],
      ['Clickable output', 'file:line in errors and test output jumps straight to the code.'],
      ['Runners and debugger', 'The IDE’s tasks, tests and debugger work best with its own terminal.'],
      ['Remote development', 'VS Code Remote and Dev Containers or JetBrains Gateway give a terminal on the remote machine with no setup.'],
      ['One window', 'Less switching, which suits a laptop with a single screen.'],
      ['Many projects', 'Each IDE window carries its own terminals, so switching project is one switch; with a separate terminal you switch the IDE window and then find the matching terminal tab.'],
      ['Full height on demand', 'Zoom the terminal panel to fill the window and back: Shift-Esc in Zed (workspace: toggle zoom); other IDEs have a maximize-panel command too.'],
    ],
  },
]

const QUESTIONS: Question<Answers>[] = [
  { key: 'focus', wide: true, label: 'What matters most?', options: [['speed', 'Fast and minimal'], ['features', 'Tabs, splits, search'], ['agents', 'AI agents in many panes'], ['remote', 'Sessions that survive and follow me'], ['ssh', 'Saved SSH hosts'], ['dropdown', 'Drop-down on a hotkey']] },
  { key: 'open', label: 'Open source?', options: [['yes', 'Required'], ['any', 'Don’t care']] },
  { key: 'electron', label: 'Electron?', options: [['no', 'Native only'], ['ok', 'Electron is fine']] },
]

export function TerminalsPage() {
  const [answers, setAnswers] = useState<Answers>({ os: ['mac'], focus: 'features', open: 'any', electron: 'ok' })
  const results = recommend(answers)
  const top = results.slice(0, 12)
  const ids = TERMINALS.map((t) => t.id)
  const [picked, setPicked] = useState(results[0]?.t.id ?? ids[0])
  const pick = (id: string) => setPicked(id.replace(/^tm-/, ''))
  const MUST = [
    { k: 'tabs', label: 'Tabs' },
    { k: 'split_tabs', label: 'Splits' },
    { k: 'search', label: 'Search' },
    { k: 'notifications', label: 'Notifications' },
  ]

  return (
    <>
      <Section n="01" title="Which one for me?" lead="Answer four questions; the list re-ranks as you go. Scores use platforms, licence, the features recorded for each terminal and, on macOS, our ranking of the macOS terminals.">
        <Questions answers={answers} onChange={setAnswers} questions={QUESTIONS} osHint="pick one or more, to use the same terminal everywhere" />
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <FitList fits={results.map(({ t, score, why }) => ({ id: t.id, name: t.name, icon: `tm-${t.id}`, score, why }))} selected={picked} onPick={setPicked} empty="No terminal matches all four answers. Try “Don’t care” or “Electron is fine”." />
          <DetailStack ids={ids} selected={picked}>{(id) => <Detail id={id} />}</DetailStack>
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

      <Section n="04" title="The must-haves" lead="Your current top matches against the basic features. Hover a cell for the details.">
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
                            <div title={d || 'not recorded'} className="rounded-[4px] py-1 text-center text-xs" style={{ background: c.bg, color: c.ink, filter: on ? 'none' : 'brightness(0.85)' }}>{c.mark}</div>
                          </td>
                        )
                      })}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-muted">✓ yes · ◐ partly · – no · · not recorded</p>
        </div>
      </Section>

      <Section n="05" title="Separate terminal or the IDE’s?" lead="Many developers keep the IDE for editing and run everything else in a separate terminal app. Both have reasons.">
        <div className="grid gap-4 md:grid-cols-2">
          {IDE_OR_NOT.map((col) => (
            <div key={col.title} className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
              <p className="mb-3 text-sm font-medium text-ink">{col.title}</p>
              <dl className="space-y-2.5 text-sm">
                {col.items.map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-ink-2">{k}</dt>
                    <dd className="text-muted">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-ink-2">A common mix: quick commands (git, a single test) in the IDE’s terminal; long-running things (dev server, Docker, tmux, Claude Code) in a separate one.</p>
      </Section>
    </>
  )
}
