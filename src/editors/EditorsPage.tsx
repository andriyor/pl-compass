import { useState } from 'react'
import { BrandIcon } from '../components/BrandIcon.tsx'
import { BUILT, EDITOR, EDITORS, GROUPS, PROJECT_COUNTS, PROJECT_MEMORY, built, detail, label, level, ranked, recommend, type Answers } from './editors.ts'
import { Section } from '../components/Section.tsx'
import { Chooser, type Choice } from '../components/ToolConcepts.tsx'
import { Chip as BaseChip, DetailStack, FitList, Questions, type Pick, type Question } from '../components/Picker.tsx'

const Logo = ({ id, size = 16 }: { id: string; size?: number }) => <BrandIcon id={`ed-${id}`} name={EDITOR[id].name} size={size} />
const fmt = (n: number) => (n >= 1000 ? `${Math.round(n / 100) / 10}k` : String(n))
const MAX_PROJECT_GB = Math.max(...PROJECT_MEMORY.flatMap((m) => m.gb))
const yes = (v: string) => v.trim().startsWith('+')

const Chip = ({ id, ...p }: Pick & { id: string }) => <BaseChip id={id} name={EDITOR[id].name} icon={`ed-${id}`} {...p} />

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
        <Logo id={id} size={32} />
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
  { when: 'you want a fast, native, modern editor', pick: ['ed-zed'], label: 'Zed', why: 'Rust, GPU-rendered, starts instantly; built-in AI and collaboration. Both can be switched off: disable_ai turns off every AI feature and title_bar.show_sign_in hides the sign-in button.', main: true },
  { when: 'you want the deepest TypeScript refactoring and built-in Git, database and HTTP tools', pick: ['ed-jetbrains-webstorm'], label: 'WebStorm', why: 'A full IDE: safe renames, usages, local history, merge tool and coverage built in. Free for non-commercial use since 2024.' },
  { when: 'you need an extension for everything', pick: ['ed-vscode'], label: 'VS Code', why: 'The biggest extension ecosystem and the default most guides assume; many features come from plugins rather than the core.' },
  { when: 'you want an AI agent at the centre of the editor', pick: ['ed-cursor', 'ed-windsurf'], label: 'Cursor, Windsurf, Kiro or Antigravity', why: 'VS Code forks built around AI agents. Closed source and need an account; your extensions mostly carry over.' },
  { when: 'you want a light text editor, not an IDE', pick: ['ed-sublime', 'ed-notepad', 'ed-coteditor', 'ed-kate'], label: 'Sublime Text, Notepad++, CotEditor or Kate', why: 'Open instantly and handle huge files: Sublime everywhere, Notepad++ on Windows, CotEditor on macOS, Kate on Linux.' },
  { when: 'you write Java or C++ and want a free full IDE', pick: ['ed-eclipse', 'ed-netbeans'], label: 'Eclipse or NetBeans', why: 'Mature, free and plugin-rich; heavier and older-feeling than JetBrains IDEs.' },
  { when: 'you still miss Atom', pick: ['ed-pulsar', 'ed-zed'], label: 'Pulsar, or Zed', why: 'Pulsar is the community fork that keeps Atom’s packages working; Zed is the new editor from Atom’s creators.' },
]

// Lifespans: a bar per editor from first release to now (or the year it stopped), coloured by how it's built.
const BUILT_COLOR = ['#d95926', '#c9a227', '#3987e5', '#199e70']
const NOW = 2026
function History({ selected, onPick }: { selected: string; onPick: (id: string) => void }) {
  const rows = EDITORS.filter((e) => e.year !== null).sort((a, b) => a.year! - b.year! || a.name.localeCompare(b.name))
  const y0 = Math.floor((Math.min(...rows.map((e) => e.year!)) - 1) / 5) * 5
  const W = 820
  const L = 150
  const R = 16
  const RH = 17
  const H = rows.length * RH + 34
  const X = (y: number) => L + ((y - y0) / (NOW + 1 - y0)) * (W - L - R)
  const ticks = Array.from({ length: Math.floor((NOW - y0) / 5) + 1 }, (_, i) => y0 + i * 5)
  return (
    <div className="rounded-xl bg-surface p-3 ring-1 ring-white/10">
      <ul className="flex flex-wrap gap-x-5 gap-y-1.5 px-1 pb-3 text-xs text-ink-2">
        {BUILT.map((b, i) => (
          <li key={b.key} className="flex items-center gap-2"><span className="h-2 w-4 rounded-full" style={{ background: BUILT_COLOR[i] }} />{b.title}</li>
        ))}
        <li className="flex items-center gap-2"><span className="h-2 w-4 rounded-full bg-axis" />not recorded</li>
        <li className="flex items-center gap-2"><span className="text-muted">✕</span>stopped</li>
        <li className="flex items-center gap-2"><span className="inline-block size-2.5 rounded-full ring-1 ring-ink-2" />start year approximate</li>
      </ul>
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[640px]" role="img" aria-label="When each editor was released and, for those that stopped, when they ended">
          {ticks.map((y) => (
            <g key={y}>
              <line x1={X(y)} x2={X(y)} y1={6} y2={H - 20} stroke="#2c2c2a" />
              <text x={X(y)} y={H - 6} fontSize={11} fill="#898781" textAnchor="middle">{y}</text>
            </g>
          ))}
          {rows.map((e, i) => {
            const y = 10 + i * RH
            const end = e.ended ?? NOW + 1
            const b = built(e)
            const color = b >= 0 ? BUILT_COLOR[b] : '#52514e'
            const on = e.id === selected
            return (
              <g key={e.id} tabIndex={0} role="button" aria-label={`${e.name}, ${e.year}${e.ended ? `–${e.ended}` : ' to today'}`} onMouseEnter={() => onPick(e.id)} onFocus={() => onPick(e.id)} onClick={() => onPick(e.id)} className="cursor-pointer">
                <rect x={0} y={y - 2} width={W} height={RH - 1} fill={on ? 'rgba(240,239,236,0.06)' : 'transparent'} />
                <text x={L - 28} y={y + 9} fontSize={11} textAnchor="end" fill={on ? '#f0efec' : e.ended ? '#898781' : '#c3c2b7'} fontWeight={on ? 700 : 400}>{e.name}</text>
                <g opacity={e.ended ? 0.6 : 1}>
                  <BrandIcon id={`ed-${e.id}`} name={e.name} size={12} x={L - 22} y={y + 0.5} />
                </g>
                <rect x={X(e.year!)} y={y + 2} width={Math.max(3, X(end) - X(e.year!))} height={9} rx={4.5} fill={color} opacity={e.ended ? 0.45 : on ? 1 : 0.85} />
                {e.yearApprox && <circle cx={X(e.year!)} cy={y + 6.5} r={4} fill="#1a1a19" stroke={color} strokeWidth={1.5} />}
                {e.ended && <text x={X(end) + 4} y={y + 10} fontSize={10} fill="#898781">✕ {e.ended}</text>}
              </g>
            )
          })}
        </svg>
      </div>
      <p className="px-1 pt-2 text-xs text-muted">Bars run to today unless the editor stopped. Years are first public releases; hollow starts are approximate (repo dates). Hover a row to select it above.</p>
    </div>
  )
}

const SUCCESSOR: Record<string, string> = {
  atom: 'Pulsar continues it as a community fork; Zed is from the same creators.',
  brackets: 'Phoenix Code continues it.',
  lite: 'Lite XL continues it.',
}

const QUESTIONS: Question<Answers>[] = [
  { key: 'focus', wide: true, label: 'What do you need most?', options: [['typescript', 'TypeScript and Markdown, day to day'], ['ide', 'A full IDE: debugger, tests, database'], ['light', 'Light and fast'], ['ai', 'AI agents'], ['text', 'Simple text editing']] },
  { key: 'forced', label: 'Accounts and AI?', options: [['no', 'Nothing forced on me'], ['any', 'Don’t care']] },
  { key: 'open', label: 'Open source?', options: [['yes', 'Required'], ['any', 'Don’t care']] },
  { key: 'price', label: 'Price?', options: [['free', 'Free only'], ['any', 'Paying is fine']] },
]

function WhichForMe() {
  const [answers, setAnswers] = useState<Answers>({ os: ['mac'], focus: 'typescript', forced: 'any', open: 'any', price: 'any' })
  const results = recommend(answers)
  const [picked, setPicked] = useState(results[0]?.e.id ?? 'zed')
  return (
    <>
      <Questions answers={answers} onChange={setAnswers} questions={QUESTIONS} osHint="pick one or more, to use the same editor everywhere" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <FitList fits={results.map(({ e, score, why }) => ({ id: e.id, name: e.name, icon: `ed-${e.id}`, score, why }))} selected={picked} onPick={setPicked} empty="No editor matches all your answers. Try “Don’t care” or “Paying is fine”." />
        <DetailStack ids={ranked().map((e) => e.id)} selected={picked}>{(id) => <Detail id={id} />}</DetailStack>
      </div>
      <p className="mt-3 text-xs text-muted">“Nothing forced on me” leaves out editors that need an account or are built around AI (Cursor, Windsurf, Kiro, Antigravity). Zed stays in: its AI and sign-in can be switched off. Free includes free tiers.</p>
    </>
  )
}

export function EditorsPage() {
  const list = ranked()
  const ids = EDITORS.map((e) => e.id)
  const [picked, setPicked] = useState(list[0]?.id ?? ids[0])
  const pick = (id: string) => setPicked(id.replace(/^ed-/, ''))
  const h2h = ['vscode', 'zed', 'jetbrains-webstorm'].filter((id) => EDITOR[id])

  return (
    <>
      <Section n="01" title="Ranked" lead="Editors ranked by how well they fit day-to-day TypeScript and Markdown work. Pick one to see what it’s built on.">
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
          <DetailStack ids={ids} selected={picked}>{(id) => <Detail id={id} />}</DetailStack>
        </div>
      </Section>

      <Section n="02" title="Which one for me?" lead="Answer five questions; the list re-ranks as you go. Scores use platforms, licence, price, how each editor is built, the features recorded for it and the ranking above.">
        <WhichForMe />
      </Section>

      <Section n="03" title="At a glance" lead="The same advice as a table. Short answer: Zed if you want speed, WebStorm for the deepest TypeScript tooling, VS Code for the widest ecosystem. Find your situation below.">
        <Chooser items={CHOICES} nameOf={(id) => EDITOR[id.replace(/^ed-/, '')]?.name} note={<>Most of the difference is in the details: how Git diffs look, whether usages and renames are safe, how Markdown previews. The head-to-head below compares exactly those for the top three.</>} selected={`ed-${picked}`} onPick={pick} />
      </Section>

      <Section n="04" title="How it’s built" lead="Electron editors share a browser engine and a huge plugin world but use more memory; Tauri editors use the system’s own webview instead of bundling one; native editors start faster and feel lighter. The AI editors (Cursor, Windsurf, Kiro, Antigravity) are VS Code forks, so Electron too.">
        <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-4">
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
        <p className="mt-3 text-xs text-muted">Editors with no record of how they’re built are left out here.</p>
      </Section>

      <Section n="05" title="Head to head" lead="VS Code, Zed and WebStorm on the details that matter day to day, Hover a cell for the details.">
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
                            <span className="inline-flex items-center gap-1.5"><Logo id={id} size={20} />{EDITOR[id].name}</span>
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
                                <div title={detail(v) || 'not recorded'} className="truncate rounded-[4px] px-2 py-1 text-center text-xs" style={{ background: cell.bg, color: cell.ink }}>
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
          <p className="text-xs text-muted">✓ built in · ◐ partly or via a plugin · – missing · note: a remark, hover to read · · not recorded</p>
        </div>
      </Section>

      <Section n="06" title="Memory with many projects" lead="My own test: Zed, WebStorm and VS Code with 1, 5 and 10 TypeScript projects open, each in its own window. Zed is far lighter than WebStorm on one project, and the gap shrinks with more. VS Code with my extensions is the heaviest by far; almost bare, it is as light as Zed.">
        <div className="rounded-xl bg-surface p-5 ring-1 ring-white/10">
          <div className="mb-4 flex flex-wrap gap-4 text-xs text-ink-2">
            {PROJECT_MEMORY.map((m) => <span key={m.version} className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm" style={{ background: m.color }} />{EDITOR[m.id].name} {m.version}</span>)}
          </div>
          <div className="space-y-5">
            {PROJECT_COUNTS.map((n, i) => (
              <div key={n} className="grid gap-3 sm:grid-cols-[8rem_1fr]">
                <div className="text-sm text-ink">{n} project{n > 1 ? 's' : ''}</div>
                <div className="space-y-1">
                  {PROJECT_MEMORY.map((m) => (
                    <div key={m.version} className="flex items-center gap-2" title={`${EDITOR[m.id].name} ${m.version}: ${m.gb[i]} GB`}>
                      <Logo id={m.id} />
                      <div className="h-3 rounded-sm" style={{ width: `${(m.gb[i] / MAX_PROJECT_GB) * 85}%`, background: m.color }} />
                      <span className="shrink-0 font-mono text-[11px] text-muted tabular-nums">{m.gb[i].toFixed(1)} GB</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        <ul className="mt-4 max-w-3xl list-disc space-y-1.5 pl-5 text-sm text-ink-2">
          <li>WebStorm’s shared Java process is 2.3 GB with one project and 5.9 GB with ten (capped by its 4 GB heap), plus a TypeScript server per project, about 0.4 GB each.</li>
          <li>Zed adds about 1 GB per project: its own language server for each window plus a little in the main process. WebStorm adds about 0.9 GB, so the lines would only cross around 18 projects.</li>
          <li>VS Code with my 46 extensions adds about 1.9 GB per project and shares nothing: every window gets its own extension host (about 1 GB, with the TypeScript server), renderer (about 0.45 GB) and ESLint server.</li>
          <li>VS Code Insiders with 3 extensions adds about 1 GB per project, a little under Zed: the extension host drops to about 0.4 GB a window. So it’s the extensions, not VS Code itself, that double the memory.</li>
          <li>Measured one at a time, two extensions explain most of it. Runme adds about 600 MB: it starts in every window and loads 88 MB of cloud SDKs it rarely needs. Loading them only on use saves about 400 MB a window (<a href="https://github.com/runmedev/vscode-runme/pull/2388" target="_blank" rel="noopener noreferrer" className="underline decoration-axis underline-offset-2 hover:decoration-ink-2">PR #2388</a>). ESLint adds about 350 MB, because typed linting builds a second TypeScript program next to the TypeScript server.</li>
          <li>With the same typed linting, the Oxc extension (oxlint) adds almost nothing: a 36 MB server, and its type checker starts for each lint and then exits.</li>
          <li>Memory is the macOS footprint, what Activity Monitor shows, for the editor and everything it starts. One run each, so differences under about 0.5 GB may be noise.</li>
        </ul>
      </Section>

      <Section n="07" title="History" lead="Thirty years of editors. Each era had its winner: NetBeans and Eclipse, then Notepad++ and Sublime Text, then Atom and VS Code on Electron, now native Rust editors and AI forks of VS Code.">
        <History selected={picked} onPick={setPicked} />
      </Section>

      <Section n="08" title="Archived" lead="Editors that stopped. Their ideas mostly live on somewhere else.">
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
