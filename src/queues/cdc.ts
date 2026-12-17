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
      pos: 2,
      topic: ["insert #41", "update #41 paid"],
      note: "It restarts from its saved position and catches up in commit order: the update to 41 is published and the position moves to 2. Nothing committed is lost.",
    },
    {
      table: ["#41 paid", "#42 new"],
      log: ["insert #41", "update #41 paid", "insert #42"],
      pos: 2,
      topic: ["insert #41", "update #41 paid", "insert #42"],
      down: "connector",
      note: "It publishes insert #42, then crashes before saving its position. The topic has #42, but the saved position still says 2.",
    },
    {
      table: ["#41 paid", "#42 new"],
      log: ["insert #41", "update #41 paid", "insert #42"],
      pos: 3,
      topic: ["insert #41", "update #41 paid", "insert #42", "insert #42"],
      note: "It restarts from position 2, reads insert #42 again and publishes it again. That is at-least-once delivery: nothing is lost, but a change can arrive twice, so consumers skip what they’ve seen, by log position or event ID.",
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

// The "which one?" table under the step-through; `bad` marks a cell that argues against the approach.
export type Cell = { text: string; bad?: boolean }
export const CDC_COMPARE: { label: string; cells: Record<CdcMode, Cell> }[] = [
  { label: "Can lose an event", cells: { dual: { text: "yes, silently, on a crash between the two writes", bad: true }, cdc: { text: "no" }, outbox: { text: "no" } } },
  { label: "Can send one twice", cells: { dual: { text: "yes, if the app retries" }, cdc: { text: "yes, at-least-once" }, outbox: { text: "yes, at-least-once" } } },
  { label: "What consumers get", cells: { dual: { text: "whatever the app sends" }, cdc: { text: "a copy of your table’s columns" }, outbox: { text: "an event you designed" } } },
  { label: "Renaming a column breaks consumers", cells: { dual: { text: "no" }, cdc: { text: "yes", bad: true }, outbox: { text: "no" } } },
  { label: "Extra to run", cells: { dual: { text: "nothing" }, cdc: { text: "a connector, and a replication slot to watch" }, outbox: { text: "a connector or a poller, and outbox cleanup" } } },
  { label: "Best for", cells: { dual: { text: "prototypes; events you can afford to lose" }, cdc: { text: "copying data: search index, cache, warehouse" }, outbox: { text: "business events other services act on" } } },
]
export const CDC_ADVICE = [
  "Other services act on the event (bill, ship, email): use the outbox. Losing one is a real bug, and you want a stable contract.",
  "You are mirroring a table somewhere (a search index, a warehouse): plain CDC. Consumers really want the row.",
  "You can’t run a connector: an outbox with a small polling worker still fixes the data loss.",
  "Whichever you pick, a change can arrive twice, so consumers dedupe.",
]
