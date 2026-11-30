# PL Compass

A visual guide to choosing a programming language by the job, not by the hype. It covers 18 languages, from JavaScript, TypeScript and Python to Go, Rust, Zig, C, C++, the JVM and Apple languages, plus Carbon, ReScript and Rockstar.

## What's on the page

1. **The map.** Runtime speed against ease of learning, with each language coloured by how it manages memory: garbage collected, manual, ownership or reference counting. Hover a dot for its verdict, runtime, concurrency, errors and packages.
2. **Which one for me?** Five questions (what you build, what matters most, types, why you're learning it, what you already know) give each language a fit score with the reasons behind it, and move a "you" ring on the map.
3. **What each one is for.** A heatmap of languages against domains: web front end, back end, CLI, systems, mobile, data. The domain picked in the chooser stays bright.
4. **Traits side by side.** Memory, typing, how code runs, concurrency, error handling, null safety and package manager. These are the columns of the old Airtable comparison.
5. **Type safety.** Dynamic, gradual or static against strong or weak, with null safety marked. Hover a language to see what `"1" + 1` does in it and its usual escape hatch.
6. **Error handling.** An animated call stack shows how a failure reaches main() with exceptions, marked throws (Swift), error values (Go, C) and Result types (Rust, Zig), with a code sample and a comparison table.
7. **Concurrency.** The same three tasks scheduled as OS threads, on an event loop, as green threads (goroutines, virtual threads) and as async/await on a worker pool, on an animated timeline, with a code sample and a comparison table.
8. **Memory management.** Step through a few lines of C, Java, Rust and Swift with a stack-and-heap diagram to see when memory is freed under manual management, garbage collection, ownership and reference counting, and what goes wrong in each: use-after-free, waiting for the GC, moves and borrows, reference cycles.
9. **Memory at scale.** Memory needed to keep 1 to 1,000,000 idle concurrent tasks waiting, for Rust, C#, Go, Java, Node and Python, from [hez2010's 2024 benchmark](https://hez2010.github.io/async-runtimes-benchmarks-2024/take2.html). Hover a line for the per-task cost.
10. **Interpreter, JIT, AOT.** An animated pipeline from source to CPU, split into build time and run time, for interpreted, JIT, ahead-of-time and compile-to-JS languages, plus an illustrative warm-up chart showing JIT tiers and deoptimization.
11. **Age and attention.** First release year against GitHub stars of each language's main repo.

The map positions and fit scores are hand-tuned for teaching, not benchmarks. Stars are of the linked compiler, runtime or spec repo, so they don't measure popularity.

## Run it

```sh
pnpm install
pnpm dev       # http://localhost:5173
pnpm test      # scoring heuristics (node:test, needs Node ≥ 22.18)
pnpm build
```

## Built with

React, Vite, Tailwind CSS v4 and hand-written SVG, with no chart library, the same stack and colour-blind-checked palette as [db-compass](https://github.com/andriyor/db-compass). The three hues that stay distinguishable go to the memory models: blue for garbage collected, orange for manual, green for ownership. Reference counting is a grey outline. Logos come from [Simple Icons](https://simpleicons.org). Carbon and Rockstar have none, so they get a letter.

## Where things live

| File | What |
|---|---|
| `src/languages.ts` | Each language's data: year, repo, stars, traits, map position, domain fit and verdict |
| `src/recommend.ts` | The chooser's scoring heuristics and the "you" ring position |
| `src/sections/` | One component per section of the page |
| `src/LangIcon.tsx` | Logos and colours |
