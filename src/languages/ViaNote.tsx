import type { FitNote } from './languages.ts'

// "via" followed by framework pills, then the caveat in muted text.
export function ViaNote({ note, className = '' }: { note: FitNote; className?: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-1.5 text-xs ${className}`}>
      <span className="text-muted">via</span>
      {note.via.map((v) => (
        <span key={v} className="rounded-full bg-raised px-2 py-0.5 text-ink-2 ring-1 ring-white/10">
          {v}
        </span>
      ))}
      {note.detail && <span className="basis-full text-muted">{note.detail}</span>}
    </div>
  )
}
