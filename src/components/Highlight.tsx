import { createHighlighterCoreSync } from 'shiki/core'
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript'
import go from 'shiki/langs/go.mjs'
import javascript from 'shiki/langs/javascript.mjs'
import json from 'shiki/langs/json.mjs'
import proto from 'shiki/langs/proto.mjs'
import python from 'shiki/langs/python.mjs'
import typescript from 'shiki/langs/typescript.mjs'
import xml from 'shiki/langs/xml.mjs'
import yaml from 'shiki/langs/yaml.mjs'
import theme from 'shiki/themes/vitesse-dark.mjs'
import type { LanguageRegistration } from 'shiki/core'
// GraphQL and HTTP copied from shiki/langs without their embedded grammars (JSX, TSX, shell: ~400 kB for code these pages never embed).
// Regenerate: take the last entry of each module's default export and delete its embeddedLangs.
import grammars from './grammars.json' with { type: 'json' }
const own = grammars as unknown as Record<'graphql' | 'http', LanguageRegistration>

// Only the grammars these pages use. HTTP bodies still colour as JSON or XML, which are loaded anyway.
const shiki = createHighlighterCoreSync({ themes: [theme], langs: [go, own.graphql, own.http, javascript, json, proto, python, typescript, xml, yaml], engine: createJavaScriptRegexEngine() })

export type Lang = 'go' | 'http' | 'javascript' | 'json' | 'proto' | 'python' | 'typescript' | 'xml' | 'yaml' | 'graphql' | 'text'
const BY_EXT: Record<string, Lang> = { go: 'go', js: 'javascript', mjs: 'javascript', cjs: 'javascript', ts: 'typescript', py: 'python', json: 'json', yaml: 'yaml', yml: 'yaml', proto: 'proto', graphql: 'graphql', wsdl: 'xml', xml: 'xml' }
// Coloured tokens only; the surrounding <pre> keeps the page's own background and font.
// Language: `lang` if given, else the file's extension, else `fallback` (for names like "request" or "numpy").
export function Highlight({ code, file = '', lang, fallback = 'text' }: { code: string; file?: string; lang?: Lang; fallback?: Lang }) {
  lang ??= BY_EXT[file.split('.').pop()!] ?? fallback
  const lines = shiki.codeToTokensBase(code, { lang, theme: 'vitesse-dark' })
  return lines.map((line, i) => (
    <span key={i}>
      {line.map((t, j) => <span key={j} style={{ color: t.color, fontStyle: t.fontStyle === 1 ? 'italic' : undefined }}>{t.content}</span>)}
      {i < lines.length - 1 && '\n'}
    </span>
  ))
}
