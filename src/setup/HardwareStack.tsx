import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, Environment, Html, Lightformer, OrbitControls, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'

// An exploded 3D model of the Pi stack, built from primitives in millimetres (1 three.js unit = 10 mm).
// Layout follows the Pi 5 mechanical drawing; the HATs are drawn from product photos, so their small parts are approximate.
// shortcut: the stacking order (UPS under the Pi, M.2 HAT then DAC on top) is a guess; reorder LAYERS if the build differs.

// mm on the board (x along the 85 mm edge, y away from the GPIO edge, z up) → three.js position, centred on the Pi.
const P = (x: number, y: number, z: number): [number, number, number] => [(x - 42.5) / 10, z / 10, (y - 28) / 10]

const Metal = ({ c = '#d4d8de', r = 0.32 }: { c?: string; r?: number }) => <meshStandardMaterial color={c} metalness={1} roughness={r} />
const Gold = () => <meshStandardMaterial color="#d9b45a" metalness={1} roughness={0.22} />
const Brass = () => <meshStandardMaterial color="#c8a24a" metalness={1} roughness={0.35} />
const Plastic = ({ c, r = 0.55 }: { c: string; r?: number }) => <meshStandardMaterial color={c} roughness={r} />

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
type Ink = { text: (x: number, y: number, size: number, s: string, weight?: number) => void; outline: (x: number, y: number, w: number, h: number) => void; pads: (x: number, y: number, cols: number, rows: number, pitch: number) => void }
function boardTexture(w: number, h: number, mask: string, seed: number, holes: [number, number][], draw: (ink: Ink) => void) {
  const c = document.createElement('canvas')
  c.width = w * S
  c.height = h * S
  const g = c.getContext('2d')!
  g.scale(S, S)
  g.fillStyle = mask
  g.fillRect(0, 0, w, h)
  // Copper traces under the mask: a slightly lighter shade, routed in 0/45/90 degree runs.
  const rand = rng(seed)
  g.strokeStyle = 'rgba(255,255,255,0.07)'
  g.lineCap = 'round'
  for (let i = 0; i < 90; i++) {
    let px = rand() * w
    let py = rand() * h
    g.lineWidth = rand() < 0.15 ? 0.8 : 0.25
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
    g.fillStyle = 'rgba(214,180,90,0.55)'
    g.beginPath()
    g.arc(px, py, 0.3, 0, Math.PI * 2)
    g.fill()
  }
  for (const [hx, hy] of holes) {
    g.fillStyle = '#d6b25e'
    g.beginPath()
    g.arc(hx, hy, 3, 0, Math.PI * 2)
    g.fill()
  }
  const ink: Ink = {
    text: (x, y, size, s, weight = 600) => {
      g.fillStyle = '#f4f4f0'
      g.font = `${weight} ${size}px ui-sans-serif, Helvetica, Arial, sans-serif`
      g.textBaseline = 'middle'
      g.fillText(s, x, y)
    },
    outline: (x, y, bw, bh) => {
      g.strokeStyle = '#f4f4f0'
      g.lineWidth = 0.2
      g.strokeRect(x, y, bw, bh)
    },
    pads: (x, y, cols, rows, pitch) => {
      g.fillStyle = '#d6b25e'
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) g.fillRect(x + i * pitch - 0.4, y + j * pitch - 0.4, 0.8, 0.8)
    },
  }
  draw(ink)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.flipY = false
  t.anisotropy = 8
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
  lines.forEach((l, i) => {
    g.font = `${i === 0 ? 700 : 500} ${i === 0 ? h * 0.2 : h * 0.12}px ui-sans-serif, Helvetica, Arial, sans-serif`
    g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * h * 0.22)
  })
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

// A chip: a dark package with its marking printed on top.
function Chip({ x, y, w, h, d = 1, lines, z = 1.6 }: { x: number; y: number; w: number; h: number; d?: number; lines: string[]; z?: number }) {
  const tex = useMemo(() => labelTexture(lines, '#17181b', '#9a9ca3', 256, Math.round((256 * h) / w)), [lines, w, h])
  return (
    <>
      <Box x={x} y={y} z={z} w={w} h={h} d={d}><Plastic c="#17181b" r={0.4} /></Box>
      <mesh position={P(x + w / 2, y + h / 2, z + d + 0.02)} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[w / 10, h / 10]} />
        <meshStandardMaterial map={tex} roughness={0.5} />
      </mesh>
    </>
  )
}

// A PCB: a rounded rectangle with real mounting holes, solder mask and silkscreen on top.
const HAT_HOLES: [number, number][] = [[3.5, 3.5], [61.5, 3.5], [3.5, 52.5], [61.5, 52.5]]
function Board({ w = 85, h = 56, mask, edge, seed, draw, holes = HAT_HOLES }: { w?: number; h?: number; mask: string; edge: string; seed: number; draw: (ink: Ink) => void; holes?: [number, number][] }) {
  const [geo, tex] = useMemo(() => {
    const s = new THREE.Shape()
    const r = 3
    s.moveTo(r, 0)
    s.lineTo(w - r, 0)
    s.quadraticCurveTo(w, 0, w, r)
    s.lineTo(w, h - r)
    s.quadraticCurveTo(w, h, w - r, h)
    s.lineTo(r, h)
    s.quadraticCurveTo(0, h, 0, h - r)
    s.lineTo(0, r)
    s.quadraticCurveTo(0, 0, r, 0)
    for (const [hx, hy] of holes) s.holes.push(new THREE.Path().absarc(hx, hy, 1.375, 0, Math.PI * 2, true))
    const g = new THREE.ExtrudeGeometry(s, { depth: 1.6, bevelEnabled: false, curveSegments: 24 })
    // Extruded along +z, so turn it to lie flat with the shape's y running away from the GPIO edge.
    g.rotateX(Math.PI / 2)
    g.scale(0.1, 0.1, 0.1)
    g.translate(-4.25, 0.16, -2.8)
    return [g, boardTexture(w, h, mask, seed, holes, draw)]
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w, h, mask, seed])
  return (
    <mesh geometry={geo}>
      <meshPhysicalMaterial attach="material-0" map={tex} roughness={0.45} clearcoat={0.4} clearcoatRoughness={0.4} />
      <meshStandardMaterial attach="material-1" color={edge} roughness={0.8} />
    </mesh>
  )
}

const Standoffs = ({ from, to }: { from: number; to: number }) =>
  HAT_HOLES.map(([x, y]) => (
    <Cyl key={`${x}-${y}`} x={x} y={y} z={(from + to) / 2} r={2.6} len={to - from} seg={6}><Brass /></Cyl>
  ))

// The 40-pin GPIO header: a plastic base with gold pins; `long` for a stacking header with pins through the HAT.
function Header({ z, pin = 6, base = 2.5, down = false }: { z: number; pin?: number; base?: number; down?: boolean }) {
  const pins = []
  for (let i = 0; i < 20; i++) for (let j = 0; j < 2; j++) pins.push([8.37 + i * 2.54, 2.27 + j * 2.54])
  return (
    <>
      <Box x={7.1} y={1} z={down ? z - base : z} w={50.8} h={5.08} d={base}><Plastic c="#141414" r={0.6} /></Box>
      {!down && pins.map(([px, py]) => <Box key={`${px}-${py}`} x={px - 0.32} y={py - 0.32} z={z} w={0.64} h={0.64} d={pin}><Gold /></Box>)}
    </>
  )
}

// ---------- the four layers, each drawn from its own bottom (z = 0) ----------

function UpsHat() {
  const wrap = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 256
    c.height = 1024
    const g = c.getContext('2d')!
    const grad = g.createLinearGradient(0, 0, 256, 0)
    grad.addColorStop(0, '#2f7f4f')
    grad.addColorStop(1, '#3a9a60')
    g.fillStyle = grad
    g.fillRect(0, 0, 256, 1024)
    g.save()
    g.translate(128, 512)
    g.rotate(-Math.PI / 2)
    g.fillStyle = '#f2f2f2'
    g.textAlign = 'center'
    g.font = '700 70px ui-sans-serif, Helvetica, Arial'
    g.fillText('SAMSUNG', 0, -10)
    g.font = '500 40px ui-sans-serif, Helvetica, Arial'
    g.fillText('INR21700-50S  5000mAh', 0, 50)
    g.restore()
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  }, [])
  return (
    <>
      {/* The battery holder under the board, and the four 21700 cells in it */}
      <Box x={4} y={1} z={0} w={77} h={54} d={2} r={0.8}><Plastic c="#121212" /></Box>
      {[0, 1, 2, 3].map((i) => {
        const y = 7.5 + i * 13.6
        return (
          <group key={i}>
            <Cyl x={42.5} y={y} z={8.5} r={6.4} len={66} axis="x" seg={40}><meshStandardMaterial map={wrap} roughness={0.35} /></Cyl>
            <Cyl x={8.9} y={y} z={8.5} r={6.2} len={0.8} axis="x"><Metal /></Cyl>
            <Cyl x={76.1} y={y} z={8.5} r={6.2} len={0.8} axis="x"><Metal /></Cyl>
            <Cyl x={77} y={y} z={8.5} r={2.2} len={1.2} axis="x"><Metal /></Cyl>
            <Box x={5} y={y - 4} z={2} w={2} h={8} d={11}><Metal c="#b9bec6" r={0.4} /></Box>
            <Box x={78} y={y - 4} z={2} w={2} h={8} d={11}><Metal c="#b9bec6" r={0.4} /></Box>
          </group>
        )
      })}
      <group position={[0, 1.5, 0]}>
        <Board mask="#1c3e78" edge="#20314f" seed={4} draw={(k) => {
          k.text(30, 8.5, 3.2, 'UPS HAT (E)', 700)
          k.text(30, 12, 1.8, 'waveshare', 500)
          k.outline(28, 20, 9, 9)
          k.text(66, 44, 1.5, 'BAT1  BAT2  BAT3  BAT4')
          k.pads(8.37, 2.27, 20, 2, 2.54)
        }} />
        <Chip x={29} y={21} w={7} h={7} lines={['IP2368', 'UPS']} />
        <Box x={40} y={20} z={1.6} w={7} h={7} d={3.2} r={0.6}><Plastic c="#3a3d42" r={0.7} /></Box>
        <Chip x={50} y={23} w={4} h={3} d={0.8} lines={['INA219']} />
        {/* USB-C input on the edge, a power switch, four charge LEDs */}
        <Box x={-1} y={20} z={1.6} w={7.5} h={9} d={3.2} r={1.2}><Metal /></Box>
        <Box x={74} y={47} z={1.6} w={7} h={4} d={3}><Plastic c="#1a1a1a" /></Box>
        <Box x={76.5} y={45.5} z={2.6} w={2} h={1.5} d={1.6}><Plastic c="#e6e6e6" /></Box>
        {[0, 1, 2, 3].map((i) => (
          <Box key={i} x={62 + i * 3} y={47.5} z={1.6} w={1.6} h={0.8} d={0.6}><meshStandardMaterial color="#5aa9ff" emissive="#3d8bff" emissiveIntensity={i < 3 ? 2.5 : 0.2} /></Box>
        ))}
        <Standoffs from={1.6} to={4.5} />
      </group>
    </>
  )
}

function Pi5() {
  return (
    <>
      <Board mask="#1d6a38" edge="#2b4a2a" seed={5} draw={(k) => {
        k.text(55, 45, 3.2, 'Raspberry Pi 5', 700)
        k.text(55, 48.6, 1.7, '© 2023 Raspberry Pi Ltd', 500)
        k.text(4.5, 44, 1.5, 'PCIe')
        k.text(44.5, 44.2, 1.4, 'CAM/DISP 0')
        k.text(52.5, 44.2, 1.4, 'CAM/DISP 1')
        k.text(60, 15.2, 1.4, 'FAN')
        k.outline(17, 9, 36, 40)
        k.pads(8.37, 2.27, 20, 2, 2.54)
      }} />
      {/* The underside: microSD slot */}
      <Box x={-2} y={22} z={-1.5} w={13} h={12} d={1.5}><Metal c="#a9aeb5" /></Box>
      <Header z={1.6} pin={8.5} />
      {/* Active Cooler: aluminium plate, fins, and the blower fan in its black housing */}
      <Box x={17} y={9} z={1.6} w={36} h={40} d={1.6}><Metal c="#b5bcc6" r={0.45} /></Box>
      {Array.from({ length: 13 }, (_, i) => (
        <Box key={i} x={41} y={10 + i * 2.95} z={3.2} w={11} h={0.9} d={6}><Metal c="#b5bcc6" r={0.45} /></Box>
      ))}
      <Box x={17.5} y={9.5} z={3.2} w={23} h={39} d={6.5} r={1.5}><Plastic c="#18191c" r={0.45} /></Box>
      <Cyl x={29} y={29} z={9.8} r={9.5} len={0.3}><Plastic c="#0c0c0d" r={0.8} /></Cyl>
      {Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * Math.PI * 2
        return (
          <mesh key={i} position={P(29 + Math.cos(a) * 6, 29 + Math.sin(a) * 6, 10.3)} rotation={[0, -a, 0.35]}>
            <boxGeometry args={[0.55, 0.06, 0.18]} />
            <Plastic c="#222327" r={0.5} />
          </mesh>
        )
      })}
      <Cyl x={29} y={29} z={10.4} r={3.4} len={0.8}><Plastic c="#cf2a4b" r={0.4} /></Cyl>
      {/* Fan cable to its connector */}
      <Box x={41} y={11.5} z={9.6} w={19} h={0.7} d={0.7}><Plastic c="#111" /></Box>
      <Box x={58} y={10} z={1.6} w={5} h={3.5} d={4.5}><Plastic c="#efefe8" /></Box>
      <Chip x={57} y={26} w={8.5} h={8.5} lines={['RP1', 'C0']} />
      <Chip x={7} y={33} w={6} h={6} d={0.9} lines={['DA9091']} />
      <Chip x={9} y={14} w={4} h={3} d={0.8} lines={['RTC']} />
      {/* Ethernet, USB 3 (blue) and USB 2 stacks, overhanging the right edge like the real board */}
      <Box x={66} y={1.8} z={1.6} w={21.3} h={16} d={13.5} r={0.4}><Metal /></Box>
      <Box x={87.25} y={4.5} z={4} w={0.15} h={10.5} d={8}><Plastic c="#0a0a0a" r={0.9} /></Box>
      <Box x={87.2} y={2.5} z={12} w={0.2} h={2.5} d={1.4}><meshStandardMaterial color="#3cdc6a" emissive="#3cdc6a" emissiveIntensity={1.5} /></Box>
      <Box x={87.2} y={14.5} z={12} w={0.2} h={2.5} d={1.4}><meshStandardMaterial color="#f5b23a" emissive="#f5b23a" emissiveIntensity={1.5} /></Box>
      {[{ y: 20.5, c: '#1f57c8' }, { y: 38.5, c: '#151515' }].map(({ y, c }) => (
        <group key={y}>
          <Box x={69.5} y={y} z={1.6} w={17.6} h={14.7} d={16} r={0.4}><Metal /></Box>
          {[0, 1].map((k) => (
            <Box key={k} x={86.9} y={y + 2.5} z={4.2 + k * 7.2} w={0.4} h={9.5} d={1.8}><Plastic c={c} r={0.4} /></Box>
          ))}
        </group>
      ))}
      {/* Power side: USB-C, two micro HDMI, two MIPI FPC connectors, the power button; PCIe FPC on the left edge */}
      <Box x={7.25} y={49} z={1.6} w={9} h={8.2} d={3.2} r={1.3}><Metal /></Box>
      {[22.1, 35.6].map((x) => <Box key={x} x={x} y={49.5} z={1.6} w={7} h={7.5} d={3.2} r={0.6}><Metal /></Box>)}
      {[44.5, 52.5].map((x) => (
        <group key={x}>
          <Box x={x} y={45.5} z={1.6} w={7} h={3.5} d={1.5}><Plastic c="#ece5cf" /></Box>
          <Box x={x} y={48.6} z={1.6} w={7} h={1} d={1.9}><Plastic c="#1b1b1b" /></Box>
        </group>
      ))}
      <Box x={0.6} y={21} z={1.6} w={3.5} h={15} d={1.5}><Plastic c="#ece5cf" /></Box>
      <Box x={3.6} y={21} z={1.6} w={1} h={15} d={1.9}><Plastic c="#1b1b1b" /></Box>
      <Box x={0.2} y={47} z={1.6} w={3} h={4} d={2.2} r={0.5}><Plastic c="#1b1b1b" /></Box>
      <Standoffs from={1.6} to={18} />
    </>
  )
}

function M2Hat() {
  return (
    <>
      <Board w={65} mask="#17181c" edge="#25262b" seed={7} draw={(k) => {
        k.text(16, 50, 2.6, 'PCIe TO M.2 HAT', 700)
        k.text(16, 53, 1.5, '2230 / 2242', 500)
        k.text(26.5, 17.5, 1.4, '2230')
        k.text(38.5, 17.5, 1.4, '2242')
        k.pads(8.37, 2.27, 20, 2, 2.54)
      }} />
      {/* PCIe FPC socket on the left edge, the M.2 M-key slot and a 2242 NVMe SSD screwed down at the far end */}
      <Box x={0.6} y={21} z={1.6} w={3.5} h={15} d={1.5}><Plastic c="#ece5cf" /></Box>
      <Box x={3.6} y={21} z={1.6} w={1} h={15} d={1.9}><Plastic c="#1b1b1b" /></Box>
      <Box x={6} y={18} z={1.6} w={5} h={22} d={3.2}><Plastic c="#121212" r={0.4} /></Box>
      <Box x={9} y={18} z={2.6} w={42} h={22} d={1}><Plastic c="#0f2a1a" r={0.5} /></Box>
      <Box x={9} y={18.5} z={2.6} w={1.2} h={21} d={1.02}><Gold /></Box>
      <Chip x={13} y={21} w={9} h={9} d={1.1} z={3.6} lines={['NVMe', 'CTRL']} />
      <Chip x={25} y={20} w={14} h={14} d={1.1} z={3.6} lines={['NAND']} />
      <Cyl x={37} y={29} z={1.8} r={2.1} len={0.4}><Brass /></Cyl>
      <Cyl x={49} y={29} z={4.1} r={2.3} len={1.2}><Metal c="#9aa0a8" /></Cyl>
      <Cyl x={49} y={29} z={2.6} r={2.1} len={2}><Brass /></Cyl>
      <Box x={56} y={46} z={1.6} w={1.6} h={0.8} d={0.6}><meshStandardMaterial color="#3cdc6a" emissive="#3cdc6a" emissiveIntensity={2} /></Box>
      {/* GPIO passes through on a tall stacking header so the DAC plugs in above */}
      <Header z={1.6} pin={11} base={8.5} />
      <Standoffs from={1.6} to={12} />
    </>
  )
}

function DacPlus() {
  return (
    <>
      <Board w={65} mask="#1d6a38" edge="#2b4a2a" seed={9} draw={(k) => {
        k.text(20, 10, 3.2, 'IQaudIO', 700)
        k.text(20, 14, 2.4, 'DAC+', 700)
        k.text(4, 41, 1.5, 'L')
        k.text(18, 41, 1.5, 'R')
        k.text(34, 41, 1.5, 'HP')
        k.pads(8.37, 2.27, 20, 2, 2.54)
      }} />
      {/* The female GPIO header underneath */}
      <Header z={0} base={8.5} down />
      <Chip x={30} y={20} w={7.8} h={4.4} d={1} lines={['PCM5122']} />
      <Chip x={44} y={22} w={3} h={3} d={0.8} lines={['6133']} />
      <Box x={40} y={30} z={1.6} w={3.2} h={2} d={1.2} r={0.4}><Metal /></Box>
      <Box x={26} y={30} z={1.6} w={3.2} h={2} d={1.2} r={0.4}><Metal /></Box>
      {/* Two RCA phono jacks (red right, white left) and the 3.5 mm headphone jack, facing out of the edge */}
      {[{ x: 8.5, c: '#d92b2b' }, { x: 22.5, c: '#ededed' }].map(({ x, c }) => (
        <group key={x}>
          <Box x={x - 5.5} y={43} z={1.6} w={11} h={12} d={12.5} r={1}><Plastic c={c} r={0.45} /></Box>
          <Cyl x={x} y={58} z={8} r={4.1} len={6} axis="y"><Metal c="#d7d9dc" r={0.2} /></Cyl>
          <Cyl x={x} y={58.2} z={8} r={2.6} len={6.2} axis="y"><Plastic c={c} /></Cyl>
          <Cyl x={x} y={58.4} z={8} r={0.9} len={6.6} axis="y"><Gold /></Cyl>
        </group>
      ))}
      <Box x={31} y={44} z={1.6} w={6.5} h={12} d={5.2} r={0.6}><Plastic c="#121212" /></Box>
      <Cyl x={34.25} y={56.5} z={4.2} r={2.6} len={1.5} axis="y"><Plastic c="#121212" /></Cyl>
    </>
  )
}

const LAYERS = [
  { name: 'Waveshare UPS HAT (E)', job: 'Four 21700 cells under the board keep the Pi up through power cuts', height: 19.5, el: <UpsHat /> },
  { name: 'Raspberry Pi 5, 8 GB', job: 'The board, with the Active Cooler on the SoC and the GPIO header carrying everything above', height: 18, el: <Pi5 /> },
  { name: 'PCIe to M.2 HAT', job: 'An NVMe SSD on the Pi’s PCIe lane, via the ribbon cable', height: 12, el: <M2Hat /> },
  { name: 'IQaudio DAC+', job: 'The sound card: RCA line out to the speakers', height: 14, el: <DacPlus /> },
]
const PI = 1
const M2 = 2

// The flat PCIe ribbon from the Pi's connector, out past the left edge, up to the M.2 HAT. It follows the gap.
function Ribbon({ from, to }: { from: number; to: number }) {
  const mat = <meshPhysicalMaterial color="#b9852e" roughness={0.35} transmission={0.2} thickness={0.1} />
  return (
    <>
      <Box x={-4} y={22} z={from + 2.6} w={6} h={13} d={0.15}>{mat}</Box>
      <Box x={-4.15} y={22} z={from + 2.6} w={0.15} h={13} d={to - from}>{mat}</Box>
      <Box x={-4} y={22} z={to + 2.6} w={6} h={13} d={0.15}>{mat}</Box>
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
            <Html position={P(-12, 28, LAYERS[i].height / 2)} center zIndexRange={[10, 0]}>
              <span className={`grid size-6 place-items-center rounded-full text-xs font-semibold tabular-nums ring-1 transition ${hover === i ? 'bg-ink text-page ring-ink' : 'bg-surface/80 text-ink-2 ring-white/20'}`}>{i + 1}</span>
            </Html>
          </group>
        ))}
        <Ribbon from={bases[PI]} to={bases[M2]} />
      </group>
      <ContactShadows position={[0, -total / 20 - 0.01, 0]} scale={18} blur={2.4} opacity={0.55} far={8} resolution={512} />
    </>
  )
}

export function HardwareStack() {
  const [gap, setGap] = useState(14)
  const [hover, setHover] = useState<number | null>(null)
  return (
    <div className="grid gap-4 rounded-xl bg-surface p-4 ring-1 ring-white/10 lg:grid-cols-[1fr_18rem]">
      <div
        className="relative h-[520px] cursor-grab overflow-hidden rounded-lg bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,.07),transparent_70%)] active:cursor-grabbing"
        role="img"
        aria-label={`3D model of the stack, bottom to top: ${LAYERS.map((l) => l.name).join(', ')}`}
      >
        <Canvas shadows frameloop="demand" dpr={[1, 2]} camera={{ position: [13, 9, 15.5], fov: 35 }} fallback={<p className="p-4 text-sm text-muted">This view needs WebGL.</p>}>
          <ambientLight intensity={0.45} />
          <directionalLight position={[6, 12, 6]} intensity={1.6} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004}>
            <orthographicCamera attach="shadow-camera" args={[-8, 8, 8, -8, 0.1, 40]} />
          </directionalLight>
          {/* A small studio built from light panels, so metal and solder mask have something to reflect; no HDR download. */}
          <Environment resolution={256} environmentIntensity={1.6}>
            <Lightformer form="rect" intensity={3} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} />
            <Lightformer form="rect" intensity={1.5} position={[-6, 2, 3]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
            <Lightformer form="rect" intensity={1} position={[6, 1, -4]} rotation-y={-Math.PI / 2} scale={[8, 2, 1]} color="#cfe0ff" />
            <Lightformer form="ring" intensity={2} position={[0, 3, 8]} scale={3} />
          </Environment>
          <Scene gap={gap} hover={hover} setHover={setHover} />
          <OrbitControls makeDefault enablePan={false} minDistance={8} maxDistance={30} maxPolarAngle={Math.PI / 2 - 0.05} />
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
