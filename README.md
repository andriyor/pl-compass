# Stack Compass

**Live:** [pl-compass-pi.vercel.app](https://pl-compass-pi.vercel.app/), deployed by Vercel on every push to `master`.

A visual guide to picking each layer of a stack by the job, not by the hype: the programming language, the front-end library, the package manager, the back-end framework, the ORM, the database and the GUI toolkit, plus the personal tools around the work: notes, tasks, habits and time tracking. The repo is still called `pl-compass`, from when it covered languages only. The Databases and Productivity tabs started as separate projects (db-compass and productivity-compass) and were merged in with their history.

The Languages tab covers 19 languages: JavaScript, TypeScript, Python, PHP, Ruby and Julia; Go, Java, Kotlin, C# and Dart; Elixir and Haskell; Swift and Objective-C; and C, C++, Rust and Zig.

## What's on the page

1. **The map.** Runtime speed against ease of learning, with each language coloured by how it manages memory: garbage collected, manual, ownership or reference counting. Hover a dot for its verdict, runtime, concurrency, errors and packages.
2. **Which one for me?** Seven questions (what you build, what matters most, types, why you're learning it, how long each run lasts, how many concurrent connections, what you already know) give each language a fit score with the reasons behind it, and move a "you" ring on the map.
3. **What each one is for.** A heatmap of languages against domains: web front end, back end, CLI, systems, mobile, data. The domain picked in the chooser stays bright.
4. **Paradigms.** One small task solved procedurally (Go), with objects (Java) and as a functional pipeline (Elixir), each with an animated diagram of where the data lives, plus a triangle plot placing every language between the three styles.
5. **Interpreter, JIT, AOT.** An animated pipeline from source to CPU, split into build time and run time, for interpreted, JIT, ahead-of-time and compile-to-JS languages, plus an illustrative warm-up chart showing JIT tiers and deoptimization.
6. **Type safety.** Dynamic, gradual or static against strong or weak, with null safety marked. Hover a language to see what `"1" + 1` does in it and its usual escape hatch.
7. **Type inference.** Step through C, Go, Haskell and TypeScript examples as inferred types appear like IDE hints next to the code they came from, plus a strip placing every language by how many types you write yourself.
8. **Error handling.** An animated call stack shows how a failure reaches main() with exceptions, marked throws (Swift), error values (Go, C) and Result types (Rust, Zig), with a code sample and a comparison table.
9. **Memory management.** Step through a few lines of C, Java, Rust and Swift with a stack-and-heap diagram to see when memory is freed under manual management, garbage collection, ownership and reference counting, and what goes wrong in each: use-after-free, waiting for the GC, moves and borrows, reference cycles.
10. **Concurrency.** The same three tasks scheduled as OS threads, on an event loop, as green threads (goroutines, virtual threads) and as async/await on a worker pool, on an animated timeline, with a code sample and a comparison table.
11. **Memory at scale.** Memory needed to keep 1 to 1,000,000 idle concurrent tasks waiting, for Rust, C#, Go, Java, Node and Python, from [hez2010's 2024 benchmark](https://hez2010.github.io/async-runtimes-benchmarks-2024/take2.html). Hover a line for the per-task cost.
12. **Traits side by side.** Memory, typing, how code runs, concurrency, error handling, null safety and package manager. These are the columns of the old Airtable comparison.
13. **Age and attention.** First release year against GitHub stars of each language's main repo.

### Front-end tab

A tab (`#frontend`) for 25 front-end libraries, frameworks and meta-frameworks:

1. **Libraries and what's built on them.** UI libraries, app frameworks, web components, HTML-first tools and content sites, with meta-frameworks nested under their library (React → Next.js, React Router; Vue → Nuxt; Svelte → SvelteKit).
2. **How it updates the page.** Virtual DOM, compiled, fine-grained signals, resumable, template instructions, template literals, direct DOM and server HTML.
3. **State management.** The same "add to cart" click under local state, context, a central store, signals and a server cache: where the state lives, how the update travels and what re-renders, plus what each framework uses for each approach.
4. **What's in the box.** SSR, routing, state, TypeScript and web components.
5. **Age and attention.**

Nuxt and Astro notes live with the vault's static-site generators and join through a `frontend: true` property.

Navigation is a tree with no menus: **Dev** (Languages → All languages, JavaScript, Python; Back end; Databases; GUI) and **Productivity**. Each level is a labelled row under the header.

### API styles tab

A hand-written tab (`#api-styles`) under Back end, in `src/api-styles/styles.ts`:

1. **Each style, defined and called.** REST, GraphQL, gRPC, tRPC, JSON-RPC, SOAP, WebSocket, server-sent events and webhooks: what the server declares next to what a call looks like, what you get, and when to use it.
2. **Side by side.** Transport, format, contract, who starts, streaming, HTTP caching and browser support per style.
3. **Which one for my project?** Common situations and the style that fits each.
4. **Where the OpenAPI spec comes from.** A hand-written spec, the same spec checked against real traffic (express-openapi-validator), and specs generated from code (FastAPI, Fastify with @fastify/swagger), with when each fits.

### Queues tab

A tab (`#queues`) under Back end, on message queues, logs and pub/sub, with Kafka in depth:

1. **Queue, log or pub/sub.** Step through each with one producer and two consumers: a queue hands a message to one consumer and deletes it on ack (and redelivers after a crash), a log keeps it and each group tracks an offset it can rewind, pub/sub copies it to whoever is connected.
2. **Which one for my project?** Four questions (what it's for, whether a lost or repeated message is acceptable, who runs it, your app's language) rank every tool with the reasons behind each score and a detail panel. Scores come from the notes' patterns, `delivery` and `protocol`; hosted offerings, single-language libraries and winding-down projects are kept by hand in `recommend.ts`.
3. **Partitions and consumer groups.** Send keyed orders into a three-partition topic and watch the key pick the partition and the offsets grow; change the group from 1 to 4 consumers to see the partitions split and the fourth consumer sit idle.
4. **Brokers, leaders and replicas.** Stop and start three brokers: leadership moves to the follower, and a partition with no running copy goes offline. Notes on the controller, ZooKeeper and KRaft.
5. **What each tool can be.** A Venn diagram of queue, log and pub/sub with every tool in the region of the patterns it reaches, ringed in its main pattern's colour, then a dot matrix of every tool against queue, log and pub/sub and against at-most, at-least and exactly-once delivery: filled for its main kind or default, a ring for `mq_also` or a guarantee that needs an add-on (read from the `delivery` text: the first `;` clause is the default). Hovering a row highlights it in the table.
6. **Compare the tools.** Every vault note with an `mq` property (the `CICD/message brokers` folder, plus Kafka and Redis, which stay `type: database`) on language, delivery, ordering, replay, consumers and protocol, grouped by main kind, with an "also" tag for each other kind a tool can act as (`mq_also` in the note: Kafka is also pub/sub and, with share groups, a queue). `pnpm sync` writes them to `src/queues/queues.json`.
7. **Producers, consumers and common shapes.** What can sit on each side of a queue (services, CDC, connectors, devices; workers, serverless functions, stream processors, sinks), then a diagram for each common shape: fan-out, competing consumers, pipeline, outbox and CDC, dead-letter queue, serverless consumer and request/reply, with what tends to go wrong. Hand-written in `src/queues/shapes.ts`.
8. **Getting database changes onto a topic.** Step through dual write (the app saves, then publishes, and a crash in between loses the event silently), CDC (a connector reads the write-ahead log, catches up after a crash from its saved position, and can repeat a change) and the outbox pattern (the event row commits with the order, so consumers get a contract instead of a copy of the table), then a table on which to use when. Frames and table in `src/queues/cdc.ts`.
9. **Debezium and the alternatives.** Every vault note with a `cdc` property (the `CICD/cdc` folder): connectors (Debezium, Maxwell, Canal), pipelines (Flink CDC, Conduit, Sequin, PeerDB), managed services and the change streams built into DynamoDB, MongoDB and Postgres, on which databases they read, where they write, whether they need Kafka, what you run and licence, filtered by your database. `pnpm sync` writes them to `src/queues/cdc-tools.json`.

### Observability tab

A tab (`#observability`) under Back end, built from every vault note with an `obs` property (the `CICD/observability` folder, plus Prometheus, Grafana, Netdata, Beszel and Zabbix, which stay `type: server-monitoring`, and Elasticsearch and VictoriaMetrics, which stay `type: database`):

1. **Metrics, logs and traces.** One failing checkout as a counter, a log line and a trace, with what each answers and what it costs to keep; a trace ID ties them together.
2. **Knowing when something is broken.** Pick busy, uneven or quiet traffic and a failure (a short burst, every message failing, the consumer stopping) and watch four alarms period by period: an error rate that skips periods under 50 messages flaps or never fires, one period of errors raises false alarms on bursts, two periods in a row fires once, and a "no messages" check can't fire because a stopped consumer sends no datapoint. Rules in `src/observability/alerting.ts`.
3. **Which one for me?** Four questions (where it runs, who runs the monitoring, what you need most, budget) rank every tool from the notes' `obs_signals`, `obs_addon`, `obs_also` and `pricing`.
4. **What each tool covers.** A dot matrix of every tool against metrics, logs, traces, errors, alerts and dashboards: filled for built in (`obs_signals`), a ring for a companion product or add-on (`obs_addon`, each "signal: how").
5. **Compare the tools.** Query language, default retention, pricing, licence and stars, grouped by cloud, hosted, self-hosted and standard, with "also" tags for other ways to run a tool (`obs_also`). `pnpm sync` writes them to `src/observability/tools.json`.

### Serverless tab

A tab (`#serverless`) under Back end, built from every vault note with a `faas` property (the `CICD/serverless` folder):

1. **How a function runs.** Five moments (first request, a second later, three at once, quiet, quiet for a while) with instances starting, warm, frozen and reclaimed, once with one request per instance (Lambda) and once with many (Cloud Run, Workers). Frames in `src/serverless/coldstart.ts`.
2. **What starts a function.** Every platform against HTTP, queue or stream, schedule, file upload and row change (`triggers`), with how queue triggers poll and retry.
3. **Function or server?** Requests, duration, memory and architecture give a Lambda bill at list price, free tier included, against the monthly price of a server you enter, with the break-even traffic. Maths in `src/serverless/cost.ts`.
4. **Which one for me?** Four questions (your cloud, what it will do, handlers or a container, who runs the platform) rank every platform from the notes' `faas_cloud`, `triggers`, `max_duration`, `concurrency`, `scale_to_zero` and `license`.
5. **Compare the platforms.** Runtimes, longest run, memory, cold start, scale to zero, pricing and licence, grouped by cloud functions, edge, hosting platforms, serverless containers and Kubernetes. `pnpm sync` writes them to `src/serverless/platforms.json`.

### Editors tab

A tab (`#editors`) under Dev, built from every `type: editor` note in the vault:

1. **Ranked.** The notes' own ranking, with a detail panel: what it's written in, how it's built, terminal engine, platforms, AI and login.
2. **Which one should I use?** Zed, WebStorm, VS Code, the AI forks, light text editors, Java IDEs, Atom's successors.
3. **How it's built.** Electron, system webview (Tauri), cross-platform native and platform native.
4. **Head to head.** VS Code, Zed and WebStorm on the Features, Git, JS/TS and Markdown fields of `editors.base`.
5. **Memory with many projects.** My test of Zed, WebStorm, VS Code (with my extensions) and VS Code Insiders (almost none) with 1, 5 and 10 TypeScript projects open.
6. **History.** Each editor's lifespan from first release to today or the year it stopped, coloured by how it's built.
7. **Archived.** Editors that stopped, and what continues them.

### Terminals tab

A tab (`#terminals`) under Dev, built from every `type: terminal-emulator` note:

1. **Which one for me?** Four questions (OS, what matters most, open source, Electron) re-rank every terminal live, with the reasons behind each score and a detail panel. Scores use the notes' platforms, licence and recorded features, plus `rank_mac` on macOS.
2. **At a glance.** The same advice as a table: Ghostty by default, Rex, cmux, iTerm2, WezTerm, Alacritty or kitty, Windows Terminal, Linux desktop and drop-down terminals, SSH managers.
3. **The engine underneath.** Terminals grouped by engine: libghostty, alacritty_terminal, xterm.js, VTE, Konsole/Qt, own.
4. **The must-haves.** Your current top matches against native app, open source, tabs, splits, search and notifications.

### Browsers tab

A tab (`#browsers`) under Dev, built from every `type: browser` note and the `type: tab-manager` notes in the vault:

1. **Which one for me?** Desktop OS and phone filter by each note's `platform`; three more questions (what matters most, engine, open source) re-rank the browsers live from their tab features, my memory test, the licence and my ranking.
2. **Ranked.** The notes' own ranking, with a detail panel: engine, source, platforms and the tab features each note records.
3. **The engine underneath.** Browsers grouped by engine: Blink, Gecko, WebKit, Servo, Electron.
4. **Tab features.** Vertical tabs, pinned tabs in the sidebar, nested tabs, pins across spaces, workspaces, profiles, command palette and memory saver.
5. **Hundreds of tabs after a restart.** My own test of Edge, Chrome, Firefox and Safari with 200 Wikipedia tabs: memory with one empty tab, with all 200 loaded, and after quitting and reopening. The numbers live in `src/browsers/browsers.ts`, not the vault.
6. **Saving tabs out of the browser.** OneTab, Tabox, Toast, FreezeTab and Better OneTab: users, sync, price and status.

### Python tabs

Pages under Dev → Languages → Python. Packaging, Lint & format and Type checkers are built from the vault's `type: py-tool` notes, the Python package-manager notes, and any note tagged `py_tool` (uv, mise, asdf), all marked `compass: true`:

1. **Packaging.** Package managers and Python version managers, a which-one guide, how many tools the same job takes (classic stack, Poetry + pyenv, uv, pixi), and a side-by-side table of the package managers: fit, language, lockfile, installing Python, building and publishing, task scripts, stars and age (from each note's `lockfile`, `python_install`, `publishing` and `task_runner`, written as "+ how" or "- instead").
2. **Lint & format.** Linters and formatters, a which-one guide, and what Ruff replaced.
3. **Imports.** A hand-written learning page (`#py-imports`, `src/py-imports/imports.ts`): every import form from `import x` to 3.15's `lazy import`, how `sys.modules` and `sys.path` find a module, a checker for whether an import works when run as a script, with `-m` or installed (`importResult`, results checked on CPython 3.10 and 3.15), and Python against JavaScript.
4. **Type checkers.** mypy, Pyright, basedpyright, Pyre, Pyrefly, ty and Zuban, a which-one guide, and the four generations by implementation language.

Logos: Simple Icons where one exists, otherwise each project's own logo from its repo or site in `public/logos/py/` (basedpyright shares Pyright's). pyenv, asdf, pip-tools, mypy (only a wide wordmark), Flake8, YAPF and autopep8 have no usable logo and show a letter.

### JavaScript tooling tabs

Four tabs (`#runtimes`, `#build`, `#quality`, `#testing`) read the vault's `type: js-tool` notes marked `compass: true`. Each note lists its categories in `js_tool`, so a tool like swc shows up as a compiler, a JS parser and a CSS parser. Every tab has the same frame:

1. **Who does what.** Tools grouped by job, with a detail panel.
2. **Concept sections per tab.** Runtimes: the engine under each runtime, how TypeScript runners strip types, how version managers switch. Build: the parse → transform → bundle → minify pipeline, and which bundlers sit on esbuild, SWC or Oxc. Lint & format: the four common setups, and which ESLint preset to start from (base layers, framework, extra rules and style guides, with where the style guides disagree; hand-written in `src/tools/presets.ts`). Testing: what each setup includes.
3. **The native rewrite.** How much of each group is now written in Rust, Go, Zig or C++.
4. **Age and attention.** First release against stars, with brand logos.

### Modules tab

A learning tab (`#js-modules`) under JavaScript, hand-written in `src/js-modules/imports.ts`:

1. **Ways to import.** Named, default, mixed, renamed, namespace, side-effect, dynamic `import()`, JSON with import attributes, TypeScript `import type`, re-exports and CommonJS `require`, each with the exporting and importing file side by side.
2. **ES modules or CommonJS?** The two systems compared on loading, bindings, paths, tree shaking and interop.
3. **Which one is this file?** Pick an extension, the package.json `type` and whether the code uses `import`, and see how Node runs it (`formatOf`).

### Package managers tab

A tab (`#packages`) for npm, pnpm, Yarn, Bun and the 2026 newcomers aube, nub and upm, synced from the vault's `type: package-manager` notes:

1. **Ranked for a monorepo.** The notes' 1–10 fit score, with a detail panel per manager.
2. **Where node_modules comes from.** The same project laid out hoisted, as a symlinked store and as Plug'n'Play, with a toggle showing where an undeclared import quietly works.
3. **What's in the box.** Parallel runs, catalogs, interactive update, blocked install scripts, patching, dedupe, shared store, version constraints and a dlx runner. A dot means the note doesn't say yet.
4. **Age and attention.** First release against stars.

### Frameworks tab

A second tab (`#frameworks`) covers 40 web frameworks across 11 of the languages:

1. **What each framework is built on.** A family tree per ecosystem (FastAPI on Starlette on ASGI, NestJS on Express, Egg on Koa, Laravel on Symfony components, Gin, Echo and Chi on net/http and Fiber on fasthttp). Pick one to highlight what it stands on and see its details.
2. **Python: WSGI, ASGI, asyncio or its own server?** Shown for Python: a layer diagram (server → interface → framework) and a picture of how one worker handles requests for each model, when to pick it, a "which to pick" guide and a comparison table.
3. **What's in the box.** A heatmap of async, types, validation, OpenAPI, WebSocket, GraphQL, ORM, templates, auth and CLI: built in or an official plugin, partly, or not included.
4. **Easy to learn vs fast.** A 5×5 grid of hand-rated runtime speed (roughly following TechEmpower rankings) against how quickly you get productive, language included.
5. **Age and attention.** First release year against GitHub stars for the frameworks in the current filter; for Python, coloured by server model (ASGI, WSGI, own event loop).

The chooser's recommendation links to the frameworks for the language it picks.

### ORMs tab

A third tab (`#orms`) covers 25 ORMs, query builders and SQL tools across Python, JS/TS, Go, Rust, Java and C#:

1. **How much SQL you write.** A spectrum from active record (Django ORM, GORM, Sequelize) through data mappers (SQLAlchemy, Hibernate, EF Core), generated clients (Prisma, ent) and query builders (Drizzle, Kysely, Diesel) to tools where you write the SQL (sqlc, SQLx).
2. **How much the types protect you.** A ladder from loose types up to queries checked against the database at compile time.
3. **Which databases.** PostgreSQL, MySQL, SQLite, SQL Server, Oracle, MongoDB and PostGIS.
4. **Age and attention.** First release against stars.

### Databases tab

A tab (`#databases`) on **OLTP vs OLAP**, and on when you'd reach for SQLite, PostgreSQL, MySQL, TimescaleDB, ClickHouse, DuckDB, Cube and Kafka:

1. **Two kinds of work.** OLTP and OLAP side by side: the typical query, how many rows and columns it touches, writes, latency, storage layout.
2. **Why the storage layout decides it.** One small table laid out as disk pages row by row and column by column. Switch between "fetch order #6" and "total revenue" and count the pages each layout reads.
3. **B-tree or LSM tree.** Write, read and background work shown on a small B-tree and LSM tree side by side, plus which databases use each.
4. **The map.** Workload (transactional → analytical) against scale (device → cluster), with each database as a region and Cube as a layer above them.
5. **Which one for my project?** Six questions give each tool a fit score and move a "you" dot on the map.
6. **How they fit together.** An animated diagram of a typical setup: app → Postgres, phone → SQLite, CDC/events → ClickHouse → Cube → dashboards. Switch on Kafka to see the streaming path; a link leads to the Queues tab.
7. **Cheat sheet.** Common scenarios against each tool, rated great / good / meh / —.
8. **When one server isn't enough.** Replicas, partitioning and sharding as diagrams, and which databases support each natively.
9. **Beyond tables and columns.** The same tiny shop stored as relational, key-value, document, wide-column, graph, time-series, search and vector data, with what each is good and bad at.
10. **Age and attention.** First release against stars for the databases this page covers, with the language each is written in.

The timeline and the scaling table come from the vault's `type: database` notes marked `compass: true`; the vault holds about 50 databases in all.

On the map, blue, orange and green go to PostgreSQL, ClickHouse and SQLite; the other tools are grey with a texture or outline. The chooser's data-size note draws on [Pandas should go extinct](https://eddie.codes/posts/pandas-should-go-extinct/).

### Productivity tab

A tab (`#productivity`) for choosing tools for **notes**, **tasks** and **habits**, with optional **time tracking**: Toggl Track, Clockify, RescueTime, Apple Notes, Obsidian, Logseq, Notion, Things 3, Todoist, Linear, ClickUp, Lunatask, Griply, Loop Habit Tracker, Streaks and Habitica.

1. **Four possible jobs, four questions.** A Venn diagram of which jobs each tool covers; the overlaps are the all-in-ones.
2. **It depends on your brain.** ADHD-ish and anxious-ish working styles side by side. Working styles, not diagnoses.
3. **The map.** Structure against setup effort, from "open and go" to the "tinker zone".
4. **Which one for me?** Pick a goal and answer a few questions; the recommendation and the map update.
5. **Possible toolkit.** Your answers applied across every job.
6. **Cheat sheet.** "If this sounds like you…" sentences against each tool.

The fit scores are hand-tuned guidance, not research or medical advice.

### GUI tab

A fourth tab (`#gui`) covers 46 desktop, mobile, embedded and terminal UI libraries:

1. **How it draws.** Bundled browser (Electron), system webview (Tauri, Wails), runs in a browser (NiceGUI), native widgets (MAUI, Toga), classic toolkits (Qt, GTK, Tkinter), own renderer (Flutter, Avalonia, Slint), immediate mode (Dear ImGui, egui) and terminal (Ratatui, Textual).
2. **Toolkit, own renderer, immediate mode.** Splits two questions the groups mix: who draws a button (a webview, native widgets, a classic toolkit or an own renderer, shown as layer stacks from your code to the screen) and when UI code runs (retained, declarative and immediate mode, with a code sample each, a clickable rebuild counter, a ticking frame counter, a comparison table and a note on hybrids like gpui, Dear PyGui and QML).
3. **Where it runs.** Windows, macOS, Linux, mobile, web and embedded.
4. **Rough memory and size.** Measured app size and memory for Electron, NW.js, Tauri, Wails, Neutralino and Flutter from [web-to-desktop-framework-comparison](https://github.com/Elanis/web-to-desktop-framework-comparison), plus labelled rough ranges per drawing style.
5. **Age and attention.** Libraries whose main repo isn't on GitHub (Qt, GTK, PySide6, Tkinter) are left out.

### API clients tab

A tab (`#api-clients`) under Dev from every `type: api-client` note in the vault's `programs_tools/API` folder (the same notes as the `api-clients.base` view). `pnpm sync` reads only their front matter into `src/api-clients/apiclients.json`, so the notes' prose and subscription fields stay private.

1. **Ranked.** Our features ranking, with a detail panel: language, platforms, how requests are stored on disk, how AI agents can drive it, and the features recorded.
2. **Features.** Scripting, files in scripts, request chaining, saved responses, mock server, JSONPath search, clickable links and CLI test runs for the clients that have them recorded.
3. **Features against modernity.** Both rankings on one map, open source in blue.

Logos: Simple Icons where one exists, otherwise each client's own app icon or favicon from its repo or site in `public/logos/api/`.

### File managers tab

A tab (`#file-managers`) under Dev from every `type: file-manager` note in the vault's `programs_tools/file-manager` folder (the same notes as the `file-managers.base` view). `pnpm sync` reads only their front matter into `src/file-managers/filemanagers.json`.

1. **Which one for me?** OS, what you do most (SFTP, disk cleanup, archives, two panes), price and licence; the list re-ranks as you answer. Logic in `src/file-managers/filemanagers.ts`.
2. **Ranked.** The vault's `rank`, with the same score as the base: native macOS app 2, cross-platform 1, plus a point each for dual pane, SFTP, archives and folder size.
3. **Requirements.** The four requirements for the apps that run on macOS.

Logos: each app's own icon, from the installed app, its site or its repo, in `public/logos/fm/`.

### My setup

A top-level tab (`#setup`) next to Dev and Productivity: the tools and apps used day to day, from the [environment repo's Brewfile](https://github.com/andriyor/environment/blob/master/mac/Brewfile), grouped by its section banners and `# group` lines. `pnpm sync` reads it with `scripts/brewfile.mjs`. Comments are only used to drop work-only tools (`# for work`) and never reach the site; taps, VS Code extensions and commented-out entries are skipped. `HIDE` in `scripts/sync-brewfile.mjs` leaves out installed but rarely used tools, and `EXTRA` adds daily tools Homebrew doesn't install (uv, Rex, Raycast), `OWN_GROUPS` makes cards the Brewfile doesn't have (window management, smart home) and `MOVE` puts App Store apps into the group for their job. Each name links to the tool's GitHub repo, or its official site when it has none; rows show Homebrew's one-line description and GitHub stars. Links, descriptions and stars live in `scripts/setup-links.json`, refreshed from Homebrew and the GitHub API by `node scripts/brew-links.mjs` (the sync warns when a tool has no link). Mac apps use their own app icons (`public/logos/setup/`), CLI tools a Simple Icons logo where one exists, and tools with a guide tab link to it.

A second page, My setup → Obsidian (`#setup-obsidian`), comes from the environment repo's Obsidian backup (`obsidian/*.json`) and each plugin's `manifest.json` in the vault: the theme, the community plugins in daily use grouped by job (the `GROUPS` list in `scripts/sync-obsidian.mjs`, which fails if a listed plugin isn't enabled), changed hotkeys and the core plugins switched on. CSS snippets are left out.

A third page, My setup → Home lab (`#setup-homelab`), comes from the environment repo's Raspberry Pi compose project (`raspbery/`): `scripts/sync-homelab.mjs` follows the `include:` list in `docker-compose.yml` (so `stacks/unused/` never shows) and makes a card per stack file. It reads only service names: never ports, env, volumes or comments. `SERVICES` holds each service's name, GitHub repo and one-line description, and the sync fails on a service missing from it; `HIDE` leaves out adult services and helper containers. Private repos are shown unlinked, services built from a patched fork carry a `fork` badge, and `node scripts/sync-homelab.mjs --stars` refreshes star counts into `scripts/homelab-stars.json`. Icons live in `public/logos/homelab/`.

My setup → Music (`#setup-music`) compares ways to get music to the Pi's speaker (raspotify, Music Assistant with go-librespot or Soloist, AirPlay, local FLAC): each setup's signal path hop by hop, colored lossy, lossless or decoded PCM, a side-by-side table, an interactive spectrum showing what MP3, AAC, Vorbis and FLAC throw away (hearing threshold, masking, high-frequency cutoff; `src/setup/Codecs.tsx`, illustrative numbers), and what actually changes the sound. It's hand-kept in `src/setup/MusicPage.tsx`.

My setup → iOS (`#setup-ios`) is a short hand-kept list in `src/setup/SetupPage.tsx` (the phone has no config file to read): KlipschControl, my own speaker remote, and Tailscale. Its stars are typed in, so refresh them by hand.

The Frameworks and ORMs tabs share one ecosystem filter and link to each other: a framework's panel links to the ORMs for its language, and an ORM's panel lists the frameworks that name it.

The map positions and fit scores are hand-tuned for teaching, not benchmarks. Stars are of the linked compiler, runtime or spec repo, so they don't measure popularity.

## Run it

```sh
pnpm install
pnpm dev       # http://localhost:5173
pnpm test      # scoring heuristics (node:test, needs Node ≥ 22.18)
pnpm build
pnpm sync      # re-read the vault notes and the Brewfile into the JSON files under src/
```

## Built with

React, Vite, Tailwind CSS v4 and hand-written SVG, with no chart library, and a colour-blind-checked palette. On the Languages tab the three hues that stay distinguishable go to the memory models: blue for garbage collected, orange for manual, green for ownership. Reference counting is a grey outline. Logos come from [Simple Icons](https://simpleicons.org); the Obsidian setup page uses [Lucide](https://lucide.dev) line icons, the set Obsidian draws its own UI with. Code on the Modules, Python Imports and API styles pages is coloured by [Shiki](https://shiki.style) (`src/components/Highlight.tsx`), with only the grammars those pages use.

## Where things live

| File | What |
|---|---|
| `src/App.tsx` | The page shell: URL hash routing, the nav, and a lazy-loaded page per tab |
| `src/heroes.tsx` | The headline and lead above each tab; its keys are the tab ids |
| `src/languages/LanguagesPage.tsx` | The Languages tab |
| `src/languages/languages.ts` | Each language's data: year, repo, stars, traits, map position, domain fit and verdict |
| `src/languages/recommend.ts` | The chooser's scoring heuristics and the "you" ring position |
| `src/languages/sections/` | One component per section of the page |
| `src/components/LangIcon.tsx` | Logos and colours |
| `src/frameworks/frameworks.json` | Framework data, generated by `pnpm sync` from the vault's `type: web-framework` notes |
| `src/frameworks/frameworks.ts` | Framework types and the hand-made "built on" family tree |
| `src/frameworks/FrameworksPage.tsx` | The Frameworks tab |
| `scripts/sync-vault.mjs` | Reads the vault notes into `src/frameworks/frameworks.json`, `src/frontend/frontends.json`, `src/orms/orms.json`, `src/gui/guis.json`, `src/packages/packages.json`, `src/tools/tools.json`, `src/tools/pytools.json` and `src/db/databases.json` (only database notes marked `compass: true`) |
| `scripts/sync-brewfile.mjs`, `scripts/brewfile.mjs` | Read the Brewfile into `src/setup/setup.json` for the My setup tab |
| `scripts/brew-links.mjs`, `scripts/setup-links.json` | GitHub-or-site link per Brewfile entry, from Homebrew plus hand-set fixes |
| `src/api-clients/apiclients.json`, `src/api-clients/apiclients.ts`, `src/api-clients/ApiClientsPage.tsx` | API client data from the vault and the API clients tab |
| `src/file-managers/filemanagers.json`, `src/file-managers/filemanagers.ts`, `src/file-managers/FileManagersPage.tsx` | File manager data from the vault and the File managers tab |
| `scripts/sync-homelab.mjs`, `scripts/homelab-stars.json` | Reads the Pi's compose stacks into `src/setup/homelab.json` for My setup → Home lab |
| `scripts/sync-obsidian.mjs` | Reads the Obsidian backup and plugin manifests into `src/setup/obsidian-setup.json` |
| `src/orms/orms.json`, `src/orms/orms.ts`, `src/orms/OrmsPage.tsx` | ORM data, its derived spectrum, type-safety and database views, and the ORMs tab |
| `src/gui/guis.json`, `src/gui/guis.ts`, `src/gui/GuiPage.tsx` | GUI library data, its drawing groups and platform parsing, and the GUI tab |
| `src/frontend/frontends.json`, `src/frontend/frontends.ts`, `src/frontend/FrontendPage.tsx` | Front-end data, its nesting, rendering groups and the Front-end tab |
| `src/packages/packages.json`, `src/packages/packages.ts`, `src/packages/PackagesPage.tsx` | Package-manager data and the Package managers tab |
| `src/tools/tools.json`, `src/tools/tools.ts`, `src/tools/ToolsPage.tsx`, `src/components/ToolConcepts.tsx`, `src/tools/JsToolPages.tsx` | JS tooling data, the shared tab frame, the concept sections and the four tabs |
| `src/tools/pytools.json`, `src/tools/PyToolPages.tsx` | Python tooling data (merged into `tools.ts` with `py-` categories) and the three Python pages |
| `src/editors/editors.json`, `src/editors/editors.ts`, `src/editors/EditorsPage.tsx` | Editor data and the Editors tab |
| `src/terminals/terminals.json`, `src/terminals/terminals.ts`, `src/terminals/TerminalsPage.tsx` | Terminal data and the Terminals tab |
| `src/nav.ts`, `src/SiteNav.tsx` | The navigation tree (add a language or page in `nav.ts`) and the nav rows drawn from it |
| `src/HomePage.tsx` | The landing page at `/`: a card per page, following the nav tree, with a one-line blurb each |
| `src/components/brands.ts`, `src/components/BrandIcon.tsx` | Tool and package-manager logos, with a letter badge when Simple Icons has none |
| `src/productivity/` | The Productivity tab: `tools.ts`, `recommend.ts` (chooser scoring), `sections/`, `ToolIcon.tsx` (incl. hand-drawn logos), `ProductivityPage.tsx` |
| `src/db/` | The Databases tab: `tools.ts` (tool data), `recommend.ts` (chooser), `databases.ts` (types for `src/db/databases.json`), `sections/`, `DatabasesPage.tsx` |
| `src/queues/` | The Queues tab: `queues.ts` (types for `src/queues/queues.json`), `kafka.ts` (partition, consumer and leader rules for the demos), `sections/`, `QueuesPage.tsx` |
| `src/components/StarsTimeline.tsx` | The release-year vs stars chart used by both tabs |
