import { ImportForms } from '../components/ImportForms.tsx'
import { Section } from '../components/Section.tsx'
import { COLUMNS, COMPARE, CONTRACTS, PICKS, STYLES } from './styles.ts'

const title = (id: string) => STYLES.find((s) => s.id === id)!.title

function Compare() {
  return (
    <div className="overflow-x-auto rounded-xl bg-surface ring-1 ring-white/10">
      <table className="w-full text-left text-sm">
        <thead className="text-xs text-muted">
          <tr className="border-b border-grid">
            <th scope="col" className="px-4 py-3 font-medium" />
            {COLUMNS.map((c) => <th key={c} scope="col" className="px-4 py-3 font-medium whitespace-nowrap">{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {STYLES.map((s) => (
            <tr key={s.id} className="border-b border-grid last:border-0">
              <th scope="row" className="px-4 py-3 align-top font-medium whitespace-nowrap text-ink">{s.title}</th>
              {COLUMNS.map((c) => <td key={c} className="px-4 py-3 align-top text-ink-2">{COMPARE[s.id][c]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Picks() {
  return (
    <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {PICKS.map((p) => (
        <li key={p.when} className="rounded-lg bg-surface p-4 ring-1 ring-white/10">
          <p className="text-sm text-ink">{p.when}</p>
          <p className="mt-2 font-mono text-sm text-gc">{p.use.map(title).join(', or ')}</p>
          <p className="mt-1.5 text-sm text-ink-2">{p.why}</p>
        </li>
      ))}
    </ul>
  )
}

export function ApiStylesPage() {
  return (
    <>
      <Section n="01" title="Each style, defined and called" lead="What the server declares on the left, what a call looks like on the right, and when each one earns its place.">
        <ImportForms forms={STYLES} />
      </Section>
      <Section n="02" title="Side by side" lead="How each style travels, what it promises, and where it can be called from. Streams: whether data can keep flowing after the first reply.">
        <Compare />
      </Section>
      <Section n="03" title="Which one for my project?" lead="Most systems use more than one: REST or GraphQL for clients, gRPC between services, webhooks from partners, SSE or WebSocket for live updates.">
        <Picks />
      </Section>
      <Section n="04" title="Where the OpenAPI spec comes from" lead="Written by hand, checked against the running server, or generated from the code. Generated can't drift, so start there on a new API; on an existing hand-written one, adding a check is usually worth more than a rewrite.">
        <ImportForms forms={CONTRACTS} />
      </Section>
    </>
  )
}
