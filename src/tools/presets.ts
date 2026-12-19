// ESLint presets worth starting from, hand-written. Versions, peer ranges and rules read from each npm package;
// downloads are npm's weekly count. Snapshot taken 2026-12-19.
export const PRESETS_AS_OF = '2026-12-19'

export type PresetKind = 'base' | 'framework' | 'extra' | 'style'
export const KINDS: Record<PresetKind, { title: string; note: string }> = {
  base: { title: 'Base layer', note: 'Correctness rules almost every project uses, with no opinions on style.' },
  framework: { title: 'Framework', note: 'Rules for one framework, on top of the base.' },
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

export const FORMATTING: Record<Formatting, string> = {
  none: 'none',
  off: 'turns them off',
  own: 'own rules',
  prettier: 'runs Prettier',
}

// The same opinions across the style guides, with each one's default options. '' means the preset leaves the rule alone.
export const OPINION_COLS = ['Airbnb', 'Standard', 'neostandard', 'antfu', 'XO', 'GitHub'] as const
export const OPINIONS: { rule: string; values: Record<(typeof OPINION_COLS)[number], string> }[] = [
  { rule: 'Semicolons', values: { Airbnb: 'always', Standard: 'never', neostandard: 'never (option)', antfu: 'never (option)', XO: 'always (option)', GitHub: 'Prettier: always' } },
  { rule: 'Quotes', values: { Airbnb: 'single', Standard: 'single', neostandard: 'single', antfu: 'single', XO: 'single', GitHub: 'Prettier: double' } },
  { rule: 'Indent', values: { Airbnb: '2 spaces', Standard: '2 spaces', neostandard: '2 spaces', antfu: '2 spaces', XO: 'tabs (option)', GitHub: 'Prettier: 2 spaces' } },
  { rule: 'console.log', values: { Airbnb: 'warn', Standard: '', neostandard: '', antfu: 'error (warn/error allowed)', XO: '', GitHub: 'error' } },
  { rule: 'Default exports', values: { Airbnb: 'preferred when a file exports one thing', Standard: '', neostandard: '', antfu: '', XO: '', GitHub: '' } },
  { rule: 'import * as', values: { Airbnb: 'allowed (rule off)', Standard: '', neostandard: '', antfu: '', XO: '', GitHub: 'banned' } },
]
