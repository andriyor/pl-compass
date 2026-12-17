import { useState } from 'react'
import { BrandIcon } from '../../components/BrandIcon.tsx'
import { DetailStack, FitList, Questions, type Question } from '../../components/Picker.tsx'
import { KIND_LABEL, QUEUES } from '../queues.ts'
import { recommend, type Answers, type Scored } from '../recommend.ts'

const QUESTIONS: Question<Answers>[] = [
  { key: 'job', label: 'What do you need it for?', wide: true, options: [['jobs', 'Background jobs (emails, image resizing)'], ['events', 'Events between services'], ['stream', 'A stream to replay (analytics, CDC)'], ['iot', 'Devices and sensors'], ['realtime', 'Live messages between services']] },
  { key: 'loss', label: 'If a message goes missing…', options: [['fine', 'That’s fine'], ['no-loss', 'Not OK; repeats are fine'], ['no-repeat', 'Not OK, and no repeats']] },
  { key: 'hosting', label: 'Who runs it?', options: [['managed', 'A cloud service'], ['self', 'Us, on our servers'], ['none', 'No new server, please']] },
  { key: 'stack', label: 'Your app is written in', options: [['node', 'Node.js'], ['python', 'Python'], ['other', 'Something else']] },
]

function Detail({ s }: { s: Scored }) {
  const { q } = s
  return (
    <div className="rounded-xl bg-surface p-5 ring-1 ring-white/10">
      <div className="flex items-center gap-3">
        <BrandIcon id={`mq-${q.id}`} name={q.name} size={32} />
        <div>
          <p className="text-lg font-semibold text-ink">{q.name}</p>
          <p className="text-xs text-muted">{KIND_LABEL[q.kind]}</p>
        </div>
      </div>
      <p className="mt-3 text-sm text-ink-2">{q.verdict}</p>
      <ul className="mt-4 space-y-1 text-sm">
        {s.why.map((w) => (
          <li key={w} className={w.startsWith('+') ? 'text-ink-2' : 'text-muted'}>
            <span className={`mr-1.5 font-mono ${w.startsWith('+') ? 'text-own' : 'text-ch'}`}>{w[0]}</span>{w.slice(2)}
          </li>
        ))}
        {!s.why.length && <li className="text-muted">Nothing in your answers speaks for or against it.</li>}
      </ul>
      <dl className="mt-4 grid grid-cols-[6rem_1fr] gap-x-3 gap-y-1.5 text-xs">
        {[['Delivery', q.delivery], ['Replay', q.replay], ['Protocol', q.protocol]].map(([k, v]) => (
          <div key={k} className="contents"><dt className="text-muted">{k}</dt><dd className="text-ink-2">{v}</dd></div>
        ))}
      </dl>
      <div className="mt-4 flex gap-4 text-xs">
        {q.repo && <a href={q.repo} target="_blank" rel="noopener noreferrer" className="text-ink-2 underline decoration-axis underline-offset-2 hover:text-ink">GitHub</a>}
        {q.site && <a href={q.site} target="_blank" rel="noopener noreferrer" className="text-ink-2 underline decoration-axis underline-offset-2 hover:text-ink">Website</a>}
      </div>
    </div>
  )
}

export function Chooser() {
  const [answers, setAnswers] = useState<Answers>({ job: 'jobs', loss: 'no-loss', hosting: 'none', stack: 'node' })
  const results = recommend(answers)
  const [selected, setSelected] = useState<string | null>(null)
  // Until a tool is picked, the panel follows the best fit as the answers change.
  const shown = selected ?? results[0].q.id
  const byId = Object.fromEntries(results.map((s) => [s.q.id, s]))
  return (
    <>
      <Questions answers={answers} onChange={(a) => { setAnswers(a); setSelected(null) }} questions={QUESTIONS} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <FitList fits={results.map(({ q, score, why }) => ({ id: q.id, name: q.name, icon: `mq-${q.id}`, score, why }))} selected={shown} onPick={setSelected} top={8} empty="No tool fits these answers." />
        <DetailStack ids={QUEUES.map((q) => q.id)} selected={shown}>{(id) => <Detail s={byId[id]} />}</DetailStack>
      </div>
    </>
  )
}
