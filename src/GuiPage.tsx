import { useState } from 'react'
import { GuiFootprint } from './GuiFootprint.tsx'
import { DRAWS, GUI, GUI_GROUPS, TARGETS, draws, groupIds, targets } from './guis.ts'
import { BrandIcon } from './BrandIcon.tsx'
import { LANGS } from './languages.ts'
import { Section } from './Section.tsx'
import { StarsTimeline, type TimelineItem } from './StarsTimeline.tsx'
import { Chooser, type Choice } from './ToolConcepts.tsx'

const ALL = 'All'
const CELL = [
  { bg: '#232322', ink: '#898781', mark: '–' },
  { bg: '#184f95', ink: '#f0efec', mark: '◐' },
  { bg: '#86b6ef', ink: '#0b0b0b', mark: '✓' },
]
const word = ['no', 'partly', 'yes']

function Chip({ id, selected, onPick }: { id: string; selected: string; onPick: (id: string) => void }) {
  const g = GUI[id]
  const on = id === selected
  return (
    <button
      onMouseEnter={() => onPick(id)}
      onFocus={() => onPick(id)}
      onClick={() => onPick(id)}
      className={`inline-flex items-center gap-1.5 rounded-full py-1 pr-2.5 pl-2 text-xs transition ${on ? 'bg-surface text-ink ring-2 ring-ink' : 'bg-surface/80 text-ink-2 ring-1 ring-white/10 hover:text-ink'}`}
    >
      <BrandIcon id={g.id} name={g.name} size={16} />
      {g.name}
    </button>
  )
}

function Detail({ id }: { id: string }) {
  const g = GUI[id]
  const t = targets(g)
  return (
    <aside className="h-full rounded-xl bg-surface p-5 ring-1 ring-white/10">
      <div className="flex items-center gap-2">
        <BrandIcon id={g.id} name={g.name} size={32} />
        <h3 className="text-lg font-semibold">{g.name}</h3>
        {g.year && <span className="ml-auto font-mono text-sm text-muted">{g.year}</span>}
      </div>
      <p className="mt-1 text-xs uppercase tracking-wide text-muted">
        {LANGS[g.lang].name} · {DRAWS[draws(g)].title}
      </p>
      <p className="mt-4 text-ink-2">{g.verdict}</p>
      <dl className="mt-5 grid grid-cols-[6.5rem_1fr] gap-x-3 gap-y-1.5 text-sm">
        {[
          ['You write', g.ui],
          ['Renders with', g.renderer],
          ['Style', g.style],
          ['Platforms', g.platforms],
          ['Written in', g.writtenIn],
        ].map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-muted">{k}</dt>
            <dd className="text-ink-2">{v}</dd>
          </div>
        ))}
        <dt className="text-muted">Mobile, web</dt>
        <dd className="text-ink-2">
          {word[t.Mobile]}, {word[t.Web]}
        </dd>
      </dl>
      {g.stars !== null && (
        <p className="mt-5 text-sm text-ink-2">
          {g.stars.toLocaleString('en')} stars · last push {g.lastPush}
        </p>
      )}
      <a href={g.repo} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm text-ink-2 underline decoration-axis underline-offset-2 hover:decoration-ink-2">
        {g.repo.replace('https://', '')}
      </a>
    </aside>
  )
}

const GUI_CHOICES: Choice[] = [
  { when: 'you build web apps and want a desktop app', pick: ['tauri'], label: 'Tauri', why: 'Your web UI in the system webview with a Rust backend: apps of a few MB instead of Electron’s 100+. Mobile support too.', main: true },
  { when: 'you need identical rendering everywhere and full Node APIs', pick: ['electron'], label: 'Electron', why: 'Bundles Chromium and Node, so it looks and behaves the same on every OS. The price is size and memory; VS Code and Slack pay it.' },
  { when: 'you want mobile and desktop from one codebase', pick: ['flutter', 'compose-multiplatform'], label: 'Flutter, or Compose Multiplatform for Kotlin', why: 'Both draw every pixel themselves, so one UI runs on iOS, Android, Windows, macOS and Linux.' },
  { when: 'your team writes C#', pick: ['avalonia', 'maui'], label: 'Avalonia, or .NET MAUI for mobile', why: 'Avalonia covers Windows, macOS and Linux with its own renderer; MAUI uses native controls and targets mobile, but not Linux.' },
  { when: 'you want a mature toolkit with native-looking widgets', pick: ['qt'], label: 'Qt, or PySide6 from Python', why: 'Decades of widgets, tooling and docs, from C++ or Python. Check the licence: LGPL or commercial.' },
  { when: 'a Python script needs a quick window', pick: ['tkinter', 'nicegui', 'flet'], label: 'Tkinter, NiceGUI or Flet', why: 'Tkinter ships with Python; NiceGUI and Flet give a modern UI with almost no front-end code.' },
  { when: 'you write Go', pick: ['wails', 'fyne'], label: 'Wails or Fyne', why: 'Wails is Go plus your web UI in a webview, Tauri-style; Fyne is pure Go with its own renderer.' },
  { when: 'you write Rust and want native rendering', pick: ['slint', 'iced', 'egui'], label: 'Slint, iced or egui', why: 'Slint for polished apps and embedded screens, iced for Elm-style apps, egui for quick tools and debug panels.' },
  { when: 'you build game tools, editors or debug overlays', pick: ['imgui', 'egui'], label: 'Dear ImGui or egui', why: 'Immediate mode: redraw the UI from code every frame, no widget state to manage.' },
  { when: 'it runs on a microcontroller or small embedded screen', pick: ['lvgl', 'slint'], label: 'LVGL or Slint', why: 'Both run in less than 300 KB of RAM, on bare metal or a small RTOS.' },
  { when: 'it lives in the terminal', pick: ['ratatui', 'textual'], label: 'Ratatui or Textual', why: 'Rich terminal UIs: Ratatui in Rust, Textual in Python.' },
]
const GuiChooser = ({ selected, onPick }: { selected: string; onPick: (id: string) => void }) => (
  <Chooser
    items={GUI_CHOICES}
    nameOf={(id) => GUI[id]?.name}
    note={<>The language you already use narrows the list more than anything else, then how it draws: a webview is light and familiar for web developers, an own renderer looks the same everywhere, native widgets fit each OS.</>}
    selected={selected}
    onPick={onPick}
  />
)

export function GuiPage({ group, onGroup }: { group: string; onGroup: (g: string) => void }) {
  const known = group === ALL || GUI_GROUPS.some((g) => g.title === group)
  const groups = GUI_GROUPS.filter((g) => groupIds(g.title).length && (!known || group === ALL || g.title === group))
  const visible = groups.flatMap((g) => groupIds(g.title)).sort((a, b) => (GUI[b].stars ?? 0) - (GUI[a].stars ?? 0))
  const [picked, setPicked] = useState(visible[0])
  const selected = visible.includes(picked) ? picked : visible[0]
  const dated = visible.map((id) => GUI[id]).filter((g): g is typeof g & { stars: number; year: number } => g.stars !== null && g.year !== null) as TimelineItem[]

  return (
    <>
      <div className="flex flex-wrap gap-1 rounded-lg bg-surface p-1 ring-1 ring-white/10">
        {[ALL, ...GUI_GROUPS.filter((g) => groupIds(g.title).length).map((g) => g.title)].map((t) => (
          <button key={t} aria-pressed={t === group} onClick={() => onGroup(t)} className={`rounded-md px-3 py-1.5 text-sm whitespace-nowrap transition ${t === group ? 'bg-ink text-page shadow' : 'text-ink-2 hover:bg-raised'}`}>
            {t}
            {t !== ALL && <span className="ml-1.5 text-xs opacity-60">{groupIds(t).length}</span>}
          </button>
        ))}
      </div>
      {!known && <p className="mt-3 text-sm text-muted">No GUI libraries for {group} in the vault yet, so all of them are shown.</p>}

      <Section n="01" title="How it draws" lead="The real dividing line between GUI libraries is how pixels reach the screen. It decides app size, memory use, whether the app looks native, and how far it travels: a bundled browser is heavy but identical everywhere, native widgets look right but differ per OS.">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div className="grid gap-2 sm:grid-cols-2">
            {DRAWS.map((d, i) => {
              const ids = visible.filter((id) => draws(GUI[id]) === i)
              return (
                <div key={d.title} className={`rounded-lg p-3 ring-1 ring-white/5 ${ids.length ? 'bg-raised/60' : 'bg-surface opacity-50'}`}>
                  <p className="flex items-baseline gap-2 text-sm font-medium text-ink">
                    {d.title}
                    <span className="text-xs font-normal text-muted">{ids.length}</span>
                  </p>
                  <p className="text-xs text-muted">{d.sub}</p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {ids.map((id) => <Chip key={id} id={id} selected={selected} onPick={setPicked} />)}
                  </div>
                </div>
              )
            })}
          </div>
          {/* All panels share one grid cell so the area keeps the tallest height and hovering never moves the page. */}
          <div className="grid lg:sticky lg:top-6 lg:self-start" aria-live="polite">
            {visible.map((id) => (
              <div key={id} className={`[grid-area:1/1] ${id === selected ? '' : 'invisible'}`} aria-hidden={id !== selected}>
                <Detail id={id} />
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section n="02" title="Which one should I use?" lead="Short answer: Tauri if you know web development, Flutter for mobile plus desktop, and whatever toolkit fits the language your team already writes. Find your situation below.">
        <GuiChooser selected={selected} onPick={setPicked} />
      </Section>

      <Section n="03" title="Where it runs" lead="Desktop operating systems, mobile, the web and embedded screens. Partly means experimental, community-supported or possible with extra work.">
        <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-separate border-spacing-[2px] text-sm">
              <thead>
                <tr>
                  <th className="text-left align-bottom font-normal text-muted">Library</th>
                  {TARGETS.map((t) => (
                    <th key={t} className="w-24 pb-2 text-center align-bottom text-xs font-medium text-muted">{t}</th>
                  ))}
                </tr>
              </thead>
              {groups.map((grp) => (
                <tbody key={grp.title}>
                  <tr>
                    <td colSpan={TARGETS.length + 1} className="pt-4 pb-1 text-xs font-medium tracking-wide text-muted uppercase">{grp.title}</td>
                  </tr>
                  {groupIds(grp.title)
                    .map((id) => GUI[id])
                    .sort((a, b) => (b.stars ?? 0) - (a.stars ?? 0))
                    .map((g) => {
                      const t = targets(g)
                      const on = g.id === selected
                      return (
                        <tr key={g.id} tabIndex={0} onMouseEnter={() => setPicked(g.id)} onFocus={() => setPicked(g.id)} className="cursor-pointer">
                          <td className={`py-1 pr-3 whitespace-nowrap ${on ? 'text-ink' : 'text-ink-2'}`}>
                            <span className="flex items-center gap-2">
                              <BrandIcon id={g.id} name={g.name} size={20} />
                              {g.name}
                            </span>
                          </td>
                          {TARGETS.map((k) => (
                            <td key={k} className="p-0">
                              <div className="rounded-[4px] py-1 text-center text-xs font-medium" style={{ background: CELL[t[k]].bg, color: CELL[t[k]].ink, filter: on ? 'none' : 'brightness(0.8)' }}>
                                {CELL[t[k]].mark}
                              </div>
                            </td>
                          ))}
                        </tr>
                      )
                    })}
                </tbody>
              ))}
            </table>
          </div>
          <p className="mt-3 text-xs text-muted">✓ supported · ◐ partly, experimental or possible · – no</p>
        </div>
      </Section>

      <Section n="04" title="Rough memory and size" lead="What the drawing choice costs. Measured numbers exist only for the web-to-desktop group; for the rest, a rough range per drawing style.">
        <GuiFootprint visible={visible} />
      </Section>

      <Section n="05" title="Age and attention" lead="When each library first shipped against the stars on its repo. Webview-based Tauri overtook most of the field within a few years; Qt, GTK, PySide6 and Tkinter are left out because their main repos aren’t on GitHub.">
        <StarsTimeline items={dated} selected={dated.some((g) => g.id === selected) ? selected : dated[0]?.id} onPick={setPicked} icon={(id, x, y) => <BrandIcon id={id} name={GUI[id].name} size={12} x={x} y={y} />} />
        <p className="mt-2 text-xs text-muted">gpui’s stars are the whole Zed editor’s.</p>
      </Section>
    </>
  )
}
