import {
  siApachenetbeanside, siCursor, siEclipseide, siGnome, siJetbrains, siKde, siLapce, siNotepadplusplus, siSublimetext, siWebstorm, siWindsurf,
  siAstral, siBlack, siMeta, siPdm, siPoetry, siPypi, siRuff, siUv,
  siAvaloniaui, siElectron, siFlutter, siGtk, siIced, siJetpackcompose, siJuce, siLvgl, siNeutralinojs, siPython, siQt, siRatatui, siRaylib, siSlint, siTauri, siTextual, siWails, siZedindustries,
  siDrizzle, siHibernate, siKnexdotjs, siMongoose, siPrisma, siSequelize, siSqlalchemy, siTypeorm,
  siActix, siAdonisjs, siAiohttp, siDjango, siDotnet, siExpress, siFalcon, siFastapi, siFastify, siFlask, siFresh, siGin, siHono, siKoa, siKtor, siLaravel, siNestjs, siPhoenixframework, siQuarkus, siRocket, siRubyonrails, siSanic, siSpringboot, siSymfony, siTrpc,
  siAlpinedotjs, siAngular, siAstro, siAurelia, siEmberdotjs, siHtmx, siLit, siMarko, siNextdotjs, siNuxt, siPreact, siQwik, siReact, siReactrouter, siSolid, siStencil, siSvelte, siVuedotjs,
  siBabel, siBiome, siBun, siChai, siCloudflareworkers, siDeno, siEsbuild, siEslint, siJasmine, siJest, siMocha, siNodedotjs, siNpm, siNvm, siOxc,
  siPnpm, siPostcss, siPrettier, siRolldown, siRollupdotjs, siSwc, siTsnode, siTurbo, siTypescript, siUnjs, siVite, siVitest, siWebpack, siYarn,
} from 'simple-icons'

type Icon = { path: string; hex: string }
// Logos from Simple Icons, keyed by synced note id. Tools built by one project share its logo (Oxlint → Oxc, jiti → UnJS).
// Black logos get a light colour so they show on the dark surface: Bun its cream, Deno ink.
const of = (i: Icon, color = `#${i.hex}`) => ({ path: i.path, color })
const BUN = of(siBun, '#fbf0df')
const DENO = of(siDeno, '#f0efec')
export const LOGOS: Record<string, { path: string; color: string }> = {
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
  koa: of(siKoa, '#f0efec'), hono: of(siHono), adonisjs: of(siAdonisjs), trpc: of(siTrpc), fresh: of(siFresh), rails: of(siRubyonrails), laravel: of(siLaravel),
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
  // Python: pip uses the PyPI logo, ty its maker Astral's, Pyrefly and Pyre Meta's
  ruff: of(siRuff), uv: of(siUv), poetry: of(siPoetry), pdm: of(siPdm), pip: of(siPypi, '#73a6d9'), black: of(siBlack, '#f0efec'),
  ty: of(siAstral, '#d7ff64'), pyrefly: of(siMeta, '#3b8ef0'), 'pyre-check': of(siMeta, '#3b8ef0'),
  // editors, keyed `ed-<id>` (VS Code has no Simple Icons logo); Kate uses KDE's, GNOME Builder GNOME's, Fleet JetBrains'
  'ed-zed': of(siZedindustries, '#4a85f0'), 'ed-jetbrains-webstorm': of(siWebstorm, '#21d789'), 'ed-eclipse': of(siEclipseide, '#a68cf0'), 'ed-netbeans': of(siApachenetbeanside),
  'ed-sublime': of(siSublimetext), 'ed-notepad': of(siNotepadplusplus), 'ed-cursor': of(siCursor, '#f0efec'), 'ed-windsurf': of(siWindsurf, '#58e5bb'), 'ed-lapce': of(siLapce),
  'ed-kate': of(siKde), 'ed-gnome-builder': of(siGnome), 'ed-fleet': of(siJetbrains, '#f0efec'),
  biome: of(siBiome), prettier: of(siPrettier), nvm: of(siNvm), mocha: of(siMocha), vitest: of(siVitest), jest: of(siJest), jasmine: of(siJasmine), chai: of(siChai),
}
