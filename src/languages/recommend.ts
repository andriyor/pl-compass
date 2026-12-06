import { DOMAINS, LANG_IDS, LANGS, noteText, type Domain, type LangId } from './languages.ts'

export type Answers = {
  build: Domain
  priority: 'ship' | 'speed' | 'safety'
  typing: 'dynamic' | 'static' | 'any'
  goal: 'job' | 'learn' | 'side'
  knows: 'js' | 'python' | 'none'
  runtime: 'short' | 'any' | 'long'
  load: 'normal' | 'many'
}

export type Score = { id: LangId; score: number; why: string[] }

// Short-lived programs (CLIs, serverless): how quickly a language gets to full speed.
const STARTUP: Record<LangId, [number, string]> = {
  c: [12, 'native binary, starts instantly'], cpp: [12, 'native binary, starts instantly'], rust: [12, 'native binary, starts instantly'],
  zig: [12, 'native binary, starts instantly'], go: [12, 'native binary, starts instantly'], swift: [10, 'native binary, starts instantly'],
  objc: [10, 'native binary, starts instantly'], haskell: [8, 'native binary, starts instantly'], dart: [8, 'AOT-compiled, starts instantly'],
  python: [3, 'starts quickly, no warm-up'], php: [3, 'starts quickly, no warm-up'], ruby: [3, 'starts quickly, no warm-up'],
  js: [-3, 'Node starts fast, but the JIT is still warming up'], ts: [-3, 'Node starts fast, but the JIT is still warming up'],
  elixir: [-8, 'the BEAM VM boots first'],
  java: [-10, 'the JVM boots and warms up first (GraalVM native-image avoids it)'], kotlin: [-10, 'the JVM boots and warms up first'],
  csharp: [-8, '.NET warms up first (NativeAOT avoids it)'], julia: [-15, 'compiles each function on its first call'],
}
const JIT = new Set<LangId>(['java', 'kotlin', 'csharp', 'js', 'ts', 'julia', 'elixir'])

// Thousands of concurrent connections: how cheap a waiting task is (see the concurrency and memory sections).
const CONNECTIONS: Record<LangId, [number, string]> = {
  elixir: [18, 'built for millions of lightweight processes'], go: [12, 'goroutines are cheap and use every core'],
  rust: [12, 'async tasks are tiny and use every core'], csharp: [12, 'async tasks are tiny and use every core'],
  kotlin: [10, 'coroutines are cheap'], java: [8, 'virtual threads are cheap'], haskell: [8, 'green threads are cheap'],
  swift: [5, 'async/await with actors'], js: [6, 'the event loop handles many connections, on one core'],
  ts: [6, 'the event loop handles many connections, on one core'], dart: [3, 'event loop and isolates'],
  julia: [0, 'has tasks, rarely used for servers'], python: [-3, 'asyncio works, but one core and slow per request'],
  ruby: [-5, 'threads share one lock (GVL)'], php: [-8, 'one process per request'],
  c: [-5, 'OS threads or an event loop, built by hand'], cpp: [-5, 'OS threads or async, built by hand'],
  zig: [-5, 'OS threads, async being redesigned'], objc: [-5, 'OS threads and GCD'],
}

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

    if (a.runtime === 'short') add(...STARTUP[id])
    if (a.runtime === 'long' && JIT.has(id)) add(5, 'the JIT tunes itself to real traffic over time')
    if (a.load === 'many') add(...CONNECTIONS[id])

    if (a.goal !== 'learn') {
      if (known) add(15, 'you already know it')
      if (a.knows === 'js' && id === 'ts') add(10, 'same runtime and npm, plus types')
      if (a.knows === 'python' && id === 'julia') add(5, 'syntax feels close to Python')
    }

    return { ...s, score: Math.max(0, s.score) }
  })
  // Scale instead of capping at 100, so strong answers can't tie at the top and lose their order.
  const top = Math.max(100, ...scores.map((s) => s.score))
  return scores.map((s) => ({ ...s, score: Math.round((s.score * 100) / top) })).sort((x, y) => y.score - x.score)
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
