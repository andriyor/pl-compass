import type { ReactNode } from 'react'
import { BrandIcon } from './BrandIcon.tsx'

export type Pick = { selected: string; onPick: (id: string) => void }

// A hover-to-pick chip used by every tab; `icon` is the logo key when it differs from the id (`ed-zed`, `tm-rex`).
export function Chip({ id, name, icon = id, small, children, selected, onPick }: Pick & { id: string; name: string; icon?: string; small?: boolean; children?: ReactNode }) {
  const on = id === selected
  return (
    <button
      onMouseEnter={() => onPick(id)}
      onFocus={() => onPick(id)}
      onClick={() => onPick(id)}
      className={`inline-flex items-center gap-1.5 rounded-full py-1 pr-2.5 pl-2 transition ${small ? 'text-[11px]' : 'text-xs'} ${on ? 'bg-surface text-ink ring-2 ring-ink' : 'bg-surface/80 text-ink-2 ring-1 ring-white/10 hover:text-ink'}`}
    >
      <BrandIcon id={icon} name={name} size={16} />
      {name}
      {children}
    </button>
  )
}

// Every panel sits in one grid cell and only the selected one shows, so the cell keeps the tallest panel's height and hovering never moves the page.
export const DetailStack = ({ ids, selected, children }: { ids: string[]; selected: string; children: (id: string) => ReactNode }) => (
  <div className="grid lg:sticky lg:top-6 lg:self-start" aria-live="polite">
    {ids.map((id) => (
      <div key={id} className={`[grid-area:1/1] ${id === selected ? '' : 'invisible'}`} aria-hidden={id !== selected}>
        {children(id)}
      </div>
    ))}
  </div>
)
