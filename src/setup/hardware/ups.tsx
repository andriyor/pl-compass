import { brass, bx, canvasTexture, cyl, cylGeo, glow, gold, type Hole, metal, plastic, rng, useTex } from './three.ts'
import { Board, Box, Cap, Chip, Cyl, Many, Passives, Standoffs } from './parts.tsx'
import { Port, UsbA, UsbC } from './ports.tsx'

// UPS HAT (E), drawn the way Waveshare photographs it (ports on the far edge), then turned 180° to line up with the Pi.
// Board parts placed from Waveshare's annotated top photo: USB-C in, USB-A out, slide switch and LED along the port edge;
// the bi-directional charger (IP2368) between the 100 and 5R6 power inductors, the MCU and the battery monitor on the
// left, the buck chip by the pogo pins; MOSFETs, Capxon caps, battery pads and dozens of passives round them.
const UPS_HOLES: Hole[] = [[3.5, 3.5], [23.5, 3.5], [81.5, 3.5], [3.5, 52.5], [23.5, 52.5], [81.5, 52.5]]
export const UPS_BOARD = 47
// Four pins up to the Pi: thick spring-loaded pogo pins for GND and 5 V either side of the thin I2C pair in a small header.
const POGO: [number, number][] = [[67.6, 47.6], [78, 50.6]]
const POGO_BODY = POGO.map(([x, y]) => cyl(x, y, 1.6, 0.8, 6))
const POGO_TIP = POGO.map(([x, y]) => cyl(x, y, 7.6, 0.5, 1.6))
const I2C_PINS = [72.6, 74.9].map((x) => bx(x - 0.32, 48.2, 1.6, 0.64, 0.64, 8))
// MOSFETs in SO-8 / PowerPAK packages, as dark squares round the inductors.
const FETS: [number, number][] = [[22.5, 22], [22.5, 39.5], [43.5, 39.5], [51, 30], [71, 13], [75.5, 13], [44, 22]]
// Gold battery-terminal pads near each short edge (where the holder's end boards are wired in).
const BAT_PADS: [number, number][] = [[2.3, 26.5], [6.6, 26.5], [14.9, 26.5], [72.8, 26.5], [79.5, 26.5]]
const UPS_PASSIVES: [number, number][] = (() => {
  const keepOut = [[0, 0, 85, 7], [27, 30, 42, 46], [57, 18, 72, 33], [28, 19, 38, 29], [5, 10, 15, 19], [4, 40, 11, 47],
    [64, 42, 82, 56], [30, 49, 66, 56], [0, 0, 4.5, 56], [80.5, 0, 85, 56]]
  const rand = rng(1)
  const out: [number, number][] = []
  for (let n = 0; out.length < 60 && n < 3000; n++) {
    const [x, y] = [5 + rand() * 75, 8 + rand() * 40]
    if (keepOut.some(([x0, y0, x1, y1]) => x > x0 - 1 && x < x1 && y > y0 - 1.6 && y < y1)) continue
    if ([...FETS, ...BAT_PADS].some(([fx, fy]) => Math.abs(fx - x) < 3.6 && Math.abs(fy - y) < 3.8)) continue
    if (out.some(([ox, oy]) => Math.abs(ox - x) < 1.6 && Math.abs(oy - y) < 2.2)) continue
    out.push([+x.toFixed(1), +y.toFixed(1)])
  }
  return out
})()
export function UpsHat() {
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
      {/* The narrow blue contact boards on the holder's ends, wired up to the HAT's battery pads */}
      {[4.4, 79].map((x) => <Box key={x} x={x} y={23} z={6} w={1.6} h={10} d={36} r={0.3} m={plastic({ c: '#1d58a8', r: 0.5 })} />)}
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
        {/* Ports along the far edge: USB-C in, USB-A out, the slide switch on its bent legs, the fast-charge LED */}
        <Port x={36.4} y={-0.6} face="-y"><UsbC /></Port>
        <Port x={51.6} y={-1} face="-y"><UsbA tongue="#151515" /></Port>
        <Box x={63} y={0} z={1.6} w={11.6} h={4.6} d={4.4} r={0.3} m={plastic({ c: '#18191b', r: 0.5 })} />
        <Box x={64.4} y={1.2} z={6} w={2.4} h={2.2} d={3.2} r={0.2} m={plastic({ c: '#0f0f10', r: 0.45 })} />
        {[65.3, 68.8, 72.3].map((x) => <Box key={x} x={x - 0.35} y={4.6} z={1.6} w={0.7} h={2.6} d={0.5} m={metal({ c: '#c9cdd2' })} />)}
        <Box x={80.5} y={5.8} z={1.6} w={1.6} h={0.8} d={0.6} m={glow({ c: '#ff5a3c' })} />
        {/* The power inductors: the dark 100 µH with its metal clip, the silver 5R6 */}
        <Box x={28.5} y={32} z={1.6} w={12} h={12} d={5.5} r={0.5} m={plastic({ c: '#4a4d52', r: 0.5 })} />
        <Box x={28.3} y={42.6} z={1.6} w={12.4} h={1.6} d={4} m={metal({ c: '#b8bcc2', r: 0.35 })} />
        <Chip x={29.5} y={33} w={10} h={9} d={0.01} z={7.1} lines={['100']} bg="#4a4d52" />
        <Box x={58.9} y={20} z={1.6} w={11.5} h={12} d={5.5} r={0.5} m={metal({ c: '#d6d9dd', r: 0.45 })} />
        <Chip x={59.9} y={21} w={9.5} h={10} d={0.01} z={7.1} lines={['5R6']} bg="#d6d9dd" />
        <Box x={8} y={1.5} z={1.6} w={4} h={4} d={2.2} r={0.3} m={plastic({ c: '#1c1c1e', r: 0.5 })} />
        <Chip x={8.4} y={1.9} w={3.2} h={3.2} d={0.01} z={3.8} lines={['4R7']} bg="#1c1c1e" />
        {/* The chips: charger, MCU, battery monitor and protection, buck converter, current sensor */}
        <Chip x={30} y={21.5} w={6} h={6} d={0.9} lines={['IP2368']} />
        <Chip x={8.5} y={12.5} w={6} h={4.4} d={1} lines={['MCU']} leads />
        <Chip x={5.6} y={41.4} w={4} h={4} d={0.8} lines={['BQ']} />
        <Chip x={56.3} y={39.8} w={3.4} h={3.4} d={0.8} lines={['SY']} />
        <Chip x={44} y={25.5} w={3} h={3} d={0.8} lines={['INA']} />
        {FETS.map(([x, y]) => <Chip key={`${x}-${y}`} x={x - 2.5} y={y - 2.5} w={5} h={5} d={1} lines={['']} leads />)}
        {BAT_PADS.map(([x, y]) => <Box key={x} x={x - 1.4} y={y - 1} z={1.6} w={2.8} h={2} d={0.08} m={gold()} />)}
        <Passives at={UPS_PASSIVES} />
        {[[24.3, 14.6], [43.9, 14.6], [62.5, 14.6], [70.9, 39.6]].map(([x, y]) => (
          <group key={x}>
            <Box x={x - 3.3} y={y - 3.3} z={1.6} w={6.6} h={6.6} d={0.9} r={0.3} m={plastic({ c: '#151516', r: 0.6 })} />
            <Cap x={x} y={y + 0.4} r={3} h={5} />
          </group>
        ))}
        {/* Battery LEDs along the side */}
        {[0, 1, 2, 3].map((i) => (
          <group key={i}>
            <Box x={0.8} y={10 + i * 2} z={1.6} w={1.6} h={0.8} d={0.6} m={glow({ c: '#59a8ff', on: i < 3 ? 2.5 : 0.1 })} />
            <Box x={0.8} y={36 + i * 2} z={1.6} w={1.6} h={0.8} d={0.6} m={glow({ c: '#59a8ff', on: i < 3 ? 2.5 : 0.1 })} />
          </group>
        ))}
        {/* Pins to the Pi: the I2C pair in a small black header, the two pogo pins: brass barrel, gold plunger */}
        <Box x={71.4} y={47.2} z={1.6} w={4.7} h={2.6} d={2.5} m={plastic({ c: '#151515' })} />
        <Many items={I2C_PINS} m={gold()} />
        <Many items={POGO_BODY} m={brass()} geo={cylGeo(16)} />
        <Many items={POGO_TIP} m={gold()} geo={cylGeo(16)} />
        {/* Under the Pi's four holes (x 23.5 and 81.5 here, the Pi's 61.5 and 3.5 once turned); none under its USB jacks */}
        <Standoffs from={1.6} to={9} holes={[[23.5, 3.5], [23.5, 52.5], [81.5, 3.5], [81.5, 52.5]]} />
      </group>
    </group>
  )
}
