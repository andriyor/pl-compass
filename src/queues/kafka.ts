// The Kafka rules the demos draw. Real Kafka hashes keys with murmur2; a char-code sum shows the same idea.
export const PARTITIONS = 3
export const partitionOf = (key: string) => [...key].reduce((s, c) => s + c.charCodeAt(0), 0) % PARTITIONS
// Round-robin assignment inside one consumer group: each partition has exactly one consumer.
export const consumerOf = (partition: number, consumers: number) => partition % consumers

// Replication factor 2: the first broker listed is the preferred leader, the next takes over.
export const REPLICAS: number[][] = [[1, 2], [2, 3], [3, 1]]
export const leaderOf = (partition: number, down: Set<number>) => REPLICAS[partition].find((b) => !down.has(b)) ?? null

// Customers whose orders the producer sends, in this order; the key is the customer.
export const KEYS = ['ann', 'bob', 'cat', 'dan']
export const SENDS = ['ann', 'bob', 'cat', 'ann', 'dan', 'bob', 'ann', 'cat', 'dan', 'ann']
