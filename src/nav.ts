import { AppWindow, Braces, CodeXml, Database, FileCode2, FolderOpen, Laptop, ListChecks, Send, Server, SquareTerminal, type LucideIcon } from 'lucide-react'

// The site is a tree: purpose (Dev, Productivity, My setup), then area, then language, then pages.
// Every level is a row of tabs, no menus: the rows below appear for the branch you're in.
// To add a language (Python), add a node next to JavaScript under Languages.
// `level` names what the row of children chooses (Area, Language, Topic, Page).
// `icon` only on the top two rows (purpose, area): deeper tabs are too specific for a generic icon.
export type Node = { label: string; tab?: string; level?: string; icon?: LucideIcon; children?: Node[] }

export const TREE: Node[] = [
  {
    label: 'Dev', icon: CodeXml,
    level: 'Area',
    children: [
      {
        label: 'Languages', icon: Braces,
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
        label: 'Back end', icon: Server,
        level: 'Page',
        children: [
          { label: 'Frameworks', tab: 'frameworks' },
          { label: 'ORMs', tab: 'orms' },
        ],
      },
      { label: 'Databases', tab: 'databases', icon: Database },
      { label: 'GUI', tab: 'gui', icon: AppWindow },
      { label: 'Editors', tab: 'editors', icon: FileCode2 },
      { label: 'Terminals', tab: 'terminals', icon: SquareTerminal },
      { label: 'API clients', tab: 'api-clients', icon: Send },
      { label: 'File managers', tab: 'file-managers', icon: FolderOpen },
    ],
  },
  { label: 'Productivity', tab: 'productivity', icon: ListChecks },
  {
    label: 'My setup', icon: Laptop,
    level: 'Page',
    children: [
      { label: 'Mac', tab: 'setup' },
      { label: 'Obsidian', tab: 'setup-obsidian' },
      { label: 'Home lab', tab: 'setup-homelab' },
      { label: 'Music', tab: 'setup-music' },
      { label: 'iOS', tab: 'setup-ios' },
    ],
  },
]
