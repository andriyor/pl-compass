// Who sits on either side of a queue, and the common shapes they form. Hand-written teaching data, not from the vault.
export type Role = "producer" | "broker" | "consumer" | "store" | "bad";
export type Node = { id: string; label: string; sub?: string; role: Role; x: number; y: number };
// `curve` bends the arrow by that many px (a retry loop); `dashed` marks something that only happens on failure.
export type Edge = { from: string; to: string; label?: string; curve?: number; dashed?: boolean };
export type Shape = {
  id: string;
  label: string;
  nodes: Node[];
  edges: Edge[];
  note: string;
  watch: string;
};

export const W = 640;
export const H = 240;
export const NODE_W = 108;
export const NODE_H = 42;

export const SIDES: {
  role: "producer" | "consumer";
  title: string;
  kinds: { name: string; example: string }[];
}[] = [
  {
    role: "producer",
    title: "What can produce",
    kinds: [
      { name: "Your service", example: 'the order API publishes "order placed" after saving it' },
      {
        name: "A database, through CDC",
        example: "Debezium reads the Postgres write-ahead log and publishes every row change",
      },
      {
        name: "A source connector",
        example: "Kafka Connect pulls files from S3 or rows from a database on a schedule",
      },
      { name: "Devices", example: "sensors publish readings over MQTT" },
      {
        name: "Another consumer",
        example: "an enricher reads one topic and writes a richer event to the next",
      },
      { name: "A scheduler", example: 'a cron job drops "send the daily report" onto a queue' },
    ],
  },
  {
    role: "consumer",
    title: "What can consume",
    kinds: [
      {
        name: "A long-running worker",
        example: "a process or pod in a consumer group, polling in a loop",
      },
      {
        name: "A serverless function",
        example:
          "the cloud polls the topic for you and calls the function with a batch (Lambda event source mapping)",
      },
      {
        name: "A stream processor",
        example: "Kafka Streams or Flink joins, counts and windows events, and writes results back",
      },
      {
        name: "A sink connector",
        example: "Kafka Connect copies a topic into S3, Elasticsearch or a warehouse",
      },
      { name: "A database writer", example: "turns each event into an insert or upsert" },
      {
        name: "A webhook sender",
        example: "delivers each event to a customer’s URL, with retries",
      },
    ],
  },
];

export const SHAPES: Shape[] = [
  {
    id: "fanout",
    label: "Fan-out",
    nodes: [
      { id: "p", label: "order service", role: "producer", x: 80, y: 120 },
      { id: "t", label: "topic: orders", role: "broker", x: 300, y: 120 },
      { id: "a", label: "billing", sub: "group A", role: "consumer", x: 540, y: 45 },
      { id: "b", label: "search indexer", sub: "group B", role: "consumer", x: 540, y: 120 },
      { id: "c", label: "analytics", sub: "group C", role: "consumer", x: 540, y: 195 },
    ],
    edges: [
      { from: "p", to: "t", label: "publish once" },
      { from: "t", to: "a" },
      { from: "t", to: "b" },
      { from: "t", to: "c" },
    ],
    note: "One event, many independent readers. Each group keeps its own offset, so adding a reader needs no change to the producer.",
    watch: "A slow group falls behind on its own; alert on lag per group, not per topic.",
  },
  {
    id: "compete",
    label: "Competing consumers",
    nodes: [
      { id: "p", label: "API", role: "producer", x: 80, y: 120 },
      { id: "q", label: "queue: emails", role: "broker", x: 300, y: 120 },
      { id: "a", label: "worker 1", role: "consumer", x: 540, y: 45 },
      { id: "b", label: "worker 2", role: "consumer", x: 540, y: 120 },
      { id: "c", label: "worker 3", role: "consumer", x: 540, y: 195 },
    ],
    edges: [
      { from: "p", to: "q", label: "enqueue" },
      { from: "q", to: "a", label: "job 1" },
      { from: "q", to: "b", label: "job 2" },
      { from: "q", to: "c", label: "job 3" },
    ],
    note: "Each job goes to exactly one worker. Add workers to go faster; the queue spreads the work.",
    watch:
      "A worker that crashes mid-job gets the job redelivered, so jobs must be safe to run twice.",
  },
  {
    id: "pipeline",
    label: "Pipeline",
    nodes: [
      { id: "p", label: "events in", role: "producer", x: 70, y: 90 },
      { id: "r", label: "topic: raw", role: "broker", x: 195, y: 90 },
      { id: "e", label: "enricher", role: "consumer", x: 320, y: 90 },
      { id: "n", label: "topic: enriched", role: "broker", x: 445, y: 90 },
      { id: "w", label: "writer", role: "consumer", x: 570, y: 90 },
      { id: "d", label: "database", role: "store", x: 570, y: 195 },
      { id: "l", label: "lookup API", role: "store", x: 320, y: 195 },
    ],
    edges: [
      { from: "p", to: "r" },
      { from: "r", to: "e" },
      { from: "e", to: "n" },
      { from: "n", to: "w" },
      { from: "w", to: "d" },
      { from: "e", to: "l", label: "adds details" },
    ],
    note: "Each step reads one topic and writes the next. A consumer is also a producer, and each step can be deployed and scaled alone.",
    watch:
      "One stuck step stops everything after it. Watch every step’s errors and lag, not just the last one.",
  },
  {
    id: "outbox",
    label: "Outbox and CDC",
    nodes: [
      { id: "s", label: "order service", role: "producer", x: 80, y: 55 },
      { id: "db", label: "orders + outbox", sub: "one transaction", role: "store", x: 80, y: 185 },
      { id: "cdc", label: "CDC", sub: "Debezium", role: "producer", x: 270, y: 185 },
      { id: "t", label: "topic: orders", role: "broker", x: 430, y: 185 },
      { id: "c", label: "consumers", role: "consumer", x: 570, y: 100 },
    ],
    edges: [
      { from: "s", to: "db", label: "save row + event" },
      { from: "db", to: "cdc", label: "reads the log" },
      { from: "cdc", to: "t" },
      { from: "t", to: "c" },
    ],
    note: "Writing to the database and to the broker separately can fail halfway. Saving the event in the same transaction and letting CDC publish it means both happen or neither does.",
    watch:
      "CDC delivers at least once and can lag behind the database; consumers dedupe by event ID.",
  },
  {
    id: "dlq",
    label: "Dead-letter queue",
    nodes: [
      { id: "p", label: "producer", role: "producer", x: 70, y: 90 },
      { id: "t", label: "queue", role: "broker", x: 220, y: 90 },
      { id: "c", label: "consumer", role: "consumer", x: 390, y: 90 },
      { id: "d", label: "database", role: "store", x: 560, y: 90 },
      { id: "q", label: "dead-letter queue", role: "bad", x: 390, y: 200 },
      { id: "a", label: "alarm", sub: "on queue depth", role: "bad", x: 560, y: 200 },
    ],
    edges: [
      { from: "p", to: "t" },
      { from: "t", to: "c" },
      { from: "c", to: "d", label: "success" },
      { from: "c", to: "q", label: "after 3 failures", dashed: true },
      { from: "q", to: "a", dashed: true },
    ],
    note: "A message that keeps failing is moved aside, so the rest keep flowing. Fix the bug, then replay the dead letters.",
    watch: "A DLQ nobody watches hides failures. Alarm when it holds anything, and on its growth.",
  },
  {
    id: "serverless",
    label: "Serverless consumer",
    nodes: [
      { id: "t", label: "topic", sub: "partition 0", role: "broker", x: 80, y: 105 },
      { id: "p", label: "cloud poller", sub: "runs for you", role: "broker", x: 270, y: 105 },
      { id: "f", label: "your function", role: "consumer", x: 460, y: 105 },
      { id: "d", label: "database", role: "store", x: 575, y: 30 },
      { id: "l", label: "offset stuck", sub: "lag grows", role: "bad", x: 80, y: 205 },
    ],
    edges: [
      { from: "t", to: "p", label: "reads a batch" },
      { from: "p", to: "f", label: "invoke" },
      { from: "f", to: "d", label: "ok" },
      { from: "f", to: "p", label: "throws: same batch again", curve: 90, dashed: true },
      { from: "p", to: "l", dashed: true },
    ],
    note: "You write only the function; the platform polls, batches, calls you and commits the offset when you return.",
    watch:
      "A batch that always throws is retried forever and blocks its partition. Only lag shows it unless you alarm on the function’s errors.",
  },
  {
    id: "reply",
    label: "Request and reply",
    nodes: [
      { id: "c", label: "client service", role: "producer", x: 80, y: 120 },
      { id: "rq", label: "topic: requests", role: "broker", x: 300, y: 45 },
      { id: "s", label: "pricing service", role: "consumer", x: 540, y: 120 },
      { id: "rp", label: "topic: replies", role: "broker", x: 300, y: 195 },
    ],
    edges: [
      { from: "c", to: "rq", label: "ask, id=42" },
      { from: "rq", to: "s" },
      { from: "s", to: "rp", label: "answer, id=42" },
      { from: "rp", to: "c" },
    ],
    note: "Two topics and a correlation ID give an async call: the client matches each reply to its request by ID.",
    watch:
      "The client needs a timeout for replies that never come; for most calls plain HTTP is simpler.",
  },
];
