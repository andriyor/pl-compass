import { useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from 'react'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { boardTexture, BOX, brass, bx, type Cuts, cyl, cylGeo, gold, GPIO_PINS, gpioPins, type Hole, type Ink, labelTexture, metal, nutGeo, P, PI_HOLES, PLANE, plastic, shrouds, thread, threadGeo, useTex, withM, type Xf } from './three.ts'

type BoxProps = { x: number; y: number; z: number; w: number; h: number; d: number; r?: number; m?: THREE.Material; children?: ReactNode }
// A box from its corner (x, y, z) and size (w along x, h along y, d up), optionally with rounded edges.
export function Box({ x, y, z, w, h, d, r, m, children }: BoxProps) {
  const pos = P(x + w / 2, y + h / 2, z + d / 2)
  return r ? (
    <RoundedBox args={[w / 10, d / 10, h / 10]} radius={r / 10} smoothness={3} position={pos} {...withM(m)}>{children}</RoundedBox>
  ) : (
    <mesh geometry={BOX} position={pos} scale={[w / 10, d / 10, h / 10]} {...withM(m)}>{children}</mesh>
  )
}

type CylProps = { x: number; y: number; z: number; r: number; len: number; axis?: 'x' | 'y' | 'z'; seg?: number; m?: THREE.Material; children?: ReactNode }
// A cylinder centred on (x, y, z), lying along the board's x or y axis or standing up (z).
export function Cyl({ x, y, z, r, len, axis = 'z', seg = 32, m, children }: CylProps) {
  const rot: [number, number, number] = axis === 'x' ? [0, 0, Math.PI / 2] : axis === 'y' ? [Math.PI / 2, 0, 0] : [0, 0, 0]
  return <mesh geometry={cylGeo(seg)} position={P(x, y, z)} rotation={rot} scale={[r / 10, len / 10, r / 10]} {...withM(m)}>{children}</mesh>
}

// Many copies of one part as a single InstancedMesh. Pass a stable (memoised or module-level) list.
// shadow: let the group cast shadows (standoffs, fins, header bodies), not worth it for pins and passives.
export function Many({ items, m, geo = BOX, shadow = false }: { items: Xf[]; m: THREE.Material; geo?: THREE.BufferGeometry; shadow?: boolean }) {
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
export function Passives({ at, z = 1.6 }: { at: [number, number][]; z?: number }) {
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
export function Chip({ x, y, w, h, d = 1, lines, z = 1.6, leads = false, bg = '#17181b', rc = 0 }: { x: number; y: number; w: number; h: number; d?: number; lines: string[]; z?: number; leads?: boolean; bg?: string; rc?: number }) {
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

// A PCB: a rounded outline (optionally notched along the GPIO edge) with real holes and cut-outs, solder mask and silkscreen on top.
export function Board({ w = 85, h = 56, mask, edge, ring = '#d6b25e', seed, draw, holes, cuts = {} }: { w?: number; h?: number; mask: string; edge: string; ring?: string; seed: number; draw: (ink: Ink) => void; holes: Hole[]; cuts?: Cuts }) {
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

export function Standoffs({ from, to, holes = PI_HOLES }: { from: number; to: number; holes?: Hole[] }) {
  const [bodies, studs] = useMemo(() => [holes.map(([x, y]) => cyl(x, y, from, 2.6, to - from)), holes.map(([x, y]) => thread(x, y, to, 4))], [from, to, holes])
  return (
    <>
      <Many items={bodies} m={brass()} geo={cylGeo(6)} shadow />
      <Many items={studs} m={brass()} geo={threadGeo(4)} />
    </>
  )
}
export function Nuts({ holes, z }: { holes: Hole[]; z: number }) {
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

// The 40-pin GPIO header: a plastic base with pins up; for the DAC's stacking socket the base hangs under the board.
export function Header({ z, base = 2.5, up = 6, under = false }: { z: number; base?: number; up?: number; under?: boolean }) {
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
export function Jst({ x, y, w, h, d = 4.5 }: { x: number; y: number; w: number; h: number; d?: number }) {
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
export function Fpc({ x, y, h, w = 3.5, z = 1.6 }: { x: number; y: number; h: number; w?: number; z?: number }) {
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
export const Cap = ({ x, y, r = 3, h = 5.5 }: { x: number; y: number; r?: number; h?: number }) => (
  <>
    <Cyl x={x} y={y} z={1.6 + h / 2} r={r} len={h} m={plastic({ c: '#2f6fd6', r: 0.35 })} />
    <mesh geometry={STRIPE} material={plastic({ c: '#d6e1f5', r: 0.4 })} position={P(x, y, 1.6 + h / 2)} scale={[r / 10, (h - 0.2) / 10, r / 10]} />
    <Cyl x={x} y={y} z={1.6 + h + 0.05} r={r * 0.82} len={0.12} m={metal({ c: '#cfd3d8' })} />
    <Box x={x - r * 0.6} y={y - 0.12} z={1.6 + h + 0.1} w={r * 1.2} h={0.24} d={0.04} m={metal({ c: '#8e949b', r: 0.5 })} />
    <Box x={x - 0.12} y={y - r * 0.6} z={1.6 + h + 0.1} w={0.24} h={r * 1.2} d={0.04} m={metal({ c: '#8e949b', r: 0.5 })} />
  </>
)
