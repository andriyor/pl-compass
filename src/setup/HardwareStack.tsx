import { useRef, useState, type CSSProperties, type ReactNode } from 'react'

// An exploded 3D view of the Pi stack, in CSS 3D (no WebGL): every part is a box of six faces, sized in millimetres.
// shortcut: stylised shapes and a guessed stacking order (UPS under the Pi, M.2 then DAC on top); fix LAYERS if the real build differs.
const MM = 3 // px per mm

type BoxProps = { x?: number; y?: number; z?: number; w: number; h: number; d: number; color: string; top?: CSSProperties; children?: ReactNode }
// x, y on the board plane, z up; all in mm. Sides are the same colour, darkened, so the box reads as solid.
function Box({ x = 0, y = 0, z = 0, w, h, d, color, top, children }: BoxProps) {
  const [W, H, D] = [w * MM, h * MM, d * MM]
  const face = (s: CSSProperties, shade: number): CSSProperties => ({ position: 'absolute', background: color, filter: `brightness(${shade})`, backfaceVisibility: 'visible', ...s })
  return (
    <div style={{ position: 'absolute', left: x * MM, top: y * MM, width: W, height: H, transform: `translateZ(${z * MM}px)`, transformStyle: 'preserve-3d' }}>
      <div style={face({ inset: 0 }, 0.45)} />
      <div style={face({ left: 0, top: 0, width: W, height: D, transformOrigin: 'top', transform: 'rotateX(90deg)' }, 0.6)} />
      <div style={face({ left: 0, top: H, width: W, height: D, transformOrigin: 'top', transform: 'rotateX(90deg)' }, 0.8)} />
      <div style={face({ left: 0, top: 0, width: D, height: H, transformOrigin: 'left', transform: 'rotateY(-90deg)' }, 0.7)} />
      <div style={face({ left: W, top: 0, width: D, height: H, transformOrigin: 'left', transform: 'rotateY(-90deg)' }, 0.55)} />
      <div style={{ ...face({ inset: 0, transform: `translateZ(${D}px)` }, 1), ...top }}>{children}</div>
    </div>
  )
}

const PCB = { backgroundImage: 'radial-gradient(circle, rgba(255,255,255,.18) 1px, transparent 1.5px)', backgroundSize: '9px 9px' }
const board = (w: number, color: string) => <Box w={w} h={56} d={1.6} color={color} top={{ ...PCB, borderRadius: 6 }} />
const header = (z: number) => <Box x={7} y={1} z={z} w={51} h={5} d={8.5} color="#1b1b1b" top={{ backgroundImage: 'radial-gradient(circle, #d4af37 1px, transparent 1.6px)', backgroundSize: '7.6px 7.6px' }} />

const LAYERS: { name: string; job: string; height: number; accent: string; parts: ReactNode }[] = [
  {
    name: 'Waveshare UPS HAT (E)', job: 'Four 21700 cells under the board keep the Pi up through power cuts', height: 15, accent: '#4f8cff',
    parts: (
      <>
        {[0, 1, 2, 3].map((i) => <Box key={i} x={7} y={2 + i * 13.3} w={70} h={12.5} d={12.5} color="#2f8f55" top={{ borderRadius: 6, backgroundImage: 'linear-gradient(90deg, #c9ced6 0 4%, transparent 4% 96%, #c9ced6 96%)' }} />)}
        <div style={{ position: 'absolute', transform: `translateZ(${13 * MM}px)`, transformStyle: 'preserve-3d' }}>{board(85, '#1d3f7a')}</div>
      </>
    ),
  },
  {
    name: 'Raspberry Pi 5, 8 GB', job: 'The board, with the Active Cooler on the SoC and the GPIO header carrying everything above', height: 17, accent: '#3ccf6e',
    parts: (
      <>
        {board(85, '#1f6b3a')}
        <Box x={18} y={12} z={1.6} w={34} h={34} d={7} color="#b8bec7" top={{ backgroundImage: 'radial-gradient(circle, #2b2f36 0 34%, #8d949e 35% 38%, transparent 39%), repeating-linear-gradient(90deg, #c9ced6 0 4px, #9aa1ab 4px 6px)' }} />
        {header(1.6)}
        <Box x={66} y={2} z={1.6} w={21} h={16} d={13.5} color="#c3c8cf" />
        <Box x={68} y={21} z={1.6} w={17} h={14} d={16} color="#c3c8cf" top={{ backgroundImage: 'linear-gradient(#1f4fa8 0 0)', backgroundSize: '60% 30%', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' }} />
        <Box x={68} y={38} z={1.6} w={17} h={14} d={16} color="#c3c8cf" top={{ backgroundImage: 'linear-gradient(#222 0 0)', backgroundSize: '60% 30%', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' }} />
      </>
    ),
  },
  {
    name: 'PCIe to M.2 HAT', job: 'An NVMe SSD on the Pi’s PCIe lane, via a ribbon cable', height: 5, accent: '#c084fc',
    parts: (
      <>
        {board(65, '#24262b')}
        <Box x={10} y={17} z={1.6} w={42} h={22} d={2.2} color="#111318" top={{ backgroundImage: 'linear-gradient(#3a3f48 0 0), linear-gradient(#d4af37 0 0)', backgroundSize: '40% 60%, 6% 70%', backgroundPosition: '45% 50%, 98% 50%', backgroundRepeat: 'no-repeat' }} />
      </>
    ),
  },
  {
    name: 'IQaudio DAC+', job: 'The sound card: RCA line out to the speakers', height: 14, accent: '#f59e0b',
    parts: (
      <>
        {board(65, '#2b5f6b')}
        {header(-8.5)}
        <Box x={2} y={44} z={1.6} w={12} h={11} d={12} color="#c33b3b" top={{ borderRadius: '50%' }} />
        <Box x={16} y={44} z={1.6} w={12} h={11} d={12} color="#e6e6e6" top={{ borderRadius: '50%' }} />
        <Box x={32} y={46} z={1.6} w={7} h={9} d={6} color="#1b1b1b" top={{ borderRadius: '50%' }} />
      </>
    ),
  },
]

export function HardwareStack() {
  const [rot, setRot] = useState({ x: 58, z: -38 })
  const [gap, setGap] = useState(16)
  const [hover, setHover] = useState<number | null>(null)
  const drag = useRef<{ x: number; y: number } | null>(null)
  // Each layer starts where the ones below it end, plus the explode gap.
  const bases = LAYERS.map((_, i) => LAYERS.slice(0, i).reduce((sum, l) => sum + l.height, 0) + i * gap)
  const top = bases.at(-1)! + LAYERS.at(-1)!.height
  return (
    <div className="grid gap-4 rounded-xl bg-surface p-4 ring-1 ring-white/10 lg:grid-cols-[1fr_18rem]">
      <div
        className="relative h-[480px] cursor-grab touch-none overflow-hidden rounded-lg bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,.06),transparent_70%)] select-none active:cursor-grabbing"
        style={{ perspective: 1400 }}
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, y: e.clientY }
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          if (!drag.current) return
          const dx = e.clientX - drag.current.x
          const dy = e.clientY - drag.current.y
          drag.current = { x: e.clientX, y: e.clientY }
          setRot((r) => ({ x: Math.min(85, Math.max(0, r.x - dy * 0.4)), z: r.z + dx * 0.4 }))
        }}
        onPointerUp={() => (drag.current = null)}
        role="img"
        aria-label={`3D view of the stack, bottom to top: ${LAYERS.map((l) => l.name).join(', ')}`}
      >
        <div
          className="absolute top-1/2 left-1/2"
          style={{ transformStyle: 'preserve-3d', transform: `translateY(${(top * MM) / 2.5}px) rotateX(${rot.x}deg) rotateZ(${rot.z}deg) translate(${(-85 * MM) / 2}px, ${(-56 * MM) / 2}px)` }}
        >
          {LAYERS.map((l, i) => (
            <div
              key={l.name}
              onPointerEnter={() => setHover(i)}
              onPointerLeave={() => setHover(null)}
              className="motion-safe:transition-[transform,opacity] motion-safe:duration-300"
              style={{
                position: 'absolute',
                transformStyle: 'preserve-3d',
                transform: `translateZ(${(bases[i] + (hover === i ? 6 : 0)) * MM}px)`,
                opacity: hover === null || hover === i ? 1 : 0.35,
              }}
            >
              {l.parts}
            </div>
          ))}
        </div>
        <p className="pointer-events-none absolute bottom-2 left-3 text-[11px] text-muted">Drag to turn</p>
      </div>

      <div className="flex flex-col gap-3">
        <ol className="flex flex-col-reverse gap-1">
          {LAYERS.map((l, i) => (
            <li
              key={l.name}
              onPointerEnter={() => setHover(i)}
              onPointerLeave={() => setHover(null)}
              className={`rounded-md px-3 py-2 transition ${hover === i ? 'bg-raised' : ''}`}
            >
              <span className="flex items-center gap-2 text-sm text-ink">
                <span className="size-2.5 shrink-0 rounded-full" style={{ background: l.accent }} />
                {l.name}
              </span>
              <span className="mt-0.5 block text-xs text-muted">{l.job}</span>
            </li>
          ))}
        </ol>
        <label className="mt-auto flex flex-col gap-1 text-xs text-muted">
          Pull apart
          <input type="range" min={0} max={45} value={gap} onChange={(e) => setGap(+e.target.value)} className="accent-[#3ccf6e]" />
        </label>
      </div>
    </div>
  )
}
