import { useState } from 'react'
import { BrandIcon } from './BrandIcon.tsx'
import { BUILT, EDITOR, EDITORS, GROUPS, built, detail, label, level, ranked } from './editors.ts'
import { Section } from './Section.tsx'
import { Chooser, type Choice } from './ToolConcepts.tsx'

const Logo = ({ id, size = 14 }: { id: string; size?: number }) => <BrandIcon id={`ed-${id}`} name={EDITOR[id].name} size={size} />
const fmt = (n: number) => (n >= 1000 ? `${Math.round(n / 100) / 10}k` : String(n))
const yes = (v: string) => v.trim().startsWith('+')

function Chip({ id, selected, onPick }: { id: string; selected: string; onPick: (id: string) => void }) {
  const e = EDITOR[id]
  const on = id === selected
  return (
    <button onMouseEnter={() => onPick(id)} onFocus={() => onPick(id)} onClick={() => onPick(id)} className={`inline-flex items-center gap-1.5 rounded-full py-1 pr-2.5 pl-2 text-xs transition ${on ? 'bg-surface text-ink ring-2 ring-ink' : 'bg-surface/80 text-ink-2 ring-1 ring-white/10 hover:text-ink'}`}>
      <Logo id={id} size={12} />
      {e.name}
    </button>
  )
}

function Detail({ id }: { id: string }) {
  const e = EDITOR[id]
  const facts = [
    ['Written in', e.lang],
    ['Built as', e.native],
    ['Terminal', e.terminalEngine],
    ['Platforms', e.platforms.join(', ')],
    ['Company', e.company],
    ['Open source', e.openSource ? 'yes' : ''],
    ['AI', yes(e.ai) ? 'built in' : ''],
    ['Needs login', yes(e.requireLogin) ? 'yes' : ''],
    ['Paid', e.paid && e.paid !== '-' ? e.paid : ''],
    ['Last update', e.lastUpdate],
  ].filter(([, v]) => v)
  return (
    <aside className="h-full rounded-xl bg-surface p-5 ring-1 ring-white/10">
      <div className="flex items-center gap-2">
        <Logo id={id} size={22} />
        <h3 className="text-lg font-semibold">{e.name}</h3>
        {e.rank !== null && <span className="ml-auto font-mono text-sm text-muted">#{e.rank}</span>}
      </div>
      <dl className="mt-4 grid grid-cols-[6.5rem_1fr] gap-x-3 gap-y-1.5 text-sm">
        {facts.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-muted">{k}</dt>
            <dd className="break-words text-ink-2">{v}</dd>
          </div>
        ))}
      </dl>
      {e.whyNot && (
        <p className="mt-4 rounded-lg bg-raised p-3 text-sm text-ink-2">
          <span className="mb-1 block text-xs tracking-wide text-muted uppercase">Why not</span>
          {e.whyNot.length > 280 ? e.whyNot.slice(0, 277).trimEnd() + '…' : e.whyNot}
        </p>
      )}
      {e.stars !== null && <p className="mt-4 text-sm text-ink-2">{e.stars.toLocaleString('en')} stars</p>}
      {(e.site || e.repo) && (
        <a href={e.site || e.repo} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm text-ink-2 underline decoration-axis underline-offset-2 hover:decoration-ink-2">
          {(e.site || e.repo).replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
        </a>
      )}
    </aside>
  )
}

const CHOICES: Choice[] = [
  { when: 'you want a fast, native, modern editor', pick: ['ed-zed'], label: 'Zed', why: 'Rust, GPU-rendered, starts instantly; built-in AI and collaboration. You can’t remove the sign-in button or fully switch off AI, which some companies forbid.', main: true },
  { when: 'you want the deepest TypeScript refactoring and built-in Git, database and HTTP tools', pick: ['ed-jetbrains-webstorm'], label: 'WebStorm', why: 'A full IDE: safe renames, usages, local history, merge tool and coverage built in. Free for non-commercial use since 2024.' },
  { when: 'you need an extension for everything', pick: ['ed-vscode'], label: 'VS Code', why: 'The biggest extension ecosystem and the default most guides assume; many features come from plugins rather than the core.' },
  { when: 'you want an AI agent at the centre of the editor', pick: ['ed-cursor', 'ed-windsurf'], label: 'Cursor, Windsurf, Kiro or Antigravity', why: 'VS Code forks built around AI agents. Closed source and need an account; your extensions mostly carry over.' },
  { when: 'you want a light text editor, not an IDE', pick: ['ed-sublime', 'ed-notepad', 'ed-coteditor', 'ed-kate'], label: 'Sublime Text, Notepad++, CotEditor or Kate', why: 'Open instantly and handle huge files: Sublime everywhere, Notepad++ on Windows, CotEditor on macOS, Kate on Linux.' },
  { when: 'you write Java or C++ and want a free full IDE', pick: ['ed-eclipse', 'ed-netbeans'], label: 'Eclipse or NetBeans', why: 'Mature, free and plugin-rich; heavier and older-feeling than JetBrains IDEs.' },
  { when: 'you still miss Atom', pick: ['ed-pulsar', 'ed-zed'], label: 'Pulsar, or Zed', why: 'Pulsar is the community fork that keeps Atom’s packages working; Zed is the new editor from Atom’s creators.' },
]

const SUCCESSOR: Record<string, string> = {
  atom: 'Pulsar continues it as a community fork; Zed is from the same creators.',
  brackets: 'Phoenix Code continues it.',
  lite: 'Lite XL continues it.',
}

export function EditorsPage() {
  const list = ranked()
  const ids = EDITORS.map((e) => e.id)
  const [picked, setPicked] = useState(list[0]?.id ?? ids[0])
  const pick = (id: string) => setPicked(id.replace(/^ed-/, ''))
  const h2h = ['vscode', 'zed', 'jetbrains-webstorm'].filter((id) => EDITOR[id])

  return (
    <>
      <Section n="01" title="Ranked" lead="Editors ranked by how well they fit day-to-day TypeScript and Markdown work, from the notes. Pick one to see what it’s built on and why it isn’t higher.">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <ol className="grid gap-1 sm:grid-cols-2">
            {list.map((e) => {
              const on = e.id === picked
              return (
                <li key={e.id}>
                  <button onMouseEnter={() => setPicked(e.id)} onFocus={() => setPicked(e.id)} onClick={() => setPicked(e.id)} className={`grid w-full grid-cols-[1.75rem_1fr_auto] items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm transition ${on ? 'bg-surface ring-2 ring-ink' : 'bg-surface/50 ring-1 ring-white/5 hover:bg-surface'}`}>
                    <span className="font-mono text-xs text-muted tabular-nums">{e.rank}</span>
                    <span className="flex min-w-0 items-center gap-2 text-ink">
                      <Logo id={e.id} />
                      <span className="truncate">{e.name}</span>
                      {yes(e.ai) && <span className="rounded bg-raised px-1 text-[10px] text-muted">AI</span>}
                    </span>
                    <span className="font-mono text-[11px] text-muted tabular-nums">{e.stars !== null ? `${fmt(e.stars)}★` : ''}</span>
                  </button>
                </li>
              )
            })}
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

      <Section n="02" title="Which one should I use?" lead="Short answer: Zed if you want speed and can live with its account and AI, WebStorm for the deepest TypeScript tooling, VS Code for the widest ecosystem. Find your situation below.">
        <Chooser items={CHOICES} nameOf={(id) => EDITOR[id.replace(/^ed-/, '')]?.name} note={<>Most of the difference is in the details: how Git diffs look, whether usages and renames are safe, how Markdown previews. The head-to-head below compares exactly those for the top three.</>} selected={`ed-${picked}`} onPick={pick} />
      </Section>

      <Section n="03" title="How it’s built" lead="Electron editors share a browser engine and a huge plugin world but use more memory; native editors start faster and feel lighter. The AI editors (Cursor, Windsurf, Kiro, Antigravity) are VS Code forks, so Electron too.">
        <div className="grid gap-2 md:grid-cols-3">
          {BUILT.map((b, i) => {
            const items = EDITORS.filter((e) => built(e) === i && !e.archived)
            return (
              <div key={b.key} className="rounded-lg bg-surface p-3 ring-1 ring-white/10">
                <p className="flex items-baseline gap-2 text-sm font-medium text-ink">{b.title}<span className="text-xs font-normal text-muted">{items.length}</span></p>
                <p className="mb-2.5 text-xs text-muted">{b.sub}</p>
                <div className="flex flex-wrap gap-1.5">{items.map((e) => <Chip key={e.id} id={e.id} selected={picked} onPick={setPicked} />)}</div>
              </div>
            )
          })}
        </div>
        <p className="mt-3 text-xs text-muted">Editors whose notes don’t record how they’re built are left out here.</p>
      </Section>

      <Section n="04" title="Head to head" lead="VS Code, Zed and WebStorm on the details that matter day to day, as recorded in the notes. Hover a cell for the note behind it.">
        <div className="space-y-4">
          {GROUPS.map((g) => {
            const keys = g.keys.filter((k) => h2h.filter((id) => EDITOR[id].features[k]).length >= 2)
            if (!keys.length) return null
            return (
              <div key={g.title} className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] border-separate border-spacing-[2px] text-sm">
                    <thead>
                      <tr>
                        <th className="pb-2 text-left text-xs font-medium tracking-wide text-muted uppercase">{g.title}</th>
                        {h2h.map((id) => (
                          <th key={id} className="w-[22%] pb-2 text-center text-xs font-medium text-ink-2">
                            <span className="inline-flex items-center gap-1.5"><Logo id={id} size={13} />{EDITOR[id].name}</span>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {keys.map((k) => (
                        <tr key={k}>
                          <td className="py-1 pr-3 text-ink-2">{label(k)}</td>
                          {h2h.map((id) => {
                            const v = EDITOR[id].features[k] ?? ''
                            const lv = level(v)
                            const cell = [
                              { bg: 'transparent', ink: '#52514e', mark: '·' },
                              { bg: '#232322', ink: '#898781', mark: '–' },
                              { bg: '#184f95', ink: '#f0efec', mark: '◐' },
                              { bg: '#86b6ef', ink: '#0b0b0b', mark: '✓' },
                              { bg: '#2c2c2a', ink: '#c3c2b7', mark: 'note' },
                            ][lv + 1]
                            return (
                              <td key={id} className="p-0">
                                <div title={detail(v) || 'not in the note'} className="truncate rounded-[4px] px-2 py-1 text-center text-xs" style={{ background: cell.bg, color: cell.ink }}>
                                  {cell.mark}
                                </div>
                              </td>
                            )
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )
          })}
          <p className="text-xs text-muted">✓ built in · ◐ partly or via a plugin · – missing · note: a remark, hover to read · · not in the note</p>
        </div>
      </Section>

      <Section n="05" title="Archived" lead="Editors that stopped. Their ideas mostly live on somewhere else.">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {EDITORS.filter((e) => e.archived).map((e) => (
            <div key={e.id} className="rounded-lg bg-surface p-3 ring-1 ring-white/10">
              <p className="flex items-center gap-2 text-sm font-medium text-ink"><Logo id={e.id} />{e.name}</p>
              <p className="mt-1 text-xs text-muted">{[e.lang, e.stars !== null ? `${fmt(e.stars)} stars` : ''].filter(Boolean).join(' · ')}</p>
              {SUCCESSOR[e.id] && <p className="mt-2 text-sm text-ink-2">{SUCCESSOR[e.id]}</p>}
            </div>
          ))}
        </div>
      </Section>
    </>
  )
}
