import {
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
  biome: of(siBiome), prettier: of(siPrettier), nvm: of(siNvm), mocha: of(siMocha), vitest: of(siVitest), jest: of(siJest), jasmine: of(siJasmine), chai: of(siChai),
}
