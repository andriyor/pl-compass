import { useEffect, useMemo } from 'react'
import * as THREE from 'three'

// The model's coordinates, shared geometries and materials, and canvas textures; the parts are in parts.tsx and ports.tsx,
// one file per board (ups, pi5, m2, dac), and the scene in HardwareStack.tsx.

// mm on the board (x along the 85 mm edge, y away from the GPIO edge, z up) → three.js position, centred on the Pi.
export const P = (x: number, y: number, z: number): [number, number, number] => [(x - 42.5) / 10, z / 10, (y - 28) / 10]

// ---------- shared GPU resources ----------
// Every part is drawn from one unit box, one unit cylinder per segment count and one material per look, scaled and placed
// per mesh, so hundreds of parts cost a handful of geometries and shader programs. Repeated small parts (pins, fins,
// leads, passives) go further: one InstancedMesh, one draw call, per group. R3F disposes these when the canvas unmounts;
// three re-uploads a disposed geometry or material the next time it's drawn, so sharing them across mounts is safe.
const cache = new Map<string, unknown>()
export const shared = <T,>(key: string, make: () => T): T => {
  if (!cache.has(key)) cache.set(key, make())
  return cache.get(key) as T
}
export const BOX = new THREE.BoxGeometry()
export const PLANE = new THREE.PlaneGeometry()
export const cylGeo = (seg: number) => shared(`cyl${seg}`, () => new THREE.CylinderGeometry(1, 1, 1, seg))
const std = (color: string, metalness: number, roughness: number, glow = 0) =>
  shared(`${color}|${metalness}|${roughness}|${glow}`, () => new THREE.MeshStandardMaterial({ color, metalness, roughness, emissive: glow ? color : '#000000', emissiveIntensity: glow }))

export const metal = ({ c = '#d4d8de', r = 0.32 }: { c?: string; r?: number } = {}) => std(c, 1, r)
export const alu = () => std('#c9ced6', 0.9, 0.42)
export const gold = () => std('#d9b45a', 1, 0.22)
export const brass = () => std('#c8a24a', 1, 0.35)
export const plastic = ({ c, r = 0.55 }: { c: string; r?: number }) => std(c, 0, r)
export const glow = ({ c, on = 2 }: { c: string; on?: number }) => std(c, 0, 1, on)
// Tin-plated steel for port shells: partly metallic so it stays bright against the dark page instead of mirroring it.
export const shell = ({ lip = false, dim = false }: { lip?: boolean; dim?: boolean } = {}) => std(dim ? '#9da3ab' : lip ? '#eef0f3' : '#cfd4da', 0.55, lip ? 0.22 : 0.32)
export const hole = () => std('#050506', 0, 0.9)
// A material prop only when given, so a mesh with its own material child keeps it.
export const withM = (m?: THREE.Material) => (m ? { material: m } : {})

// One instance: its centre (x, y, z) on the board in mm, its size along board x, up and board y, and a turn about the vertical.
export type Xf = { x: number; y: number; z: number; sx: number; sy: number; sz: number; ry?: number }
export const bx = (x: number, y: number, z: number, w: number, h: number, d: number): Xf => ({ x: x + w / 2, y: y + h / 2, z: z + d / 2, sx: w, sy: d, sz: h })
export const cyl = (x: number, y: number, z0: number, r: number, len: number): Xf => ({ x, y, z: z0 + len / 2, sx: r, sy: len, sz: r })
// A canvas texture owned by a component: rebuilt when its key (everything it's drawn from) changes, freed from the GPU when it goes.
export function useTex(make: () => THREE.Texture, key: string) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const t = useMemo(() => make(), [key])
  useEffect(() => () => t.dispose(), [t])
  return t
}

// ---------- canvas textures: solder mask, traces, silkscreen, chip markings ----------

export function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
export const S = 12 // texture px per mm
export const SILK = '#f4f4f0'
export type Ink = {
  g: CanvasRenderingContext2D
  text: (x: number, y: number, size: number, s: string, o?: { weight?: number; rot?: number; color?: string; align?: CanvasTextAlign }) => void
  pads: (x: number, y: number, cols: number, rows: number, pitch: number) => void
}
export function canvasTexture(c: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}
export function boardTexture(w: number, h: number, mask: string, ring: string, seed: number, holes: [number, number][], draw: (ink: Ink) => void) {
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

export function labelTexture(lines: string[], bg: string, fg: string, w = 256, h = 256, dot = false) {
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
  if (dot) {
    // The pin-1 mark: a small dimple in one corner, a little darker than the package.
    g.fillStyle = 'rgba(0,0,0,0.55)'
    g.beginPath()
    g.arc(h * 0.16, h * 0.2, h * 0.08, 0, Math.PI * 2)
    g.fill()
  }
  return canvasTexture(c)
}

export type Hole = [number, number]
export type Cuts = { circles?: [number, number, number][]; slots?: [number, number, number, number][]; notch?: [number, number, number] }
export const PI_HOLES: Hole[] = [[3.5, 3.5], [61.5, 3.5], [3.5, 52.5], [61.5, 52.5]]
// Hex brass M2.5 standoffs, each with its threaded stud standing up into the board above.
// An M2.5 thread (0.45 mm pitch) len mm long, centred on the origin, in mm: the radius follows a helical sawtooth
// between the minor and major diameters, so the thread winds instead of stacking rings.
export const threadGeo = (len: number) =>
  shared(`thread${len}`, () => {
    const [seg, perPitch, pitch, r0, r1] = [24, 8, 0.45, 1.0, 1.25]
    const rows = Math.round((len / pitch) * perPitch)
    const pos: number[] = []
    const idx: number[] = []
    for (let j = 0; j <= rows; j++) {
      const h = (j / rows) * len
      for (let i = 0; i <= seg; i++) {
        const a = (i / seg) * Math.PI * 2
        const f = (h / pitch + a / (Math.PI * 2)) % 1
        const r = r0 + (r1 - r0) * (1 - Math.abs(2 * f - 1))
        pos.push(Math.cos(a) * r, h - len / 2, -Math.sin(a) * r)
      }
    }
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < seg; i++) {
        const [a, b] = [j * (seg + 1) + i, (j + 1) * (seg + 1) + i]
        idx.push(a, a + 1, b, b, a + 1, b + 1)
      }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    return g
  })
// A threaded part from z0 up len mm; the geometry is already in mm, so the instance gets only the mm-to-unit scale.
export const thread = (x: number, y: number, z0: number, len: number): Xf => ({ x, y, z: z0 + len / 2, sx: 1, sy: 1, sz: 1 })

// M2.5 hex nuts (5 mm across flats, 2 mm tall) on top of the last board, holding it on the standoff studs that come up
// through it: a hexagon with a round hole, lightly chamfered, the stud's threaded tip showing in the hole.
export const nutGeo = () =>
  shared('nut', () => {
    const R = 5 / Math.sqrt(3) - 0.15 // corner radius, less the chamfer
    const s = new THREE.Shape(Array.from({ length: 6 }, (_, i) => new THREE.Vector2(Math.cos((i * Math.PI) / 3) * R, Math.sin((i * Math.PI) / 3) * R)))
    s.holes.push(new THREE.Path().absarc(0, 0, 1.25, 0, Math.PI * 2, true))
    const g = new THREE.ExtrudeGeometry(s, { depth: 1.7, bevelEnabled: true, bevelThickness: 0.15, bevelSize: 0.15, bevelSegments: 1, curveSegments: 20 })
    g.rotateX(-Math.PI / 2) // lie flat, extruding up
    g.translate(0, 0.15 - 1, 0) // centred on the origin, 2 mm tall with the bevels
    return g
  })
export const GPIO_PINS: [number, number][] = []
for (let i = 0; i < 20; i++) for (let j = 0; j < 2; j++) GPIO_PINS.push([8.37 + i * 2.54, 2.27 + j * 2.54])
// Square 0.64 mm pins over the GPIO footprint, from z up len mm.
export const gpioPins = (z: number, len: number) => GPIO_PINS.map(([px, py]) => bx(px - 0.32, py - 0.32, z, 0.64, 0.64, len))
// A 2.54 mm header body: one plastic shroud per pin, so the row reads as separate positions rather than a bar.
export const shrouds = (pins: [number, number][], z: number, d: number) => pins.map(([px, py]) => bx(px - 1.2, py - 1.2, z, 2.4, 2.4, d))
