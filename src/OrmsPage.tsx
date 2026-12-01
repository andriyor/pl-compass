import { useState } from 'react'
import { FW } from './frameworks.ts'
import { BrandIcon } from './BrandIcon.tsx'

// The Go ORM "Bun" shares its id with the Bun runtime in the logo map, so it gets its own key.
const iconId = (id: string) => (id === 'bun' ? 'bun-orm' : id)
import { LANGS } from './languages.ts'
import { ABSTRACTION, DBS, ORM, ORM_GROUPS, PART_OF, SAFETY, abstraction, databases, safety, usedBy } from './orms.ts'
import { Section } from './Section.tsx'
import { StarsTimeline } from './StarsTimeline.tsx'

const ALL = 'All'
const mark = (v: string) => (v.startsWith('+-') ? '◐' : v.startsWith('+') ? '✓' : '–')
const tone = (v: string) => (v.startsWith('+-') ? 'text-ink-2' : v.startsWith('+') ? 'text-[#5fc49c]' : 'text-muted')
const clean = (v: string) => v.replace(/^[+-]+\s*/, '')

function Chip({ id, selected, onPick }: { id: string; selected: string; onPick: (id: string) => void }) {
  const o = ORM[id]
  const on = id === selected
  return (
    <button
      onMouseEnter={() => onPick(id)}
      onFocus={() => onPick(id)}
      onClick={() => onPick(id)}
      className={`inline-flex items-center gap-1.5 rounded-full py-1 pr-2.5 pl-2 text-xs transition ${on ? 'bg-surface text-ink ring-2 ring-ink' : 'bg-surface/80 text-ink-2 ring-1 ring-white/10 hover:text-ink'}`}
    >
      <BrandIcon id={iconId(o.id)} name={o.name} size={12} />
      {o.name}
    </button>
  )
}

function Detail({ id, onFrameworks }: { id: string; onFrameworks: (lang: string) => void }) {
  const o = ORM[id]
  const { dbs, other } = databases(o)
  const users = usedBy(o)
  const owner = PART_OF[id]
  return (
    <aside className="rounded-xl bg-surface p-5 ring-1 ring-white/10 lg:sticky lg:top-6 lg:self-start" aria-live="polite">
      <div className="flex items-center gap-2">
        <BrandIcon id={iconId(o.id)} name={o.name} size={22} />
        <h3 className="text-lg font-semibold">{o.name}</h3>
        <span className="ml-auto font-mono text-sm text-muted">{o.year}</span>
      </div>
      <p className="mt-1 text-xs uppercase tracking-wide text-muted">
        {LANGS[o.lang].name} · {o.kind} · {o.pattern}
      </p>
      <p className="mt-4 text-ink-2">{o.verdict}</p>
      <dl className="mt-5 grid grid-cols-[6.5rem_1fr] gap-x-3 gap-y-1.5 text-sm">
        {([['Async', o.features.async], ['Types', o.features.typings], ['Migrations', o.features.migrations], ['PostGIS', o.features.postgis]] as const).map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-muted">{k}</dt>
            <dd className={tone(v)}>
              <span className="mr-1.5 inline-block w-3 text-center">{mark(v)}</span>
              {clean(v) || (v.startsWith('+') ? 'built in' : 'not included')}
            </dd>
          </div>
        ))}
        <dt className="text-muted">Databases</dt>
        <dd className="text-ink-2">{[...dbs, ...other].join(', ')}</dd>
      </dl>
      {(owner || users.length > 0) && (
        <div className="mt-5 text-sm">
          <p className="text-muted">{owner ? 'Part of' : 'Named by frameworks'}</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {(owner ? [owner] : users).map((fid) => (
              <button key={fid} onClick={() => onFrameworks(FW[fid].lang)} className="inline-flex items-center gap-1.5 rounded-full bg-raised py-1 pr-2.5 pl-2 text-xs text-ink-2 ring-1 ring-white/10 hover:text-ink">
                <BrandIcon id={fid} name={FW[fid].name} size={12} />
                {FW[fid].name} →
              </button>
            ))}
          </div>
        </div>
      )}
      <p className="mt-5 text-sm text-ink-2">
        {o.stars.toLocaleString('en')} stars · last push {o.lastPush}
      </p>
      <a href={o.repo} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm text-ink-2 underline decoration-axis underline-offset-2 hover:decoration-ink-2">
        {o.repo.replace('https://', '')}
      </a>
    </aside>
  )
}

export function OrmsPage({ group, onGroup, onFrameworks }: { group: string; onGroup: (g: string) => void; onFrameworks: (lang: string) => void }) {
  const known = group === ALL || ORM_GROUPS.some((g) => g.title === group)
  const groups = ORM_GROUPS.filter((g) => !known || group === ALL || g.title === group)
  const visible = groups.flatMap((g) => g.ids).sort((a, b) => ORM[b].stars - ORM[a].stars)
  const [picked, setPicked] = useState(visible[0])
  const selected = visible.includes(picked) ? picked : visible[0]
  const byCol = (fn: (id: string) => number, n: number) => visible.filter((id) => fn(id) === n)

  return (
    <>
      <div className="flex flex-wrap gap-1 rounded-lg bg-surface p-1 ring-1 ring-white/10">
        {[ALL, ...ORM_GROUPS.map((g) => g.title)].map((t) => (
          <button key={t} aria-pressed={t === group} onClick={() => onGroup(t)} className={`rounded-md px-3 py-1.5 text-sm whitespace-nowrap transition ${t === group ? 'bg-ink text-page shadow' : 'text-ink-2 hover:bg-raised'}`}>
            {t}
            {t !== ALL && <span className="ml-1.5 text-xs opacity-60">{ORM_GROUPS.find((g) => g.title === t)!.ids.length}</span>}
          </button>
        ))}
      </div>
      {!known && <p className="mt-3 text-sm text-muted">No ORMs for {group} in the vault yet, so all of them are shown.</p>}

      <Section n="01" title="How much SQL you write" lead="ORMs differ most in how far they keep you from SQL: from models that save themselves to tools where you write the SQL and they check it. Further right means more control and less magic.">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div className="grid gap-2 sm:grid-cols-5">
            {ABSTRACTION.map((col, i) => (
              <div key={col.title} className="rounded-lg p-3 ring-1 ring-white/5" style={{ background: `rgba(57, 135, 229, ${0.05 + i * 0.05})` }}>
                <p className="text-sm font-medium text-ink">{col.title}</p>
                <p className="text-xs text-muted">{col.sub}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {byCol((id) => abstraction(ORM[id]), i).map((id) => <Chip key={id} id={id} selected={selected} onPick={setPicked} />)}
                </div>
              </div>
            ))}
          </div>
          <Detail id={selected} onFrameworks={onFrameworks} />
        </div>
      </Section>

      <Section n="02" title="How much the types protect you" lead="From types that are missing or too loose to catch a typo, up to queries checked against the database schema before the program runs.">
        <div className="space-y-2 rounded-xl bg-surface p-4 ring-1 ring-white/10">
          {[...SAFETY].map((step, i) => ({ step, i })).reverse().map(({ step, i }) => (
            <div key={step.title} className="flex items-stretch gap-3" style={{ marginLeft: `${i * 6}%` }}>
              <div className="w-44 shrink-0 rounded-lg px-3 py-2" style={{ background: `rgba(25, 158, 112, ${0.06 + i * 0.07})` }}>
                <p className="text-sm font-medium text-ink">{step.title}</p>
                <p className="text-xs text-muted">{step.sub}</p>
              </div>
              <div className="flex flex-1 flex-wrap content-center gap-1.5">
                {byCol((id) => safety(ORM[id]), i).map((id) => <Chip key={id} id={id} selected={selected} onPick={setPicked} />)}
                {byCol((id) => safety(ORM[id]), i).length === 0 && <span className="text-xs text-muted">none in this filter</span>}
              </div>
            </div>
          ))}
          <p className="pt-2 text-xs text-muted">↑ safer. Step one up the ladder and a typo in a column name moves from a runtime error to a red squiggle.</p>
        </div>
      </Section>

      <Section n="03" title="Which databases" lead="Supported databases, built in or through an official driver, and PostGIS for geographic data.">
        <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-separate border-spacing-[2px] text-sm">
              <thead>
                <tr>
                  <th className="text-left align-bottom font-normal text-muted">ORM</th>
                  {[...DBS, 'PostGIS'].map((d) => (
                    <th key={d} className="w-24 pb-2 text-center align-bottom text-xs font-medium text-muted">{d}</th>
                  ))}
                </tr>
              </thead>
              {groups.map((g) => (
                <tbody key={g.title}>
                  <tr>
                    <td colSpan={DBS.length + 2} className="pt-4 pb-1 text-xs font-medium tracking-wide text-muted uppercase">{g.title}</td>
                  </tr>
                  {g.ids
                    .map((id) => ORM[id])
                    .sort((a, b) => b.stars - a.stars)
                    .map((o) => {
                      const { dbs } = databases(o)
                      const on = o.id === selected
                      const pg = o.features.postgis
                      return (
                        <tr key={o.id} tabIndex={0} onMouseEnter={() => setPicked(o.id)} onFocus={() => setPicked(o.id)} className="cursor-pointer">
                          <td className={`py-1 pr-3 whitespace-nowrap ${on ? 'text-ink' : 'text-ink-2'}`}>
                            <span className="flex items-center gap-2">
                              <BrandIcon id={iconId(o.id)} name={o.name} size={14} />
                              {o.name}
                            </span>
                          </td>
                          {DBS.map((d) => (
                            <td key={d} className="p-0">
                              <div className="rounded-[4px] py-1 text-center text-xs font-medium" style={{ background: dbs.has(d) ? '#86b6ef' : '#232322', color: dbs.has(d) ? '#0b0b0b' : '#898781', filter: on ? 'none' : 'brightness(0.8)' }}>
                                {dbs.has(d) ? '✓' : '–'}
                              </div>
                            </td>
                          ))}
                          <td className="p-0">
                            <div title={clean(pg)} className="rounded-[4px] py-1 text-center text-xs font-medium" style={{ background: pg.startsWith('+-') ? '#184f95' : pg.startsWith('+') ? '#86b6ef' : '#232322', color: pg.startsWith('+') && !pg.startsWith('+-') ? '#0b0b0b' : pg.startsWith('+-') ? '#f0efec' : '#898781', filter: on ? 'none' : 'brightness(0.8)' }}>
                              {mark(pg)}
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                </tbody>
              ))}
            </table>
          </div>
          <p className="mt-3 text-xs text-muted">MySQL includes MariaDB. Other databases (CockroachDB, Cosmos DB, Gremlin…) are listed in the detail panel. PostGIS “–” often names a community extension; hover for it.</p>
        </div>
      </Section>

      <Section n="04" title="Age and attention" lead="When each ORM first shipped against the stars on its repo. The TypeScript newcomers (Prisma 2019, Drizzle 2021) caught up with veterans in a few years.">
        <StarsTimeline items={visible.map((id) => ORM[id])} selected={selected} onPick={setPicked} icon={(id, x, y) => <BrandIcon id={iconId(id)} name={ORM[id].name} size={12} x={x} y={y} />} />
        <p className="mt-2 text-xs text-muted">Django ORM shares Django’s repo, so its stars are Django’s.</p>
      </Section>
    </>
  )
}

