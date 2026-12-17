import { deliveryMark, patternMark, QUEUES, type Queue } from './queues.ts'

export type Answers = {
  job: 'jobs' | 'events' | 'stream' | 'iot' | 'realtime'
  loss: 'fine' | 'no-loss' | 'no-repeat'
  hosting: 'managed' | 'self' | 'none'
  stack: 'node' | 'python' | 'other'
}
export type Scored = { q: Queue; score: number; why: string[] }

// shortcut: facts the vault notes don't record, kept by hand; move them into the notes if the list grows.
const HOSTED: Record<string, string> = { kafka: 'Amazon MSK, Confluent Cloud', rabbitmq: 'CloudAMQP, Amazon MQ', redis: 'ElastiCache, Redis Cloud', nats: 'Synadia Cloud', activemq: 'Amazon MQ' }
const ONLY: Record<string, { stack: Answers['stack']; label: string }> = { bull: { stack: 'node', label: 'Node.js' }, 'graphile-worker': { stack: 'node', label: 'Node.js' }, celery: { stack: 'python', label: 'Python' } }
// What a "no extra server" tool runs on.
const RIDES_ON: Record<string, string> = { 'graphile-worker': 'Postgres', bull: 'Redis', celery: 'Redis or RabbitMQ', redis: 'Redis' }
const STALE: Record<string, string> = { bull: 'in maintenance mode; BullMQ is its successor', beanstalkd: 'little activity since early 2025' }

// shortcut: hand-tuned weights for teaching, not a benchmark.
export function recommend(a: Answers): Scored[] {
  return QUEUES.map((q) => {
    let score = 50
    const why: string[] = []
    const add = (n: number, text: string) => {
      score += n
      why.push((n > 0 ? '+ ' : '− ') + text)
    }
    const queue = patternMark(q, 'queue')
    const log = patternMark(q, 'log')
    const pubsub = patternMark(q, 'pubsub')

    if (a.job === 'jobs') {
      // In-app libraries beat a separate job server: they live next to the code that queues the jobs.
      if (q.kind === 'job-queue') add(RIDES_ON[q.id] ? 45 : 25, 'built for background jobs: retries, delays, workers')
      else if (queue?.level === 'main') add(25, 'each job goes to one worker and is gone once done')
      else if (queue) add(5, `can act as a queue: ${queue.how}`)
      if (log?.level === 'main') add(-15, 'a log is more than a job queue needs')
      if (!queue) add(-40, 'nothing hands a job to just one worker')
    } else if (a.job === 'events') {
      if (pubsub) add(20, pubsub.level === 'main' ? 'every service gets its own copy' : `fan-out: ${pubsub.how}`)
      if (log) add(20, log.level === 'main' ? 'each service reads at its own pace and can replay' : `replay: ${log.how}`)
      if (q.kind === 'job-queue') add(-25, 'built for one app’s background work, not events between services')
      if (!pubsub && !log) add(-30, 'one consumer per message: other services never see it')
    } else if (a.job === 'stream') {
      if (log?.level === 'main') add(45, 'a log: keeps every event, in order, for replay')
      else if (log) add(15, `can keep a replayable stream: ${log.how}`)
      else add(-45, 'can’t replay old messages')
    } else if (a.job === 'iot') {
      if (q.protocol === 'MQTT') add(45, 'an MQTT broker: the protocol devices use')
      else if (/MQTT/.test(q.protocol)) add(20, 'also speaks MQTT, the protocol devices use')
      else add(-30, 'no MQTT for devices')
    } else {
      if (pubsub?.level === 'main') add(30, 'pub/sub with nothing on disk in the way')
      if (log?.level === 'main') add(-5, 'every message goes to disk first')
      if (q.kind === 'job-queue') add(-30, 'built for background jobs, not live messages')
    }

    if (a.job !== 'iot' && q.protocol === 'MQTT') add(-20, 'an MQTT broker, built for devices rather than services')

    const g = a.loss === 'no-loss' ? 'at-least' : a.loss === 'no-repeat' ? 'exactly' : null
    if (g) {
      const m = deliveryMark(q, g)
      if (m?.level === 'default') add(a.loss === 'no-repeat' ? 25 : 15, m.how)
      else if (m) add(a.loss === 'no-repeat' ? 15 : 5, `with an add-on: ${m.how}`)
      else if (a.loss === 'no-loss') add(-40, `may lose messages: ${q.delivery}`)
      else add(-25, 'can deliver twice, so handlers must be safe to repeat')
    }

    if (a.hosting === 'managed') {
      if (q.kind === 'managed') add(40, 'nothing to run')
      else if (HOSTED[q.id]) add(10, `hosted versions exist: ${HOSTED[q.id]}`)
      else add(-20, 'you run it yourself')
    } else if (a.hosting === 'self') {
      if (q.kind === 'managed') add(-50, 'AWS only, can’t self-host')
    } else {
      if (RIDES_ON[q.id]) add(q.id === 'graphile-worker' ? 35 : 20, `runs on ${RIDES_ON[q.id]}, which you may already have`)
      else if (q.kind === 'library') add(20, 'a library: no server at all')
      else if (q.kind === 'managed') add(5, 'no server, but an AWS account')
      else add(-25, 'one more server to run')
    }

    const only = ONLY[q.id]
    if (only && a.stack !== 'other') {
      if (only.stack === a.stack) add(20, `made for ${only.label}`)
      else add(-60, `${only.label} only`)
    } else if (only) add(-30, `${only.label} only`)

    if (STALE[q.id]) add(-10, STALE[q.id])
    return { q, score, why }
  }).sort((x, y) => y.score - x.score || (y.q.stars ?? 0) - (x.q.stars ?? 0))
}
