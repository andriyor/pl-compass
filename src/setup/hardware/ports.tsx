import { type ReactNode } from 'react'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { BOX, canvasTexture, glow, gold, hole, P, PLANE, plastic, shared, shell } from './three.ts'

// Ports, built facing +x in their own frame: front face at x = 0, body back to -L, width centred on y = 0.
type LBProps = { x0: number; x1: number; w: number; z0: number; z1: number; yc?: number; r?: number; m: THREE.Material }
function LB({ x0, x1, w, z0, z1, yc = 0, r, m }: LBProps) {
  const pos: [number, number, number] = [(x0 + x1) / 20, (z0 + z1) / 20, yc / 10]
  const size: [number, number, number] = [(x1 - x0) / 10, (z1 - z0) / 10, w / 10]
  return r ? <RoundedBox args={size} radius={r / 10} smoothness={4} position={pos} material={m} /> : <mesh geometry={BOX} position={pos} scale={size} material={m} />
}
const FACE = { '+x': 0, '+y': -Math.PI / 2, '-y': Math.PI / 2, '-x': Math.PI }
// Places a port with its front face centre at (x, y) on the board, sitting on height z, facing out of an edge.
export const Port = ({ x, y, z = 1.6, face, children }: { x: number; y: number; z?: number; face: keyof typeof FACE; children: ReactNode }) => (
  <group position={P(x, y, z)} rotation-y={FACE[face]}>{children}</group>
)

// USB-A receptacles, one or two stacked: a steel shell with spring tabs, dark openings, the coloured tongue and its four contacts.
export function UsbA({ tongue, stack = 1 }: { tongue: string; stack?: 1 | 2 }) {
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
export function Rj45() {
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
export function UsbC() {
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
export function MicroHdmi() {
  return (
    <>
      <LB x0={-7.5} x1={0} w={7} z0={0} z1={3.2} r={0.6} m={shell()} />
      <LB x0={-1.2} x1={0.12} w={6.2} z0={0.9} z1={2.7} r={0.35} m={hole()} />
      <LB x0={-1.2} x1={0.12} w={4.8} z0={0.45} z1={1.1} r={0.25} m={hole()} />
      <LB x0={-1.1} x1={0.16} w={4.6} z0={1.45} z1={2} r={0.2} m={plastic({ c: '#26272b', r: 0.4 })} />
    </>
  )
}
