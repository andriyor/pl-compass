import { useState } from 'react'
import { LangIcon } from '../components/LangIcon.tsx'
import { Group, Section } from '../components/Section.tsx'
import { LANG_IDS, LANGS, type LangId } from './languages.ts'
import { markerFor, recommend, type Answers } from './recommend.ts'
import { Chooser } from './sections/Chooser.tsx'
import { Concurrency } from './sections/Concurrency.tsx'
import { ErrorHandling } from './sections/ErrorHandling.tsx'
import { Execution } from './sections/Execution.tsx'
import { FitMatrix } from './sections/FitMatrix.tsx'
import { LangMap } from './sections/LangMap.tsx'
import { MemoryChart } from './sections/MemoryChart.tsx'
import { MemoryModels } from './sections/MemoryModels.tsx'
import { Paradigms } from './sections/Paradigms.tsx'
import { Timeline } from './sections/Timeline.tsx'
import { Traits } from './sections/Traits.tsx'
import { TypeInference } from './sections/TypeInference.tsx'
import { TypeSafety } from './sections/TypeSafety.tsx'

export function LanguagesPage({ onFrameworks }: { onFrameworks: (id: LangId) => void }) {
  const [answers, setAnswers] = useState<Answers>({ build: 'back', priority: 'ship', typing: 'any', goal: 'learn', knows: 'js', runtime: 'any', load: 'normal' })
  const [active, setActive] = useState<LangId>('ts')
  const scores = recommend(answers)
  return (
    <>
      <ul className="-mt-4 flex flex-wrap gap-x-5 gap-y-3 text-sm text-muted">
        {LANG_IDS.map((id) => (
          <li key={id}>
            <button onClick={() => setActive(id)} className={`flex items-center gap-2 hover:text-ink ${id === active ? 'text-ink' : ''}`}>
              <LangIcon id={id} size={18} />
              {LANGS[id].name}
            </button>
          </li>
        ))}
      </ul>
      <Group title="Choose a language" />

      <Section n="01" title="The map" lead="Runtime speed left to right, ease of learning bottom to top. Colour is how the language manages memory, the trade-off behind most of the spread.">
        <LangMap marker={markerFor(scores)} active={active} onActive={setActive} />
      </Section>

      <Section n="02" title="Which one for me?" lead="Answer seven questions. The “you” ring on the map above moves to where your best matches sit.">
        <Chooser answers={answers} scores={scores} onChange={setAnswers} onPick={setActive} onFrameworks={onFrameworks} />
      </Section>

      <Section n="03" title="What each one is for" lead="Where each language is a natural choice. Hover a row to show it on the map.">
        <FitMatrix domain={answers.build} active={active} onActive={setActive} />
      </Section>

      <Group title="Understand the concepts" />

      <Section n="04" title="Paradigms" lead="Three ways to organise the same code: as steps, as objects, or as functions over values. Watch one small task solved each way, then see where each language sits between them.">
        <Paradigms active={active} onActive={setActive} />
      </Section>

      <Section n="05" title="Interpreter, JIT, AOT" lead="How source code becomes something the CPU runs, and when that happens: before you ship or while the program runs. The map’s speed axis follows from this.">
        <Execution active={active} onActive={setActive} />
      </Section>

      <Section n="06" title="Type safety" lead="When type errors are caught, and whether the language quietly converts one type into another. The safest corner is static and strong, ideally with null safety on top. Hover a language to see what &quot;1&quot; + 1 does in it.">
        <TypeSafety active={active} onActive={setActive} />
      </Section>

      <Section n="07" title="Type inference" lead="How much of the typing the compiler does for you. Step through each example to watch types appear as the checker works them out, and see which code they were deduced from.">
        <TypeInference active={active} onActive={setActive} />
      </Section>

      <Section n="08" title="Error handling" lead="Four ways a failure deep in the code reaches the place that can deal with it. Pick a model to watch the error travel up the call stack.">
        <ErrorHandling active={active} onActive={setActive} />
      </Section>

      <Section n="09" title="Memory management" lead="Who frees memory, and when. Step through the same few lines under each model to see references come and go, and what goes wrong when it fails.">
        <MemoryModels active={active} onActive={setActive} />
      </Section>

      <Section n="10" title="Concurrency" lead="Four ways to keep many tasks going at once. The same three tasks run under each model; watch which thread runs what, and what happens while a task waits on I/O.">
        <Concurrency active={active} onActive={setActive} />
      </Section>

      <Section n="11" title="Memory at scale" lead="How much memory a runtime needs to keep many concurrent tasks waiting, from one to a million. A cheap task means a server can hold more open connections. Lines are hand-picked default runtimes; colour is the memory model.">
        <MemoryChart active={active} onActive={setActive} />
      </Section>

      <Group title="Reference" />

      <Section n="12" title="Traits side by side" lead="Everything above in one table: memory, types, how code runs, concurrency, errors, null safety and packages. These are the columns of the old Airtable comparison.">
        <Traits active={active} onActive={setActive} />
      </Section>

      <Section n="13" title="Age and attention" lead="When each language first shipped against the stars on its main repo. Old languages keep their code in mailing lists and mirrors, so stars favour the young.">
        <Timeline active={active} onActive={setActive} />
      </Section>
    </>
  )
}
