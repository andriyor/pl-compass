import { siApple, siC, siCplusplus, siDotnet, siGo, siJavascript, siJulia, siKotlin, siOpenjdk, siPhp, siPython, siRescript, siRust, siSwift, siTypescript, siZig } from 'simple-icons'
import type { LangId } from './languages.ts'

// Brand colours from Simple Icons, lifted where they fall below 3:1 on the dark surface
// (Rust / OpenJDK / Apple black → ink, C++ / Python / .NET → their logos' lighter tone).
const ICONS: Partial<Record<LangId, { path: string; color: string }>> = {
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
  rescript: { path: siRescript.path, color: `#${siRescript.hex}` },
}

// Works in HTML and nested inside another <svg> (x/y position it there).
// Languages without a Simple Icons entry (Carbon, Rockstar) get their initial.
export function LangIcon({ id, size = 16, x, y, className }: { id: LangId; size?: number; x?: number; y?: number; className?: string }) {
  const icon = ICONS[id]
  return (
    <svg x={x} y={y} width={size} height={size} viewBox="0 0 24 24" aria-hidden className={className}>
      {icon ? (
        <path d={icon.path} fill={icon.color} fillRule="evenodd" />
      ) : (
        <>
          <rect x={1} y={1} width={22} height={22} rx={5} fill="none" stroke="#c3c2b7" strokeWidth={2} />
          <text x={12} y={17} fontSize={14} fontWeight={700} fill="#f0efec" textAnchor="middle">
            {id === 'carbon' ? 'C' : 'R'}
          </text>
        </>
      )}
    </svg>
  )
}
