import { useState } from 'react'
import { Section } from '../components/Section.tsx'
import { StarsTimeline } from '../components/StarsTimeline.tsx'
import { markerFor, type Answers } from './recommend.ts'
import { DBS } from './databases.ts'
import { ToolIcon, type IconId } from './ToolIcon.tsx'
import { BtreeLsm } from './sections/BtreeLsm.tsx'
import { Chooser } from './sections/Chooser.tsx'
import { FitMatrix } from './sections/FitMatrix.tsx'
import { DataModels } from './sections/DataModels.tsx'
import { Landscape } from './sections/Landscape.tsx'
import { Pipeline } from './sections/Pipeline.tsx'
import { Scaling } from './sections/Scaling.tsx'
import { StorageDemo } from './sections/StorageDemo.tsx'

const CONCEPT = [
  ['Stands for', 'Online Transaction Processing', 'Online Analytical Processing'],
  ['Typical question', '“Show order #6”, “add item to cart”', '“Revenue by country per week”'],
  ['Rows per query', 'a handful', 'millions – billions'],
  ['Columns per query', 'all of them', 'a few'],
  ['Writes', 'constant small updates', 'bulk appends'],
  ['Latency goal', 'milliseconds', 'seconds is fine'],
  ['Storage layout', 'row by row', 'column by column, compressed'],
  ['Here', 'SQLite, PostgreSQL, MySQL', 'ClickHouse, DuckDB (+ Cube on top)'],
]

// Vault note ids that differ from the icon ids.
const ICON_ID: Record<string, string> = { timescaledb: 'timescale', 'mysql-maria': 'mysql' }
const dbIcon = (id: string, x: number, y: number) => {
  // ToolIcon draws nothing for an id it has no logo for.
  return <ToolIcon id={(ICON_ID[id] ?? id) as IconId} size={12} x={x} y={y} className="pointer-events-none" />
}

export function DatabasesPage() {
  const [answers, setAnswers] = useState<Answers>({
    workload: 'transactions',
    timeseries: 'no',
    deployment: 'server',
    writers: 'many',
    size: 1,
    consumers: 'app',
  })

  const [star, setStar] = useState('postgres')

  return (
    <>
      <Section n="01" title="Two kinds of work" lead="Every database is tuned for one shape of query. Pick the shape first; the tool follows.">
        <div className="overflow-hidden rounded-xl ring-1 ring-white/10">
          <table className="w-full text-sm">
            <thead className="bg-surface">
              <tr>
                <th className="p-3 text-left font-normal text-muted" />
                <th className="p-3 text-left font-semibold text-pg">OLTP</th>
                <th className="p-3 text-left font-semibold text-ch">OLAP</th>
              </tr>
            </thead>
            <tbody>
              {CONCEPT.map(([k, a, b]) => (
                <tr key={k} className="border-t border-grid">
                  <td className="p-3 text-muted">{k}</td>
                  <td className="p-3 text-ink-2">{a}</td>
                  <td className="p-3 text-ink-2">{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section
        n="02"
        title="Why the storage layout decides it"
        lead="Disks read whole pages. Store rows together and one order is one page; store columns together and one metric across all orders is one page. Switch the query and count the pages."
      >
        <StorageDemo />
      </Section>

      <Section n="03" title="B-tree or LSM tree" lead="Under the SQL, a storage engine decides how keys land on disk. B-trees keep pages sorted and update them in place; LSM trees buffer writes in memory and merge files later. One favours reads, the other writes.">
        <BtreeLsm />
      </Section>

      <Section n="04" title="The map" lead="Workload left to right, scale bottom to top. Cube is drawn above the map because it is not a database — it is a layer that reads from them. Kafka is not on it at all: you stream through it, you don’t query it (see 06).">
        <Landscape marker={markerFor(answers)} />
      </Section>

      <Section n="05" title="Which one for my project?" lead="Answer six questions. The “you” dot on the map above moves with your answers.">
        <Chooser answers={answers} onChange={setAnswers} />
      </Section>

      <Section n="06" title="How they fit together" lead="They are not rivals. A typical product uses several, each doing the job it is shaped for. Switch on Kafka to see the conveyor belt between them: it moves data, it doesn’t answer queries.">
        <Pipeline />
        <p className="mt-2 text-xs text-muted">Kafka next to RabbitMQ, NATS and the other queues, with partitions and replicas: <a href="#queues" className="text-ink-2 underline hover:text-ink">Queues</a>.</p>
      </Section>

      <Section n="07" title="Cheat sheet" lead="Common scenarios and how well each tool fits.">
        <FitMatrix />
      </Section>

      <Section n="08" title="When one server isn’t enough" lead="Three different tools that get confused: replicas copy the data, partitioning splits a table on one server, sharding splits data across servers. Most apps need only the first, and only later.">
        <Scaling />
      </Section>

      <Section n="09" title="Beyond tables and columns" lead="Everything above stores rows or columns. Other databases pick a different shape for the data, each tuned for one kind of question. Here is the same tiny shop stored eight ways.">
        <DataModels />
      </Section>

      <Section n="10" title="Age and attention" lead="When each database first shipped against the stars on its repo, for the databases this page covers. Search and analytical databases gathered stars fastest.">
        <StarsTimeline items={DBS} selected={star} onPick={setStar} maxLabels={18} icon={dbIcon} />
        <p className="mt-2 text-xs text-muted">SQLite, PostgreSQL and MySQL predate GitHub; their repos are read-only mirrors, so their stars undercount them.</p>
      </Section>
    </>
  )
}

