import { useEffect, useState } from 'react'
import { BrandIcon } from '../components/BrandIcon.tsx'
import { GUI } from './guis.ts'

// Two questions the "How it draws" groups mix up: who draws a button, and how your code describes the UI (retained, declarative, immediate).

// Layers from your code down to the screen; `draws` is the layer that paints the button.
const WHO = [
  {
    title: 'Webview',
    layers: ['Your code: HTML, CSS and JS', 'Browser engine: the system webview, or a bundled Chromium', 'OS: a window and events', 'Screen'],
    draws: 1,
    look: 'Whatever your CSS says, the same on every OS.',
    plus: 'Any web framework and web skills; with the system webview, apps of a few MB.',
    minus: 'A browser in every app: bundled Chromium costs 100 MB+, the system one differs per OS.',
    ids: ['tauri', 'electron', 'wails'],
  },
  {
    title: 'Native widgets',
    layers: ['Your code', 'Library: asks for “a button”', 'OS: AppKit on macOS, WinUI on Windows', 'Screen'],
    draws: 2,
    look: 'Exactly native, and different on every OS.',
    plus: 'Real OS behaviour for free: menus, text input, accessibility.',
    minus: 'One look per OS, and what each OS lacks you can’t have.',
    ids: ['maui', 'toga'],
  },
  {
    title: 'Classic toolkits',
    layers: ['Your code', 'Toolkit: Qt, GTK, Tk draws its widgets', 'OS: a window and events', 'Screen'],
    draws: 1,
    look: 'Native-ish: themed to blend in, and on macOS you can usually tell.',
    plus: '25+ years of edge cases: system dialogs, accessibility, input methods.',
    minus: 'Large, desktop-first, and custom styling fights the native look.',
    ids: ['qt', 'gtk', 'tkinter'],
  },
  {
    title: 'Own renderer',
    layers: ['Your code', 'Library paints every pixel on the GPU (Skia, wgpu)', 'OS: a blank window and events', 'Screen'],
    draws: 1,
    look: 'The same pixels on every OS, mobile and embedded included.',
    plus: 'Pixel-perfect, brandable, smooth animation, goes anywhere.',
    minus: 'Rebuilds what the OS would give: selection, accessibility, scroll feel.',
    ids: ['flutter', 'avalonia', 'slint', 'iced'],
  },
]

function Stack({ w }: { w: (typeof WHO)[number] }) {
  return (
    <div className="flex h-full flex-col rounded-xl bg-surface p-4 ring-1 ring-white/10">
      <p className="text-sm font-medium text-ink">{w.title}</p>
      <ol className="mt-3 space-y-1">
        {w.layers.map((l, i) => (
          <li key={l} className={`rounded-md px-2.5 py-1.5 text-xs ${i === w.draws ? 'bg-[#3987e5] font-medium text-[#0b0b0b]' : i === w.layers.length - 1 ? 'bg-raised/40 text-muted' : 'bg-raised text-ink-2'}`}>
            {l}
            {i === w.draws && <span className="ml-1.5 text-[10px] tracking-wide uppercase opacity-70">draws the button</span>}
          </li>
        ))}
      </ol>
      <p className="mt-3 text-xs text-ink">{w.look}</p>
      <p className="mt-2 text-xs text-ink-2"><span className="text-[#86b6ef]">+</span> {w.plus}</p>
      <p className="mt-1 text-xs text-ink-2"><span className="text-muted">−</span> {w.minus}</p>
      <div className="mt-auto flex flex-wrap gap-x-3 gap-y-1 pt-3 text-xs text-muted">
        {w.ids.filter((id) => GUI[id]).map((id) => (
          <span key={id} className="flex items-center gap-1.5"><BrandIcon id={id} name={GUI[id].name} size={16} />{GUI[id].name}</span>
        ))}
      </div>
    </div>
  )
}

const RETAINED = `btn = Button("Save")   # lives on
btn.on_click(save)     # fires later
label.text = "Saved"   # it redraws`

const DECLARATIVE = `// re-runs when items changes
build() => Column(children: [
  Text('\${items.length} items'),
  Button('Save', onTap: save),
]);`

const IMMEDIATE = `// runs every frame
if ui.button("Save").clicked() {
    save();
}
ui.label(format!("{n} items"));`

// A frame counter that ticks while the immediate-mode card is on screen, to show the code above re-running.
function Frames() {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setN((x) => x + 1), 1000 / 30)
    return () => clearInterval(t)
  }, [])
  return <span className="font-mono text-[11px] text-[#86b6ef] tabular-nums">frame {n}</span>
}

// A rebuild counter for the declarative card: the description re-runs only when its state changes.
function Rebuilds() {
  const [items, setItems] = useState(3)
  return (
    <button onClick={() => setItems((n) => n + 1)} className="rounded-full px-2 font-mono text-[11px] text-[#86b6ef] ring-1 ring-[#3987e5]/50 tabular-nums hover:bg-[#3987e5]/15" title="Add an item: the build function re-runs once">
      items {items} · built {items - 2}× +
    </button>
  )
}

const MODES = [
  { title: 'Retained', runs: 'never: you change widgets by hand', badge: <span className="text-[11px] font-normal text-muted">built once</span>, text: 'You create widget objects once; the library keeps them and redraws when you change one.', code: RETAINED, ids: ['qt', 'gtk', 'tkinter'] },
  { title: 'Declarative', runs: 'when the state it reads changes', badge: <Rebuilds />, text: 'A function describes the whole UI from your state; on a change it re-runs, and the library diffs the result against a retained tree and patches only what changed.', code: DECLARATIVE, ids: ['flutter', 'compose-multiplatform', 'iced', 'slint'] },
  { title: 'Immediate', runs: 'every frame, 30–120 times a second', badge: <Frames />, text: 'No widget objects: every frame your code describes the whole UI again, and a click comes back as a return value.', code: IMMEDIATE, ids: ['imgui', 'egui', 'gio', 'gpui'] },
]

const ROWS: [string, string, string, string][] = [
  ['State', 'Lives in the widgets, kept in sync with your data', 'In your variables; the library keeps the tree', 'Only in your variables: nothing to sync'],
  ['Code', 'Callbacks, bindings, “on change”', 'A build function of state, plus event handlers', 'Plain if statements in a loop'],
  ['Good for', 'Mature desktop apps, accessibility', 'Most new apps: mobile, desktop, web', 'Debug panels, game and engine tools, editors, prototypes'],
  ['Costs', 'Boilerplate and state-out-of-sync bugs', 'Diffing overhead, re-render surprises', 'Redraws constantly, harder layout, rarely looks native'],
]

export function GuiModes() {
  return (
    <div className="space-y-8">
      <div>
        <h3 className="mb-1 text-sm font-medium text-ink">1. Who draws the button?</h3>
        <p className="mb-3 max-w-3xl text-sm text-ink-2">Follow a Save button from your code to the screen. Qt and GTK also draw their own widgets, so the line between classic toolkits and own renderers is about history: toolkits grew up inside the desktop OS, own renderers treat the window as a blank canvas, like a game engine.</p>
        <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-4">{WHO.map((w) => <Stack key={w.title} w={w} />)}</div>
      </div>

      <div>
        <h3 className="mb-1 text-sm font-medium text-ink">2. How does your code describe the UI?</h3>
        <p className="mb-3 max-w-3xl text-sm text-ink-2">A separate question from who draws: egui and Gio paint every pixel themselves and are immediate mode, Flutter paints its own and is declarative. The difference is when your UI code runs.</p>
        <div className="grid gap-2 lg:grid-cols-3">
          {MODES.map((m) => (
            <div key={m.title} className="flex flex-col rounded-xl bg-surface p-4 ring-1 ring-white/10">
              <p className="flex items-center justify-between gap-2 text-sm font-medium text-ink">{m.title}{m.badge}</p>
              <p className="mt-1 text-xs text-ink">Re-runs: <span className="text-ink-2">{m.runs}</span></p>
              <p className="mt-1 text-xs text-ink-2">{m.text}</p>
              <pre className="mt-3 overflow-x-auto rounded-md bg-page p-3 font-mono text-xs text-ink-2">{m.code}</pre>
              <div className="mt-auto flex flex-wrap gap-x-3 gap-y-1 pt-3 text-xs text-muted">
                {m.ids.filter((id) => GUI[id]).map((id) => (
                  <span key={id} className="flex items-center gap-1.5"><BrandIcon id={id} name={GUI[id].name} size={16} />{GUI[id].name}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-2 overflow-x-auto rounded-xl bg-surface p-4 ring-1 ring-white/10">
          <table className="w-full min-w-[720px] text-left text-xs">
            <thead>
              <tr className="text-muted">
                <th className="w-24 pb-2 font-normal" />
                <th className="pb-2 font-medium">Retained</th>
                <th className="pb-2 font-medium">Declarative</th>
                <th className="pb-2 font-medium">Immediate</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([k, r, d, i]) => (
                <tr key={k} className="border-t border-grid">
                  <td className="py-2 pr-3 text-muted">{k}</td>
                  <td className="py-2 pr-4 text-ink-2">{r}</td>
                  <td className="py-2 pr-4 text-ink-2">{d}</td>
                  <td className="py-2 text-ink-2">{i}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 max-w-3xl text-xs text-muted">That’s why Dear ImGui lives inside game engines: the engine redraws 60 times a second anyway, so a UI that redraws too costs almost nothing. Ratatui is the same idea for the terminal.</p>
        <p className="mt-2 max-w-3xl text-xs text-muted">The lines blur: gpui (Zed’s UI) is immediate mode with a retained layer for layout and state; Dear PyGui is the reverse, a retained Python API over an immediate-mode core; Qt has both, classic retained Widgets and declarative QML.</p>
      </div>

      <div className="grid gap-2 text-sm sm:grid-cols-2 xl:grid-cols-4">
        {[
          ['You already build for the web', 'a webview: Tauri, or Electron for a bundled engine'],
          ['An app that feels at home on the desktop', 'a classic toolkit (Qt) or native widgets'],
          ['One app on desktop, mobile and embedded, with your own look', 'an own renderer: Flutter, Slint, Avalonia'],
          ['A tool panel inside something that redraws every frame', 'immediate mode: Dear ImGui, egui'],
        ].map(([when, pick]) => (
          <p key={when} className="rounded-lg bg-raised/60 p-3 text-ink-2 ring-1 ring-white/5">{when} → <b className="font-medium text-ink">{pick}</b></p>
        ))}
      </div>
    </div>
  )
}
