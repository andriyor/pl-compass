import { useEffect, useRef, useState } from 'react'
import { TREE } from './nav.ts'
import { flatten, matchTabs } from './palette.ts'

const LEAVES = flatten(TREE)

// ⌘K / Ctrl+K: type to jump to any page. A native <dialog> gives focus trapping, Esc and the backdrop for free.
export function CommandPalette({ go }: { go: (tab: string) => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [q, setQ] = useState('')
  const [i, setI] = useState(0)
  const hits = matchTabs(LEAVES, q)
  const open = () => {
    setQ('')
    setI(0)
    ref.current?.showModal()
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (ref.current?.open) ref.current.close()
        else open()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  const pick = (tab: string) => {
    ref.current?.close()
    go(tab)
  }
  return (
    <>
      <button onClick={open} className="flex items-center gap-1.5 rounded-md px-2 py-1 ring-1 ring-white/10 hover:text-ink" aria-label="Jump to a page (⌘K)">
        Jump to <kbd className="font-sans text-[11px] text-muted">⌘K</kbd>
      </button>
      <dialog
        ref={ref}
        // Click on the backdrop (the dialog element itself, outside the panel) closes it.
        onClick={(e) => e.target === ref.current && ref.current.close()}
        className="mx-auto mt-[15vh] w-[min(32rem,calc(100vw-2rem))] rounded-xl bg-surface p-0 text-ink ring-1 ring-white/10 backdrop:bg-black/60"
      >
        <input
          autoFocus
          value={q}
          onChange={(e) => {
            setQ(e.target.value)
            setI(0)
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault()
              const d = e.key === 'ArrowDown' ? 1 : -1
              setI((i + d + hits.length) % Math.max(hits.length, 1))
            }
            if (e.key === 'Enter' && hits[i]) pick(hits[i].tab)
          }}
          placeholder="Jump to a page…"
          aria-label="Page name"
          aria-controls="palette-list"
          aria-activedescendant={hits[i] ? `palette-${hits[i].tab}` : undefined}
          role="combobox"
          aria-expanded
          className="w-full border-b border-grid bg-transparent px-4 py-3 text-sm outline-none placeholder:text-muted"
        />
        <ul id="palette-list" role="listbox" className="max-h-80 overflow-y-auto p-1">
          {hits.map((l, n) => (
            <li
              key={l.tab}
              id={`palette-${l.tab}`}
              role="option"
              aria-selected={n === i}
              onMouseMove={() => setI(n)}
              onClick={() => pick(l.tab)}
              className={`flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm ${n === i ? 'bg-raised' : ''}`}
            >
              {l.icon && <l.icon size={14} aria-hidden />}
              {l.label}
              {l.trail && <span className="ml-auto text-xs text-muted">{l.trail}</span>}
            </li>
          ))}
          {!hits.length && <li className="px-3 py-2 text-sm text-muted">No page matches “{q}”</li>}
        </ul>
      </dialog>
    </>
  )
}
