import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, Environment, Html, Lightformer, OrbitControls, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'

// An exploded 3D model of the Pi stack, built from primitives in millimetres (1 three.js unit = 10 mm).
// The Pi 5's parts are placed from Raspberry Pi's own STEP model and the Active Cooler from its drawing; the rest from the Waveshare size drawing of the
// PCIe TO M.2 Board (D) and shop photos of the UPS HAT (E), IQaudio DAC+ and Active Cooler, so small parts are approximate.
// shortcut: the stacking order (UPS under the Pi, M.2 board then DAC on top) is a guess; reorder LAYERS if the build differs.

// mm on the board (x along the 85 mm edge, y away from the GPIO edge, z up) → three.js position, centred on the Pi.
const P = (x: number, y: number, z: number): [number, number, number] => [(x - 42.5) / 10, z / 10, (y - 28) / 10]

// ---------- shared GPU resources ----------
// Every part is drawn from one unit box, one unit cylinder per segment count and one material per look, scaled and placed
// per mesh, so hundreds of parts cost a handful of geometries and shader programs. Repeated small parts (pins, fins,
// leads, passives) go further: one InstancedMesh, one draw call, per group. R3F disposes these when the canvas unmounts;
// three re-uploads a disposed geometry or material the next time it's drawn, so sharing them across mounts is safe.
const cache = new Map<string, unknown>()
const shared = <T,>(key: string, make: () => T): T => {
  if (!cache.has(key)) cache.set(key, make())
  return cache.get(key) as T
}
const BOX = new THREE.BoxGeometry()
const PLANE = new THREE.PlaneGeometry()
const cylGeo = (seg: number) => shared(`cyl${seg}`, () => new THREE.CylinderGeometry(1, 1, 1, seg))
const std = (color: string, metalness: number, roughness: number, glow = 0) =>
  shared(`${color}|${metalness}|${roughness}|${glow}`, () => new THREE.MeshStandardMaterial({ color, metalness, roughness, emissive: glow ? color : '#000000', emissiveIntensity: glow }))

const metal = ({ c = '#d4d8de', r = 0.32 }: { c?: string; r?: number } = {}) => std(c, 1, r)
const alu = () => std('#c9ced6', 0.9, 0.42)
const gold = () => std('#d9b45a', 1, 0.22)
const brass = () => std('#c8a24a', 1, 0.35)
const plastic = ({ c, r = 0.55 }: { c: string; r?: number }) => std(c, 0, r)
const glow = ({ c, on = 2 }: { c: string; on?: number }) => std(c, 0, 1, on)
// Tin-plated steel for port shells: partly metallic so it stays bright against the dark page instead of mirroring it.
const shell = ({ lip = false, dim = false }: { lip?: boolean; dim?: boolean } = {}) => std(dim ? '#9da3ab' : lip ? '#eef0f3' : '#cfd4da', 0.55, lip ? 0.22 : 0.32)
const hole = () => std('#050506', 0, 0.9)
// A material prop only when given, so a mesh with its own material child keeps it.
const withM = (m?: THREE.Material) => (m ? { material: m } : {})

type BoxProps = { x: number; y: number; z: number; w: number; h: number; d: number; r?: number; m?: THREE.Material; children?: ReactNode }
// A box from its corner (x, y, z) and size (w along x, h along y, d up), optionally with rounded edges.
function Box({ x, y, z, w, h, d, r, m, children }: BoxProps) {
  const pos = P(x + w / 2, y + h / 2, z + d / 2)
  return r ? (
    <RoundedBox args={[w / 10, d / 10, h / 10]} radius={r / 10} smoothness={3} position={pos} {...withM(m)}>{children}</RoundedBox>
  ) : (
    <mesh geometry={BOX} position={pos} scale={[w / 10, d / 10, h / 10]} {...withM(m)}>{children}</mesh>
  )
}

type CylProps = { x: number; y: number; z: number; r: number; len: number; axis?: 'x' | 'y' | 'z'; seg?: number; m?: THREE.Material; children?: ReactNode }
// A cylinder centred on (x, y, z), lying along the board's x or y axis or standing up (z).
function Cyl({ x, y, z, r, len, axis = 'z', seg = 32, m, children }: CylProps) {
  const rot: [number, number, number] = axis === 'x' ? [0, 0, Math.PI / 2] : axis === 'y' ? [Math.PI / 2, 0, 0] : [0, 0, 0]
  return <mesh geometry={cylGeo(seg)} position={P(x, y, z)} rotation={rot} scale={[r / 10, len / 10, r / 10]} {...withM(m)}>{children}</mesh>
}

// One instance: its centre (x, y, z) on the board in mm, its size along board x, up and board y, and a turn about the vertical.
type Xf = { x: number; y: number; z: number; sx: number; sy: number; sz: number; ry?: number }
const bx = (x: number, y: number, z: number, w: number, h: number, d: number): Xf => ({ x: x + w / 2, y: y + h / 2, z: z + d / 2, sx: w, sy: d, sz: h })
const cyl = (x: number, y: number, z0: number, r: number, len: number): Xf => ({ x, y, z: z0 + len / 2, sx: r, sy: len, sz: r })
// Many copies of one part as a single InstancedMesh. Pass a stable (memoised or module-level) list.
// shadow: let the group cast shadows (standoffs, fins, header bodies), not worth it for pins and passives.
function Many({ items, m, geo = BOX, shadow = false }: { items: Xf[]; m: THREE.Material; geo?: THREE.BufferGeometry; shadow?: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return // an empty list renders nothing
    const o = new THREE.Object3D()
    items.forEach((t, i) => {
      o.position.set(...P(t.x, t.y, t.z))
      o.rotation.set(0, t.ry ?? 0, 0)
      o.scale.set(t.sx / 10, t.sy / 10, t.sz / 10)
      o.updateMatrix()
      mesh.setMatrixAt(i, o.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
    // Culling and hover picking use the instances' bounds, not the unit geometry's.
    mesh.computeBoundingSphere()
  }, [items])
  return items.length ? <instancedMesh ref={ref} args={[geo, m, items.length]} castShadow={shadow} /> : null
}

// A canvas texture owned by a component: rebuilt when its key (everything it's drawn from) changes, freed from the GPU when it goes.
function useTex(make: () => THREE.Texture, key: string) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const t = useMemo(() => make(), [key])
  useEffect(() => () => t.dispose(), [t])
  return t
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

function labelTexture(lines: string[], bg: string, fg: string, w = 256, h = 256, dot = false) {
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

// A flat printed label lying on a surface at height z: chip markings, the SSD sticker.
function Label({ x, y, z, w, h, lines, bg, fg, dot = false }: { x: number; y: number; z: number; w: number; h: number; lines: string[]; bg: string; fg: string; dot?: boolean }) {
  const tex = useTex(() => labelTexture(lines, bg, fg, 256, Math.max(32, Math.round((256 * h) / w)), dot), `${lines.join('|')}|${w}|${h}|${bg}|${fg}|${dot}`)
  return (
    <mesh geometry={PLANE} position={P(x + w / 2, y + h / 2, z + 0.02)} rotation-x={-Math.PI / 2} scale={[w / 10, h / 10, 1]}>
      <meshStandardMaterial map={tex} roughness={0.5} />
    </mesh>
  )
}

// SMD passives (0603): a body, black for resistors and tan for capacitors, with tinned end caps. at = [x, y] of each, lying along y.
function Passives({ at, z = 1.6 }: { at: [number, number][]; z?: number }) {
  const [res, caps, ends] = useMemo(() => {
    const parts: [Xf[], Xf[], Xf[]] = [[], [], []]
    at.forEach(([px, py], i) => {
      parts[i % 3 === 1 ? 0 : 1].push(bx(px, py + 0.3, z, 0.8, 1, 0.45))
      parts[2].push(bx(px - 0.02, py, z, 0.84, 0.32, 0.47), bx(px - 0.02, py + 1.28, z, 0.84, 0.32, 0.47))
    })
    return parts
  }, [at, z])
  return (
    <>
      <Many items={res} m={plastic({ c: '#1c1c1e', r: 0.5 })} />
      <Many items={caps} m={plastic({ c: '#a3845a', r: 0.45 })} />
      <Many items={ends} m={metal({ c: '#c9cdd2', r: 0.3 })} />
    </>
  )
}

// A chip: a package with its marking and pin-1 dimple on top, gull-wing leads for the TSSOP/SOIC kind, side pads for
// QFNs, and optionally a column of decoupling passives beside it (rc of them).
function Chip({ x, y, w, h, d = 1, lines, z = 1.6, leads = false, bg = '#17181b', rc = 0 }: { x: number; y: number; w: number; h: number; d?: number; lines: string[]; z?: number; leads?: boolean; bg?: string; rc?: number }) {
  const pkg = d >= 0.5 // a package; d < 0.5 is a printed marking on something else (an inductor's top)
  const [pins, near] = useMemo(() => {
    const pins: Xf[] = []
    if (pkg && leads) {
      // 0.65 mm pitch along the two long sides: a foot on the board and a leg up into the package.
      const n = Math.floor((w - 0.6) / 0.65)
      const x0 = x + (w - (n - 1) * 0.65) / 2
      for (let i = 0; i < n; i++) {
        const px = x0 + i * 0.65 - 0.14
        pins.push(bx(px, y - 0.75, z, 0.28, 0.55, 0.14), bx(px, y - 0.3, z, 0.28, 0.32, d * 0.55))
        pins.push(bx(px, y + h + 0.2, z, 0.28, 0.55, 0.14), bx(px, y + h - 0.02, z, 0.28, 0.32, d * 0.55))
      }
    } else if (pkg) {
      // QFN: tinned pads peeking out from under all four sides at 0.5 mm pitch.
      const side = (len: number) => {
        const n = Math.max(2, Math.floor((len - 1) / 0.5))
        return Array.from({ length: n }, (_, i) => (len - (n - 1) * 0.5) / 2 + i * 0.5)
      }
      for (const t of side(w)) pins.push(bx(x + t - 0.12, y - 0.15, z, 0.24, 0.3, 0.18), bx(x + t - 0.12, y + h - 0.15, z, 0.24, 0.3, 0.18))
      for (const t of side(h)) pins.push(bx(x - 0.15, y + t - 0.12, z, 0.3, 0.24, 0.18), bx(x + w - 0.15, y + t - 0.12, z, 0.3, 0.24, 0.18))
    }
    const near = Array.from({ length: rc }, (_, i): [number, number] => [x + w + (leads ? 0.6 : 0.9), y + i * 1.9])
    return [pins, near]
  }, [x, y, w, h, z, d, leads, rc, pkg])
  return (
    <>
      <Box x={x} y={y} z={z} w={w} h={h} d={d} m={plastic({ c: bg, r: 0.4 })} />
      <Label x={x} y={y} z={z + d} w={w} h={h} lines={lines} bg={bg} fg="#9a9ca3" dot={pkg} />
      <Many items={pins} m={metal({ c: '#c4c8ce', r: 0.28 })} />
      {rc > 0 && <Passives at={near} z={z} />}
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
  // R3F frees the geometry with the mesh, but not a texture hung on a material.
  useEffect(() => () => tex.dispose(), [tex])
  return (
    <mesh geometry={geo}>
      <meshPhysicalMaterial attach="material-0" map={tex} roughness={0.42} clearcoat={0.5} clearcoatRoughness={0.35} />
      <meshStandardMaterial attach="material-1" color={edge} roughness={0.8} />
    </mesh>
  )
}

const PI_HOLES: Hole[] = [[3.5, 3.5], [61.5, 3.5], [3.5, 52.5], [61.5, 52.5]]
// Hex brass M2.5 standoffs, each with its threaded stud standing up into the board above.
// An M2.5 thread (0.45 mm pitch) len mm long, centred on the origin, in mm: the radius follows a helical sawtooth
// between the minor and major diameters, so the thread winds instead of stacking rings.
const threadGeo = (len: number) =>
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
const thread = (x: number, y: number, z0: number, len: number): Xf => ({ x, y, z: z0 + len / 2, sx: 1, sy: 1, sz: 1 })

function Standoffs({ from, to, holes = PI_HOLES }: { from: number; to: number; holes?: Hole[] }) {
  const [bodies, studs] = useMemo(() => [holes.map(([x, y]) => cyl(x, y, from, 2.6, to - from)), holes.map(([x, y]) => thread(x, y, to, 4))], [from, to, holes])
  return (
    <>
      <Many items={bodies} m={brass()} geo={cylGeo(6)} shadow />
      <Many items={studs} m={brass()} geo={threadGeo(4)} />
    </>
  )
}
// M2.5 hex nuts (5 mm across flats, 2 mm tall) on top of the last board, holding it on the standoff studs that come up
// through it: a hexagon with a round hole, lightly chamfered, the stud's threaded tip showing in the hole.
const nutGeo = () =>
  shared('nut', () => {
    const R = 5 / Math.sqrt(3) - 0.15 // corner radius, less the chamfer
    const s = new THREE.Shape(Array.from({ length: 6 }, (_, i) => new THREE.Vector2(Math.cos((i * Math.PI) / 3) * R, Math.sin((i * Math.PI) / 3) * R)))
    s.holes.push(new THREE.Path().absarc(0, 0, 1.25, 0, Math.PI * 2, true))
    const g = new THREE.ExtrudeGeometry(s, { depth: 1.7, bevelEnabled: true, bevelThickness: 0.15, bevelSize: 0.15, bevelSegments: 1, curveSegments: 20 })
    g.rotateX(-Math.PI / 2) // lie flat, extruding up
    g.translate(0, 0.15 - 1, 0) // centred on the origin, 2 mm tall with the bevels
    return g
  })
function Nuts({ holes, z }: { holes: Hole[]; z: number }) {
  const [nuts, tips] = useMemo(() => [
    holes.map(([x, y]): Xf => ({ x, y, z: z + 1, sx: 1, sy: 1, sz: 1 })),
    holes.map(([x, y]) => thread(x, y, z, 2.4)), // only the stud end inside the nut: the rest belongs to the layer below
  ], [holes, z])
  return (
    <>
      <Many items={nuts} m={metal({ c: '#d0d4d9', r: 0.28 })} geo={nutGeo()} shadow />
      <Many items={tips} m={brass()} geo={threadGeo(2.4)} />
    </>
  )
}

const GPIO_PINS: [number, number][] = []
for (let i = 0; i < 20; i++) for (let j = 0; j < 2; j++) GPIO_PINS.push([8.37 + i * 2.54, 2.27 + j * 2.54])
// Square 0.64 mm pins over the GPIO footprint, from z up len mm.
const gpioPins = (z: number, len: number) => GPIO_PINS.map(([px, py]) => bx(px - 0.32, py - 0.32, z, 0.64, 0.64, len))
// A 2.54 mm header body: one plastic shroud per pin, so the row reads as separate positions rather than a bar.
const shrouds = (pins: [number, number][], z: number, d: number) => pins.map(([px, py]) => bx(px - 1.2, py - 1.2, z, 2.4, 2.4, d))
// The 40-pin GPIO header: a plastic base with pins up; for the DAC's stacking socket the base hangs under the board.
function Header({ z, base = 2.5, up = 6, under = false }: { z: number; base?: number; up?: number; under?: boolean }) {
  const b0 = under ? z - base : z
  const [body, pins] = useMemo(() => [shrouds(GPIO_PINS, b0, base), up > 0 ? gpioPins(z, up) : []], [b0, base, z, up])
  return (
    <>
      <Many items={body} m={plastic({ c: '#141414', r: 0.6 })} shadow />
      <Many items={pins} m={gold()} />
    </>
  )
}

// A JST-style connector: a white housing, the dark opening on top with its contacts, a latch ridge on the side.
function Jst({ x, y, w, h, d = 4.5 }: { x: number; y: number; w: number; h: number; d?: number }) {
  const pins = useMemo(() => {
    // A row of 1 mm-pitch contacts along the housing's long side.
    const long = Math.max(w, h)
    const n = Math.max(2, Math.round((long - 1) / 1.1))
    return Array.from({ length: n }, (_, i) => {
      const t = 0.5 + ((long - 1) / n) * (i + 0.5) - 0.25
      return w >= h ? bx(x + t, y + h / 2 - 0.25, 1.6, 0.5, 0.5, d + 0.25) : bx(x + w / 2 - 0.25, y + t, 1.6, 0.5, 0.5, d + 0.25)
    })
  }, [x, y, w, h, d])
  return (
    <>
      <Box x={x} y={y} z={1.6} w={w} h={h} d={d} m={plastic({ c: '#efece2', r: 0.5 })} />
      <Box x={x + 0.5} y={y + 0.5} z={1.6 + d - 0.9} w={w - 1} h={h - 1} d={1} m={plastic({ c: '#2a2a2a', r: 0.9 })} />
      <Box x={x + w * 0.3} y={y - 0.35} z={1.6 + d * 0.35} w={w * 0.4} h={0.4} d={d * 0.4} m={plastic({ c: '#e3dfd2', r: 0.5 })} />
      <Many items={pins} m={gold()} />
    </>
  )
}

// An FPC socket (the PCIe, camera and display connectors): cream body, the dark flip-lock actuator, gold solder tails behind.
function Fpc({ x, y, h, w = 3.5, z = 1.6 }: { x: number; y: number; h: number; w?: number; z?: number }) {
  const tails = useMemo(() => Array.from({ length: Math.floor((h - 1.5) / 0.5) }, (_, i) => bx(x - 0.6, y + 0.75 + i * 0.5, z, 0.8, 0.22, 0.12)), [x, y, h, z])
  return (
    <>
      <Box x={x} y={y} z={z} w={w} h={h} d={1.5} m={plastic({ c: '#ece5cf' })} />
      <Box x={x + w - 0.9} y={y} z={z} w={1} h={h} d={1.9} m={plastic({ c: '#1b1b1b', r: 0.45 })} />
      {[y - 0.6, y + h].map((ty) => <Box key={ty} x={x + 0.4} y={ty} z={z} w={w - 1.3} h={0.6} d={1.1} m={metal({ c: '#c4c8ce' })} />)}
      <Many items={tails} m={gold()} />
    </>
  )
}

// An electrolytic capacitor: a sleeved can with its pale polarity stripe, the bare aluminium top and its pressure-vent cross.
const STRIPE = new THREE.CylinderGeometry(1.015, 1.015, 1, 12, 1, true, 0.35, 0.9)
const Cap = ({ x, y, r = 3, h = 5.5 }: { x: number; y: number; r?: number; h?: number }) => (
  <>
    <Cyl x={x} y={y} z={1.6 + h / 2} r={r} len={h} m={plastic({ c: '#2f6fd6', r: 0.35 })} />
    <mesh geometry={STRIPE} material={plastic({ c: '#d6e1f5', r: 0.4 })} position={P(x, y, 1.6 + h / 2)} scale={[r / 10, (h - 0.2) / 10, r / 10]} />
    <Cyl x={x} y={y} z={1.6 + h + 0.05} r={r * 0.82} len={0.12} m={metal({ c: '#cfd3d8' })} />
    <Box x={x - r * 0.6} y={y - 0.12} z={1.6 + h + 0.1} w={r * 1.2} h={0.24} d={0.04} m={metal({ c: '#8e949b', r: 0.5 })} />
    <Box x={x - 0.12} y={y - r * 0.6} z={1.6 + h + 0.1} w={0.24} h={r * 1.2} d={0.04} m={metal({ c: '#8e949b', r: 0.5 })} />
  </>
)

// ---------- ports, built facing +x in their own frame: front face at x = 0, body back to -L, width centred on y = 0 ----------

type LBProps = { x0: number; x1: number; w: number; z0: number; z1: number; yc?: number; r?: number; m: THREE.Material }
function LB({ x0, x1, w, z0, z1, yc = 0, r, m }: LBProps) {
  const pos: [number, number, number] = [(x0 + x1) / 20, (z0 + z1) / 20, yc / 10]
  const size: [number, number, number] = [(x1 - x0) / 10, (z1 - z0) / 10, w / 10]
  return r ? <RoundedBox args={size} radius={r / 10} smoothness={4} position={pos} material={m} /> : <mesh geometry={BOX} position={pos} scale={size} material={m} />
}
const FACE = { '+x': 0, '+y': -Math.PI / 2, '-y': Math.PI / 2, '-x': Math.PI }
// Places a port with its front face centre at (x, y) on the board, sitting on height z, facing out of an edge.
const Port = ({ x, y, z = 1.6, face, children }: { x: number; y: number; z?: number; face: keyof typeof FACE; children: ReactNode }) => (
  <group position={P(x, y, z)} rotation-y={FACE[face]}>{children}</group>
)

// USB-A receptacles, one or two stacked: a steel shell with spring tabs, dark openings, the coloured tongue and its four contacts.
function UsbA({ tongue, stack = 1 }: { tongue: string; stack?: 1 | 2 }) {
  const [L, W, H] = stack === 2 ? [17.5, 14.5, 16.2] : [14, 14.5, 6.6]
  const rows = stack === 2 ? [2.2, 9.4] : [0.75]
  return (
    <>
      <LB x0={-L} x1={0} w={W} z0={0} z1={H} r={0.35} m={shell()} />
      {rows.map((oz) => (
        <group key={oz}>
          <LB x0={-0.15} x1={0.18} w={13.7} z0={oz - 0.45} z1={oz + 5.55} m={shell({ lip: true })} />
          <LB x0={-1.5} x1={0.2} w={12.6} z0={oz} z1={oz + 5.1} m={hole()} />
          <LB x0={-1.4} x1={0.24} w={11.2} z0={oz + 2.95} z1={oz + 4.75} r={0.25} m={plastic({ c: tongue, r: 0.35 })} />
          {[-3.5, -1.2, 1.2, 3.5].map((yc) => <LB key={yc} x0={-1.3} x1={0.25} w={1} yc={yc} z0={oz + 2.75} z1={oz + 2.95} m={gold()} />)}
        </group>
      ))}
      {[-3.6, 3.6].map((yc) => <LB key={yc} x0={-6} x1={-2.5} w={2.2} yc={yc} z0={H} z1={H + 0.2} m={shell({ dim: true })} />)}
    </>
  )
}

// RJ45: steel shell, the opening with its latch notch, eight contact fingers and two LED light pipes.
function Rj45() {
  return (
    <>
      <LB x0={-21.6} x1={0} w={15.9} z0={0} z1={13.3} r={0.35} m={shell()} />
      <LB x0={-0.15} x1={0.16} w={12.6} z0={1.4} z1={11.4} m={shell({ lip: true })} />
      <LB x0={-3} x1={0.2} w={11.7} z0={2.6} z1={10.9} m={hole()} />
      <LB x0={-3} x1={0.2} w={6.2} z0={1.6} z1={2.7} m={hole()} />
      {Array.from({ length: 8 }, (_, i) => <LB key={i} x0={-2.6} x1={-1.2} w={0.38} yc={-4.45 + i * 1.27} z0={9.4} z1={10.9} m={gold()} />)}
      <LB x0={-2.8} x1={-2.6} w={11.7} z0={2.6} z1={10.9} m={plastic({ c: '#1b1b1d', r: 0.8 })} />
      <LB x0={-0.3} x1={0.25} w={2.6} yc={-5.6} z0={11.7} z1={13} m={glow({ c: '#3cdc6a', on: 1.6 })} />
      <LB x0={-0.3} x1={0.25} w={2.6} yc={5.6} z0={11.7} z1={13} m={glow({ c: '#f5b23a', on: 1.6 })} />
    </>
  )
}

// USB-C receptacle (8.94 × 3.26 mm, 7.35 deep): an obround steel tube open at the front, a dark back wall set 4.2 mm in,
// and the centre tongue carrying 12 contacts on each face, with two shell legs soldered down at the back.
const USBC = { w: 8.94, h: 3.26, L: 7.35, wall: 0.3, back: 4.2 }
const obround = <T extends THREE.Path>(p: T, w: number, h: number): T => {
  const r = h / 2
  const a = w / 2 - r
  p.moveTo(-a, -r)
  p.lineTo(a, -r)
  p.absarc(a, 0, r, -Math.PI / 2, Math.PI / 2, false)
  p.lineTo(-a, r)
  p.absarc(-a, 0, r, Math.PI / 2, (3 * Math.PI) / 2, false)
  return p
}
// An obround prism from x = x0 to x = x1 (mm, port frame), optionally hollow, sitting on y = 0.
const obroundGeo = (key: string, w: number, h: number, x0: number, x1: number, inner?: [number, number]) =>
  shared(key, () => {
    const s = obround(new THREE.Shape(), w, h)
    if (inner) s.holes.push(obround(new THREE.Path(), ...inner))
    const g = new THREE.ExtrudeGeometry(s, { depth: x1 - x0, bevelEnabled: false, curveSegments: 16 })
    g.rotateY(Math.PI / 2) // extrusion depth now runs along +x
    g.translate(x0, USBC.h / 2, 0)
    g.scale(0.1, 0.1, 0.1)
    return g
  })
// Gold contact stripes for the tongue's faces: 12 positions at 0.5 mm pitch.
const usbcPins = () =>
  shared('usbc-pins', () => {
    const c = document.createElement('canvas')
    c.width = 64
    c.height = 128
    const g = c.getContext('2d')!
    g.fillStyle = '#26272b'
    g.fillRect(0, 0, 64, 128)
    g.fillStyle = '#d9b45a'
    for (let i = 0; i < 12; i++) g.fillRect(6, 6 + i * 10, 52, 5)
    return new THREE.MeshStandardMaterial({ map: canvasTexture(c), metalness: 0.5, roughness: 0.35 })
  })
function UsbC() {
  const { w, h, L, wall, back } = USBC
  const tube = obroundGeo('usbc-tube', w, h, -L, 0, [w - 2 * wall, h - 2 * wall])
  const wallGeo = obroundGeo('usbc-back', w - 2 * wall, h - 2 * wall, -L, -back)
  const [tx0, tx1, tw, tt] = [-back, -0.7, 6.6, 0.7]
  return (
    <>
      <mesh geometry={tube} material={shell()} />
      <mesh geometry={wallGeo} material={hole()} />
      <LB x0={tx0} x1={tx1} w={tw} z0={h / 2 - tt / 2} z1={h / 2 + tt / 2} r={0.12} m={plastic({ c: '#26272b', r: 0.4 })} />
      {[1, -1].map((side) => (
        <mesh key={side} geometry={PLANE} material={usbcPins()} position={[(tx0 + tx1) / 20, (h / 2 + (side * tt) / 2 + side * 0.01) / 10, 0]} rotation-x={-side * Math.PI / 2} scale={[(tx1 - tx0 - 0.4) / 10, (tw - 0.6) / 10, 1]} />
      ))}
      {[1, -1].map((side) => <LB key={side} x0={-L + 0.8} x1={-L + 2} w={0.5} yc={side * (w / 2 + 0.2)} z0={-0.6} z1={h / 2} m={shell({ dim: true })} />)}
    </>
  )
}

// Micro HDMI: a smaller shell with a tapered-looking opening and its tongue.
function MicroHdmi() {
  return (
    <>
      <LB x0={-7.5} x1={0} w={7} z0={0} z1={3.2} r={0.6} m={shell()} />
      <LB x0={-1.2} x1={0.12} w={6.2} z0={0.9} z1={2.7} r={0.35} m={hole()} />
      <LB x0={-1.2} x1={0.12} w={4.8} z0={0.45} z1={1.1} r={0.25} m={hole()} />
      <LB x0={-1.1} x1={0.16} w={4.6} z0={1.45} z1={2} r={0.2} m={plastic({ c: '#26272b', r: 0.4 })} />
    </>
  )
}

// ---------- the four layers, each drawn from its own bottom (z = 0) ----------

// UPS HAT (E), drawn the way Waveshare photographs it (ports on the far edge), then turned 180° to line up with the Pi.
const UPS_HOLES: Hole[] = [[3.5, 3.5], [23.5, 3.5], [81.5, 3.5], [3.5, 52.5], [23.5, 52.5], [81.5, 52.5]]
const UPS_BOARD = 47
const UPS_PINS = [0, 1, 2].map((i) => bx(74.2 + i * 2.54, 45.9, 1.6, 0.64, 0.64, 8))
function UpsHat() {
  const wrap = useTex(() => {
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
  }, 'cells')
  const cells: [number, number][] = [[17, 13.5], [39, 13.5], [17, 35.5], [39, 35.5]] // (y, z) of each cell's axis
  return (
    <group rotation-y={Math.PI}>
      {/* A clear acrylic base plate; no standoffs up to the board, it rests on the battery holder */}
      <Box x={0} y={0} z={0} w={85} h={56} d={2} r={0.6}>
        <meshPhysicalMaterial color="#dfe8ee" roughness={0.08} transmission={0.9} thickness={2} transparent opacity={0.55} />
      </Box>
      {/* The black 2 × 2 battery holder: floor, end walls with spring contacts, a middle divider */}
      <Box x={6} y={4.5} z={2} w={73} h={47} d={1.6} m={plastic({ c: '#101010', r: 0.6 })} />
      {[6, 76].map((x) => <Box key={x} x={x} y={4.5} z={2} w={3} h={47} d={44.5} r={0.8} m={plastic({ c: '#101010', r: 0.6 })} />)}
      <Box x={9} y={27.2} z={3.6} w={67} h={1.6} d={42} m={plastic({ c: '#101010', r: 0.6 })} />
      {cells.map(([y, z]) => (
        <group key={`${y}-${z}`}>
          <Cyl x={42.5} y={y} z={z} r={10.5} len={64} axis="x" seg={48}><meshStandardMaterial map={wrap} roughness={0.32} /></Cyl>
          <Cyl x={10.2} y={y} z={z} r={10.2} len={0.8} axis="x" m={metal()} />
          <Cyl x={74.8} y={y} z={z} r={10.2} len={0.8} axis="x" m={metal()} />
          <Cyl x={75.4} y={y} z={z} r={3.5} len={0.8} axis="x" m={metal()} />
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
        <Box x={62.5} y={0} z={1.6} w={9} h={4.5} d={4} m={metal({ c: '#9aa0a8' })} />
        <Box x={64} y={0.8} z={5.6} w={2.2} h={2} d={4} m={plastic({ c: '#151515' })} />
        <Box x={79.3} y={6.3} z={1.6} w={1.6} h={0.8} d={0.6} m={glow({ c: '#59a8ff' })} />
        {/* The two power inductors, the charger chip and the electrolytic capacitors */}
        <Box x={28.7} y={33} z={1.6} w={10} h={10} d={5} r={0.5} m={plastic({ c: '#6c6f75', r: 0.5 })} />
        <Chip x={29.7} y={34} w={8} h={8} d={0.01} z={6.6} lines={['100']} bg="#6c6f75" />
        <Box x={59} y={21} z={1.6} w={10} h={10} d={5} r={0.5} m={metal({ c: '#d6d9dd', r: 0.45 })} />
        <Chip x={60} y={22} w={8} h={8} d={0.01} z={6.6} lines={['5R6']} bg="#d6d9dd" />
        <Chip x={28} y={22.5} w={7} h={7} lines={['IP2368']} rc={4} />
        <Chip x={8} y={12.5} w={5} h={5} lines={['SW6106']} rc={3} />
        <Chip x={44} y={25} w={4} h={4} d={0.8} lines={['INA219']} rc={2} />
        {[[23.6, 15.3], [43.6, 15.3], [62.5, 15.3], [70.8, 39.8]].map(([x, y]) => <Cap key={x} x={x} y={y} />)}
        {/* Battery LEDs along the side and the 3-pin header to the Pi */}
        {[0, 1, 2, 3].map((i) => (
          <group key={i}>
            <Box x={0.8} y={10 + i * 2} z={1.6} w={1.6} h={0.8} d={0.6} m={glow({ c: '#59a8ff', on: i < 3 ? 2.5 : 0.1 })} />
            <Box x={0.8} y={36 + i * 2} z={1.6} w={1.6} h={0.8} d={0.6} m={glow({ c: '#59a8ff', on: i < 3 ? 2.5 : 0.1 })} />
          </group>
        ))}
        <Box x={73} y={45} z={1.6} w={7.6} h={2.5} d={2.5} m={plastic({ c: '#151515' })} />
        <Many items={UPS_PINS} m={gold()} />
        {/* Under the Pi's four holes (x 23.5 and 81.5 here, the Pi's 61.5 and 3.5 once turned); none under its USB jacks */}
        <Standoffs from={1.6} to={9} holes={[[23.5, 3.5], [23.5, 52.5], [81.5, 3.5], [81.5, 52.5]]} />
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
// Placed from Raspberry Pi's drawing, lined up on the Pi's two cooler holes at (3.5, 46.5) and (61.5, 9.5): the plate runs
// from x 7 to the fan housing's edge at 57.7, 7 × 9 pin fins fill its left side, the 30 mm fan housing sits top right, and
// below the fan the plate is cut away on a diagonal, leaving room for the Pi logo.
const FAN: [number, number] = [42.05, 21]
const COOLER_PINS: Hole[] = [[3.5, 46.5], [61.5, 9.5]]
const FINS: Xf[] = []
for (let i = 0; i < 7; i++) for (let j = 0; j < 9; j++) FINS.push(bx(8.2 + i * 2.9 - 1.1, 9.3 + j * 4.35 - 1.7, 4.5, 2.2, 3.4, 6.5))
// The impeller, seen through the intake ring: 32 blades from the hub out, swept forward.
const BLADES: Xf[] = Array.from({ length: 32 }, (_, i) => {
  const a = (i / 32) * Math.PI * 2
  return { x: FAN[0] + Math.cos(a) * 8.2, y: FAN[1] + Math.sin(a) * 8.2, z: 10.6, sx: 3.2, sy: 0.9, sz: 0.35, ry: -a + 0.5 }
})
// A flat part cut from an outline (board mm), lying from height z0 for d mm, with round holes.
const plateGeo = (key: string, pts: [number, number][], holes: Hole[], z0: number, d: number) =>
  shared(key, () => {
    const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)))
    for (const [hx, hy] of holes) s.holes.push(new THREE.Path().absarc(hx, hy, 1.2, 0, Math.PI * 2, true))
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 16 })
    g.rotateX(Math.PI / 2) // the outline's y becomes the board's y; the extrusion runs down
    g.translate(-42.5, z0 + d, -28)
    g.scale(0.1, 0.1, 0.1)
    return g
  })
const COOLER_PLATE: [number, number][] = [
  [7.05, 7.3], [59.4, 7.3], [63.8, 9.5], [59.4, 11.7], [57.65, 11.7], [57.65, 37.4], [46.15, 37.4], [37.05, 46.8],
  [5.7, 48.8], [3.5, 48.8], [1.2, 46.5], [3.5, 44.2], [7.05, 42.5],
]
function ActiveCooler() {
  return (
    <>
      <mesh geometry={plateGeo('cooler-plate', COOLER_PLATE, COOLER_PINS, 3, 1.5)} material={alu()} />
      <Many items={FINS} m={alu()} shadow />
      <Box x={27.55} y={7.4} z={4.5} w={30} h={30} d={6.3} r={1} m={alu()} />
      <Cyl x={FAN[0]} y={FAN[1]} z={10.85} r={10.8} len={0.12} seg={48} m={plastic({ c: '#0b0b0c', r: 0.8 })} />
      <Many items={BLADES} m={plastic({ c: '#202124', r: 0.6 })} />
      <Cyl x={FAN[0]} y={FAN[1]} z={11.1} r={6.6} len={0.5} seg={48} m={plastic({ c: '#141416', r: 0.45 })} />
      <Cyl x={FAN[0]} y={FAN[1]} z={11.38} r={5.2} len={0.06} seg={48} m={plastic({ c: '#1d1e21', r: 0.3 })} />
      <Cyl x={FAN[0]} y={FAN[1]} z={11.4} r={0.8} len={0.2} m={metal({ c: '#9aa0a8' })} />
      {[[31.55, 9.7], [54.75, 34.3]].map(([x, y]) => <Cyl key={`${x}-${y}`} x={x} y={y} z={10.9} r={1.1} len={0.3} m={metal({ c: '#e2e5e9', r: 0.2 })} />)}
      {/* Spring-loaded push pins through the Pi's cooler holes */}
      {COOLER_PINS.map(([x, y]) => (
        <group key={x}>
          <Cyl x={x} y={y} z={1.1} r={0.9} len={5} m={plastic({ c: '#e9e9e6', r: 0.4 })} />
          <Cyl x={x} y={y} z={6} r={1.5} len={3} m={metal({ c: '#c0c4ca', r: 0.3 })} />
          <Cyl x={x} y={y} z={8.6} r={2.1} len={2.6} m={plastic({ c: '#f2f2f2', r: 0.4 })} />
        </group>
      ))}
      {/* The fan's 4-wire lead to its connector by the GPIO header */}
      {['#d62f2f', '#e8c23a', '#2f6fd6', '#141414'].map((c, i) => (
        <Box key={c} x={57.6} y={2.2 + i} z={6.1} w={9.4} h={0.5} d={0.5} m={plastic({ c, r: 0.4 })} />
      ))}
    </>
  )
}

// The 2 × 20 GPIO extender: a female socket pressed onto the Pi's header, its 10 mm tinned pins standing up for the DAC.
// Its pins end 22.6 mm above the Pi; the DAC's socket, resting on the M.2 board's standoffs, starts at 20.1 mm, so they engage about 2.5 mm.
const EXTENDER_BODY = shrouds(GPIO_PINS, 1.6 + 2.5, 8.5)
const EXTENDER_PINS = gpioPins(1.6 + 2.5 + 8.5, 10)
function GpioExtender() {
  return (
    <>
      <Many items={EXTENDER_BODY} m={plastic({ c: '#18181a', r: 0.55 })} shadow />
      <Many items={EXTENDER_PINS} m={metal({ c: '#dfe2e6', r: 0.25 })} />
    </>
  )
}

const POE_PINS = [[60.23, 45.23], [62.77, 45.23], [60.23, 47.77], [62.77, 47.77]].map(([x, y]) => bx(x - 0.32, y - 0.32, 1.6, 0.64, 0.64, 8))
function Pi5() {
  return (
    <>
      <Board mask="#2c9a57" edge="#2b5a35" ring="#e8c64a" seed={5} holes={PI_HOLES} draw={(k) => {
        raspberry(k, 9, 30, 0.9)
        k.text(26, 45.5, 3.4, 'HDMI', { weight: 800 })
        k.text(59, 42.6, 1.3, 'PoE')
        k.text(65, 8.4, 1.2, 'FAN')
        k.text(47, 37.8, 1.2, 'CAM/DISP 0  1')
        k.text(4.8, 18.2, 1.2, 'PCIe')
        k.text(30.2, 49.3, 1.1, 'UART')
        k.text(17.2, 48.5, 1.1, 'BAT')
        k.text(3.4, 37.6, 1.1, 'PWR')
        k.pads(8.37, 2.27, 20, 2, 2.54)
      }} />
      {/* The underside: microSD slot */}
      <Box x={2.25} y={21.95} z={-1.42} w={11.4} h={11.95} d={1.42} m={metal({ c: '#a9aeb5' })} />
      <Header z={1.6} up={8.3} base={2.5} />
      <GpioExtender />
      {/* The shielded Wi-Fi module by the GPIO header (under the cooler's fins), the power chip, the RP1 I/O chip */}
      <Box x={6.9} y={6.8} z={1.6} w={10.8} h={13} d={1.4} m={metal({ c: '#c4c9cf', r: 0.38 })} />
      <Chip x={8.7} y={38.3} w={5} h={5} d={0.6} lines={['DA9091']} rc={3} />
      <Chip x={59.76} y={28.25} w={8.49} h={8.49} d={0.85} lines={['RP1']} rc={3} />
      <ActiveCooler />
      {/* The fan connector, its four pins in a row along y */}
      <Jst x={65.3} y={1} w={2.9} h={6} d={4.25} />
      {/* Right edge, top to bottom: USB 2 (black), USB 3 (blue), Ethernet, overhanging like the real board */}
      <Port x={88} y={9} face="+x"><UsbA tongue="#151515" stack={2} /></Port>
      <Port x={88} y={27} face="+x"><UsbA tongue="#1f57c8" stack={2} /></Port>
      <Port x={88.05} y={45.75} face="+x"><Rj45 /></Port>
      {/* PoE header beside the Ethernet jack */}
      <Box x={58.96} y={43.96} z={1.6} w={5.08} h={5.08} d={2.54} m={plastic({ c: '#141414' })} />
      <Many items={POE_PINS} m={gold()} />
      {/* Bottom edge: USB-C power, UART and RTC battery connectors, two micro HDMI, two MIPI FPC connectors */}
      <Port x={11.2} y={57.2} face="+y"><UsbC /></Port>
      <Jst x={17} y={49.8} w={4} h={2.9} d={4.25} />
      <Jst x={30} y={50.6} w={5} h={2.9} d={4.25} />
      {[25.8, 39.2].map((x) => <Port key={x} x={x} y={57.1} face="+y"><MicroHdmi /></Port>)}
      {[47.1, 53.3].map((x) => <Fpc key={x} x={x} y={39.16} h={16.7} w={3} />)}
      {/* Left edge: the PCIe FPC connector and the power button */}
      <Fpc x={1.1} y={19.16} h={13.7} w={3} />
      <Box x={0.35} y={35.35} z={1.6} w={2.6} h={4.5} d={2.2} r={0.5} m={plastic({ c: '#1b1b1b' })} />
      <Standoffs from={1.6} to={PI_HEIGHT} />
    </>
  )
}
// 16 mm standoffs: the M.2 board clears the 16 mm stacked USB and Ethernet jacks instead of resting on them.
const PI_HEIGHT = 1.6 + 16

// Samsung 980 (M.2 2280, 80.15 × 22.15 mm), laid out from Samsung's front photo. The photo has the connector on the right;
// on the M.2 board the connector is on the left, so the card is the photo turned half round, its print upside down
// from the front like the board's own. Photo coordinates (mm from the photo's top-left corner) are drawn through that turn.
const SSD_Y = 39
const SSD = { x: 5, y: SSD_Y - 11, w: 80.15, h: 22.15, top: 4 }
const SSD_LABEL = { x: 5.9, y: 5, w: 66, h: 15.15 } // in photo mm
// Canvas in board orientation (x right, y down = board y up the texture), S px per mm, turned half round for photo coordinates.
const photoCanvas = (w: number, h: number, bg: string, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement('canvas')
  c.width = Math.round(w * S)
  c.height = Math.round(h * S)
  const g = c.getContext('2d')!
  g.scale(S, S)
  g.fillStyle = bg
  g.fillRect(0, 0, w, h)
  g.translate(w, h)
  g.rotate(Math.PI)
  draw(g)
  return canvasTexture(c)
}
const ssdMaterials = () =>
  shared('ssd980', () => {
    const font = (weight: number, size: number) => `${weight} ${size}px ui-sans-serif, Helvetica, Arial, sans-serif`
    const pcb = photoCanvas(SSD.w, SSD.h, '#141416', (g) => {
      // Gold edge fingers with the M-key gap, the screw notch's gold half-ring, two plated holes, test pads, SMD parts.
      g.fillStyle = '#d9b04a'
      for (let i = 0; i < 26; i++) { const y = 1.2 + i * 0.75; if (y < 15.2 || y > 16.6) g.fillRect(78, y, 2.15, 0.5) }
      g.strokeStyle = '#d9b04a'
      g.lineWidth = 0.7
      g.beginPath(); g.arc(0, 11.1, 1.85, -Math.PI / 2, Math.PI / 2); g.stroke()
      for (const [x, y, r] of [[1.5, 1.8, 0.75], [74.7, 20.1, 0.85], [72.4, 1.9, 0.4]]) { g.fillStyle = '#e6c46e'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill() }
      g.fillStyle = '#e3a38f'
      for (let i = 0; i < 2; i++) for (let j = 0; j < 5; j++) { g.beginPath(); g.arc(1.2 + i * 0.9, 14.8 + j * 1.05, 0.33, 0, Math.PI * 2); g.fill() }
      g.fillRect(1, 5.8, 0.7, 0.45); g.fillRect(1.9, 5.8, 0.7, 0.45)
      const rand = rng(980)
      g.fillStyle = '#2c2c30'
      for (let i = 0; i < 60; i++) {
        const [x, y] = rand() < 0.5 ? [20 + rand() * 50, rand() < 0.5 ? 2.5 + rand() * 1.6 : 20.4 + rand() * 1] : [72.5 + rand() * 4.5, 2 + rand() * 18]
        g.fillRect(x, y, rand() < 0.5 ? 0.9 : 0.5, 0.45)
      }
      g.fillStyle = '#7d7f86'
      g.font = font(600, 0.5)
      g.fillText('SAMSUNG', 37, 4.4)
    })
    const label = photoCanvas(SSD_LABEL.w, SSD_LABEL.h, '#0c0c0e', (g) => {
      g.textBaseline = 'alphabetic'
      g.fillStyle = '#f4f4f4'
      g.font = font(700, 4.3)
      g.fillText('SSD 980', 1.4, 6.3)
      g.fillStyle = '#f2a51c'
      g.fillRect(0, 7.05, 17.6, 0.22)
      g.fillStyle = '#e6e6e6'
      g.font = font(400, 1.75)
      g.fillText('NVMe M.2', 1.5, 9.4)
      g.font = font(500, 0.95)
      g.fillText('www.samsung.com/ssd', 1.5, 12)
      g.font = font(700, 1.0)
      g.fillText('SAMSUNG ELECTRONICS CO., LTD.', 1.5, 13.6)
      g.font = font(700, 1.8)
      g.fillText('250GB', 21.6, 12.8)
      g.font = font(800, 1.95)
      g.letterSpacing = '0.25px'
      g.textAlign = 'right'
      g.fillText('SAMSUNG', 63.8, 3)
      // The copper heat-spreader foil's edge at the connector end, catching the light.
      const e = g.createLinearGradient(65, 0, 66, 0)
      e.addColorStop(0, '#3a3b3f')
      e.addColorStop(0.5, '#c9ccd1')
      e.addColorStop(1, '#55575c')
      g.fillStyle = e
      g.fillRect(65.1, 1.1, 0.8, 13)
    })
    return {
      pcb: new THREE.MeshStandardMaterial({ map: pcb, roughness: 0.45, metalness: 0.15 }),
      label: new THREE.MeshStandardMaterial({ map: label, roughness: 0.32, metalness: 0.1 }),
    }
  })
// Photo mm to board mm for a box: the half turn flips both axes.
const fromPhoto = (xp: number, yp: number, w: number, h: number) => ({ x: SSD.x + SSD.w - xp - w, y: SSD.y + SSD.h - yp - h, w, h })
function Ssd980() {
  const mats = ssdMaterials()
  const lab = fromPhoto(SSD_LABEL.x, SSD_LABEL.y, SSD_LABEL.w, SSD_LABEL.h)
  const face = (r: { x: number; y: number; w: number; h: number }, z: number, m: THREE.Material) => (
    <mesh geometry={PLANE} position={P(r.x + r.w / 2, r.y + r.h / 2, z)} rotation-x={-Math.PI / 2} scale={[r.w / 10, r.h / 10, 1]} material={m} />
  )
  return (
    <>
      <Box x={SSD.x} y={SSD.y} z={SSD.top - 0.8} w={SSD.w} h={SSD.h} d={0.8} m={plastic({ c: '#141416', r: 0.5 })} />
      {face(SSD, SSD.top + 0.005, mats.pcb)}
      {/* The V-NAND package at the far end, standing proud of the label's edge */}
      <Box {...fromPhoto(4.75, 1.1, 14.3, 19.4)} z={SSD.top} d={1} r={0.15} m={plastic({ c: '#1d1d20', r: 0.6 })} />
      {/* The label lies over the controller and the NAND: a thin black slab with the print on top */}
      <Box {...lab} z={SSD.top} d={1.15} r={0.2} m={plastic({ c: '#0c0c0e', r: 0.4 })} />
      {face(lab, SSD.top + 1.16, mats.label)}
    </>
  )
}

// Waveshare PCIe TO M.2 Board (D): Pi-sized, notched round the GPIO header, a hole over the cooler fan,
// a slot for the ribbon, the M.2 slot on the left edge and a gold thermal pad under the SSD. Positions from its size drawing.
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
      {/* M.2 M-key slot on the left edge; the Samsung 980 runs from it to the far nut at x 84, over the thermal pad */}
      <Box x={0.6} y={27.5} z={1.6} w={8.5} h={22.5} d={3.4} m={plastic({ c: '#111', r: 0.4 })} />
      <Ssd980 />
      {[[35.3, SSD_Y], [65.1, SSD_Y], [84, SSD_Y]].map(([x, y]) => <Cyl key={x} x={x} y={y} z={2.4} r={2.2} len={1.6} m={metal({ c: '#c3c7cc', r: 0.3 })} />)}
      {/* FPC socket for the ribbon, the 4R7 inductor, the 5 V fan header, two LEDs */}
      <Fpc x={22.2} y={19.7} h={14.2} />
      <Box x={1.5} y={15.2} z={1.6} w={7.5} h={6.3} d={3} r={0.4} m={plastic({ c: '#6c6f75', r: 0.5 })} />
      <Jst x={13.5} y={7} w={7.5} h={8.5} d={6} />
      <Box x={10} y={54.2} z={1.6} w={1.6} h={0.8} d={0.6} m={glow({ c: '#ff4040' })} />
      <Box x={14} y={54.2} z={1.6} w={1.6} h={0.8} d={0.6} m={glow({ c: '#3cdc6a' })} />
      <Standoffs from={1.6} to={M2_HEIGHT} />
    </>
  )
}
const M2_HEIGHT = 11

// IQaudio Pi-DAC+, from the shop photo: black HAT on a stacking header, PCM5122 DAC and TPA6133 headphone amp among
// dozens of 0603 passives, a dual RCA block (chrome barrels, red right channel, white left, a third socket on top) and a 3.5 mm
// headphone jack along the bottom edge, the P5 mute/output pads by the corner.
const DAC_PINS = gpioPins(1.6, 5.5)
// Passives scattered over the open board, kept off the chips, the header, the jacks and the silkscreen title.
const DAC_PASSIVES: [number, number][] = (() => {
  const keepOut = [[0, 0, 65, 8], [7, 8, 60, 11], [15, 18.5, 29, 25.5], [41.5, 17.5, 49.5, 25.5], [36.5, 10.5, 43.5, 15.5],
    [32, 32, 37, 36], [45, 32, 56, 36], [0, 41, 65, 56], [53, 9, 57, 24], [3, 30.5, 9, 36], [0, 0, 6.5, 56], [59, 0, 65, 56]]
  const rand = rng(77)
  const out: [number, number][] = []
  for (let n = 0; out.length < 46 && n < 2000; n++) {
    const [x, y] = [7 + rand() * 51, 11 + rand() * 29]
    const hit = (bx0: number, by0: number, bx1: number, by1: number) => x > bx0 - 1 && x < bx1 && y > by0 - 1.6 && y < by1
    if (keepOut.some(([x0, y0, x1, y1]) => hit(x0, y0, x1, y1))) continue
    if (out.some(([ox, oy]) => Math.abs(ox - x) < 1.6 && Math.abs(oy - y) < 2.2)) continue
    out.push([+x.toFixed(1), +y.toFixed(1)])
  }
  return out
})()
// The dual right-angle RCA block at the bottom edge, as in the close-up photo: one black housing for both sockets (red right
// channel, white left), each a chrome barrel out past the edge with the coloured insulator in its mouth, and a third black
// round socket riding on top of the housing, centred between them and set back from the edge.
const RCA = [{ x: 20, c: '#d92b2b' }, { x: 33, c: '#ececec' }]
function RcaBlock() {
  const z = 8.2
  const black = plastic({ c: '#111113', r: 0.55 })
  return (
    <>
      <Box x={13.8} y={43.5} z={1.6} w={25.4} h={12.5} d={12.6} r={0.6} m={black} />
      {/* The front plate round the barrels, with a rib between them */}
      <Box x={14.2} y={55.6} z={3.2} w={24.6} h={1} d={9.8} r={0.4} m={plastic({ c: '#18181b', r: 0.5 })} />
      <Box x={25.9} y={56.4} z={3.2} w={1.2} h={1.2} d={9.8} r={0.3} m={black} />
      {RCA.map(({ x, c }) => (
        <group key={x}>
          <Cyl x={x} y={59.6} z={z} r={4} len={7} axis="y" seg={40} m={metal({ c: '#e4e7ea', r: 0.12 })} />
          <Cyl x={x} y={63.15} z={z} r={3.15} len={0.2} axis="y" seg={40} m={plastic({ c, r: 0.35 })} />
          <Cyl x={x} y={63.25} z={z} r={1.25} len={0.2} axis="y" m={metal({ c: '#c9a54a', r: 0.2 })} />
          <Cyl x={x} y={63.3} z={z} r={0.65} len={0.2} axis="y" m={hole()} />
        </group>
      ))}
      {/* The socket on top: a raised seat on the housing and a black round nose facing out like the others */}
      <Box x={21.7} y={44.5} z={14.2} w={9.6} h={8} d={5.2} r={0.5} m={black} />
      <Cyl x={26.5} y={54.2} z={17} r={3.3} len={3.6} axis="y" seg={32} m={plastic({ c: '#151517', r: 0.45 })} />
      <Cyl x={26.5} y={56.05} z={17} r={1.9} len={0.2} axis="y" m={hole()} />
    </>
  )
}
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
        k.text(9.5, 44.3, 0.9, 'P5')
        k.text(9.5, 46.2, 0.8, 'MUTE  L')
        k.text(9.5, 48.7, 0.8, '0V    R')
        k.text(9.5, 51.2, 0.8, '0V   0V')
        k.text(17.5, 26.2, 0.9, 'U1')
        k.text(43, 26.2, 0.9, 'U2')
        k.text(36, 36.6, 0.9, 'Mic Pwr')
        k.pads(5, 45, 2, 4, 2.54)
        k.pads(46.5, 34, 4, 1, 2.54)
        // Designators beside a few of the passives, as the real silkscreen has them all over.
        DAC_PASSIVES.forEach(([x, y], i) => i % 4 === 0 && k.text(x + 1.1, y + 0.6, 0.7, `${i % 8 ? 'C' : 'R'}${10 + i}`))
      }} />
      {/* Its own stacking header: a socket under the board (onto the extender's pins), pins through to the top */}
      <Header z={0} base={8.5} up={0} under />
      <Many items={DAC_PINS} m={gold()} />
      <Nuts holes={PI_HOLES} z={1.6} />
      <Chip x={17} y={20} w={9.7} h={4.4} d={1} lines={['PCM5122']} leads rc={3} />
      <Chip x={43.5} y={19.5} w={4} h={4} d={0.8} lines={['TPA6133']} rc={3} />
      <Chip x={38} y={11.5} w={4} h={3} d={0.9} lines={['U6']} leads />
      <Chip x={33} y={33} w={3} h={2} d={0.8} lines={['U5']} />
      <Passives at={DAC_PASSIVES} />
      <Box x={4.5} y={32} z={1.6} w={1.6} h={0.8} d={0.6} m={glow({ c: '#ff4040' })} />
      <RcaBlock />
      {/* The 3.5 mm headphone jack: a black block with a round nose through the edge */}
      <Box x={49.5} y={43.5} z={1.6} w={8} h={12.5} d={6} r={0.6} m={plastic({ c: '#111113', r: 0.55 })} />
      <Cyl x={53.5} y={57.2} z={4.6} r={3} len={2.6} axis="y" seg={32} m={plastic({ c: '#151517', r: 0.45 })} />
      <Cyl x={53.5} y={58.45} z={4.6} r={1.9} len={0.2} axis="y" m={metal({ c: '#9da2a8', r: 0.3 })} />
      <Cyl x={53.5} y={58.5} z={4.6} r={1.75} len={0.2} axis="y" m={hole()} />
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
  const mat = shared('ribbon', () => new THREE.MeshPhysicalMaterial({ color: '#c08a35', roughness: 0.35, transmission: 0.25, thickness: 0.1 }))
  // Narrower than the Pi's PCIe socket (y 19.2 to 32.9) so it threads the M.2 board's slot (y 21.5 to 35.5).
  const [y, h] = [21.7, 11]
  return (
    <>
      <Box x={4.1} y={y} z={from + 3.2} w={9.95} h={h} d={0.15} m={mat} />
      <Box x={13.9} y={y} z={from + 3.2} w={0.15} h={h} d={to - from} m={mat} />
      <Box x={13.9} y={y} z={to + 3.2} w={8.4} h={h} d={0.15} m={mat} />
    </>
  )
}

function Scene({ gap, hover, setHover }: { gap: number; hover: number | null; setHover: (i: number | null) => void }) {
  const bases = LAYERS.map((_, i) => LAYERS.slice(0, i).reduce((sum, l) => sum + l.height, 0) + i * gap)
  const total = bases.at(-1)! + LAYERS.at(-1)!.height
  const root = useRef<THREE.Group>(null)
  useLayoutEffect(() => {
    // Everything receives shadows; only parts bigger than ~1.5 mm cast them, since pins, leads and passives would
    // vanish in the shadow map anyway and each caster costs a draw in the shadow pass.
    const v = new THREE.Vector3()
    root.current?.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (!mesh.isMesh) return
      mesh.receiveShadow = true
      const g = mesh.geometry
      if (!g.boundingSphere) g.computeBoundingSphere()
      if ((mesh as THREE.InstancedMesh).isInstancedMesh) return // Many sets its own
      mesh.castShadow = g.boundingSphere!.radius * Math.max(...mesh.getWorldScale(v).toArray()) > 0.15
    })
  }, [])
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
      {/* Drawn once: orbiting doesn't change it, and the stack only moves up and down with it. */}
      <ContactShadows frames={1} position={[0, -total / 20 - 0.01, 0]} scale={20} blur={2.4} opacity={0.55} far={10} resolution={512} />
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
        <Canvas shadows frameloop="demand" dpr={[1, 2]} camera={{ position: [15, 10.5, 17.8], fov: 35 }} fallback={<p className="p-4 text-sm text-muted">This view needs WebGL.</p>}>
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
