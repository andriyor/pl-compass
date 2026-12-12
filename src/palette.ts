import type { Node } from './nav.ts'

// Every page as one flat list for the ⌘K palette: its label plus the branch it sits in.
export type Leaf = { tab: string; label: string; trail: string; icon?: Node['icon'] }
export const flatten = (nodes: Node[], trail: string[] = []): Leaf[] =>
  nodes.flatMap((n) => (n.tab ? [{ tab: n.tab, label: n.label, trail: trail.join(' › '), icon: n.icon }] : flatten(n.children ?? [], [...trail, n.label])))
// Every word of the query must appear in the label or its branch ("py lint" finds Python › Lint & format).
export const matchTabs = (leaves: Leaf[], q: string) => {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean)
  return leaves.filter((l) => words.every((w) => `${l.trail} ${l.label}`.toLowerCase().includes(w)))
}
