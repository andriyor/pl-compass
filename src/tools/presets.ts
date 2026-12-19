// ESLint presets worth starting from, hand-written. Versions, peer ranges and rules read from each npm package;
// downloads are npm's weekly count. Snapshot taken 2026-12-19. The table sorts each group by downloads, so order here doesn't matter.
export const PRESETS_AS_OF = '2026-12-19'

export type PresetKind = 'base' | 'framework' | 'extra' | 'style'
export const KINDS: Record<PresetKind, { title: string; note: string }> = {
  base: { title: 'Base layer', note: 'Correctness rules almost every project uses, with no opinions on style.' },
  framework: { title: 'React', note: 'Hooks, JSX, accessibility and Fast Refresh plugins, and Next.js, which bundles the first three.' },
  extra: { title: 'Extra rules', note: 'Plugins you add for more checks; each has its own recommended config.' },
  style: { title: 'Full style guides', note: 'One team’s opinions on everything, formatting included. Pick one at most.' },
}

// How a preset deals with formatting: none of its business, switches ESLint’s off, has its own rules, or runs Prettier.
export type Formatting = 'none' | 'off' | 'own' | 'prettier'

export type Preset = {
  name: string
  pkg: string
  url: string
  kind: PresetKind
  covers: string
  formatting: Formatting
  ts: string
  flat: boolean
  weekly: number
  version: string
  released: string
}

export const PRESETS: Preset[] = [
  { name: 'ESLint recommended', pkg: '@eslint/js', url: 'https://eslint.org/docs/latest/rules/', kind: 'base', covers: 'ESLint’s own rules marked recommended: likely bugs such as unreachable code, undefined variables and duplicate keys.', formatting: 'none', ts: 'add typescript-eslint', flat: true, weekly: 190_144_147, version: '10.0.1', released: '2026-02-06' },
  { name: 'typescript-eslint', pkg: 'typescript-eslint', url: 'https://typescript-eslint.io/users/configs', kind: 'base', covers: 'TypeScript rules in tiers: recommended, strict and stylistic, each with a type-checked variant that reads your types.', formatting: 'none', ts: 'yes', flat: true, weekly: 129_556_423, version: '8.76.0', released: '2026-12-14' },
  { name: 'Prettier off-switch', pkg: 'eslint-config-prettier', url: 'https://github.com/prettier/eslint-config-prettier', kind: 'base', covers: 'No rules of its own: turns off every ESLint rule that would fight Prettier. Goes last in the config.', formatting: 'off', ts: 'yes', flat: true, weekly: 73_889_335, version: '10.2.0', released: '2026-12-08' },
  { name: 'React Hooks', pkg: 'eslint-plugin-react-hooks', url: 'https://react.dev/reference/eslint-plugin-react-hooks', kind: 'framework', covers: 'React’s official plugin: rules of hooks and effect dependencies, and now the React Compiler’s rules too (purity, refs, setState in effects), so the separate compiler plugin isn’t needed.', formatting: 'none', ts: 'yes', flat: true, weekly: 126_043_261, version: '7.1.1', released: '2026-04-17' },
  { name: 'You Might Not Need an Effect', pkg: 'eslint-plugin-react-you-might-not-need-an-effect', url: 'https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect', kind: 'framework', covers: 'React’s “You Might Not Need an Effect” guide as rules: derived state, chained updates and event logic kept in useEffect, each linking to its section of the guide. Also runs in Oxlint.', formatting: 'none', ts: 'yes', flat: true, weekly: 2_030_931, version: '1.4.0', released: '2026-12-03' },
  { name: 'eslint-plugin-react', pkg: 'eslint-plugin-react', url: 'https://github.com/jsx-eslint/eslint-plugin-react', kind: 'framework', covers: 'The classic JSX rules: missing keys, unknown props, dangerous HTML. Turn on jsx-runtime for the new JSX transform. Its peer range stops at ESLint 9.7.', formatting: 'none', ts: 'yes', flat: true, weekly: 83_798_531, version: '7.37.5', released: '2025-04-03' },
  { name: 'ESLint React', pkg: '@eslint-react/eslint-plugin', url: 'https://github.com/Rel1cx/eslint-react', kind: 'framework', covers: 'A newer rewrite of eslint-plugin-react, TypeScript-first and built for React 19, split into smaller plugins (react-x, react-dom, hooks-extra).', formatting: 'none', ts: 'yes, typed presets', flat: true, weekly: 2_938_298, version: '5.30.9', released: '2026-12-12' },
  { name: 'jsx-a11y', pkg: 'eslint-plugin-jsx-a11y', url: 'https://github.com/jsx-eslint/eslint-plugin-jsx-a11y', kind: 'framework', covers: 'Accessibility in JSX: alt text, labels, valid ARIA, click handlers on non-interactive elements. Next.js includes it.', formatting: 'none', ts: 'yes', flat: true, weekly: 67_191_397, version: '6.10.2', released: '2024-10-26' },
  { name: 'React Refresh', pkg: 'eslint-plugin-react-refresh', url: 'https://github.com/ArnaudBarre/eslint-plugin-react-refresh', kind: 'framework', covers: 'One rule, only-export-components: warns when a file exports more than components, which breaks hot reload. In Vite’s React template.', formatting: 'none', ts: 'yes', flat: true, weekly: 32_877_832, version: '0.5.8', released: '2026-11-15' },
  { name: 'Next.js', pkg: 'eslint-config-next', url: 'https://nextjs.org/docs/app/api-reference/config/eslint', kind: 'framework', covers: 'React, Hooks and Next.js rules; core-web-vitals turns the performance ones into errors.', formatting: 'none', ts: 'yes, next/typescript', flat: true, weekly: 46_789_987, version: '16.5.3', released: '2026-12-17' },
  { name: 'unicorn', pkg: 'eslint-plugin-unicorn', url: 'https://github.com/sindresorhus/eslint-plugin-unicorn', kind: 'extra', covers: 'Over 100 opinionated rules for modern JavaScript: node: imports, for…of over forEach, kebab-case file names.', formatting: 'none', ts: 'yes', flat: true, weekly: 10_166_892, version: '81.0.2', released: '2026-12-13' },
  { name: 'SonarJS', pkg: 'eslint-plugin-sonarjs', url: 'https://github.com/SonarSource/SonarJS', kind: 'extra', covers: 'SonarQube’s bug and code-smell rules: cognitive complexity, identical branches, duplicated strings.', formatting: 'none', ts: 'yes', flat: true, weekly: 7_170_884, version: '4.2.3', released: '2026-11-25' },
  { name: 'Airbnb', pkg: 'eslint-config-airbnb-base', url: 'https://github.com/airbnb/javascript', kind: 'style', covers: 'The best-known style guide, with React in eslint-config-airbnb. Old-style config only, and stuck on ESLint 8.', formatting: 'own', ts: 'third-party add-on', flat: false, weekly: 6_655_866, version: '15.0.0', released: '2021-11-09' },
  { name: 'Standard', pkg: 'eslint-config-standard', url: 'https://github.com/standard/standard', kind: 'style', covers: '“No configuration”: no semicolons, two spaces, single quotes. Its ESLint config stopped at ESLint 8.', formatting: 'own', ts: 'separate package', flat: false, weekly: 3_328_923, version: '17.1.0', released: '2023-05-29' },
  { name: 'neostandard', pkg: 'neostandard', url: 'https://github.com/neostandard/neostandard', kind: 'style', covers: 'Standard’s successor for flat config, with TypeScript and JSX built in and options for semicolons or no style rules.', formatting: 'own', ts: 'yes', flat: true, weekly: 404_608, version: '0.14.2', released: '2026-12-06' },
  { name: 'antfu', pkg: '@antfu/eslint-config', url: 'https://github.com/antfu/eslint-config', kind: 'style', covers: 'One function that sets up JS, TS, Vue, React, JSON, YAML and Markdown, and formats through ESLint Stylistic instead of Prettier.', formatting: 'own', ts: 'yes', flat: true, weekly: 809_928, version: '10.0.0', released: '2026-10-23' },
  { name: 'XO', pkg: 'eslint-config-xo', url: 'https://github.com/xojs/eslint-config-xo', kind: 'style', covers: 'Sindre Sorhus’s strict style, also as the xo CLI that bundles unicorn and import rules. Tabs by default.', formatting: 'own', ts: 'yes', flat: true, weekly: 444_022, version: '9.0.0', released: '2026-12-12' },
  { name: 'GitHub', pkg: 'eslint-plugin-github', url: 'https://github.com/github/eslint-plugin-github', kind: 'style', covers: 'GitHub’s own rules plus import, i18n and accessibility checks, with browser, React and TypeScript configs.', formatting: 'prettier', ts: 'yes', flat: true, weekly: 199_158, version: '6.1.2', released: '2026-07-29' },
]

// Stars are the GitHub repo's on the same snapshot date.
// Oxlint reuses ESLint's rule names but is its own linter, so its presets and helpers sit apart from the table.
export const OXLINT: { name: string; pkg: string; url: string; covers: string; weekly?: number; stars?: number; version: string; released: string }[] = [
  { name: 'Oxlint defaults', pkg: 'oxlint', url: 'https://oxc.rs/docs/guide/usage/linter/rules.html', covers: 'With no config, only the correctness category: code that is outright wrong or useless. Turn on more categories and plugins (react, import, unicorn…) yourself.', weekly: 61_402_049, stars: 23_923, version: '1.98.0', released: '2026-12-14' },
  { name: 'ESLint presets, ported', pkg: 'oxlint-config-presets', url: 'https://github.com/popup-plus/oxlint-config-presets', covers: 'Airbnb, Standard, typescript-eslint’s tiers and others rewritten as Oxlint configs you extend, so you can keep the preset you had in ESLint.', weekly: 15_525, stars: 19, version: '0.1.42', released: '2026-12-18' },
  { name: 'nkzw', pkg: '@nkzw/oxlint-config', url: 'https://github.com/nkzw-tech/oxlint-config', covers: 'Nakazawa Tech’s strict config: every category off and each rule picked by hand, errors only, no style rules, type-aware through tsrs. Bans instanceof, console.log, test.only and import * as.', weekly: 858_109, stars: 292, version: '4.2.1', released: '2026-12-12' },
  { name: 'Cloudflare', pkg: '@cloudflare/oxlint-config', url: 'https://github.com/cloudflare/oxlint-config', covers: 'nkzw plus stricter TypeScript: the no-unsafe-* rules, no non-null assertions, floating and misused promises, exhaustive switches and import type, relaxed in tests and plain JS. Has a Vite+ entry. Used by workers-sdk, firecrawl and RSSHub.', weekly: 656_758, stars: 542, version: '0.3.0', released: '2026-12-12' },
  { name: 'Mine', pkg: 'github:andriyor/oxlint-config', url: 'https://github.com/andriyor/oxlint-config', covers: 'Stays close to ESLint recommended and typescript-eslint’s type-checked tier (ported), type-aware through tsgolint, in base, react and vitest pieces. React adds Hooks, React Refresh, TanStack Query and You Might Not Need an Effect.', version: '0.4.0', released: '2026-12-05' },
  { name: 'Run both', pkg: 'eslint-plugin-oxlint', url: 'https://github.com/oxc-project/eslint-plugin-oxlint', covers: 'For ESLint: turns off every rule Oxlint already checks, so Oxlint runs first and fast and ESLint keeps only the rules Oxlint lacks.', weekly: 2_053_035, stars: 461, version: '1.98.0', released: '2026-12-14' },
  { name: 'Migrate', pkg: '@oxlint/migrate', url: 'https://github.com/oxc-project/oxlint-migrate', covers: 'npx @oxlint/migrate writes a .oxlintrc.json from your ESLint flat config, keeping plugins Oxlint lacks as JS plugins; --details lists the rules it couldn’t carry over.', weekly: 99_947, stars: 192, version: '1.98.0', released: '2026-12-14' },
]

export const FORMATTING: Record<Formatting, string> = {
  none: 'none',
  off: 'turns them off',
  own: 'own rules',
  prettier: 'runs Prettier',
}

// The same opinions across the style guides, with each one's default options. '' means the preset leaves the rule alone.
export const OPINION_COLS = ['Airbnb', 'Standard', 'neostandard', 'antfu', 'XO', 'GitHub', 'nkzw'] as const
export const OPINIONS: { rule: string; values: Record<(typeof OPINION_COLS)[number], string> }[] = [
  { rule: 'Semicolons', values: { Airbnb: 'always', Standard: 'never', neostandard: 'never (option)', antfu: 'never (option)', XO: 'always (option)', GitHub: 'Prettier: always', nkzw: '' } },
  { rule: 'Quotes', values: { Airbnb: 'single', Standard: 'single', neostandard: 'single', antfu: 'single', XO: 'single', GitHub: 'Prettier: double', nkzw: '' } },
  { rule: 'Indent', values: { Airbnb: '2 spaces', Standard: '2 spaces', neostandard: '2 spaces', antfu: '2 spaces', XO: 'tabs (option)', GitHub: 'Prettier: 2 spaces', nkzw: '' } },
  { rule: 'console.log', values: { Airbnb: 'warn', Standard: '', neostandard: '', antfu: 'error (warn/error allowed)', XO: '', GitHub: 'error', nkzw: 'error' } },
  { rule: 'Default exports', values: { Airbnb: 'preferred when a file exports one thing', Standard: '', neostandard: '', antfu: '', XO: '', GitHub: '', nkzw: '' } },
  { rule: 'import * as', values: { Airbnb: 'allowed (rule off)', Standard: '', neostandard: '', antfu: '', XO: '', GitHub: 'banned', nkzw: 'banned' } },
]
