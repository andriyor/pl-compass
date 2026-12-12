import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, Environment, Html, Lightformer, OrbitControls, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'

// An exploded 3D model of the Pi stack, built from primitives in millimetres (1 three.js unit = 10 mm).
// Parts are placed from the Pi 5 product photos, the Waveshare size drawing of the PCIe TO M.2 Board (D),
// and shop photos of the UPS HAT (E), IQaudio DAC+ and Active Cooler, so small parts are approximate.
// shortcut: the stacking order (UPS under the Pi, M.2 board then DAC on top) is a guess; reorder LAYERS if the build differs.

// mm on the board (x along the 85 mm edge, y away from the GPIO edge, z up) → three.js position, centred on the Pi.
const P = (x: number, y: number, z: number): [number, number, number] => [(x - 42.5) / 10, z / 10, (y - 28) / 10]

const Metal = ({ c = '#d4d8de', r = 0.32 }: { c?: string; r?: number }) => <meshStandardMaterial color={c} metalness={1} roughness={r} />
const Alu = () => <meshStandardMaterial color="#c9ced6" metalness={0.9} roughness={0.42} />
const Gold = () => <meshStandardMaterial color="#d9b45a" metalness={1} roughness={0.22} />
const Brass = () => <meshStandardMaterial color="#c8a24a" metalness={1} roughness={0.35} />
const Plastic = ({ c, r = 0.55 }: { c: string; r?: number }) => <meshStandardMaterial color={c} roughness={r} />
const Glow = ({ c, on = 2 }: { c: string; on?: number }) => <meshStandardMaterial color={c} emissive={c} emissiveIntensity={on} />

type BoxProps = { x: number; y: number; z: number; w: number; h: number; d: number; r?: number; children: ReactNode }
// A box from its corner (x, y, z) and size (w along x, h along y, d up), optionally with rounded edges.
function Box({ x, y, z, w, h, d, r, children }: BoxProps) {
  const pos = P(x + w / 2, y + h / 2, z + d / 2)
  const args: [number, number, number] = [w / 10, d / 10, h / 10]
  return r ? (
    <RoundedBox args={args} radius={r / 10} smoothness={3} position={pos}>{children}</RoundedBox>
  ) : (
    <mesh position={pos}><boxGeometry args={args} />{children}</mesh>
  )
}

type CylProps = { x: number; y: number; z: number; r: number; len: number; axis?: 'x' | 'y' | 'z'; seg?: number; children: ReactNode }
// A cylinder centred on (x, y, z), lying along the board's x or y axis or standing up (z).
function Cyl({ x, y, z, r, len, axis = 'z', seg = 32, children }: CylProps) {
  const rot: [number, number, number] = axis === 'x' ? [0, 0, Math.PI / 2] : axis === 'y' ? [Math.PI / 2, 0, 0] : [0, 0, 0]
  return (
    <mesh position={P(x, y, z)} rotation={rot}>
      <cylinderGeometry args={[r / 10, r / 10, len / 10, seg]} />
      {children}
    </mesh>
  )
}

// ---------- canvas textures: solder mask, traces, silkscreen, chip markings ----------

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const S = 12 // texture px per mm
const SILK = '#f4f4f0'
type Ink = {
  g: CanvasRenderingContext2D
  text: (x: number, y: number, size: number, s: string, o?: { weight?: number; rot?: number; color?: string; align?: CanvasTextAlign }) => void
  pads: (x: number, y: number, cols: number, rows: number, pitch: number) => void
}
function canvasTexture(c: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}
function boardTexture(w: number, h: number, mask: string, ring: string, seed: number, holes: [number, number][], draw: (ink: Ink) => void) {
  const c = document.createElement('canvas')
  c.width = w * S
  c.height = h * S
  const g = c.getContext('2d')!
  g.scale(S, S)
  g.fillStyle = mask
  g.fillRect(0, 0, w, h)
  // Copper traces under the mask: a slightly lighter shade, routed in 0/45/90 degree runs, ending in vias.
  const rand = rng(seed)
  g.strokeStyle = 'rgba(255,255,255,0.08)'
  g.lineCap = 'round'
  for (let i = 0; i < 110; i++) {
    let px = rand() * w
    let py = rand() * h
    g.lineWidth = rand() < 0.15 ? 0.8 : 0.22
    g.beginPath()
    g.moveTo(px, py)
    for (let k = 0; k < 3; k++) {
      const len = 3 + rand() * 12
      const dir = Math.floor(rand() * 8) * (Math.PI / 4)
      px += Math.cos(dir) * len
      py += Math.sin(dir) * len
      g.lineTo(px, py)
    }
    g.stroke()
    g.fillStyle = 'rgba(214,180,90,0.6)'
    g.beginPath()
    g.arc(px, py, 0.3, 0, Math.PI * 2)
    g.fill()
  }
  // Tiny passives (0402 resistors and capacitors) scattered as printed pads.
  for (let i = 0; i < 70; i++) {
    const px = rand() * (w - 4) + 2
    const py = rand() * (h - 4) + 2
    const vert = rand() < 0.5
    g.fillStyle = rand() < 0.5 ? '#2a2a2a' : '#8a6b3c'
    g.fillRect(px, py, vert ? 0.5 : 1, vert ? 1 : 0.5)
  }
  for (const [hx, hy] of holes) {
    g.fillStyle = ring
    g.beginPath()
    g.arc(hx, hy, 3, 0, Math.PI * 2)
    g.fill()
  }
  const ink: Ink = {
    g,
    text: (x, y, size, s, o = {}) => {
      g.save()
      g.translate(x, y)
      g.rotate(o.rot ?? 0)
      g.fillStyle = o.color ?? SILK
      g.font = `${o.weight ?? 600} ${size}px ui-sans-serif, Helvetica, Arial, sans-serif`
      g.textBaseline = 'middle'
      g.textAlign = o.align ?? 'left'
      g.fillText(s, 0, 0)
      g.restore()
    },
    pads: (x, y, cols, rows, pitch) => {
      g.fillStyle = '#d6b25e'
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) g.fillRect(x + i * pitch - 0.45, y + j * pitch - 0.45, 0.9, 0.9)
    },
  }
  draw(ink)
  const t = canvasTexture(c)
  t.flipY = false
  t.repeat.set(1 / w, 1 / h)
  return t
}

function labelTexture(lines: string[], bg: string, fg: string, w = 256, h = 256) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')!
  g.fillStyle = bg
  g.fillRect(0, 0, w, h)
  g.fillStyle = fg
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  const size = Math.min(h * 0.24, (w * 0.8) / Math.max(...lines.map((l) => l.length)) / 0.6)
  lines.forEach((l, i) => {
    g.font = `${i === 0 ? 700 : 500} ${i === 0 ? size : size * 0.7}px ui-sans-serif, Helvetica, Arial, sans-serif`
    g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size * 1.1)
  })
  return canvasTexture(c)
}

// A chip: a dark package with its marking printed on top, and gull-wing leads for the TSSOP/SOIC kind.
function Chip({ x, y, w, h, d = 1, lines, z = 1.6, leads = false, bg = '#17181b' }: { x: number; y: number; w: number; h: number; d?: number; lines: string[]; z?: number; leads?: boolean; bg?: string }) {
  const tex = useMemo(() => labelTexture(lines, bg, '#9a9ca3', 256, Math.max(32, Math.round((256 * h) / w))), [lines, w, h, bg])
  return (
    <>
      <Box x={x} y={y} z={z} w={w} h={h} d={d}><Plastic c={bg} r={0.4} /></Box>
      <mesh position={P(x + w / 2, y + h / 2, z + d + 0.02)} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[w / 10, h / 10]} />
        <meshStandardMaterial map={tex} roughness={0.5} />
      </mesh>
      {leads && [y - 0.7, y + h].map((ly) => <Box key={ly} x={x + 0.3} y={ly} z={z} w={w - 0.6} h={0.7} d={0.25}><Metal c="#bfc3c9" /></Box>)}
    </>
  )
}

type Hole = [number, number]
type Cuts = { circles?: [number, number, number][]; slots?: [number, number, number, number][]; notch?: [number, number, number] }
// A PCB: a rounded outline (optionally notched along the GPIO edge) with real holes and cut-outs, solder mask and silkscreen on top.
function Board({ w = 85, h = 56, mask, edge, ring = '#d6b25e', seed, draw, holes, cuts = {} }: { w?: number; h?: number; mask: string; edge: string; ring?: string; seed: number; draw: (ink: Ink) => void; holes: Hole[]; cuts?: Cuts }) {
  const [geo, tex] = useMemo(() => {
    const s = new THREE.Shape()
    const r = 3
    s.moveTo(r, 0)
    if (cuts.notch) {
      const [x0, x1, depth] = cuts.notch
      s.lineTo(x0, 0)
      s.lineTo(x0, depth - 1)
      s.quadraticCurveTo(x0, depth, x0 + 1, depth)
      s.lineTo(x1 - 1, depth)
      s.quadraticCurveTo(x1, depth, x1, depth - 1)
      s.lineTo(x1, 0)
    }
    s.lineTo(w - r, 0)
    s.quadraticCurveTo(w, 0, w, r)
    s.lineTo(w, h - r)
    s.quadraticCurveTo(w, h, w - r, h)
    s.lineTo(r, h)
    s.quadraticCurveTo(0, h, 0, h - r)
    s.lineTo(0, r)
    s.quadraticCurveTo(0, 0, r, 0)
    for (const [hx, hy] of holes) s.holes.push(new THREE.Path().absarc(hx, hy, 1.375, 0, Math.PI * 2, true))
    for (const [cx, cy, cr] of cuts.circles ?? []) s.holes.push(new THREE.Path().absarc(cx, cy, cr, 0, Math.PI * 2, true))
    for (const [sx, sy, sw, sh] of cuts.slots ?? []) {
      // A vertical pill: half circles at the top and bottom.
      const rr = sw / 2
      const p = new THREE.Path()
      p.absarc(sx + rr, sy + rr, rr, Math.PI, 0, false)
      p.lineTo(sx + sw, sy + sh - rr)
      p.absarc(sx + rr, sy + sh - rr, rr, 0, Math.PI, false)
      p.lineTo(sx, sy + rr)
      s.holes.push(p)
    }
    const g = new THREE.ExtrudeGeometry(s, { depth: 1.6, bevelEnabled: false, curveSegments: 24 })
    // Extruded along +z, so turn it to lie flat with the shape's y running away from the GPIO edge.
    g.rotateX(Math.PI / 2)
    g.scale(0.1, 0.1, 0.1)
    g.translate(-4.25, 0.16, -2.8)
    return [g, boardTexture(w, h, mask, ring, seed, holes, draw)]
    // The drawing callback is inline and stable in what it draws, so it isn't a dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w, h, mask, seed])
  return (
    <mesh geometry={geo}>
      <meshPhysicalMaterial attach="material-0" map={tex} roughness={0.42} clearcoat={0.5} clearcoatRoughness={0.35} />
      <meshStandardMaterial attach="material-1" color={edge} roughness={0.8} />
    </mesh>
  )
}

const PI_HOLES: Hole[] = [[3.5, 3.5], [61.5, 3.5], [3.5, 52.5], [61.5, 52.5]]
const Standoffs = ({ from, to, holes = PI_HOLES }: { from: number; to: number; holes?: Hole[] }) =>
  holes.map(([x, y]) => <Cyl key={`${x}-${y}`} x={x} y={y} z={(from + to) / 2} r={2.6} len={to - from} seg={6}><Brass /></Cyl>)

const GPIO_PINS: [number, number][] = []
for (let i = 0; i < 20; i++) for (let j = 0; j < 2; j++) GPIO_PINS.push([8.37 + i * 2.54, 2.27 + j * 2.54])
// The 40-pin GPIO header: a plastic base with pins up (and, for a stacking header, long pins down under the board).
function Header({ z, base = 2.5, up = 6, down = 0, under = false }: { z: number; base?: number; up?: number; down?: number; under?: boolean }) {
  const b0 = under ? z - base : z
  return (
    <>
      <Box x={7.1} y={1} z={b0} w={50.8} h={5.08} d={base}><Plastic c="#141414" r={0.6} /></Box>
      {GPIO_PINS.map(([px, py]) => (
        <group key={`${px}-${py}`}>
          {up > 0 && <Box x={px - 0.32} y={py - 0.32} z={z} w={0.64} h={0.64} d={up}><Gold /></Box>}
          {down > 0 && <Box x={px - 0.32} y={py - 0.32} z={b0 - down} w={0.64} h={0.64} d={down}><Gold /></Box>}
        </group>
      ))}
    </>
  )
}

// A JST-style connector: a white housing with an opening on top.
const Jst = ({ x, y, w, h, d = 4.5 }: { x: number; y: number; w: number; h: number; d?: number }) => (
  <>
    <Box x={x} y={y} z={1.6} w={w} h={h} d={d}><Plastic c="#efece2" r={0.5} /></Box>
    <Box x={x + 0.5} y={y + 0.5} z={1.6 + d - 0.9} w={w - 1} h={h - 1} d={1}><Plastic c="#2a2a2a" r={0.9} /></Box>
  </>
)

// An electrolytic capacitor: an aluminium can with a coloured sleeve and the vent cross on top.
const Cap = ({ x, y, r = 3, h = 5.5 }: { x: number; y: number; r?: number; h?: number }) => (
  <>
    <Cyl x={x} y={y} z={1.6 + h / 2} r={r} len={h}><Plastic c="#2f6fd6" r={0.35} /></Cyl>
    <Cyl x={x} y={y} z={1.6 + h + 0.05} r={r * 0.82} len={0.12}><Metal c="#cfd3d8" /></Cyl>
  </>
)

// ---------- ports, built facing +x in their own frame: front face at x = 0, body back to -L, width centred on y = 0 ----------

type LBProps = { x0: number; x1: number; w: number; z0: number; z1: number; yc?: number; r?: number; children: ReactNode }
function LB({ x0, x1, w, z0, z1, yc = 0, r, children }: LBProps) {
  const pos: [number, number, number] = [(x0 + x1) / 20, (z0 + z1) / 20, yc / 10]
  const args: [number, number, number] = [(x1 - x0) / 10, (z1 - z0) / 10, w / 10]
  return r ? <RoundedBox args={args} radius={r / 10} smoothness={4} position={pos}>{children}</RoundedBox> : <mesh position={pos}><boxGeometry args={args} />{children}</mesh>
}
// Tin-plated steel: partly metallic so it stays bright against the dark page instead of mirroring it.
const Shell = ({ lip = false, dim = false }: { lip?: boolean; dim?: boolean }) => (
  <meshStandardMaterial color={dim ? '#9da3ab' : lip ? '#eef0f3' : '#cfd4da'} metalness={0.55} roughness={lip ? 0.22 : 0.32} />
)
const Hole = () => <meshStandardMaterial color="#050506" roughness={0.9} />
const FACE = { '+x': 0, '+y': -Math.PI / 2, '-y': Math.PI / 2, '-x': Math.PI }
// Places a port with its front face centre at (x, y) on the board, sitting on height z, facing out of an edge.
const Port = ({ x, y, z = 1.6, face, children }: { x: number; y: number; z?: number; face: keyof typeof FACE; children: ReactNode }) => (
  <group position={P(x, y, z)} rotation-y={FACE[face]}>{children}</group>
)

// USB-A receptacles, one or two stacked: a steel shell with spring tabs, dark openings, the coloured tongue and its four contacts.
function UsbA({ tongue, stack = 1 }: { tongue: string; stack?: 1 | 2 }) {
  const [L, W, H] = stack === 2 ? [17.6, 14.7, 16] : [14, 14.5, 6.6]
  const rows = stack === 2 ? [2.2, 9.4] : [0.75]
  return (
    <>
      <LB x0={-L} x1={0} w={W} z0={0} z1={H} r={0.35}><Shell /></LB>
      {rows.map((oz) => (
        <group key={oz}>
          <LB x0={-0.15} x1={0.18} w={13.7} z0={oz - 0.45} z1={oz + 5.55}><Shell lip /></LB>
          <LB x0={-1.5} x1={0.2} w={12.6} z0={oz} z1={oz + 5.1}><Hole /></LB>
          <LB x0={-1.4} x1={0.24} w={11.2} z0={oz + 2.95} z1={oz + 4.75} r={0.25}><Plastic c={tongue} r={0.35} /></LB>
          {[-3.5, -1.2, 1.2, 3.5].map((yc) => <LB key={yc} x0={-1.3} x1={0.25} w={1} yc={yc} z0={oz + 2.75} z1={oz + 2.95}><Gold /></LB>)}
        </group>
      ))}
      {[-3.6, 3.6].map((yc) => <LB key={yc} x0={-6} x1={-2.5} w={2.2} yc={yc} z0={H} z1={H + 0.2}><Shell dim /></LB>)}
    </>
  )
}

// RJ45: steel shell, the opening with its latch notch, eight contact fingers and two LED light pipes.
function Rj45() {
  return (
    <>
      <LB x0={-21.3} x1={0} w={16} z0={0} z1={13.5} r={0.35}><Shell /></LB>
      <LB x0={-0.15} x1={0.16} w={12.6} z0={1.4} z1={11.4}><Shell lip /></LB>
      <LB x0={-3} x1={0.2} w={11.7} z0={2.6} z1={10.9}><Hole /></LB>
      <LB x0={-3} x1={0.2} w={6.2} z0={1.6} z1={2.7}><Hole /></LB>
      {Array.from({ length: 8 }, (_, i) => <LB key={i} x0={-2.6} x1={-1.2} w={0.38} yc={-4.45 + i * 1.27} z0={9.4} z1={10.9}><Gold /></LB>)}
      <LB x0={-2.8} x1={-2.6} w={11.7} z0={2.6} z1={10.9}><Plastic c="#1b1b1d" r={0.8} /></LB>
      <LB x0={-0.3} x1={0.25} w={2.6} yc={-5.6} z0={11.7} z1={13}><Glow c="#3cdc6a" on={1.6} /></LB>
      <LB x0={-0.3} x1={0.25} w={2.6} yc={5.6} z0={11.7} z1={13}><Glow c="#f5b23a" on={1.6} /></LB>
    </>
  )
}

// USB-C: a rounded stadium shell, its opening and the thin centre tongue.
function UsbC() {
  return (
    <>
      <LB x0={-7.5} x1={0} w={9} z0={0} z1={3.2} r={1.5}><Shell /></LB>
      <LB x0={-1.2} x1={0.12} w={8.2} z0={0.4} z1={2.8} r={1.15}><Hole /></LB>
      <LB x0={-1.1} x1={0.16} w={6.4} z0={1.3} z1={1.9} r={0.25}><Plastic c="#26272b" r={0.4} /></LB>
      <LB x0={-1.05} x1={0.17} w={5.2} z0={1.88} z1={1.95}><Gold /></LB>
    </>
  )
}

// Micro HDMI: a smaller shell with a tapered-looking opening and its tongue.
function MicroHdmi() {
  return (
    <>
      <LB x0={-7.5} x1={0} w={7} z0={0} z1={3.2} r={0.6}><Shell /></LB>
      <LB x0={-1.2} x1={0.12} w={6.2} z0={0.9} z1={2.7} r={0.35}><Hole /></LB>
      <LB x0={-1.2} x1={0.12} w={4.8} z0={0.45} z1={1.1} r={0.25}><Hole /></LB>
      <LB x0={-1.1} x1={0.16} w={4.6} z0={1.45} z1={2} r={0.2}><Plastic c="#26272b" r={0.4} /></LB>
    </>
  )
}

// ---------- the four layers, each drawn from its own bottom (z = 0) ----------

// UPS HAT (E), drawn the way Waveshare photographs it (ports on the far edge), then turned 180° to line up with the Pi.
const UPS_HOLES: Hole[] = [[3.5, 3.5], [23.5, 3.5], [81.5, 3.5], [3.5, 52.5], [23.5, 52.5], [81.5, 52.5]]
const UPS_BOARD = 47
function UpsHat() {
  const wrap = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 512
    c.height = 1024
    const g = c.getContext('2d')!
    const grad = g.createLinearGradient(0, 0, 512, 0)
    grad.addColorStop(0, '#2c7a4b')
    grad.addColorStop(1, '#3a9a60')
    g.fillStyle = grad
    g.fillRect(0, 0, 512, 1024)
    for (const x of [100, 360]) {
      g.save()
      g.translate(x, 512)
      g.rotate(Math.PI / 2)
      g.fillStyle = '#f2f2f2'
      g.textAlign = 'center'
      g.font = '700 74px ui-sans-serif, Helvetica, Arial'
      g.fillText('SAMSUNG', 0, -12)
      g.font = '500 40px ui-sans-serif, Helvetica, Arial'
      g.fillText('INR21700-50S  5000mAh', 0, 46)
      g.restore()
    }
    return canvasTexture(c)
  }, [])
  const cells: [number, number][] = [[17, 13.5], [39, 13.5], [17, 35.5], [39, 35.5]] // (y, z) of each cell's axis
  return (
    <group rotation-y={Math.PI}>
      {/* A clear acrylic base plate and the long brass standoffs up to the board */}
      <Box x={0} y={0} z={0} w={85} h={56} d={2} r={0.6}>
        <meshPhysicalMaterial color="#dfe8ee" roughness={0.08} transmission={0.9} thickness={2} transparent opacity={0.55} />
      </Box>
      <Standoffs from={2} to={UPS_BOARD} holes={[[3.5, 3.5], [81.5, 3.5], [3.5, 52.5], [81.5, 52.5]]} />
      {/* The black 2 × 2 battery holder: floor, end walls with spring contacts, a middle divider */}
      <Box x={6} y={4.5} z={2} w={73} h={47} d={1.6}><Plastic c="#101010" r={0.6} /></Box>
      {[6, 76].map((x) => <Box key={x} x={x} y={4.5} z={2} w={3} h={47} d={44.5} r={0.8}><Plastic c="#101010" r={0.6} /></Box>)}
      <Box x={9} y={27.2} z={3.6} w={67} h={1.6} d={42}><Plastic c="#101010" r={0.6} /></Box>
      {cells.map(([y, z]) => (
        <group key={`${y}-${z}`}>
          <Cyl x={42.5} y={y} z={z} r={10.5} len={64} axis="x" seg={48}><meshStandardMaterial map={wrap} roughness={0.32} /></Cyl>
          <Cyl x={10.2} y={y} z={z} r={10.2} len={0.8} axis="x"><Metal /></Cyl>
          <Cyl x={74.8} y={y} z={z} r={10.2} len={0.8} axis="x"><Metal /></Cyl>
          <Cyl x={75.4} y={y} z={z} r={3.5} len={0.8} axis="x"><Metal /></Cyl>
        </group>
      ))}
      <group position={[0, UPS_BOARD / 10, 0]}>
        <Board mask="#1d58a8" edge="#203a66" ring="#d9d9d9" seed={4} holes={UPS_HOLES} draw={(k) => {
          k.text(47, 52, 2.8, 'UPS HAT (E)', { weight: 700, align: 'center' })
          k.text(36, 12.5, 2.6, 'W', { weight: 800 })
          k.text(36, 15.5, 1.3, 'Waveshare', { weight: 500 })
          k.text(34, 8.5, 1.3, 'POWER', { align: 'center' })
          k.text(50, 15.5, 1.3, '5V OUT', { align: 'center' })
          k.text(67, 8.5, 1.3, 'ON    OFF', { align: 'center' })
          k.text(79, 9.5, 1.3, 'LED', { align: 'center' })
        }} />
        {/* Ports along the far edge: USB-C in, USB-A out, the power switch */}
        <Port x={34} y={-0.6} face="-y"><UsbC /></Port>
        <Port x={52.75} y={-1} face="-y"><UsbA tongue="#151515" /></Port>
        <Box x={62.5} y={0} z={1.6} w={9} h={4.5} d={4}><Metal c="#9aa0a8" /></Box>
        <Box x={64} y={0.8} z={5.6} w={2.2} h={2} d={4}><Plastic c="#151515" /></Box>
        <Box x={79.3} y={6.3} z={1.6} w={1.6} h={0.8} d={0.6}><Glow c="#59a8ff" /></Box>
        {/* The two power inductors, the charger chip and the electrolytic capacitors */}
        <Box x={28.7} y={33} z={1.6} w={10} h={10} d={5} r={0.5}><Plastic c="#6c6f75" r={0.5} /></Box>
        <Chip x={29.7} y={34} w={8} h={8} d={0.01} z={6.6} lines={['100']} bg="#6c6f75" />
        <Box x={59} y={21} z={1.6} w={10} h={10} d={5} r={0.5}><Metal c="#d6d9dd" r={0.45} /></Box>
        <Chip x={60} y={22} w={8} h={8} d={0.01} z={6.6} lines={['5R6']} bg="#d6d9dd" />
        <Chip x={28} y={22.5} w={7} h={7} lines={['IP2368']} />
        <Chip x={8} y={12.5} w={5} h={5} lines={['SW6106']} />
        <Chip x={44} y={25} w={4} h={4} d={0.8} lines={['INA219']} />
        {[[23.6, 15.3], [43.6, 15.3], [62.5, 15.3], [70.8, 39.8]].map(([x, y]) => <Cap key={x} x={x} y={y} />)}
        {/* Battery LEDs along the side and the 3-pin header to the Pi */}
        {[0, 1, 2, 3].map((i) => (
          <group key={i}>
            <Box x={0.8} y={10 + i * 2} z={1.6} w={1.6} h={0.8} d={0.6}><Glow c="#59a8ff" on={i < 3 ? 2.5 : 0.1} /></Box>
            <Box x={0.8} y={36 + i * 2} z={1.6} w={1.6} h={0.8} d={0.6}><Glow c="#59a8ff" on={i < 3 ? 2.5 : 0.1} /></Box>
          </group>
        ))}
        <Box x={73} y={45} z={1.6} w={7.6} h={2.5} d={2.5}><Plastic c="#151515" /></Box>
        {[0, 1, 2].map((i) => <Box key={i} x={74.2 + i * 2.54} y={45.9} z={1.6} w={0.64} h={0.64} d={8}><Gold /></Box>)}
        <Standoffs from={1.6} to={9} holes={[[3.5, 3.5], [23.5, 3.5], [3.5, 52.5], [23.5, 52.5]]} />
      </group>
    </group>
  )
}

// The Raspberry Pi logo as silkscreen: three leaves over a berry of nine dots.
function raspberry(k: Ink, x: number, y: number, s: number) {
  const g = k.g
  g.fillStyle = SILK
  for (const [dx, dy] of [[-0.9, -2.1], [0, -2.3], [0.9, -2.1]]) {
    g.beginPath()
    g.ellipse(x + dx * s, y + dy * s, 0.5 * s, 0.9 * s, dx * 0.6, 0, Math.PI * 2)
    g.fill()
  }
  for (const [dx, dy] of [[-1, -0.6], [0, -0.8], [1, -0.6], [-1.3, 0.5], [0, 0.4], [1.3, 0.5], [-0.7, 1.5], [0.7, 1.5], [0, 2.3]]) {
    g.beginPath()
    g.arc(x + dx * s, y + dy * s, 0.55 * s, 0, Math.PI * 2)
    g.fill()
  }
}

// The Active Cooler: aluminium plate, the blower fan in its housing, pin fins, two spring push-pins and the 4-wire cable.
const FAN: [number, number] = [42, 20.5]
function ActiveCooler() {
  const fins: [number, number][] = []
  for (let x = 17.5; x <= 26.5; x += 3) for (let y = 8.5; y <= 44.5; y += 3) fins.push([x, y])
  for (let x = 29.5; x <= 56.5; x += 3) for (let y = 37.5; y <= 44.5; y += 3) fins.push([x, y])
  return (
    <>
      <Box x={16} y={7} z={3} w={42} h={39.5} d={1.5} r={0.5}><Alu /></Box>
      {fins.map(([x, y]) => <Box key={`${x}-${y}`} x={x - 0.9} y={y - 0.9} z={4.5} w={1.8} h={1.8} d={6.5}><Alu /></Box>)}
      <Box x={28} y={6.5} z={4.5} w={28} h={28} d={6.3} r={1}><Alu /></Box>
      <Cyl x={FAN[0]} y={FAN[1]} z={10.85} r={10} len={0.12} seg={48}><Plastic c="#0b0b0c" r={0.8} /></Cyl>
      {Array.from({ length: 28 }, (_, i) => {
        const a = (i / 28) * Math.PI * 2
        return (
          <mesh key={i} position={P(FAN[0] + Math.cos(a) * 8.3, FAN[1] + Math.sin(a) * 8.3, 11)} rotation={[0, -a + 0.5, 0]}>
            <boxGeometry args={[0.3, 0.06, 0.05]} />
            <Plastic c="#202124" r={0.6} />
          </mesh>
        )
      })}
      <Cyl x={FAN[0]} y={FAN[1]} z={11.1} r={6.6} len={0.5} seg={48}><Plastic c="#141416" r={0.45} /></Cyl>
      <Cyl x={FAN[0]} y={FAN[1]} z={11.4} r={0.8} len={0.2}><Metal c="#9aa0a8" /></Cyl>
      {[[29.8, 8.3], [29.8, 32.7], [54.2, 32.7]].map(([x, y]) => <Cyl key={`${x}-${y}`} x={x} y={y} z={10.9} r={1.1} len={0.3}><Metal c="#e2e5e9" r={0.2} /></Cyl>)}
      {[[18, 45], [56.5, 8.5]].map(([x, y]) => (
        <group key={x}>
          <Cyl x={x} y={y} z={6} r={1.5} len={3}><Metal c="#c0c4ca" r={0.3} /></Cyl>
          <Cyl x={x} y={y} z={8.6} r={2.1} len={2.6}><Plastic c="#f2f2f2" r={0.4} /></Cyl>
        </group>
      ))}
      {['#d62f2f', '#e8c23a', '#2f6fd6', '#141414'].map((c, i) => (
        <Box key={c} x={56} y={5.4 + i * 0.55} z={7.5} w={5} h={0.5} d={0.5}><Plastic c={c} r={0.4} /></Box>
      ))}
    </>
  )
}

// The 2 × 20 GPIO extender: a female socket pressed onto the Pi's header, its 10 mm tinned pins standing up for the DAC.
// Its pins end about 22.6 mm above the Pi, where the DAC's own socket sits once it rests on the M.2 board's standoffs.
function GpioExtender() {
  const z = 1.6 + 2.5
  return (
    <>
      <Box x={7.1} y={1} z={z} w={50.8} h={5.08} d={8.5}><Plastic c="#18181a" r={0.55} /></Box>
      {GPIO_PINS.map(([px, py]) => <Box key={`${px}-${py}`} x={px - 0.32} y={py - 0.32} z={z + 8.5} w={0.64} h={0.64} d={10}><Metal c="#dfe2e6" r={0.25} /></Box>)}
    </>
  )
}

function Pi5() {
  return (
    <>
      <Board mask="#2c9a57" edge="#2b5a35" ring="#e8c64a" seed={5} holes={PI_HOLES} draw={(k) => {
        raspberry(k, 9, 30, 0.9)
        k.text(26, 45.5, 3.4, 'HDMI', { weight: 800 })
        k.text(66, 36.6, 1.3, 'PoE')
        k.text(62, 9.5, 1.2, 'FAN')
        k.text(46, 36.5, 1.2, 'CAM/DISP 0  1')
        k.text(5.5, 21.5, 1.2, 'PCIe')
        k.text(13, 43.8, 1.1, 'UART')
        k.text(18, 49, 1.1, 'BAT')
        k.text(2, 41.5, 1.1, 'PWR')
        k.pads(8.37, 2.27, 20, 2, 2.54)
      }} />
      {/* The underside: microSD slot */}
      <Box x={-2} y={22} z={-1.5} w={13} h={12} d={1.5}><Metal c="#a9aeb5" /></Box>
      <Header z={1.6} up={6} base={2.5} />
      <GpioExtender />
      {/* The shielded Wi-Fi module by the GPIO header, the power chip, the Ethernet PHY */}
      <Box x={3} y={7.5} z={1.6} w={10.5} h={11} d={1.6}><Metal c="#c4c9cf" r={0.38} /></Box>
      <Chip x={9} y={37} w={5} h={5} d={0.9} lines={['DA9091']} />
      <Chip x={58.5} y={29} w={6} h={6} d={0.9} lines={['BCM54213']} />
      <ActiveCooler />
      <Jst x={60} y={3.6} w={5} h={3.5} />
      {/* Right edge, top to bottom: USB 2 (black), USB 3 (blue), Ethernet, overhanging like the real board */}
      <Port x={87.1} y={9.55} face="+x"><UsbA tongue="#151515" stack={2} /></Port>
      <Port x={87.1} y={27.55} face="+x"><UsbA tongue="#1f57c8" stack={2} /></Port>
      <Port x={87.3} y={46.3} face="+x"><Rj45 /></Port>
      {/* PoE header beside the Ethernet jack */}
      <Box x={60.5} y={40} z={1.6} w={5} h={5} d={2.5}><Plastic c="#141414" /></Box>
      {[[61.7, 41.2], [64.2, 41.2], [61.7, 43.7], [64.2, 43.7]].map(([x, y]) => <Box key={`${x}-${y}`} x={x - 0.32} y={y - 0.32} z={1.6} w={0.64} h={0.64} d={8}><Gold /></Box>)}
      {/* Bottom edge: USB-C power, UART and RTC battery connectors, two micro HDMI, two MIPI FPC connectors */}
      <Port x={11.2} y={57} face="+y"><UsbC /></Port>
      <Jst x={13} y={45} w={4.5} h={3} d={3} />
      <Jst x={18} y={50.5} w={3.2} h={3} d={3} />
      {[25.8, 39.2].map((x) => <Port key={x} x={x} y={57.1} face="+y"><MicroHdmi /></Port>)}
      {[45, 50.5].map((x) => (
        <group key={x}>
          <Box x={x} y={38.5} z={1.6} w={3.5} h={15} d={1.5}><Plastic c="#ece5cf" /></Box>
          <Box x={x + 2.6} y={38.5} z={1.6} w={0.9} h={15} d={1.9}><Plastic c="#1b1b1b" /></Box>
        </group>
      ))}
      {/* Left edge: the PCIe FPC connector and the power button */}
      <Box x={0.6} y={23} z={1.6} w={3.5} h={15} d={1.5}><Plastic c="#ece5cf" /></Box>
      <Box x={3.6} y={23} z={1.6} w={1} h={15} d={1.9}><Plastic c="#1b1b1b" /></Box>
      <Box x={-0.4} y={42.5} z={1.6} w={3} h={3.5} d={2.2} r={0.5}><Plastic c="#1b1b1b" /></Box>
      <Standoffs from={1.6} to={PI_HEIGHT} />
    </>
  )
}
const PI_HEIGHT = 13

// Waveshare PCIe TO M.2 Board (D): Pi-sized, notched round the GPIO header, a hole over the cooler fan,
// a slot for the ribbon, the M.2 slot on the left edge and a gold thermal pad under the SSD. Positions from its size drawing.
const SSD_Y = 39
function M2Board() {
  return (
    <>
      <Board h={56.5} mask="#131417" edge="#24252a" ring="#d6b25e" seed={7} holes={PI_HOLES}
        cuts={{ notch: [5.5, 58, 6.7], circles: [[42.3, 20.3, 10]], slots: [[11.5, 21.5, 5, 14]] }}
        draw={(k) => {
          const g = k.g
          // The gold thermal pad with its chevron pattern, under where the SSD lies.
          g.fillStyle = '#c99a3c'
          g.fillRect(11, 28.5, 74, 19.7)
          g.strokeStyle = '#a77a26'
          g.lineWidth = 0.5
          for (let x = 11; x < 85; x += 5) {
            g.beginPath()
            for (let y = 28.5; y <= 48.2; y += 4.9) {
              g.moveTo(x, y)
              g.lineTo(x + 2.5, y + 2.45)
              g.lineTo(x, y + 4.9)
            }
            g.stroke()
          }
          k.text(64.5, 15, 3.6, 'W', { weight: 800, rot: Math.PI, align: 'center' })
          k.text(64.5, 11.5, 1.5, 'Waveshare', { weight: 500, rot: Math.PI, align: 'center' })
          k.text(64.5, 8.5, 1.8, 'PCIe TO M.2 Board (D)', { weight: 700, rot: Math.PI, align: 'center' })
          k.text(17, 14.5, 1.1, '5V 5V GND', { rot: Math.PI, align: 'center' })
          k.text(13.5, 52.5, 1.1, 'PWR ACT', { rot: Math.PI, align: 'center' })
        }} />
      {/* M.2 M-key slot on the left edge, a 2242 NVMe SSD screwed down over the thermal pad, standoffs for the other lengths */}
      <Box x={0.6} y={27.5} z={1.6} w={8.5} h={22.5} d={3.4}><Plastic c="#111" r={0.4} /></Box>
      <Box x={5} y={SSD_Y - 11} z={3.2} w={42} h={22} d={0.8}><Plastic c="#0d2418" r={0.5} /></Box>
      <Box x={5} y={SSD_Y - 10.5} z={3.2} w={1.6} h={21} d={0.82}><Gold /></Box>
      <Chip x={10} y={SSD_Y - 8} w={8} h={8} d={1} z={4} lines={['NVMe', 'CTRL']} />
      <Chip x={21} y={SSD_Y - 9} w={14} h={12} d={1} z={4} lines={['NAND', '256GB']} />
      <Box x={21} y={SSD_Y + 4} z={4} w={14} h={5} d={0.12}><Plastic c="#e8e8e8" r={0.7} /></Box>
      <Cyl x={47.1} y={SSD_Y} z={4.4} r={2.4} len={0.8}><Metal c="#c3c7cc" r={0.25} /></Cyl>
      {[[35.3, SSD_Y], [65.1, SSD_Y], [84, SSD_Y]].map(([x, y]) => <Cyl key={x} x={x} y={y} z={2.4} r={2.2} len={1.6}><Metal c="#c3c7cc" r={0.3} /></Cyl>)}
      {/* FPC socket for the ribbon, the 4R7 inductor, the 5 V fan header, two LEDs */}
      <Box x={22.2} y={19.7} z={1.6} w={3.5} h={14.2} d={1.5}><Plastic c="#ece5cf" /></Box>
      <Box x={25.2} y={19.7} z={1.6} w={1} h={14.2} d={1.9}><Plastic c="#1b1b1b" /></Box>
      <Box x={1.5} y={15.2} z={1.6} w={7.5} h={6.3} d={3} r={0.4}><Plastic c="#6c6f75" r={0.5} /></Box>
      <Jst x={13.5} y={7} w={7.5} h={8.5} d={6} />
      <Box x={10} y={54.2} z={1.6} w={1.6} h={0.8} d={0.6}><Glow c="#ff4040" /></Box>
      <Box x={14} y={54.2} z={1.6} w={1.6} h={0.8} d={0.6}><Glow c="#3cdc6a" /></Box>
      <Standoffs from={1.6} to={M2_HEIGHT} />
    </>
  )
}
const M2_HEIGHT = 11

// IQaudio Pi-DAC+: black board on a stacking header, PCM5122 DAC, the double RCA block and a 3.5 mm headphone jack.
function DacPlus() {
  return (
    <>
      <Board w={65} mask="#141518" edge="#26272b" ring="#d6b25e" seed={9} holes={PI_HOLES} draw={(k) => {
        k.text(8, 9.5, 2.2, 'IQaudIO', { weight: 700 })
        k.text(20, 9.5, 2.4, 'Pi-DAC+', { weight: 700 })
        k.text(34, 9.5, 1.1, '(C) Copyright IQaudIO Limited 2015')
        k.text(55, 16, 1.2, 'Made in the UK', { rot: Math.PI / 2 })
        k.text(5, 34.5, 1.2, 'POWER')
        k.text(4, 42.5, 1.2, 'MUTE')
        k.text(48, 38, 1.2, 'P3')
        k.pads(5, 45, 2, 4, 2.54)
        k.pads(46.5, 34, 4, 1, 2.54)
      }} />
      {/* Its own stacking header: a socket under the board (onto the extender's pins), pins through to the top */}
      <Header z={0} base={8.5} up={0} under />
      {GPIO_PINS.map(([px, py]) => <Box key={`${px}-${py}`} x={px - 0.32} y={py - 0.32} z={1.6} w={0.64} h={0.64} d={5.5}><Gold /></Box>)}
      <Chip x={17} y={20} w={10} h={4.4} d={1} lines={['PCM5122']} leads />
      <Chip x={43} y={19} w={5} h={5} d={0.9} lines={['TPA6133']} />
      <Chip x={38} y={11.5} w={4} h={3} d={0.9} lines={['U6']} leads />
      <Chip x={33} y={33} w={3} h={2} d={0.8} lines={['U5']} />
      <Box x={4.5} y={32} z={1.6} w={1.6} h={0.8} d={0.6}><Glow c="#ff4040" /></Box>
      {/* The double RCA jack (red right channel, white left) in one black housing, facing out of the bottom edge */}
      <Box x={13} y={40} z={1.6} w={27} h={16} d={13} r={1}><Plastic c="#121212" r={0.5} /></Box>
      {[{ x: 20, c: '#d92b2b' }, { x: 33, c: '#e9e9e9' }].map(({ x, c }) => (
        <group key={x}>
          <Cyl x={x} y={58.5} z={8.2} r={4.2} len={5} axis="y" seg={40}><Metal c="#dcdfe2" r={0.18} /></Cyl>
          <Cyl x={x} y={58.7} z={8.2} r={2.8} len={5.2} axis="y"><Plastic c={c} r={0.4} /></Cyl>
          <Cyl x={x} y={58.9} z={8.2} r={1} len={5.6} axis="y"><Metal c="#c9a54a" r={0.2} /></Cyl>
          <Cyl x={x} y={59.3} z={8.2} r={0.55} len={5.8} axis="y"><Plastic c="#050505" /></Cyl>
        </group>
      ))}
      <Box x={50} y={42} z={1.6} w={7} h={14} d={6} r={0.6}><Plastic c="#121212" /></Box>
      <Cyl x={53.5} y={56.3} z={4.6} r={3} len={1.4} axis="y"><Metal c="#c9ccd0" /></Cyl>
      <Cyl x={53.5} y={56.6} z={4.6} r={1.8} len={1.6} axis="y"><Plastic c="#050505" /></Cyl>
    </>
  )
}

const LAYERS = [
  { name: 'Waveshare UPS HAT (E)', job: 'Four 21700 cells in a 2 × 2 holder under the board keep the Pi up through power cuts', height: UPS_BOARD + 9, el: <UpsHat /> },
  { name: 'Raspberry Pi 5, 8 GB', job: 'The board, with the Active Cooler on the SoC and the GPIO header; a 2 × 20 extender lifts the pins past the M.2 board to the DAC', height: PI_HEIGHT, el: <Pi5 /> },
  { name: 'PCIe TO M.2 Board (D)', job: 'An NVMe SSD on the Pi’s PCIe lane; the ribbon comes up through the slot', height: M2_HEIGHT, el: <M2Board /> },
  { name: 'IQaudio DAC+', job: 'The sound card: RCA line out to the speakers, plus a headphone jack', height: 15, el: <DacPlus /> },
]
const PI = 1
const M2 = 2

// The flat PCIe ribbon: from the Pi's connector on the left edge, up through the M.2 board's slot, to its FPC socket.
function Ribbon({ from, to }: { from: number; to: number }) {
  const mat = <meshPhysicalMaterial color="#c08a35" roughness={0.35} transmission={0.25} thickness={0.1} />
  const [y, h] = [22.8, 12.5]
  return (
    <>
      <Box x={4.6} y={y} z={from + 3.2} w={9.5} h={h} d={0.15}>{mat}</Box>
      <Box x={13.9} y={y} z={from + 3.2} w={0.15} h={h} d={to - from}>{mat}</Box>
      <Box x={13.9} y={y} z={to + 3.2} w={8.4} h={h} d={0.15}>{mat}</Box>
    </>
  )
}

function Scene({ gap, hover, setHover }: { gap: number; hover: number | null; setHover: (i: number | null) => void }) {
  const bases = LAYERS.map((_, i) => LAYERS.slice(0, i).reduce((sum, l) => sum + l.height, 0) + i * gap)
  const total = bases.at(-1)! + LAYERS.at(-1)!.height
  const root = useRef<THREE.Group>(null)
  useLayoutEffect(() => {
    root.current?.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) o.castShadow = o.receiveShadow = true
    })
  })
  return (
    <>
      <group ref={root} position={[0, -total / 20, 0]}>
        {LAYERS.map((l, i) => (
          <group
            key={l.name}
            position={[0, bases[i] / 10, 0]}
            onPointerOver={(e) => {
              e.stopPropagation()
              setHover(i)
            }}
            onPointerOut={() => setHover(null)}
          >
            {l.el}
            <Html position={P(-12, 28, l.height / 2)} center zIndexRange={[10, 0]}>
              <span className={`grid size-6 place-items-center rounded-full text-xs font-semibold tabular-nums ring-1 transition ${hover === i ? 'bg-ink text-page ring-ink' : 'bg-surface/80 text-ink-2 ring-white/20'}`}>{i + 1}</span>
            </Html>
          </group>
        ))}
        <Ribbon from={bases[PI]} to={bases[M2]} />
      </group>
      <ContactShadows position={[0, -total / 20 - 0.01, 0]} scale={20} blur={2.4} opacity={0.55} far={10} resolution={512} />
    </>
  )
}

export function HardwareStack() {
  const [gap, setGap] = useState(12)
  const [hover, setHover] = useState<number | null>(null)
  return (
    <div className="grid gap-4 rounded-xl bg-surface p-4 ring-1 ring-white/10 lg:grid-cols-[1fr_18rem]">
      <div
        className="relative h-[560px] cursor-grab overflow-hidden select-none rounded-lg bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,.07),transparent_70%)] active:cursor-grabbing"
        role="img"
        aria-label={`3D model of the stack, bottom to top: ${LAYERS.map((l) => l.name).join(', ')}`}
      >
        <Canvas shadows frameloop="demand" dpr={[1, 2]} camera={{ position: [13.5, 9.5, 16], fov: 35 }} fallback={<p className="p-4 text-sm text-muted">This view needs WebGL.</p>}>
          <ambientLight intensity={0.45} />
          <directionalLight position={[6, 14, 6]} intensity={1.6} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004}>
            <orthographicCamera attach="shadow-camera" args={[-10, 10, 10, -10, 0.1, 50]} />
          </directionalLight>
          {/* A small studio built from light panels, so metal and solder mask have something to reflect; no HDR download. */}
          <Environment resolution={256} environmentIntensity={1.6}>
            <Lightformer form="rect" intensity={3} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} />
            <Lightformer form="rect" intensity={1.5} position={[-6, 2, 3]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
            <Lightformer form="rect" intensity={1} position={[6, 1, -4]} rotation-y={-Math.PI / 2} scale={[8, 2, 1]} color="#cfe0ff" />
            <Lightformer form="ring" intensity={2} position={[0, 3, 8]} scale={3} />
          </Environment>
          <Scene gap={gap} hover={hover} setHover={setHover} />
          <OrbitControls makeDefault enablePan={false} minDistance={8} maxDistance={40} maxPolarAngle={Math.PI / 2 - 0.05} />
        </Canvas>
        <p className="pointer-events-none absolute bottom-2 left-3 text-[11px] text-muted">Drag to turn · scroll to zoom</p>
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
                <span className={`grid size-5 shrink-0 place-items-center rounded-full text-[11px] font-semibold tabular-nums ring-1 ${hover === i ? 'bg-ink text-page ring-ink' : 'text-ink-2 ring-white/20'}`}>{i + 1}</span>
                {l.name}
              </span>
              <span className="mt-0.5 block pl-7 text-xs text-muted">{l.job}</span>
            </li>
          ))}
        </ol>
        <label className="mt-auto flex flex-col gap-1 text-xs text-muted">
          Pull apart
          <input type="range" min={0} max={40} value={gap} onChange={(e) => setGap(+e.target.value)} className="accent-[#3ccf6e]" />
        </label>
      </div>
    </div>
  )
}
