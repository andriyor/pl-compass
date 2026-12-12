import { glow, gold, gpioPins, hole, metal, PI_HOLES, plastic, rng } from './three.ts'
import { Board, Box, Chip, Cyl, Header, Many, Nuts, Passives } from './parts.tsx'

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
export function DacPlus() {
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
