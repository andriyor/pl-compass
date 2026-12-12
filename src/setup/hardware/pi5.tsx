import * as THREE from 'three'
import { alu, bx, gold, GPIO_PINS, gpioPins, type Hole, type Ink, metal, PI_HOLES, plastic, shared, shrouds, SILK, type Xf } from './three.ts'
import { Board, Box, Chip, Cyl, Fpc, Header, Jst, Many, Standoffs } from './parts.tsx'
import { MicroHdmi, Port, Rj45, UsbA, UsbC } from './ports.tsx'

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
export function Pi5() {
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
export const PI_HEIGHT = 1.6 + 16
