import { useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, Environment, Html, Lightformer, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { P, shared } from './three.ts'
import { Box } from './parts.tsx'
import { UPS_BOARD, UpsHat } from './ups.tsx'
import { Pi5, PI_HEIGHT } from './pi5.tsx'
import { M2_HEIGHT, M2Board } from './m2.tsx'
import { DacPlus } from './dac.tsx'

// An exploded 3D model of the Pi stack, built from primitives in millimetres (1 three.js unit = 10 mm).
// The Pi 5's parts are placed from Raspberry Pi's own STEP model and the Active Cooler from its drawing; the rest from the Waveshare size drawing of the
// PCIe TO M.2 Board (D) and shop photos of the UPS HAT (E), IQaudio DAC+ and Active Cooler, so small parts are approximate.
// shortcut: the stacking order (UPS under the Pi, M.2 board then DAC on top) is a guess; reorder LAYERS if the build differs.

// The four layers, each drawn from its own bottom (z = 0).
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

// portal: the wrapper the layer numbers mount into; left to pick its own, drei's Html swaps targets once the canvas's
// event layer connects, and the first number comes up empty.
function Scene({ gap, hover, setHover, portal }: { gap: number; hover: number | null; setHover: (i: number | null) => void; portal: RefObject<HTMLDivElement> }) {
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
            <Html position={P(-12, 28, l.height / 2)} center zIndexRange={[10, 0]} portal={portal}>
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
  const wrap = useRef<HTMLDivElement>(null!)
  return (
    <div className="grid gap-4 rounded-xl bg-surface p-4 ring-1 ring-white/10 lg:grid-cols-[1fr_18rem]">
      <div
        ref={wrap}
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
            {/* Two overhead strips either side, not one panel straight above: looking down, the glossy boards mirror the dark
                gap between them and keep their colour, instead of mirroring a white panel and washing out grey. */}
            {[-1, 1].map((side) => (
              <Lightformer key={side} form="rect" intensity={3} position={[side * 5, 6, 0]} rotation={[Math.PI / 2, side * -0.5, 0]} scale={[2.5, 10, 1]} />
            ))}
            <Lightformer form="rect" intensity={1.5} position={[-6, 2, 3]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
            <Lightformer form="rect" intensity={1} position={[6, 1, -4]} rotation-y={-Math.PI / 2} scale={[8, 2, 1]} color="#cfe0ff" />
            <Lightformer form="ring" intensity={2} position={[0, 3, 8]} scale={3} />
          </Environment>
          <Scene gap={gap} hover={hover} setHover={setHover} portal={wrap} />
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
