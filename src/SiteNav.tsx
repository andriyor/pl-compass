// The site is a tree: purpose (Dev, Productivity, My setup), then area, then language, then pages.
// Every level is a row of tabs, no menus: the rows below appear for the branch you're in.
// To add a language (Python), add a node next to JavaScript under Languages.
// `level` names what the row of children chooses (Area, Language, Topic, Page).
type Node = { label: string; tab?: string; level?: string; children?: Node[] }

const TREE: Node[] = [
  {
    label: 'Dev',
    level: 'Area',
    children: [
      {
        label: 'Languages',
        level: 'Language',
        children: [
          { label: 'All languages', tab: 'languages' },
          {
            label: 'JavaScript',
            level: 'Topic',
            children: [
              { label: 'Front-end', tab: 'frontend' },
              { label: 'Runtimes', tab: 'runtimes' },
              { label: 'Package managers', tab: 'packages' },
              { label: 'Build', tab: 'build' },
              { label: 'Lint & format', tab: 'quality' },
              { label: 'Testing', tab: 'testing' },
            ],
          },
          {
            label: 'Python',
            level: 'Topic',
            children: [
              { label: 'Packaging', tab: 'py-packaging' },
              { label: 'Lint & format', tab: 'py-quality' },
              { label: 'Type checkers', tab: 'py-types' },
            ],
          },
        ],
      },
      {
        label: 'Back end',
        level: 'Page',
        children: [
          { label: 'Frameworks', tab: 'frameworks' },
          { label: 'ORMs', tab: 'orms' },
        ],
      },
      { label: 'Databases', tab: 'databases' },
      { label: 'GUI', tab: 'gui' },
      { label: 'Editors', tab: 'editors' },
      { label: 'Terminals', tab: 'terminals' },
    ],
  },
  { label: 'Productivity', tab: 'productivity' },
  {
    label: 'My setup',
    level: 'Page',
    children: [
      { label: 'Mac', tab: 'setup' },
      { label: 'Obsidian', tab: 'setup-obsidian' },
      { label: 'Home lab', tab: 'setup-homelab' },
    ],
  },
]

const firstTab = (n: Node): string => n.tab ?? firstTab(n.children![0])
// Nodes from the root down to the node holding `tab`.
function pathTo(nodes: Node[], tab: string): Node[] {
  for (const n of nodes) {
    if (n.tab === tab) return [n]
    if (n.children) {
      const p = pathTo(n.children, tab)
      if (p.length) return [n, ...p]
    }
  }
  return []
}

type Props = { tab: string; go: (tab: string) => void }

// Level 1, next to the site name: what the tool is for.
export function SiteNav({ tab, go }: Props) {
  const path = pathTo(TREE, tab)
  return (
    <nav className="flex gap-1 rounded-lg bg-surface p-1 ring-1 ring-white/10" aria-label="Purpose">
      {TREE.map((n) => {
        const on = path[0] === n
        return (
          <button key={n.label} aria-current={on ? 'page' : undefined} onClick={() => go(firstTab(n))} className={`rounded-md px-3 py-1 text-sm transition ${on ? 'bg-ink text-page' : 'text-ink-2 hover:bg-raised'}`}>
            {n.label}
          </button>
        )
      })}
    </nav>
  )
}

// Levels 2 and deeper as one panel: a row per level, each labelled with what it chooses.
export function SubNav({ tab, go }: Props) {
  const path = pathTo(TREE, tab)
  const rows: { parent: Node; on: Node | undefined }[] = []
  for (let d = 0; d < path.length && path[d].children; d++) rows.push({ parent: path[d], on: path[d + 1] })
  if (!rows.length) return null
  return (
    <div className="mt-4 mb-6 divide-y divide-grid rounded-xl bg-surface ring-1 ring-white/10">
      {rows.map(({ parent, on }) => (
        <nav key={parent.label} className="grid gap-x-4 gap-y-1 px-4 py-2 sm:grid-cols-[6rem_1fr] sm:items-center" aria-label={`${parent.label}: ${parent.level}`}>
          <span className="pt-1 text-[11px] font-medium tracking-[0.14em] text-muted uppercase sm:pt-0">{parent.level}</span>
          <div className="-mx-1 flex flex-wrap">
            {parent.children!.map((n) => {
              const active = n === on
              return (
                <button
                  key={n.label}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => go(firstTab(n))}
                  className={`relative px-2.5 py-1.5 text-sm font-normal normal-case tracking-normal transition ${active ? 'text-ink' : 'text-ink-2 hover:text-ink'}`}
                >
                  <span className={active ? 'font-semibold' : ''}>{n.label}</span>
                  {n.children && <span className="ml-1 text-[11px] text-muted tabular-nums">{n.children.length}</span>}
                  <span className={`absolute inset-x-2.5 bottom-0 h-0.5 rounded-full transition ${active ? 'bg-ink' : 'bg-transparent'}`} aria-hidden />
                </button>
              )
            })}
          </div>
        </nav>
      ))}
    </div>
  )
}
