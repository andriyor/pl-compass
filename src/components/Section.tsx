import type { ReactNode } from 'react'

export function Group({ title }: { title: string }) {
  return <p className="mt-16 pb-4 text-xs font-medium tracking-[0.2em] text-ink-2 uppercase">{title}</p>
}

export function Section({ n, title, lead, icon, children }: { n: string; title: string; lead: string; icon?: ReactNode; children: ReactNode }) {
  return (
    <section className="border-t border-grid py-14">
      <div className="mb-8 grid gap-2 md:grid-cols-[4rem_1fr]">
        <span className="font-mono text-sm text-muted">{n}</span>
        <div>
          <h2 className="flex items-center gap-2.5 text-2xl font-semibold tracking-tight">{icon}{title}</h2>
          <p className="mt-2 max-w-3xl text-ink-2">{lead}</p>
        </div>
      </div>
      {children}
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
