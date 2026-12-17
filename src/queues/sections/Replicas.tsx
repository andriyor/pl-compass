import { useState } from 'react'
import { leaderOf, PARTITIONS, REPLICAS } from '../kafka.ts'

const BROKERS = [1, 2, 3]

export function Replicas() {
  const [down, setDown] = useState<Set<number>>(new Set())
  const toggle = (b: number) => {
    const d = new Set(down)
    if (!d.delete(b)) d.add(b)
    setDown(d)
  }
  const parts = Array.from({ length: PARTITIONS }, (_, p) => p)
  const offline = parts.filter((p) => leaderOf(p, down) == null)
  const moved = parts.filter((p) => leaderOf(p, down) != null && leaderOf(p, down) !== REPLICAS[p][0])

  const note =
    down.size === 0
      ? 'Each partition has a leader that takes every write and read, and a follower on another broker that copies it. Leaders are spread so every broker does some of the work.'
      : offline.length
        ? `Partition ${offline.join(' and ')} has no copy left on a running broker: producers and consumers of it fail until a broker comes back. That is why production clusters use three copies, not two.`
        : `Partition ${moved.join(' and ')} lost its leader, so the controller made the follower the new leader. For that moment clients get the error from my Kafka note, “There is no leader for this topic-partition as we are in the middle of a leadership election”, and kafkajs retries until the new leader answers.`

  return (
    <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted">click a broker to stop or start it</span>
        {down.size > 0 && <button type="button" onClick={() => setDown(new Set())} className="ml-auto rounded-full px-3 py-1 text-sm text-ink-2 ring-1 ring-white/15">Start all</button>}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[30rem] text-sm">
          <thead>
            <tr>
              <th className="p-2" />
              {BROKERS.map((b) => (
                <th key={b} className="p-2">
                  <button type="button" aria-pressed={!down.has(b)} onClick={() => toggle(b)}
                    className={`w-full rounded-lg px-3 py-2 font-normal ring-1 ${down.has(b) ? 'text-ch ring-ch/60' : 'text-ink ring-white/20 hover:ring-white/40'}`}>
                    broker {b} · {down.has(b) ? 'down' : 'up'}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {parts.map((p) => {
              const leader = leaderOf(p, down)
              return (
                <tr key={p} className="border-t border-grid">
                  <td className="p-2 text-muted">partition {p}{leader == null && <span className="text-ch"> · offline</span>}</td>
                  {BROKERS.map((b) => {
                    const has = REPLICAS[p].includes(b)
                    const role = !has ? '' : down.has(b) ? 'copy unreachable' : b === leader ? 'leader' : 'follower, copying'
                    return (
                      <td key={b} className="p-2 text-center">
                        {has && <span className={`inline-block rounded-md px-2 py-1 text-xs ring-1 ${role === 'leader' ? 'bg-raised text-ink ring-white/30' : down.has(b) ? 'text-muted line-through ring-white/5' : 'text-ink-2 ring-white/10'}`}>{role}</span>}
                      </td>
                    )
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <p aria-live="polite" className="mt-4 min-h-12 text-sm text-ink-2">{note}</p>
      <p className="text-xs text-muted">
        Elections are run by the controller. Up to Kafka 3 that was one broker picked through ZooKeeper, which also held the cluster’s state and config; Kafka 4.0 removed ZooKeeper, and a small quorum of controllers (KRaft) keeps that state as a Kafka log itself. The controllers are not drawn here. Older commands like <code className="font-mono">kafka-topics --zookeeper</code> in my notes no longer work (the tools dropped that flag in Kafka 3.0); use <code className="font-mono">--bootstrap-server</code>.
      </p>
    </div>
  )
}
