import * as THREE from 'three'
import { canvasTexture, glow, metal, P, PI_HOLES, PLANE, plastic, rng, S, shared } from './three.ts'
import { Board, Box, Cyl, Fpc, Jst, Standoffs } from './parts.tsx'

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
export function M2Board() {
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
export const M2_HEIGHT = 11
