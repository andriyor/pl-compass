import { useState } from 'react'

// One tiny dataset (ann buys a mug and a pen, and follows bob) stored the way each model stores it.
const MODELS = [
  {
    name: 'Relational',
    shape: 'tables of rows, joined by keys',
    code: `users                orders
id | name            id | user_id | item | amount
 1 | ann              1 |       1 | mug  |     12
 2 | bob              2 |       1 | pen  |     40

SELECT item FROM orders JOIN users ON users.id = user_id
WHERE name = 'ann'`,
    good: ['Any question you didn’t plan for: joins, filters, aggregates', 'Constraints and transactions across tables'],
    bad: ['Data whose shape changes per record', 'Many hops through relationships (friends of friends of friends)'],
    examples: 'PostgreSQL, MySQL, SQLite; CockroachDB when one server isn’t enough',
  },
  {
    name: 'Key-value',
    shape: 'a giant hash map: key in, value out',
    code: `SET user:1        '{"name":"ann"}'
SET cart:1        '["mug","pen"]'
SET session:9f2c  '1'   EX 3600
INCR views:mug

GET cart:1        → ["mug","pen"]`,
    good: ['Lookups by key in well under a millisecond', 'Caches, sessions, rate limits, counters, queues'],
    bad: ['Any question that isn’t “give me key X”', 'Data bigger than RAM, for the in-memory ones'],
    examples: 'Redis, Valkey (the open-source Redis fork), etcd for config; RocksDB as an embedded engine',
  },
  {
    name: 'Document',
    shape: 'JSON-like objects, nested, no fixed schema',
    code: `{
  "_id": 1,
  "name": "ann",
  "orders": [
    { "item": "mug", "amount": 12 },
    { "item": "pen", "amount": 40 }
  ]
}
db.users.find({ "orders.item": "mug" })`,
    good: ['Reading a whole object in one go, with no joins', 'Records whose fields differ from one to the next'],
    bad: ['Many-to-many relations: data gets copied into many documents', 'Reports across all documents'],
    examples: 'MongoDB; PostgreSQL’s jsonb columns cover many of the same cases',
  },
  {
    name: 'Wide-column',
    shape: 'rows grouped by a partition key, sorted inside it',
    code: `orders_by_user        (one table per query)
partition  │ clustering  │ columns
user_id=1  │ 11-03 09:12 │ item=mug amount=12
           │ 11-04 18:40 │ item=pen amount=40

SELECT * FROM orders_by_user WHERE user_id = 1`,
    good: ['Huge write volumes spread over many nodes and data centres', 'Queries you know in advance, one table per query'],
    bad: ['Ad-hoc questions and joins', 'Small apps: the operational cost only pays off at scale'],
    examples: 'Cassandra, ScyllaDB',
  },
  {
    name: 'Graph',
    shape: 'nodes and relationships, both first-class',
    code: `(ann:User)-[:BOUGHT]->(mug:Item)
(ann)-[:BOUGHT]->(pen:Item)
(ann)-[:FOLLOWS]->(bob:User)

MATCH (me:User {name:'bob'})<-[:FOLLOWS]-(f)-[:BOUGHT]->(i)
RETURN i.name    // what people who follow bob bought`,
    good: ['Many hops: recommendations, fraud rings, permissions, networks', 'Relationships that carry their own data'],
    bad: ['Sums and counts over everything', 'Plain records with few relationships'],
    examples: 'Neo4j, Dgraph',
  },
  {
    name: 'Time-series',
    shape: 'values stamped with time, appended in order',
    code: `measurement  tags       fields      time
sales        item=mug   amount=12   2026-11-03T09:12Z
sales        item=pen   amount=40   2026-11-04T18:40Z

SELECT sum(amount) FROM sales
GROUP BY time(1d)`,
    good: ['Metrics, sensors, prices: constant appends, queries by time range', 'Downsampling and dropping old data automatically'],
    bad: ['Updating or deleting individual points', 'Relational lookups (TimescaleDB is the exception: it is Postgres)'],
    examples: 'InfluxDB, VictoriaMetrics, TimescaleDB',
  },
  {
    name: 'Search',
    shape: 'an inverted index: word → documents containing it',
    code: `"mug"     → [order 1]
"pen"     → [order 2]
"ceramic" → [order 1]     (from the description)

GET /orders/_search?q=mugs   → order 1
(stemming: mugs → mug; typos: mgu → mug)`,
    good: ['Full-text search with ranking, typos and synonyms', 'Facets and filters on product listings, log search'],
    bad: ['Being the source of truth: sync it from your main database', 'Read-after-write: new data appears after a short refresh'],
    examples: 'Elasticsearch (and its fork OpenSearch), Meilisearch',
  },
  {
    name: 'Vector',
    shape: 'embeddings, searched by nearest neighbour',
    code: `mug  → [ 0.12, -0.40, 0.88, … ]   (768 numbers from a model)
cup  → [ 0.10, -0.38, 0.91, … ]
pen  → [-0.70,  0.22, 0.05, … ]

nearest("something to drink coffee from", k=2)
→ cup, mug`,
    good: ['Search by meaning: semantic search, RAG for LLMs, “similar items”', 'Images, audio and text in one index'],
    bad: ['Exact answers: results are approximate', 'Anything without embeddings to compare'],
    examples: 'Qdrant, Milvus; pgvector adds it to PostgreSQL',
  },
] as const

export function DataModels() {
  const [i, setI] = useState(0)
  const m = MODELS[i]
  return (
    <div className="grid gap-4 lg:grid-cols-[13rem_1fr]">
      <div className="flex flex-wrap gap-1 lg:flex-col" role="tablist" aria-label="Data model">
        {MODELS.map((x, j) => (
          <button
            key={x.name}
            role="tab"
            aria-selected={i === j}
            onClick={() => setI(j)}
            onMouseEnter={() => setI(j)}
            className={`rounded-md px-3 py-1.5 text-left text-sm transition ${i === j ? 'bg-ink text-page' : 'text-ink-2 hover:bg-raised'}`}
          >
            {x.name}
          </button>
        ))}
      </div>
      <div className="rounded-xl bg-surface p-5 ring-1 ring-white/10" role="tabpanel" aria-live="polite">
        <p className="text-lg font-semibold">{m.name}</p>
        <p className="text-sm text-muted">{m.shape}</p>
        <pre className="mt-4 overflow-x-auto rounded-lg bg-raised p-4 font-mono text-xs leading-relaxed text-ink-2">{m.code}</pre>
        <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <p className="mb-1.5 font-medium text-ink">Good at</p>
            <ul className="space-y-1 text-ink-2">
              {m.good.map((g) => (
                <li key={g} className="flex gap-2"><span className="text-[#0ca30c]">✓</span>{g}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mb-1.5 font-medium text-ink">Struggles with</p>
            <ul className="space-y-1 text-ink-2">
              {m.bad.map((b) => (
                <li key={b} className="flex gap-2"><span className="text-[#e66767]">✕</span>{b}</li>
              ))}
            </ul>
          </div>
        </div>
        <p className="mt-4 text-sm text-ink-2"><span className="text-muted">Examples: </span>{m.examples}</p>
      </div>
    </div>
  )
}
