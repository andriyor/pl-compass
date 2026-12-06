import { siApple, siC, siCplusplus, siDart, siDotnet, siElixir, siGo, siHaskell, siJavascript, siJulia, siKotlin, siOpenjdk, siPhp, siPython, siRuby, siRust, siSwift, siTypescript, siZig } from 'simple-icons'
import type { LangId } from '../languages/languages.ts'

// Brand colours from Simple Icons, lifted where they fall below 3:1 on the dark surface
// (Rust / OpenJDK / Apple black → ink; C++, Python, .NET, Dart, Elixir, Ruby, Haskell → a lighter tone).
const ICONS: Record<LangId, { path: string; color: string }> = {
  c: { path: siC.path, color: `#${siC.hex}` },
  cpp: { path: siCplusplus.path, color: '#659ad2' },
  js: { path: siJavascript.path, color: `#${siJavascript.hex}` },
  ts: { path: siTypescript.path, color: '#4a8fdd' },
  python: { path: siPython.path, color: '#ffd43b' },
  rust: { path: siRust.path, color: '#f0efec' },
  zig: { path: siZig.path, color: `#${siZig.hex}` },
  php: { path: siPhp.path, color: `#${siPhp.hex}` },
  go: { path: siGo.path, color: `#${siGo.hex}` },
  java: { path: siOpenjdk.path, color: '#f0efec' },
  swift: { path: siSwift.path, color: `#${siSwift.hex}` },
  csharp: { path: siDotnet.path, color: '#a88bfa' },
  objc: { path: siApple.path, color: '#f0efec' },
  julia: { path: siJulia.path, color: '#b07fd0' },
  kotlin: { path: siKotlin.path, color: '#9a7bff' },
  dart: { path: siDart.path, color: '#2ba7e6' },
  elixir: { path: siElixir.path, color: '#a77fd6' },
  ruby: { path: siRuby.path, color: '#e0503f' },
  haskell: { path: siHaskell.path, color: '#9a8cc2' },
}

// Works in HTML and nested inside another <svg> (x/y position it there).
export function LangIcon({ id, size = 16, x, y, className }: { id: LangId; size?: number; x?: number; y?: number; className?: string }) {
  const icon = ICONS[id]
  return (
    <svg x={x} y={y} width={size} height={size} viewBox="0 0 24 24" aria-hidden className={className}>
      <path d={icon.path} fill={icon.color} fillRule="evenodd" />
    </svg>
  )
}
