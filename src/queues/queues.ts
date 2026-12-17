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
