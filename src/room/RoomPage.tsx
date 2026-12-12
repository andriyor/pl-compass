import { useRef, useState, type RefObject } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, Html, Line, OrbitControls, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { Section } from '../components/Section.tsx'

// My room in 3D, 1 unit = 1 m: x along the 4.5 m walls, z across the room (3.4 m), y up, origin at the centre of the floor.
// The TV and speakers stand on one long wall, the sofa against the other, so you listen across the 3.4 m.
// The walls are one box drawn from the inside (BackSide), so the walls nearest the camera drop away as you orbit.
// shortcut: how far the door sits from the TV corner is a guess; move it here once known.
const ROOM = { w: 4.5, l: 3.4, h: 2.6 }
const FRONT = -ROOM.l / 2 // the long wall with the TV and speakers
// The balcony block on the short wall left of the TV: a glazed door beside a window, in one white frame.
// shortcut: which side the door is on and the block's sizes are typical, not measured.
const BALCONY = { z: 0, door: 0.75, window: 1.25, top: 2.1, sill: 0.9 }
const DOOR = { z: FRONT + 0.7, w: 0.8, h: 2.05 } // on the short wall right of the TV, as seen from the sofa
const SOFA = { w: 2.35, d: 1.1, z: ROOM.l / 2 - 0.55 } // 235 × 110 cm, against the other long wall, facing the TV
const EAR = 1.0 // seated ear height; stands lift each speaker's tweeter to about here
const SPREAD = 2.2 // between the speakers' centres, clear of the TV's edges
// The sofa, TV and speakers sit off-centre toward the door wall, as far as leaves 30 cm between the widest speaker
// (the L100) and that wall.
const SHIFT = 0.65
// LG OLED65G1: the Gallery design, 145 × 83 × 2.4 cm, made to hang flush on the wall. shortcut: the height and the
// low cabinet under it are guesses.
const TV = { w: 1.446, h: 0.83, d: 0.024, y: 0.7 }
const SEAT: [number, number, number] = [SHIFT, EAR, SOFA.z - 0.1]

// Cabinet sizes from makers' and reviewers' spec pages: height, width, depth in metres.
type Speaker = { id: string; name: string; h: number; w: number; d: number; cab: string; grille: string; powered: boolean }
const SPEAKERS: Speaker[] = [
  { id: 'fives', name: 'Klipsch The Fives', h: 0.305, w: 0.165, d: 0.235, cab: '#6a4428', grille: '#1a1a1a', powered: true },
  { id: 'nines', name: 'Klipsch The Nines', h: 0.493, w: 0.243, d: 0.399, cab: '#6a4428', grille: '#1a1a1a', powered: true },
  { id: 'l82', name: 'JBL L82 Classic MkII', h: 0.473, w: 0.281, d: 0.316, cab: '#7a4a28', grille: '#e0642a', powered: false },
  { id: 'l100', name: 'JBL L100 Classic', h: 0.637, w: 0.39, d: 0.371, cab: '#7a4a28', grille: '#e0642a', powered: false },
]

const wood = new THREE.MeshStandardMaterial({ color: '#8a6a4c', roughness: 0.75 })
const wall = new THREE.MeshStandardMaterial({ color: '#e9e5de', roughness: 0.95, side: THREE.BackSide })
const metal = new THREE.MeshStandardMaterial({ color: '#2a2a2c', roughness: 0.4, metalness: 0.6 })
const fabric = new THREE.MeshStandardMaterial({ color: '#5d6b78', roughness: 1 })

function Walls() {
  return (
    <>
      <mesh position={[0, ROOM.h / 2, 0]} material={wall}>
        <boxGeometry args={[ROOM.w, ROOM.h, ROOM.l]} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.001, 0]} material={wood} receiveShadow>
        <planeGeometry args={[ROOM.w, ROOM.l]} />
      </mesh>
      {/* Balcony door and window, a hair inside the wall; single-sided, so they hide with it. Local x runs along the wall. */}
      <group position={[-ROOM.w / 2 + 0.005, 0, BALCONY.z]} rotation-y={Math.PI / 2}>
        <mesh position={[0, BALCONY.top / 2 + 0.03, 0]}>
          <planeGeometry args={[BALCONY.door + BALCONY.window + 0.16, BALCONY.top + 0.06]} />
          <meshStandardMaterial color="#fafafa" />
        </mesh>
        {[
          { x: -BALCONY.window / 2 - 0.03, w: BALCONY.door - 0.08, y0: 0.05, y1: BALCONY.top - 0.04 },
          { x: BALCONY.door / 2 + 0.03, w: BALCONY.window - 0.08, y0: BALCONY.sill, y1: BALCONY.top - 0.04 },
        ].map((g) => (
          <mesh key={g.x} position={[g.x, (g.y0 + g.y1) / 2, 0.003]}>
            <planeGeometry args={[g.w, g.y1 - g.y0]} />
            <meshStandardMaterial color="#9cc4e4" emissive="#9cc4e4" emissiveIntensity={0.5} roughness={0.1} />
          </mesh>
        ))}
        {/* The wall under the window part, between the sill and the floor */}
        <mesh position={[BALCONY.door / 2 + 0.03, BALCONY.sill / 2, 0.004]}>
          <planeGeometry args={[BALCONY.window + 0.02, BALCONY.sill - 0.02]} />
          <meshStandardMaterial color="#e9e5de" roughness={0.95} />
        </mesh>
      </group>
      <mesh position={[ROOM.w / 2 - 0.005, DOOR.h / 2, DOOR.z]} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[DOOR.w, DOOR.h]} />
        <meshStandardMaterial color="#b9a58c" roughness={0.6} />
      </mesh>
    </>
  )
}

// The TV flat on the front wall, a low cabinet under it, between the speakers.
function Tv() {
  return (
    <group position={[SHIFT, 0, FRONT]}>
      <RoundedBox args={[1.6, 0.4, 0.4]} position={[0, 0.2, 0.2]} radius={0.02} castShadow>
        <meshStandardMaterial color="#3b3530" roughness={0.7} />
      </RoundedBox>
      <mesh position={[0, TV.y + TV.h / 2, TV.d / 2 + 0.005]} material={metal} castShadow><boxGeometry args={[TV.w, TV.h, TV.d]} /></mesh>
      <mesh position={[0, TV.y + TV.h / 2, TV.d + 0.007]}>
        <planeGeometry args={[TV.w - 0.012, TV.h - 0.012]} />
        <meshStandardMaterial color="#0c0d10" roughness={0.15} metalness={0.3} />
      </mesh>
    </group>
  )
}

function Sofa() {
  const { w, d, z } = SOFA
  return (
    <group position={[SHIFT, 0, z]}>
      <RoundedBox args={[w, 0.42, d]} position={[0, 0.21, 0]} radius={0.05} material={fabric} castShadow />
      <RoundedBox args={[w, 0.45, 0.2]} position={[0, 0.62, d / 2 - 0.1]} radius={0.06} material={fabric} castShadow />
      {[-1, 1].map((s) => <RoundedBox key={s} args={[0.2, 0.22, d]} position={[s * (w / 2 - 0.1), 0.53, 0]} radius={0.06} material={fabric} castShadow />)}
    </group>
  )
}

// One speaker on a stand, its front face (grille) toward the seat.
function SpeakerOnStand({ s, x }: { s: Speaker; x: number }) {
  const lift = Math.max(0.2, EAR - s.h * 0.85)
  const z = FRONT + 0.5 + s.d / 2
  const yaw = Math.atan2(SEAT[0] - x, SEAT[2] - z)
  return (
    <group position={[x, 0, z]} rotation-y={yaw}>
      <mesh position={[0, 0.01, 0]} material={metal} castShadow><boxGeometry args={[0.3, 0.02, 0.3]} /></mesh>
      <mesh position={[0, lift / 2, 0]} material={metal} castShadow><boxGeometry args={[0.05, lift, 0.05]} /></mesh>
      <mesh position={[0, lift - 0.01, 0]} material={metal}><boxGeometry args={[s.w * 0.9, 0.02, s.d * 0.9]} /></mesh>
      <RoundedBox args={[s.w, s.h, s.d]} position={[0, lift + s.h / 2, 0]} radius={0.008} castShadow>
        <meshStandardMaterial color={s.cab} roughness={0.55} />
      </RoundedBox>
      <mesh position={[0, lift + s.h / 2, s.d / 2 + 0.002]}>
        <planeGeometry args={[s.w * 0.92, s.h * 0.94]} />
        <meshStandardMaterial color={s.grille} roughness={0.9} />
      </mesh>
    </group>
  )
}

// Labels mount into the page's own wrapper: left to find its own target, drei's Html swaps it once the canvas's event
// layer connects and the first label on the page comes up empty.
type Portal = RefObject<HTMLDivElement>
const Tag = ({ at, portal, children }: { at: [number, number, number]; portal: Portal; children: string }) => (
  <Html position={at} center zIndexRange={[10, 0]} portal={portal}>
    <span className="whitespace-nowrap rounded bg-black/70 px-1.5 py-0.5 text-[11px] text-white">{children}</span>
  </Html>
)

function Scene({ s, portal }: { s: Speaker; portal: Portal }) {
  const xs = [SHIFT - SPREAD / 2, SHIFT + SPREAD / 2]
  const sz = FRONT + 0.5 + s.d / 2
  const tri: [number, number, number][] = [[xs[0], 0.02, sz], [xs[1], 0.02, sz], [SEAT[0], 0.02, SEAT[2]], [xs[0], 0.02, sz]]
  const dist = Math.hypot(SPREAD / 2, SEAT[2] - sz)
  // Room modes stack up at the walls and the middle; about 38% of the length from the front wall is the usual best bass seat.
  const best = FRONT + 0.38 * ROOM.l
  return (
    <>
      <ambientLight intensity={0.6} />
      <hemisphereLight args={['#ffffff', '#8a6a4c', 0.6]} />
      <directionalLight position={[2, 5, 3]} intensity={1.4} castShadow />
      <Walls />
      <Tv />
      <Sofa />
      {xs.map((x) => <SpeakerOnStand key={x} s={s} x={x} />)}
      <Line points={tri} color="#199e70" lineWidth={2} dashed dashSize={0.08} gapSize={0.05} />
      <mesh rotation-x={-Math.PI / 2} position={[SHIFT, 0.006, best]}>
        <ringGeometry args={[0.1, 0.14, 32]} />
        <meshBasicMaterial color="#d95926" />
      </mesh>
      <Tag portal={portal} at={[SHIFT - 0.6, 1.05, SOFA.z + 0.2]}>{`sofa: ${dist.toFixed(1)} m from each speaker`}</Tag>
      <Tag portal={portal} at={[0, 0.05, ROOM.l / 2 + 0.15]}>{`${ROOM.w} m`}</Tag>
      <Tag portal={portal} at={[ROOM.w / 2 + 0.15, 0.05, 0]}>{`${ROOM.l} m`}</Tag>
      <Tag portal={portal} at={[ROOM.w / 2 - 0.05, DOOR.h + 0.15, DOOR.z]}>door</Tag>
      <Tag portal={portal} at={[SHIFT, TV.y + TV.h + 0.12, FRONT + 0.05]}>LG OLED65G1</Tag>
      <Tag portal={portal} at={[-ROOM.w / 2 + 0.05, BALCONY.top + 0.2, BALCONY.z]}>balcony</Tag>
      <Tag portal={portal} at={[SHIFT, 0.25, best]}>best bass spot, 38% in</Tag>
      <ContactShadows frames={1} position={[0, 0.003, 0]} scale={6} blur={2} opacity={0.4} far={2} />
    </>
  )
}

export function RoomPage() {
  const [id, setId] = useState('l82')
  const wrap = useRef<HTMLDivElement>(null!)
  const s = SPEAKERS.find((x) => x.id === id)!
  return (
    <Section n="01" title="The room" lead={`${ROOM.l} × ${ROOM.w} m with a ${ROOM.h} m ceiling: the TV and speakers on one long wall, the sofa against the other, so the sound crosses the ${ROOM.l} m. Pick a speaker to see its size in the room. Drag to turn, scroll to zoom.`}>
      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Speaker">
        {SPEAKERS.map((x) => (
          <button key={x.id} type="button" onClick={() => setId(x.id)} aria-pressed={x.id === id}
            className={`rounded-md px-3 py-1.5 text-sm ring-1 ring-white/10 ${x.id === id ? 'bg-ink text-surface' : 'bg-surface text-ink-2 hover:text-ink'}`}>
            {x.name}
          </button>
        ))}
      </div>
      <div ref={wrap} className="relative h-[560px] cursor-grab overflow-hidden rounded-xl bg-surface ring-1 ring-white/10 active:cursor-grabbing" role="img"
        aria-label={`3D view of a ${ROOM.l} by ${ROOM.w} metre room with a 65-inch TV, ${s.name} on stands and a sofa`}>
        <Canvas shadows dpr={[1, 2]} camera={{ position: [0.4, 4.6, 5.4], fov: 40 }}>
          <Scene s={s} portal={wrap} />
          <OrbitControls target={[0, 0.6, 0]} enablePan={false} minDistance={2} maxDistance={12} maxPolarAngle={Math.PI / 2 - 0.05} />
        </Canvas>
      </div>
      <p className="mt-3 max-w-3xl text-sm text-ink-2">
        {s.name}: {Math.round(s.h * 100)} × {Math.round(s.w * 100)} × {Math.round(s.d * 100)} cm (h × w × d), {s.powered ? 'powered: plugs straight into the Mac or TV' : 'passive: needs an amplifier'}.
        Green: the listening triangle from the speakers to the sofa. Orange: about 38% of the room’s length from the front wall, where room modes usually do the least harm to the bass.
      </p>
    </Section>
  )
}
