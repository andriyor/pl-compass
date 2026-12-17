// Step-through frames for the CDC section: three ways to get a database change onto a topic.
export type CdcMode = "dual" | "cdc" | "outbox";
export type CdcFrame = {
  table: string[];
  outbox?: string[];
  // The write-ahead log, and how far the connector has read it (entries before `pos` are published).
  log: string[];
  pos?: number;
  topic: string[];
  down?: "app" | "connector";
  note: string;
};

export const CDC_MODES: { id: CdcMode; label: string }[] = [
  { id: "dual", label: "Dual write" },
  { id: "cdc", label: "CDC" },
  { id: "outbox", label: "Outbox + CDC" },
];

export const CDC_FRAMES: Record<CdcMode, CdcFrame[]> = {
  dual: [
    {
      table: ["#41 new"],
      log: [],
      topic: ["created #41"],
      note: "The app saves order 41, then publishes “order created” itself. Both succeed.",
    },
    {
      table: ["#41 new", "#42 new"],
      log: [],
      topic: ["created #41"],
      down: "app",
      note: "The app saves order 42 and crashes before it publishes. The database has the order; the topic never will.",
    },
    {
      table: ["#41 new", "#42 new"],
      log: [],
      topic: ["created #41"],
      note: "Search, billing and analytics never hear about 42, and nothing errors, so nothing alerts. Publishing first only flips the bug: an event for an order that was never saved.",
    },
  ],
  cdc: [
    {
      table: ["#41 new"],
      log: ["insert #41"],
      pos: 0,
      topic: [],
      note: "The app only writes to the database. Postgres records every change in its write-ahead log (WAL) before applying it; MySQL has the binlog.",
    },
    {
      table: ["#41 new"],
      log: ["insert #41"],
      pos: 1,
      topic: ["insert #41"],
      note: "A connector (Debezium) reads the log and publishes each change, then saves how far it got: its position in the log.",
    },
    {
      table: ["#41 paid", "#42 new"],
      log: ["insert #41", "update #41 paid", "insert #42"],
      pos: 1,
      topic: ["insert #41"],
      down: "connector",
      note: "Order 41 is paid and 42 is saved while the connector is down. The app doesn’t notice: it never talks to the topic.",
    },
    {
      table: ["#41 paid", "#42 new"],
      log: ["insert #41", "update #41 paid", "insert #42"],
      pos: 3,
      topic: ["insert #41", "update #41 paid", "insert #42"],
      note: "It restarts from its saved position and catches up. Nothing committed is lost, and changes arrive in commit order.",
    },
    {
      table: ["#41 paid", "#42 new"],
      log: ["insert #41", "update #41 paid", "insert #42"],
      pos: 3,
      topic: ["insert #41", "update #41 paid", "insert #42", "insert #42"],
      note: "Crash after publishing but before saving the position, and it sends those changes again: at-least-once. Consumers skip what they’ve seen, by log position or event ID.",
    },
  ],
  outbox: [
    {
      table: ["#41 new"],
      outbox: ["OrderCreated #41"],
      log: ["insert #41", "insert outbox"],
      pos: 0,
      topic: [],
      note: "One transaction writes the order and an event row to an outbox table. Both commit or neither does.",
    },
    {
      table: ["#41 new"],
      outbox: ["OrderCreated #41"],
      log: ["insert #41", "insert outbox"],
      pos: 2,
      topic: ["OrderCreated #41"],
      note: "CDC publishes the outbox table only. Consumers get the event you designed, with the fields you chose, not a copy of every column.",
    },
    {
      table: ["#41 new (status → state)"],
      outbox: ["OrderCreated #41"],
      log: ["insert #41", "insert outbox"],
      pos: 2,
      topic: ["OrderCreated #41"],
      note: "Rename a column in orders and consumers don’t notice: the event is a contract you control. A scheduled job deletes old outbox rows.",
    },
  ],
};
