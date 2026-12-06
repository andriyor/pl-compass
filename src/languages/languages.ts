import type { CSSProperties } from 'react'

export type LangId =
  | 'c' | 'cpp' | 'js' | 'ts' | 'python' | 'rust' | 'zig' | 'php' | 'go'
  | 'java' | 'swift' | 'csharp' | 'objc' | 'julia' | 'kotlin' | 'dart' | 'elixir' | 'ruby' | 'haskell'

export type Domain = 'front' | 'back' | 'cli' | 'systems' | 'ios' | 'android' | 'cross' | 'data'
export type Memory = 'gc' | 'manual' | 'ownership' | 'arc'
export type Fit = 0 | 1 | 2 | 3

export type Lang = {
  name: string
  year: number
  repo: string
  stars: number
  memory: Memory
  typing: 'dynamic' | 'static' | 'gradual'
  runs: string // how code executes
  concurrency: string
  errors: string
  nullSafe: 'yes' | 'opt-in' | 'no'
  packages: string
  // Hand-placed map position, 0..1: runtime speed, ease of learning.
  perf: number
  ease: number
  jobs: Fit // job market demand
  novelty: Fit // new ideas for someone coming from JS / Python
  fit: Record<Domain, Fit>
  fitNote?: Partial<Record<Domain, FitNote>> // how the language reaches that domain, when it's not obvious
  verdict: string
}

// Mobile is split by platform: native iOS, native Android, and one codebase for both.
// What a language goes through to reach a domain (frameworks, toolkits) and an optional caveat.
export type FitNote = { via: string[]; detail?: string }
export const noteText = (n: FitNote) => `via ${n.via.join(', ')}${n.detail ? `: ${n.detail}` : ''}`

// JS and TS reach mobile only through frameworks, the same way on every platform.
const RN: FitNote = { via: ['React Native (Expo)', 'Capacitor', 'NativeScript'] }
const FLUTTER: FitNote = { via: ['Flutter'] }
const KMP: FitNote = { via: ['Kotlin Multiplatform'], detail: 'shares business logic; the UI usually stays in SwiftUI' }
const f = (front: Fit, back: Fit, cli: Fit, systems: Fit, ios: Fit, android: Fit, cross: Fit, data: Fit) => ({ front, back, cli, systems, ios, android, cross, data })

// Stars as of 2026-11-30, from the repo linked (compiler, runtime or spec — not a popularity measure).
// Verdicts are the same as in the Obsidian PL notes.
export const LANGS: Record<LangId, Lang> = {
  js: {
    name: 'JavaScript', year: 1995, repo: 'https://github.com/tc39/ecma262', stars: 15713,
    memory: 'gc', typing: 'dynamic', runs: 'JIT (V8)', concurrency: 'event loop, async/await', errors: 'exceptions',
    nullSafe: 'no', packages: 'npm', perf: 0.5, ease: 0.74, jobs: 3, novelty: 0,
    fit: f(3, 3, 1, 0, 1, 1, 2, 1),
    fitNote: { ios: RN, android: RN, cross: RN },
    verdict: 'Runs front and back: npm, async/await, everywhere a browser or Node is. Weak spots are ecosystem churn and dynamic typing, which TypeScript fixes.',
  },
  ts: {
    name: 'TypeScript', year: 2012, repo: 'https://github.com/microsoft/TypeScript', stars: 111948,
    memory: 'gc', typing: 'gradual', runs: 'compiles to JS', concurrency: 'event loop, async/await', errors: 'exceptions',
    nullSafe: 'yes', packages: 'npm', perf: 0.5, ease: 0.64, jobs: 3, novelty: 0,
    fit: f(3, 3, 2, 0, 1, 1, 2, 1),
    fitNote: { ios: RN, android: RN, cross: RN },
    verdict: 'JS with types, the default way to write JS today. TS 5.2 shipped explicit resource management (using), which closes the context manager gap.',
  },
  python: {
    name: 'Python', year: 1991, repo: 'https://github.com/python/cpython', stars: 78475,
    memory: 'gc', typing: 'gradual', runs: 'interpreter', concurrency: 'asyncio, threads (free-threaded 3.14)', errors: 'exceptions',
    nullSafe: 'no', packages: 'pip / uv', perf: 0.18, ease: 0.92, jobs: 3, novelty: 0,
    fit: f(0, 3, 2, 0, 0, 0, 0, 3),
    verdict: 'Back end, ML and scripts with simple syntax and with-blocks. Slow for CPU-bound work; the GIL is going away (free-threaded build official since 3.14).',
  },
  go: {
    name: 'Go', year: 2009, repo: 'https://github.com/golang/go', stars: 139988,
    memory: 'gc', typing: 'static', runs: 'native (AOT)', concurrency: 'goroutines, channels', errors: 'error values',
    nullSafe: 'no', packages: 'go modules', perf: 0.76, ease: 0.8, jobs: 2, novelty: 1,
    fit: f(0, 3, 3, 1, 0, 0, 0, 1),
    verdict: 'Simple, fast back-end language with goroutines, channels, GC, error as value and single-binary deploys. Good second back-end language next to JS and Python.',
  },
  rust: {
    name: 'Rust', year: 2015, repo: 'https://github.com/rust-lang/rust', stars: 122654,
    memory: 'ownership', typing: 'static', runs: 'native (AOT)', concurrency: 'async/await (tokio), threads', errors: 'Result values',
    nullSafe: 'yes', packages: 'cargo', perf: 0.94, ease: 0.14, jobs: 1, novelty: 3,
    fit: f(1, 2, 3, 3, 0, 0, 0, 1),
    verdict: 'Fast and memory safe without GC (ownership, borrowing), with cargo, rust-analyzer and use in the Linux kernel. Steep learning curve; best fit for CLIs and performance-critical tools.',
  },
  zig: {
    name: 'Zig', year: 2016, repo: 'https://codeberg.org/ziglang/zig', stars: 7151,
    memory: 'manual', typing: 'static', runs: 'native (AOT)', concurrency: 'threads (async being redesigned)', errors: 'error unions',
    nullSafe: 'yes', packages: 'built in (build.zig.zon)', perf: 0.95, ease: 0.32, jobs: 0, novelty: 2,
    fit: f(0, 1, 2, 3, 0, 0, 0, 0),
    verdict: 'C replacement with error as value and comptime, aimed at embedded. Still pre-1.0; moved from GitHub (43k stars, frozen) to Codeberg in Nov 2025, package manager now built in (build.zig.zon).',
  },
  c: {
    name: 'C', year: 1972, repo: 'https://github.com/gcc-mirror/gcc', stars: 11395,
    memory: 'manual', typing: 'static', runs: 'native (AOT)', concurrency: 'threads', errors: 'return codes',
    nullSafe: 'no', packages: 'none (conan, vcpkg)', perf: 0.97, ease: 0.26, jobs: 2, novelty: 2,
    fit: f(0, 1, 2, 3, 0, 0, 0, 1),
    verdict: 'Fast and low level but no memory safety, no package manager, manual memory. Worth reading (CPython, Linux, FFI targets); for new low-level code Rust or Zig cover the same ground.',
  },
  cpp: {
    name: 'C++', year: 1985, repo: 'https://github.com/llvm/llvm-project', stars: 41659,
    memory: 'manual', typing: 'static', runs: 'native (AOT)', concurrency: 'threads, coroutines (C++20)', errors: 'exceptions',
    nullSafe: 'no', packages: 'conan, vcpkg', perf: 0.97, ease: 0.08, jobs: 2, novelty: 1,
    fit: f(0, 1, 2, 3, 1, 1, 1, 2),
    verdict: 'Fast systems language with a huge legacy; package management still split between conan and vcpkg and the language keeps growing. Learn only when a codebase demands it; Rust is the modern alternative.',
  },
  java: {
    name: 'Java', year: 1995, repo: 'https://github.com/openjdk/jdk', stars: 23598,
    memory: 'gc', typing: 'static', runs: 'JVM (JIT)', concurrency: 'threads, virtual threads', errors: 'exceptions',
    nullSafe: 'no', packages: 'Maven / Gradle', perf: 0.7, ease: 0.48, jobs: 3, novelty: 0,
    fit: f(0, 3, 1, 0, 0, 2, 0, 2),
    verdict: 'Mature back-end and Android language on the JVM, verbose but stable. Kotlin covers the same JVM ground with less code.',
  },
  kotlin: {
    name: 'Kotlin', year: 2011, repo: 'https://github.com/JetBrains/kotlin', stars: 53739,
    memory: 'gc', typing: 'static', runs: 'JVM (JIT) / native', concurrency: 'coroutines', errors: 'exceptions',
    nullSafe: 'yes', packages: 'Gradle / Maven', perf: 0.7, ease: 0.6, jobs: 2, novelty: 1,
    fit: f(0, 2, 1, 0, 1, 3, 2, 1),
    fitNote: { ios: KMP },
    verdict: 'Modern JVM language and the Android default; a concise Java replacement that also targets multiplatform.',
  },
  csharp: {
    name: 'C#', year: 2000, repo: 'https://github.com/dotnet/roslyn', stars: 20805,
    memory: 'gc', typing: 'static', runs: '.NET (JIT / AOT)', concurrency: 'async/await, threads', errors: 'exceptions',
    nullSafe: 'opt-in', packages: 'NuGet', perf: 0.73, ease: 0.52, jobs: 3, novelty: 0,
    fit: f(1, 3, 1, 0, 1, 1, 1, 1),
    verdict: '.NET language for back end, Windows apps and Unity games, with using for resource cleanup. Comparable to Java, picked mostly by .NET shops.',
  },
  swift: {
    name: 'Swift', year: 2014, repo: 'https://github.com/swiftlang/swift', stars: 70639,
    memory: 'arc', typing: 'static', runs: 'native (AOT)', concurrency: 'async/await, actors', errors: 'throws',
    nullSafe: 'yes', packages: 'SwiftPM', perf: 0.8, ease: 0.56, jobs: 2, novelty: 1,
    fit: f(0, 1, 1, 1, 3, 0, 0, 0),
    verdict: 'The language for Apple platforms (iOS, macOS); little use outside the Apple ecosystem.',
  },
  objc: {
    name: 'Objective-C', year: 1984, repo: 'https://github.com/apple-oss-distributions/objc4', stars: 500,
    memory: 'arc', typing: 'static', runs: 'native (AOT)', concurrency: 'threads, GCD', errors: 'NSError',
    nullSafe: 'no', packages: 'CocoaPods', perf: 0.76, ease: 0.3, jobs: 0, novelty: 0,
    fit: f(0, 0, 0, 0, 1, 0, 0, 0),
    verdict: 'Legacy Apple language replaced by Swift; only needed to read old iOS and macOS code.',
  },
  php: {
    name: 'PHP', year: 1995, repo: 'https://github.com/php/php-src', stars: 41885,
    memory: 'gc', typing: 'gradual', runs: 'interpreter + JIT', concurrency: 'process per request, fibers', errors: 'exceptions',
    nullSafe: 'no', packages: 'Composer', perf: 0.36, ease: 0.78, jobs: 2, novelty: 0,
    fit: f(0, 2, 0, 0, 0, 0, 0, 0),
    verdict: 'Simple back-end language behind WordPress and Laravel. No reason to pick it for new work unless a job requires it.',
  },
  julia: {
    name: 'Julia', year: 2012, repo: 'https://github.com/JuliaLang/julia', stars: 49312,
    memory: 'gc', typing: 'dynamic', runs: 'JIT (LLVM)', concurrency: 'tasks, threads', errors: 'exceptions',
    nullSafe: 'no', packages: 'Pkg', perf: 0.8, ease: 0.66, jobs: 0, novelty: 2,
    fit: f(0, 0, 1, 0, 0, 0, 0, 3),
    verdict: 'Fast dynamic language for scientific computing (JIT via LLVM). Niche outside science; Python covers most of the same ground.',
  },

  dart: {
    name: 'Dart', year: 2011, repo: 'https://github.com/dart-lang/sdk', stars: 11369,
    memory: 'gc', typing: 'static', runs: 'JIT in dev, AOT native in release', concurrency: 'event loop, isolates', errors: 'exceptions',
    nullSafe: 'yes', packages: 'pub', perf: 0.72, ease: 0.7, jobs: 1, novelty: 1,
    fit: f(1, 1, 1, 0, 2, 2, 3, 0),
    fitNote: { ios: FLUTTER, android: FLUTTER, cross: FLUTTER },
    verdict: "Flutter's language: one codebase for iOS, Android, web and desktop, with sound null safety. Little use outside Flutter.",
  },
  elixir: {
    name: 'Elixir', year: 2012, repo: 'https://github.com/elixir-lang/elixir', stars: 26802,
    memory: 'gc', typing: 'gradual', runs: 'BEAM VM (JIT)', concurrency: 'processes, message passing', errors: '{:ok, _} / {:error, _}, let it crash',
    nullSafe: 'no', packages: 'Hex / Mix', perf: 0.45, ease: 0.55, jobs: 1, novelty: 3,
    fit: f(1, 3, 1, 0, 0, 0, 0, 1),
    verdict: "Functional language on Erlang's BEAM: millions of isolated processes, supervisors that restart what fails, Phoenix for real-time web. Small job market.",
  },
  ruby: {
    name: 'Ruby', year: 1995, repo: 'https://github.com/ruby/ruby', stars: 23881,
    memory: 'gc', typing: 'gradual', runs: 'interpreter + YJIT', concurrency: 'threads (one at a time, GVL), fibers', errors: 'exceptions',
    nullSafe: 'no', packages: 'RubyGems / Bundler', perf: 0.28, ease: 0.86, jobs: 2, novelty: 0,
    fit: f(0, 3, 2, 0, 0, 0, 0, 0),
    verdict: 'Pleasant dynamic language behind Rails, GitHub and Shopify; very quick to build web apps. Slow at CPU work, job market shrinking.',
  },
  haskell: {
    name: 'Haskell', year: 1990, repo: 'https://github.com/ghc/ghc', stars: 3287,
    memory: 'gc', typing: 'static', runs: 'native (AOT, GHC)', concurrency: 'green threads, STM', errors: 'Maybe / Either, exceptions',
    nullSafe: 'yes', packages: 'Cabal / Stack', perf: 0.7, ease: 0.06, jobs: 0, novelty: 3,
    fit: f(0, 1, 2, 0, 0, 0, 0, 1),
    verdict: 'Pure functional, lazy, with the strongest mainstream type system. Mind-expanding to learn, rare in production.',
  },
}

export const LANG_IDS = Object.keys(LANGS) as LangId[]

// Categorical slots 1–3 (validated on the dark surface) go to the three memory models
// that matter most; ARC is neutral with an outline, as on the Databases tab.
export const MEMORY: Record<Memory, { label: string; color: string; note: string }> = {
  gc: { label: 'Garbage collected', color: '#3987e5', note: 'A runtime frees memory for you. Easy, with short pauses.' },
  manual: { label: 'Manual', color: '#d95926', note: 'You allocate and free. Fastest and leanest, but use-after-free and leaks are on you.' },
  ownership: { label: 'Ownership', color: '#199e70', note: 'The compiler proves memory safety at build time. No GC, no manual free.' },
  arc: { label: 'Reference counting (ARC)', color: '#c3c2b7', note: 'The compiler inserts retain/release calls. Predictable, but cycles leak.' },
}
export const MEMORY_IDS = Object.keys(MEMORY) as Memory[]

export const swatch = (m: Memory): CSSProperties =>
  m === 'arc' ? { boxShadow: 'inset 0 0 0 1.5px #c3c2b7' } : { background: MEMORY[m].color }

export const DOMAINS: Record<Domain, string> = {
  front: 'Web front end',
  back: 'Web back end / APIs',
  cli: 'CLI and dev tools',
  systems: 'Systems / embedded',
  ios: 'iOS apps',
  android: 'Android apps',
  cross: 'iOS + Android apps',
  data: 'Data / ML / science',
}
export const DOMAIN_IDS = Object.keys(DOMAINS) as Domain[]

// Row grouping shared by the fit matrix and the traits table.
export const GROUPS: { title: string; ids: LangId[] }[] = [
  { title: 'Web and scripting', ids: ['js', 'ts', 'python', 'php', 'ruby', 'julia'] },
  { title: 'Compiled, garbage collected', ids: ['go', 'java', 'kotlin', 'csharp', 'dart'] },
  { title: 'Functional', ids: ['elixir', 'haskell'] },
  { title: 'Apple', ids: ['swift', 'objc'] },
  { title: 'Systems, no GC', ids: ['c', 'cpp', 'rust', 'zig'] },
]
