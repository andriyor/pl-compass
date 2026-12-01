import { useState } from 'react'

type Model = 'local' | 'context' | 'store' | 'signals' | 'server'
type NodeId = 'app' | 'header' | 'main' | 'list' | 'item1' | 'item2'

// Scenario: "Add to cart" in a product item changes the cart count shown in the header.
const NODES: Record<NodeId, { label: string; x: number; y: number }> = {
  app: { label: 'App', x: 230, y: 40 },
  header: { label: 'Header (cart: 3)', x: 90, y: 120 },
  main: { label: 'Main', x: 370, y: 120 },
  list: { label: 'ProductList', x: 370, y: 200 },
  item1: { label: 'Item  [Add]', x: 300, y: 280 },
  item2: { label: 'Item  [Add]', x: 440, y: 280 },
}
const EDGES: [NodeId, NodeId][] = [['app', 'header'], ['app', 'main'], ['main', 'list'], ['list', 'item1'], ['list', 'item2']]

const MODELS: Record<Model, {
  title: string
  tagline: string
  holder: NodeId | 'store' | 'signal' | 'server'
  reads: NodeId[] // components that read the state
  rerender: NodeId[] // components that re-render after the click
  fineGrained?: boolean // only a DOM node updates, no component re-renders
  props?: boolean // state is passed down as props
  code: { lang: string; text: string }
  pick: string
  watch: string
}> = {
  local: {
    title: 'Local state',
    tagline: 'State lives in a component. To share it, lift it to the nearest common parent and pass it down as props.',
    holder: 'app',
    reads: ['header', 'item1', 'item2'],
    rerender: ['app', 'header', 'main', 'list', 'item1', 'item2'],
    props: true,
    code: {
      lang: 'React',
      text: `function App() {
  const [cart, setCart] = useState([])
  return <>
    <Header count={cart.length} />
    <Main onAdd={(p) => setCart([...cart, p])} />
  </>
}`,
    },
    pick: 'State used by one component or a small subtree: form inputs, toggles, open menus.',
    watch: 'Prop drilling through components that don’t care (Main, ProductList), and the whole subtree re-renders on every change.',
  },
  context: {
    title: 'Context',
    tagline: 'A provider makes a value available to any component below it, without passing props through the middle.',
    holder: 'app',
    reads: ['header', 'item1', 'item2'],
    rerender: ['app', 'header', 'item1', 'item2'],
    code: {
      lang: 'React',
      text: `const CartContext = createContext(null)

function Header() {
  const { cart } = useContext(CartContext)
  return <span>cart: {cart.length}</span>
}`,
    },
    pick: 'Values that change rarely and many components need: theme, locale, the signed-in user.',
    watch: 'Every consumer re-renders when the value changes, even if it uses only part of it; not built for fast-changing state.',
  },
  store: {
    title: 'Central store',
    tagline: 'State lives outside the component tree. Components dispatch actions and subscribe with selectors to just the slice they need.',
    holder: 'store',
    reads: ['header'],
    rerender: ['header'],
    code: {
      lang: 'Zustand',
      text: `const useCart = create((set) => ({
  items: [],
  add: (p) => set((s) => ({ items: [...s.items, p] })),
}))

const count = useCart((s) => s.items.length) // Header`,
    },
    pick: 'App-wide state that many distant components read and change: carts, filters, editors. Redux adds devtools and time travel.',
    watch: 'More concepts (actions, reducers, selectors) and boilerplate; a badly written selector re-renders too much.',
  },
  signals: {
    title: 'Signals and atoms',
    tagline: 'A signal is a reactive value. Whatever reads it subscribes automatically, so a change updates only those exact places, often just a text node.',
    holder: 'signal',
    reads: ['header'],
    rerender: [],
    fineGrained: true,
    code: {
      lang: 'Solid',
      text: `const [cart, setCart] = createSignal([])

// Header: only this text node updates
<span>cart: {cart().length}</span>

// Item
<button onClick={() => setCart([...cart(), p])}>Add</button>`,
    },
    pick: 'Fine-grained, fast updates with little ceremony; built into Solid, Vue, Svelte 5, Angular and Preact. Jotai brings atoms to React.',
    watch: 'A different mental model from re-rendering; in React, signals are a library add-on rather than the native model.',
  },
  server: {
    title: 'Server cache',
    tagline: 'Data that really lives on the server is fetched, cached and kept fresh by a query library; components just ask for it by key.',
    holder: 'server',
    reads: ['header'],
    rerender: ['header'],
    code: {
      lang: 'TanStack Query',
      text: `const { data } = useQuery({ queryKey: ['cart'], queryFn: fetchCart })

const add = useMutation({
  mutationFn: addToCart,
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
})`,
    },
    pick: 'Anything loaded from an API: lists, details, the cart if the server owns it. Handles loading states, caching, retries and refetching.',
    watch: 'It replaces client state only for server data; UI state (open dialogs, form drafts) still needs one of the other approaches.',
  },
}
const IDS = Object.keys(MODELS) as Model[]

const FRAMEWORKS: { name: string; a: Record<Model, string> }[] = [
  { name: 'React', a: { local: 'useState', context: 'Context', store: 'Redux Toolkit, Zustand', signals: 'Jotai; Preact signals', server: 'TanStack Query, SWR' } },
  { name: 'Vue', a: { local: 'ref, reactive', context: 'provide / inject', store: 'Pinia (official)', signals: 'built in: refs are signals', server: 'TanStack Query' } },
  { name: 'Angular', a: { local: 'component fields, signals', context: 'services through DI', store: 'NgRx', signals: 'built in since 16', server: 'TanStack Query' } },
  { name: 'Svelte', a: { local: '$state', context: 'setContext / getContext', store: 'stores', signals: 'built in: runes', server: 'TanStack Query' } },
  { name: 'Solid', a: { local: 'createSignal', context: 'Context', store: 'createStore', signals: 'built in', server: 'TanStack Query' } },
]

const W = 560
const H = 330
const BW = 128
const BH = 34

function Tree({ model }: { model: Model }) {
  const m = MODELS[model]
  const box = (id: NodeId) => {
    const n = NODES[id]
    const re = m.rerender.includes(id)
    const reads = m.reads.includes(id)
    return (
      <g key={id} className={re ? 'sm-flash' : undefined}>
        <rect x={n.x - BW / 2} y={n.y - BH / 2} width={BW} height={BH} rx={7} fill={re ? '#3a2416' : '#232322'} stroke={re ? '#d95926' : reads ? '#3987e5' : '#383835'} strokeWidth={re || reads ? 1.8 : 1} />
        <text x={n.x} y={n.y + 4} fontSize={11.5} fill="#f0efec" textAnchor="middle" fontFamily="ui-monospace, monospace">{n.label}</text>
        {m.holder === id && <circle cx={n.x + BW / 2 - 8} cy={n.y - BH / 2 + 8} r={5} fill="#199e70" />}
        {m.fineGrained && id === 'header' && (
          <g className="sm-flash">
            <rect x={n.x + 38} y={n.y - 9} width={13} height={18} rx={3} fill="none" stroke="#199e70" strokeWidth={2} />
          </g>
        )}
      </g>
    )
  }
  const side = { store: 'store', signal: 'signal', server: 'server' }[m.holder as string]
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${m.title}: where the cart state lives and what re-renders`}>
      <defs>
        <marker id="sm-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0 10 5 0 10z" fill="#5fc49c" />
        </marker>
      </defs>
      {EDGES.map(([a, b]) => (
        <line key={a + b} x1={NODES[a].x} y1={NODES[a].y + BH / 2} x2={NODES[b].x} y2={NODES[b].y - BH / 2} stroke={m.props && b !== 'header' ? '#5fc49c' : m.props ? '#5fc49c' : '#383835'} strokeWidth={m.props ? 2 : 1} strokeDasharray={m.props ? '5 4' : undefined} />
      ))}
      {m.props && <text x={300} y={168} fontSize={10.5} fill="#5fc49c">props passed down</text>}
      {(Object.keys(NODES) as NodeId[]).map(box)}
      {side && (
        <g>
          <rect x={20} y={232} width={150} height={56} rx={8} fill="#13261e" stroke="#199e70" strokeDasharray={side === 'server' ? '5 4' : undefined} />
          <circle cx={36} cy={248} r={5} fill="#199e70" />
          <text x={48} y={252} fontSize={12} fontWeight={600} fill="#f0efec">{side === 'store' ? 'Store' : side === 'signal' ? 'cart signal' : 'Server + query cache'}</text>
          <text x={32} y={274} fontSize={10.5} fill="#898781">{side === 'store' ? 'outside the tree' : side === 'signal' ? 'subscribers update directly' : 'refetch after the mutation'}</text>
          <path d={`M 170 260 C 230 260, 250 ${NODES.item1.y}, ${NODES.item1.x - BW / 2 - 4} ${NODES.item1.y}`} fill="none" stroke="#5fc49c" strokeWidth={1.5} strokeDasharray="4 3" markerStart="url(#sm-arrow)" />
          <path d={`M 95 232 L ${NODES.header.x} ${NODES.header.y + BH / 2 + 4}`} fill="none" stroke="#5fc49c" strokeWidth={1.5} markerEnd="url(#sm-arrow)" />
        </g>
      )}
    </svg>
  )
}

export function StateManagement() {
  const [model, setModel] = useState<Model>('local')
  const m = MODELS[model]
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-1 rounded-lg bg-surface p-1 ring-1 ring-white/10">
        {IDS.map((id) => (
          <button key={id} aria-pressed={id === model} onClick={() => setModel(id)} className={`flex-1 rounded-md px-3 py-1.5 text-sm whitespace-nowrap transition ${id === model ? 'bg-ink text-page shadow' : 'text-ink-2 hover:bg-raised'}`}>
            {MODELS[id].title}
          </button>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
          <p className="text-sm text-ink">Click “Add” in an item: the header’s cart count must change</p>
          <ul className="mt-1 mb-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
            <li className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-[#199e70]" />where the state lives</li>
            <li className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm ring-2 ring-[#3987e5]" />reads it</li>
            <li className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-[#d95926]" />re-renders after the click</li>
          </ul>
          {/* key restarts the flash animation when the model changes */}
          <Tree key={model} model={model} />
          <p className="text-xs text-muted">
            {m.fineGrained ? 'No component re-renders: only the text node showing the count updates.' : `${m.rerender.length} of 6 components re-render.`}
          </p>
        </div>
        <div className="rounded-xl bg-surface p-5 ring-1 ring-white/10">
          <h3 className="text-lg font-semibold">{m.title}</h3>
          <p className="mt-1 text-ink-2">{m.tagline}</p>
          <p className="mt-4 text-xs text-muted">{m.code.lang}</p>
          <pre className="mt-1 overflow-x-auto rounded-md bg-page px-4 py-3 font-mono text-[12.5px] leading-relaxed text-ink">{m.code.text}</pre>
          <p className="mt-4 text-sm font-medium text-[#5fc49c]">Pick it for</p>
          <p className="mt-1 text-sm text-ink-2">{m.pick}</p>
          <p className="mt-3 text-sm font-medium text-[#e66767]">Watch out</p>
          <p className="mt-1 text-sm text-ink-2">{m.watch}</p>
        </div>
      </div>
      <div className="overflow-x-auto rounded-xl bg-surface p-4 ring-1 ring-white/10">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="text-left text-xs text-muted">
              <th className="pb-2 font-normal" />
              {IDS.map((id) => (
                <th key={id} className={`px-3 pb-2 font-medium ${id === model ? 'text-ink' : ''}`}>
                  <button onClick={() => setModel(id)} className="hover:text-ink">{MODELS[id].title}</button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {FRAMEWORKS.map((f) => (
              <tr key={f.name} className="border-t border-grid">
                <td className="py-2 pr-3 text-muted">{f.name}</td>
                {IDS.map((id) => (
                  <td key={id} className={`px-3 py-2 transition-colors ${id === model ? 'bg-raised text-ink' : 'text-ink-2'}`}>{f.a[id]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-xs text-muted">Most apps combine several: local state for UI details, a server cache for API data, and a store or signals for the little that is truly shared.</p>
      </div>
    </div>
  )
}
