import data from './queues.json' with { type: 'json' }

// Generated from the Obsidian vault by `pnpm sync` (every note with an `mq` property); edit the notes, not the JSON.
export type QueueKind = 'log' | 'broker' | 'queue' | 'pubsub' | 'job-queue' | 'library' | 'managed'
export type Queue = {
  id: string
  name: string
  kind: QueueKind
  verdict: string
  lang: string
  repo: string
  site: string
  stars: number | null
  year: number
  // Other kinds it can also act as, and how.
  also: { kind: QueueKind; how: string }[]
  delivery: string
  ordering: string
  replay: string
  consume: string
  protocol: string
}

export const QUEUES = data as Queue[]
// Short names for the “also” tags.
export const KIND_SHORT: Record<QueueKind, string> = { log: 'log', broker: 'broker', queue: 'queue', managed: 'managed queue', pubsub: 'pub/sub', 'job-queue': 'job queue', library: 'library' }
export const KIND_LABEL: Record<QueueKind, string> = {
  log: 'Log: keeps messages, consumers track an offset',
  broker: 'Broker: routes to queues, deletes on ack',
  queue: 'Distributed queue',
  managed: 'Managed queue',
  pubsub: 'Pub/sub: copies to whoever is listening',
  'job-queue': 'Job queue: background work for your app',
  library: 'Library, no server',
}

// Table and matrix order: by main kind, then stars (the JSON is already sorted by stars).
export const ORDER: QueueKind[] = ['log', 'broker', 'queue', 'managed', 'pubsub', 'job-queue', 'library']
export const ORDERED = ORDER.flatMap((k) => QUEUES.filter((q) => q.kind === k))

// The matrix's three message patterns. Brokers, queues and job queues all hand each message to one consumer.
export type Pattern = 'queue' | 'log' | 'pubsub'
const PATTERN_OF: Record<QueueKind, Pattern | null> = { log: 'log', broker: 'queue', queue: 'queue', managed: 'queue', 'job-queue': 'queue', pubsub: 'pubsub', library: null }
export type Mark = { level: 'main' | 'also'; how: string } | null
export const patternMark = (q: Queue, p: Pattern): Mark => {
  if (PATTERN_OF[q.kind] === p) return { level: 'main', how: KIND_LABEL[q.kind] }
  const a = q.also.find((x) => PATTERN_OF[x.kind] === p)
  return a ? { level: 'also', how: a.how } : null
}

// Delivery guarantees read from the note's `delivery` text: the first “;” clause is what you get by default,
// later clauses need an add-on or a setting (JetStream, Streams, transactions, FIFO queues, acks_late).
export type Guarantee = 'at-most' | 'at-least' | 'exactly'
export const GUARANTEES: Guarantee[] = ['at-most', 'at-least', 'exactly']
export const deliveryMark = (q: Queue, g: Guarantee): { level: 'default' | 'addon'; how: string } | null => {
  const clauses = q.delivery.split(';').map((c) => c.trim())
  const i = clauses.findIndex((c) => c.includes(g))
  return i < 0 ? null : { level: i === 0 ? 'default' : 'addon', how: clauses[i] }
}
