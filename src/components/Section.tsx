import { useEffect, useState, type ReactNode } from 'react'
import { parseHash, slug } from '../hash.ts'
import { ErrorBoundary } from './ErrorBoundary.tsx'

export function Group({ title }: { title: string }) {
  return <p className="mt-16 pb-4 text-xs font-medium tracking-[0.2em] text-ink-2 uppercase">{title}</p>
}

export function Section({ n, title, lead, icon, children }: { n: string; title: string; lead: string; icon?: ReactNode; children: ReactNode }) {
  const id = slug(title)
  const [copied, setCopied] = useState(false)
  // Pages load lazily, so the linked section scrolls itself into view once it exists.
  useEffect(() => {
    if (parseHash().section === id) document.getElementById(id)?.scrollIntoView()
  }, [id])
  const copyLink = () => {
    history.replaceState(null, '', `#${parseHash().tab || 'home'}/${id}`)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    navigator.clipboard?.writeText(location.href).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    }, () => {})
  }
  return (
    <section id={id} className="scroll-mt-4 border-t border-grid py-14">
      <div className="mb-8 grid gap-2 md:grid-cols-[4rem_1fr]">
        <span className="font-mono text-sm text-muted">{n}</span>
        <div>
          <h2 className="group flex items-center gap-2.5 text-2xl font-semibold tracking-tight">
            {icon}{title}
            <button type="button" onClick={copyLink} aria-label={`Copy link to “${title}”`} title="Copy link" className="text-base font-normal text-muted opacity-0 transition group-hover:opacity-100 hover:text-ink focus-visible:opacity-100">
              {copied ? 'copied' : '#'}
            </button>
          </h2>
          <p className="mt-2 max-w-3xl text-ink-2">{lead}</p>
        </div>
      </div>
      <ErrorBoundary what={`“${title}”`}>{children}</ErrorBoundary>
    </section>
  )
}

// The headline and lead at the top of a tab.
export function Hero({ title, lead }: { title: ReactNode; lead: ReactNode }) {
  return (
    <>
      <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
      <p className="mt-5 max-w-2xl text-lg text-ink-2">{lead}</p>
    </>
  )
}
