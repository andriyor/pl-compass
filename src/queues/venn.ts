import { ORDERED, patternMark, type Pattern, type Queue } from './queues.ts'

// Three circles for the three patterns. Positions are hand-placed per region and checked by queues.test.ts.
export const VENN_W = 760
export const VENN_H = 600
export const PATTERN_ORDER: Pattern[] = ['queue', 'log', 'pubsub']
export const CIRCLES: Record<Pattern, { cx: number; cy: number; r: number }> = {
  queue: { cx: 290, cy: 225, r: 185 },
  log: { cx: 470, cy: 225, r: 185 },
  pubsub: { cx: 380, cy: 380, r: 185 },
}
// Region key = the patterns a tool has, in PATTERN_ORDER. Filled in ORDERED order.
export const SLOTS: Record<string, [number, number][]> = {
  queue: [[175, 170], [240, 100], [250, 190], [170, 270], [305, 80], [130, 215]],
  log: [[585, 175], [555, 105]],
  pubsub: [[380, 480], [320, 500], [440, 500]],
  'queue+pubsub': [[260, 280], [235, 340], [300, 375]],
  'log+pubsub': [[500, 280], [525, 340], [460, 375]],
  'queue+log': [[380, 150]],
  'queue+log+pubsub': [[380, 270], [380, 330]],
}

export const regionOf = (q: Queue) => PATTERN_ORDER.filter((p) => patternMark(q, p)).join('+')
const used: Record<string, number> = {}
export const POS: Record<string, [number, number]> = Object.fromEntries(
  ORDERED.map((q) => {
    const k = regionOf(q)
    const slot = SLOTS[k]?.[used[k] ?? 0]
    // Fail loudly: a new combination or a full region needs a slot above.
    if (!slot) throw new Error(`Venn: no slot for ${q.id} in region "${k}"`)
    used[k] = (used[k] ?? 0) + 1
    return [q.id, slot]
  }),
)
