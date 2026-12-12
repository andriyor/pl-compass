import { bx, canvasTexture, glow, gold, type Hole, metal, plastic, useTex } from './three.ts'
import { Board, Box, Cap, Chip, Cyl, Many, Standoffs } from './parts.tsx'
import { Port, UsbA, UsbC } from './ports.tsx'

// UPS HAT (E), drawn the way Waveshare photographs it (ports on the far edge), then turned 180° to line up with the Pi.
const UPS_HOLES: Hole[] = [[3.5, 3.5], [23.5, 3.5], [81.5, 3.5], [3.5, 52.5], [23.5, 52.5], [81.5, 52.5]]
export const UPS_BOARD = 47
const UPS_PINS = [0, 1, 2].map((i) => bx(74.2 + i * 2.54, 45.9, 1.6, 0.64, 0.64, 8))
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
