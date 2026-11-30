import { DOMAINS, LANG_IDS, LANGS, noteText, type Domain, type LangId } from './languages.ts'

export type Answers = {
  build: Domain
  priority: 'ship' | 'speed' | 'safety'
  typing: 'dynamic' | 'static' | 'any'
  goal: 'job' | 'learn' | 'side'
  knows: 'js' | 'python' | 'none'
}

export type Score = { id: LangId; score: number; why: string[] }

const KNOWN: Record<Answers['knows'], LangId[]> = { js: ['js', 'ts'], python: ['python'], none: [] }
const FIT_WORD = ['not used for', 'rarely used for', 'a good fit for', 'a top pick for']

// shortcut: hand-tuned heuristic weights for teaching, not a benchmark.
export function recommend(a: Answers): Score[] {
  const scores = LANG_IDS.map((id) => {
    const l = LANGS[id]
    const s: Score = { id, score: 20, why: [] }
    const add = (n: number, why: string) => {
      if (!n) return
      s.score += n
      s.why.push((n > 0 ? '+ ' : '− ') + why)
    }

    const fit = l.fit[a.build]
    const note = l.fitNote?.[a.build]
    const fitWhy = `${FIT_WORD[fit]} ${DOMAINS[a.build].replace(/^./, (c) => c.toLowerCase())}${note ? ` (${noteText(note)})` : ''}`
    if (fit === 1) s.why.push('· ' + fitWhy) // neutral weight, but the reason still explains the score
    else add([-20, 0, 20, 40][fit], fitWhy)

    if (a.priority === 'ship') add(Math.round((l.ease - 0.5) * 40), l.ease >= 0.5 ? 'quick to write and learn' : 'slow to get productive in')
    if (a.priority === 'speed') add(Math.round((l.perf - 0.5) * 40), l.perf >= 0.5 ? 'fast at runtime' : 'slow for CPU-bound work')
    if (a.priority === 'safety') {
      if (l.memory === 'ownership') add(20, 'the compiler rules out memory and data-race bugs')
      else if (l.memory === 'manual') add(-15, 'manual memory: crashes and leaks are on you')
      if (l.nullSafe === 'yes') add(8, 'no null pointer surprises')
      if (l.typing === 'dynamic') add(-12, 'type errors show up only at runtime')
    }

    if (a.typing === 'static' && l.typing === 'dynamic') add(-15, 'dynamically typed')
    if (a.typing === 'static' && l.typing !== 'dynamic') add(5, 'statically typed')
    if (a.typing === 'dynamic' && l.typing === 'static') add(-8, 'needs type annotations')
    if (a.typing === 'dynamic' && l.typing !== 'static') add(5, 'no ceremony around types')

    const known = KNOWN[a.knows].includes(id)
    if (a.goal === 'job') add(l.jobs * 6 - 6, ['almost no job openings', 'some job openings', 'solid job market', 'huge job market'][l.jobs])
    if (a.goal === 'learn') {
      add(l.novelty * 8, ['', 'some new ideas', 'teaches new ideas', 'changes how you think about code'][l.novelty])
      if (known) add(-30, 'you already know it')
    }
    if (a.goal === 'side') add(Math.round((l.ease - 0.5) * 20), l.ease >= 0.5 ? 'pleasant for evenings and weekends' : 'hard to pick up in spare time')

    if (a.goal !== 'learn') {
      if (known) add(15, 'you already know it')
      if (a.knows === 'js' && id === 'ts') add(10, 'same runtime and npm, plus types')
      if (a.knows === 'js' && id === 'rescript') add(5, 'compiles to JS and uses npm')
      if (a.knows === 'python' && id === 'julia') add(5, 'syntax feels close to Python')
    }

    if (l.maturity === 'experimental') add(-40, 'experimental, no stable release')
    if (l.maturity === 'esoteric') add(-60, 'a joke language')

    return { ...s, score: Math.max(0, Math.min(100, s.score)) }
  })
  return scores.sort((x, y) => y.score - x.score)
}

// "You" on the map: score-weighted centre of the top three languages.
export function markerFor(scores: Score[]) {
  const top = scores.slice(0, 3)
  const w = top.reduce((n, s) => n + s.score, 0) || 1
  return {
    x: top.reduce((n, s) => n + LANGS[s.id].perf * s.score, 0) / w,
    y: top.reduce((n, s) => n + LANGS[s.id].ease * s.score, 0) / w,
  }
}
