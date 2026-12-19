import { Activity, Zap, AppWindow, Bot, Globe, Braces, CodeXml, Command, Database, FileCode2, FolderOpen, HouseWifi, Laptop, Wallet, ListChecks, Music, Send, Server, Smartphone, SquareTerminal } from 'lucide-react'
import { Cpu, FileInput, FlaskConical, Hammer, Languages, Layers, Network, Package, PanelsTopLeft, ShieldCheck, TableProperties, WandSparkles, Workflow } from 'lucide-react'
import { createElement, type ComponentType } from 'react'
import { siObsidian } from 'simple-icons'
import { LangIcon } from './components/LangIcon.tsx'

// Lucide has no Obsidian, so its own logo, filled in the text colour like the outline icons around it.
const ObsidianIcon = ({ size, className }: { size?: number; className?: string }) =>
  createElement('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'currentColor', className, 'aria-hidden': true }, createElement('path', { d: siObsidian.path }))
// Languages keep their coloured logos, as on the home page.
const JsIcon = (p: { size?: number; className?: string }) => createElement(LangIcon, { id: 'js', ...p })
const PythonIcon = (p: { size?: number; className?: string }) => createElement(LangIcon, { id: 'python', ...p })

// The site is a tree: purpose (Dev, Productivity, My setup), then area, then language, then pages.
// Every level is a row of tabs, no menus: the rows below appear for the branch you're in.
// To add a language (Python), add a node next to JavaScript under Languages.
// `level` names what the row of children chooses (Area, Language, Topic, Page).
export type Node = { label: string; tab?: string; level?: string; icon?: ComponentType<{ size?: number; className?: string }>; children?: Node[] }

export const TREE: Node[] = [
  {
    label: 'Dev', icon: CodeXml,
    level: 'Area',
    children: [
      {
        label: 'Languages', icon: Braces,
        level: 'Language',
        children: [
          { label: 'All languages', tab: 'languages', icon: Languages },
          {
            label: 'JavaScript', icon: JsIcon,
            level: 'Topic',
            children: [
              { label: 'Front-end', tab: 'frontend', icon: PanelsTopLeft },
              { label: 'Runtimes', tab: 'runtimes', icon: Cpu },
              { label: 'Modules', tab: 'js-modules', icon: FileInput },
              { label: 'Package managers', tab: 'packages', icon: Package },
              { label: 'Build', tab: 'build', icon: Hammer },
              { label: 'Lint & format', tab: 'quality', icon: WandSparkles },
              { label: 'Testing', tab: 'testing', icon: FlaskConical },
            ],
          },
          {
            label: 'Python', icon: PythonIcon,
            level: 'Topic',
            children: [
              { label: 'Packaging', tab: 'py-packaging', icon: Package },
              { label: 'Imports', tab: 'py-imports', icon: FileInput },
              { label: 'Lint & format', tab: 'py-quality', icon: WandSparkles },
              { label: 'Type checkers', tab: 'py-types', icon: ShieldCheck },
            ],
          },
        ],
      },
      {
        label: 'Back end', icon: Server,
        level: 'Page',
        children: [
          { label: 'Frameworks', tab: 'frameworks', icon: Layers },
          { label: 'ORMs', tab: 'orms', icon: TableProperties },
          { label: 'API styles', tab: 'api-styles', icon: Network },
          { label: 'Queues', tab: 'queues', icon: Workflow },
          { label: 'Observability', tab: 'observability', icon: Activity },
          { label: 'Serverless', tab: 'serverless', icon: Zap },
        ],
      },
      { label: 'Databases', tab: 'databases', icon: Database },
      { label: 'GUI', tab: 'gui', icon: AppWindow },
      { label: 'Editors', tab: 'editors', icon: FileCode2 },
      { label: 'Terminals', tab: 'terminals', icon: SquareTerminal },
      { label: 'Browsers', tab: 'browsers', icon: Globe },
      { label: 'Agent CLIs', tab: 'agent-clis', icon: Bot },
      { label: 'API clients', tab: 'api-clients', icon: Send },
      { label: 'File managers', tab: 'file-managers', icon: FolderOpen },
    ],
  },
  { label: 'Productivity', tab: 'productivity', icon: ListChecks },
  {
    label: 'My setup', icon: Laptop,
    level: 'Page',
    children: [
      { label: 'Mac', tab: 'setup', icon: Command },
      { label: 'Obsidian', tab: 'setup-obsidian', icon: ObsidianIcon },
      { label: 'Home lab', tab: 'setup-homelab', icon: HouseWifi },
      { label: 'Music', tab: 'setup-music', icon: Music },
      // Room (#setup-room) is left out of the menus on purpose: hidden, reachable only by its link.
      { label: 'iOS', tab: 'setup-ios', icon: Smartphone },
      { label: 'Finance', tab: 'setup-finance', icon: Wallet },
    ],
  },
]
