import {
  siApple, siAlacritty, siDeepin, siGhostty, siGnometerminal, siHyper, siIterm2, siKitty, siWarp, siWezterm, siXfce,
  siApachenetbeanside, siCursor, siEclipseide, siGnome, siJetbrains, siKde, siLapce, siNotepadplusplus, siSublimetext, siWebstorm, siWindsurf,
  siAstral, siBlack, siMeta, siPdm, siPoetry, siPypi, siRuff, siRye, siUv,
  siAvaloniaui, siElectron, siFlutter, siGtk, siIced, siJetpackcompose, siJuce, siLvgl, siNeutralinojs, siPython, siQt, siRatatui, siRaylib, siSlint, siTauri, siTextual, siWails, siZedindustries,
  siDrizzle, siHibernate, siKnexdotjs, siMongoose, siPrisma, siSequelize, siSqlalchemy, siTypeorm,
  siActix, siAdonisjs, siAiohttp, siDjango, siDotnet, siExpress, siFalcon, siFastapi, siFastify, siFlask, siFresh, siGin, siHono, siKoa, siKtor, siLaravel, siNestjs, siPhoenixframework, siQuarkus, siRocket, siRubyonrails, siSanic, siSpringboot, siSymfony, siTrpc, siGraphql, siOpenapiinitiative,
  siAlpinedotjs, siAngular, siAstro, siAurelia, siEmberdotjs, siHtmx, siLit, siMarko, siNextdotjs, siNuxt, siPreact, siQwik, siReact, siReactrouter, siSolid, siStencil, siSvelte, siVuedotjs,
  siBabel, siBiome, siBun, siChai, siCloudflareworkers, siDeno, siEsbuild, siEslint, siJasmine, siJest, siMocha, siNodedotjs, siNpm, siNvm, siOxc,
  siArc, siBrave, siDuckduckgo, siEcosia, siGnuicecat, siMeizu, siFirefoxbrowser, siFloorp, siGooglechrome, siHelium, siLibrewolf, siMullvad, siOpera, siSafari, siSamsung, siTorbrowser, siVivaldi, siZenbrowser,
  siApplemusic, siDeezer, siSoundcloud, siSpotify, siTidal, siYoutubemusic,
  siApachekafka, siCelery, siNatsdotio, siRabbitmq, siRedis,
  siAlibabacloud, siApacheflink, siClickhouse, siMongodb, siPostgresql,
  siCloudflare, siFastly, siFlydotio, siKnative, siNetlify, siOpenfaas, siSupabase, siVercel,
  siDatadog, siElasticsearch, siPosthog, siGooglecloud, siGrafana, siJaeger, siNetdata, siNewrelic, siOpentelemetry, siPrometheus, siSentry, siVictoriametrics,
  siPnpm, siPostcss, siPrettier, siRolldown, siRollupdotjs, siSwc, siTsnode, siTurbo, siTypescript, siUnjs, siVite, siVitest, siWebpack, siYarn,
} from 'simple-icons'

type Icon = { path: string; hex: string }
// Logos from Simple Icons, keyed by synced note id. Tools built by one project share its logo (Oxlint → Oxc, jiti → UnJS).
// Black logos get a light colour so they show on the dark surface: Bun its cream, Deno ink.
const of = (i: Icon, color = `#${i.hex}`) => ({ path: i.path, color })
const BUN = of(siBun, '#fbf0df')
const DENO = of(siDeno, '#f0efec')
// A logo is a Simple Icons path, or an image file in public/logos/ for products Simple Icons lacks.
export const LOGOS: Record<string, { path: string; color: string } | { img: string }> = {
  // music services (Qobuz has no Simple Icons logo)
  'music-spotify': of(siSpotify), 'music-apple-music': of(siApplemusic), 'music-deezer': of(siDeezer), 'music-youtube-music': of(siYoutubemusic),
  'music-soundcloud': of(siSoundcloud), 'music-tidal': of(siTidal, '#f0efec'),
  // package managers
  npm: of(siNpm), pnpm: of(siPnpm), yarn: of(siYarn), 'bun-install': BUN, upm: of(siUnjs),
  // JS tools
  vite: of(siVite), rollup: of(siRollupdotjs), webpack: of(siWebpack), rolldown: of(siRolldown), tsdown: of(siRolldown), turbopack: of(siTurbo), esbuild: of(siEsbuild),
  babel: of(siBabel), swc: of(siSwc), 'swc-node': of(siSwc), oxc: of(siOxc), oxlint: of(siOxc), oxfmt: of(siOxc), 'oxc-node': of(siOxc),
  unbuild: of(siUnjs), jiti: of(siUnjs), espree: of(siEslint), eslint: of(siEslint), 'typescript-compiler': of(siTypescript), postcss: of(siPostcss),
  bun: BUN, 'js-node': of(siNodedotjs), amaro: of(siNodedotjs), workerd: of(siCloudflareworkers), deno: DENO, 'deno-lint': DENO, 'ts-node': of(siTsnode),
  // front-end; Angular, Next.js and Solid are near-black or dark blue, so they get a lighter brand colour
  react: of(siReact), vue: of(siVuedotjs), angular: of(siAngular, '#e23237'), svelte: of(siSvelte), sveltekit: of(siSvelte), solid: of(siSolid, '#518ac8'),
  next: of(siNextdotjs, '#f0efec'), nuxt: of(siNuxt), astro: of(siAstro), qwik: of(siQwik), htmx: of(siHtmx), alpine: of(siAlpinedotjs), lit: of(siLit),
  preact: of(siPreact), 'react-router': of(siReactrouter), ember: of(siEmberdotjs), stencil: of(siStencil), marko: of(siMarko), aurelia: of(siAurelia),
  // back-end frameworks; black or very dark logos get ink or a lighter brand colour
  fastapi: of(siFastapi), django: of(siDjango, '#44b78b'), 'django-ninja': of(siDjango, '#44b78b'), flask: of(siFlask), sanic: of(siSanic), aiohttp: of(siAiohttp), falcon: of(siFalcon),
  gin: of(siGin), 'spring-boot': of(siSpringboot), quarkus: of(siQuarkus), ktor: of(siKtor), nest: of(siNestjs), express: of(siExpress, '#f0efec'), fastify: of(siFastify, '#f0efec'),
  koa: of(siKoa, '#f0efec'), hono: of(siHono), adonisjs: of(siAdonisjs), trpc: of(siTrpc), graphql: of(siGraphql), openapi: of(siOpenapiinitiative), fresh: of(siFresh), rails: of(siRubyonrails), laravel: of(siLaravel),
  symfony: of(siSymfony, '#f0efec'), 'asp-net-core': of(siDotnet, '#8b6cf0'), rocket: of(siRocket), 'actix-web': of(siActix, '#f0efec'), phoenix: of(siPhoenixframework),
  // ORMs; Lucid is AdonisJS's ORM (Simple Icons' "Lucid" is lucid.co), EF Core uses .NET's logo.
  // The Go ORM named Bun is keyed 'bun-orm' by OrmsPage so it doesn't take the Bun runtime's logo; it has none, so it gets a badge.
  'django-orm': of(siDjango, '#44b78b'), prisma: of(siPrisma, '#f0efec'), drizzle: of(siDrizzle), sequelize: of(siSequelize), typeorm: of(siTypeorm),
  mongoose: of(siMongoose, '#c43a3a'), sqlalchemy: of(siSqlalchemy), hibernate: of(siHibernate, '#9aa5ab'), knex: of(siKnexdotjs), 'ef-core': of(siDotnet, '#8b6cf0'), lucid: of(siAdonisjs),
  // GUI libraries; gpui is Zed's UI framework, bindings and ports use their toolkit's logo (PySide6 → Qt, gtk4-rs → GTK, raygui → raylib, Tkinter → Python)
  flutter: of(siFlutter, '#54c5f8'), electron: of(siElectron, '#9feaf9'), tauri: of(siTauri), gpui: of(siZedindustries, '#4a85f0'), textual: of(siTextual), wails: of(siWails), iced: of(siIced),
  avalonia: of(siAvaloniaui), lvgl: of(siLvgl, '#9aa5ab'), slint: of(siSlint), ratatui: of(siRatatui, '#f0efec'), 'compose-multiplatform': of(siJetpackcompose), maui: of(siDotnet, '#8b6cf0'),
  'react-native-windows': of(siReact), 'react-native-macos': of(siReact), juce: of(siJuce), neutralinojs: of(siNeutralinojs), gtk: of(siGtk), 'gtk4-rs': of(siGtk), qt: of(siQt), pyside6: of(siQt),
  raygui: of(siRaylib, '#f0efec'), tkinter: of(siPython),
  // GUI logos from each project's GitHub org avatar or repo; Druid and Xilem share Linebender's, Toga BeeWare's. Dear ImGui and CEF Python have none.
  ...Object.fromEntries(['dioxus', 'electrobun', 'flet', 'fyne', 'gio', 'kivy', 'nicegui', 'nuklear', 'nw-js', 'pysimplegui', 'relm4', 'toga', 'uno-platform', 'webview', 'pywebview', 'dear-pygui', 'go-app']
    .map((id) => [id, { img: `logos/gui-${id}.png` }])),
  druid: { img: 'logos/gui-linebender.png' }, xilem: { img: 'logos/gui-linebender.png' }, egui: { img: 'logos/gui-egui.svg' }, azul: { img: 'logos/gui-azul.svg' },
  // Python: pip uses the PyPI logo, ty its maker Astral's, Pyrefly and Pyre Meta's
  ruff: of(siRuff), uv: of(siUv), poetry: of(siPoetry), pdm: of(siPdm), pip: of(siPypi, '#73a6d9'), black: of(siBlack, '#f0efec'), rye: of(siRye, '#f0efec'),
  // Python tools Simple Icons lacks: each project's own logo from its repo (basedpyright, a Pyright fork, shares Pyright's)
  ...Object.fromEntries(['pixi', 'hatch', 'mise', 'pylint', 'zuban'].map((id) => [id, { img: `logos/py/${id}.svg` }])),
  ...Object.fromEntries(['pipenv', 'pyright', 'isort'].map((id) => [id, { img: `logos/py/${id}.png` }])),
  // web frameworks without a Simple Icons logo: the project's GitHub avatar (Axum shares Tokio's); Fiber and Starlette only have wordmarks
  ...Object.fromEntries(['chi', 'echo', 'egg', 'elysia', 'encore', 'feathers', 'hapi', 'litestar', 'phalcon', 'tornado'].map((id) => [id, { img: `logos/fw/${id}.png` }])),
  axum: { img: 'logos/fw/tokio.jpg' }, restify: { img: 'logos/fw/restify.svg' },
  basedpyright: { img: 'logos/py/pyright.png' },
  ty: of(siAstral, '#d7ff64'), pyrefly: of(siMeta, '#3b8ef0'), 'pyre-check': of(siMeta, '#3b8ef0'),
  // editors, keyed `ed-<id>`; Kate uses KDE's, GNOME Builder GNOME's, Fleet JetBrains'
  'ed-zed': of(siZedindustries, '#4a85f0'), 'ed-jetbrains-webstorm': of(siWebstorm, '#21d789'), 'ed-eclipse': of(siEclipseide, '#a68cf0'), 'ed-netbeans': of(siApachenetbeanside),
  'ed-sublime': of(siSublimetext), 'ed-notepad': of(siNotepadplusplus), 'ed-cursor': of(siCursor, '#f0efec'), 'ed-windsurf': of(siWindsurf, '#58e5bb'), 'ed-lapce': of(siLapce),
  'ed-kate': of(siKde), 'ed-gnome-builder': of(siGnome), 'ed-fleet': of(siJetbrains, '#f0efec'),
  // app icons from each editor's repo, or its site for VS Code, Kiro, Antigravity and Nova; Pluma uses MATE's
  ...Object.fromEntries(['vscode', 'codeedit', 'coteditor', 'komodoedit', 'ninja', 'notepads', 'atom', 'textmate', 'lighttable', 'lite', 'oni2', 'antigravity', 'nova', 'pluma', 'rscode']
    .map((id) => [`ed-${id}`, { img: `logos/ed-${id}.png` }])),
  ...Object.fromEntries(['pulsar', 'lite-xl', 'cudatext', 'geany', 'codelite', 'notepadnext', 'notepadqq', 'brackets', 'kiro']
    .map((id) => [`ed-${id}`, { img: `logos/ed-${id}.svg` }])),
  // terminals, keyed `tm-<id>`; desktop terminals use their desktop's logo (Konsole, Yakuake → KDE; Xfce Terminal → XFCE; GNOME Console → GNOME)
  'tm-alacritty': of(siAlacritty), 'tm-ghostty': of(siGhostty, '#6b82ff'), 'tm-kitty': of(siKitty, '#f0efec'), 'tm-wezterm': of(siWezterm, '#8a86ff'), 'tm-hyper': of(siHyper, '#f0efec'),
  'tm-warp': of(siWarp), 'tm-iterm2': of(siIterm2, '#f0efec'), 'tm-gnome-terminal': of(siGnometerminal, '#c0bfbc'), 'tm-konsole': of(siKde), 'tm-yakuake': of(siKde),
  'tm-rex': { img: 'logos/rex.png' }, // the Rex app icon from superlogical.com
  // app icons from each project's repo: cmux (AppIcon), muxy (packaging/macos), Tabby (app/assets/logo.svg), electerm (electerm-resource)
  // icons from each project's repo (GitHub, GNOME/KDE GitLab, Codeberg); Terminal.app uses Apple's logo
  'tm-windows-terminal': { img: 'logos/windows-terminal.png' }, 'tm-tilix': { img: 'logos/tilix.svg' }, 'tm-guake': { img: 'logos/guake.png' }, 'tm-tty7': { img: 'logos/tty7.svg' },
  'tm-termy': { img: 'logos/termy.png' }, 'tm-lxterminal': { img: 'logos/lxterminal.png' }, 'tm-black-box': { img: 'logos/black-box.svg' }, 'tm-ptyxis': { img: 'logos/ptyxis.svg' },
  'tm-foot': { img: 'logos/foot.svg' }, 'tm-kwi': { img: 'logos/kwi.svg' }, 'tm-terminal-app': of(siApple, '#f0efec'),
  'tm-cmux': { img: 'logos/cmux.png' }, 'tm-agterm': { img: 'logos/agterm.png' }, 'tm-muxy': { img: 'logos/muxy.png' }, 'tm-tabby': { img: 'logos/tabby.svg' }, 'tm-electerm': { img: 'logos/electerm.png' },
  'tm-xfce4-terminal': of(siXfce), 'tm-deepin-terminal': of(siDeepin), 'tm-gnome-console': of(siGnome),
  // browsers, keyed `br-<id>`; Simple Icons has no Edge (Microsoft logos were removed), so Edge uses its macOS app icon. GNOME Web and Konqueror use their desktop's logo.
  'br-edge': { img: 'logos/br/edge.png' },
  'br-gnu-icecat': of(siGnuicecat, '#f0efec'), 'br-meizu': of(siMeizu, '#f0efec'),
  // App icons from each browser's site or GitHub org (Wavebox from the installed app). Blitz shows Dioxus Labs', Midori Astian's, Fellou the logo of eazo.ai, where fellou.ai now redirects.
  ...Object.fromEntries(['beaker', 'beam', 'blitz', 'bromite', 'dolphin', 'dooble', 'fellou', 'firefox-focus', 'horse-browser', 'kiwi-browser', 'kosmik', 'ladybird', 'lightning-web-browser', 'midori', 'min', 'mirror', 'netsurf', 'ora', 'orion', 'otter', 'pale-moon', 'qutebrowser', 'sigmaos', 'surf', 'uc-browser', 'ungoogled-chromium', 'verso', 'waterfox', 'wavebox', 'wexond', 'yandex', 'zeronet'].map((id) => [`br-${id}`, { img: `logos/br/${id}.png` }])),
  'br-chrome': of(siGooglechrome), 'br-firefox': of(siFirefoxbrowser), 'br-safari': of(siSafari), 'br-brave-browser': of(siBrave), 'br-opera': of(siOpera), 'br-opera-mini': of(siOpera), 'br-opera-touch': of(siOpera),
  'br-vivaldi': of(siVivaldi), 'br-arc': of(siArc), 'br-zen': of(siZenbrowser), 'br-tor': of(siTorbrowser), 'br-duckduckgo': of(siDuckduckgo), 'br-librewolf': of(siLibrewolf), 'br-floorp': of(siFloorp),
  'br-mullvad': of(siMullvad, '#f0efec'), 'br-ecosia-browser': of(siEcosia), 'br-helium': of(siHelium), 'br-samsung-browser': of(siSamsung, '#f0efec'), 'br-epiphany': of(siGnome), 'br-konqueror': of(siKde),
  // File managers: app icons from the installed apps, their sites or repos.
  ...Object.fromEntries(['commander-one', 'forklift', 'octal', 'nimble-commander', 'cocoatech', 'marta', 'mucommander', 'doublecmd', 'tilde', 'finder', 'fileside', 'freeman', 'altap-salamander', 'quokka', 'files', 'spacefm', 'sigma-file-manager', 'kodexplorer', 'elfinder', 'krusader', 'onecommander', 'explorerpp', 'total-commander', 'directory-opus', 'xyplorer'].map((id) => [`fm-${id}`, { img: `logos/fm/${id}.png` }])),
  ...Object.fromEntries(['file-commander', 'sunflower', 'farmanager', 'polo', 'pcmanfm-qt', 'filegator', 'nautilus', 'dolphin'].map((id) => [`fm-${id}`, { img: `logos/fm/${id}.svg` }])),
  // Queues tab: Kafka is black, so ink. Images: GitHub org avatars, ActiveMQ's site icon and SQS from AWS's Architecture Icons, Bull's bull cut from its repo logo in the wordmark's lighter blue (the navy vanishes on dark); Beanstalkd has none and gets the letter badge.
  // observability (dark logos lifted for the dark surface; Loki uses Grafana's)
  'obs-prometheus': of(siPrometheus), 'obs-grafana': of(siGrafana), 'obs-loki': of(siGrafana), 'obs-datadog': of(siDatadog, '#a27cd8'), 'obs-new-relic': of(siNewrelic),
  'obs-sentry': of(siSentry, '#f0efec'), 'obs-opentelemetry': of(siOpentelemetry, '#f0efec'), 'obs-elasticsearch': of(siElasticsearch, '#00bfb3'), 'obs-jaeger': of(siJaeger),
  'obs-netdata': of(siNetdata), 'obs-victoriametrics': of(siVictoriametrics, '#b06fd0'), 'obs-google-cloud-observability': of(siGooglecloud), 'obs-posthog': of(siPosthog, '#f0efec'),
  // Logos Simple Icons lacks, from Iconify (logos, selfhst sets); Azure Monitor uses the Azure mark, Honeycomb its hexagons cut from the wordmark.
  ...Object.fromEntries(['aws-lambda', 'aws-fargate', 'cloud-run', 'cloud-run-functions'].map((id) => [`faas-${id}`, { img: `logos/faas/${id}.svg` }])),
  'faas-azure-functions': { img: 'logos/faas/azure.svg' }, 'faas-azure-container-apps': { img: 'logos/faas/azure.svg' },
  'faas-cloudflare-workers': of(siCloudflareworkers), 'faas-cloudflare-containers': of(siCloudflare), 'faas-vercel-functions': of(siVercel, '#f0efec'), 'faas-netlify-functions': of(siNetlify, '#32e6e2'),
  'faas-deno-deploy': DENO, 'faas-fastly-compute': of(siFastly), 'faas-fly-io': of(siFlydotio, '#a78bfa'), 'faas-knative': of(siKnative, '#4a9fe8'), 'faas-openfaas': of(siOpenfaas), 'faas-supabase-edge-functions': of(siSupabase),
  ...Object.fromEntries(['cloudwatch', 'azure-monitor', 'honeycomb', 'signoz', 'beszel', 'zabbix'].map((id) => [`obs-${id}`, { img: `logos/obs/${id}.svg` }])),
  // CDC tools: project avatars from GitHub for Debezium, Conduit, Sequin and Estuary; PeerDB uses ClickHouse's mark, Canal Alibaba's.
  'cdc-flink-cdc': of(siApacheflink), 'cdc-peerdb': of(siClickhouse), 'cdc-canal': of(siAlibabacloud), 'cdc-mongodb-change-streams': of(siMongodb), 'cdc-postgres-logical-replication': of(siPostgresql), 'cdc-google-datastream': of(siGooglecloud),
  ...Object.fromEntries(['debezium', 'conduit', 'sequin', 'estuary-flow'].map((id) => [`cdc-${id}`, { img: `logos/cdc/${id}.png` }])),
  'cdc-dynamodb-streams': { img: 'logos/cdc/dynamodb-streams.svg' },
  'mq-kafka': of(siApachekafka, '#f0efec'), 'mq-rabbitmq': of(siRabbitmq), 'mq-nats': of(siNatsdotio), 'mq-redis': of(siRedis), 'mq-celery': of(siCelery),
  ...Object.fromEntries(['nsq', 'zeromq', 'vernemq', 'graphile-worker', 'liftbridge', 'activemq'].map((id) => [`mq-${id}`, { img: `logos/mq/${id}.png` }])),
  'mq-amazon-sqs': { img: 'logos/mq/amazon-sqs.svg' }, 'mq-bull': { img: 'logos/mq/bull.svg' },
  biome: of(siBiome), prettier: of(siPrettier), nvm: of(siNvm), mocha: of(siMocha), vitest: of(siVitest), jest: of(siJest), jasmine: of(siJasmine), chai: of(siChai),
}
