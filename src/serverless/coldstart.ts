// Step-through frames for "How a function runs": the same five moments with one request per instance
// (Lambda) and with many requests per instance (Cloud Run, Vercel Fluid compute, Workers).
export type Mode = "one" | "many";
export type InstanceState = "starting" | "busy" | "frozen";
export type Frame = {
  label: string;
  instances: { id: string; state: InstanceState }[];
  // Requests in this moment, which instance serves each, and how long the caller waits (illustrative).
  requests: { id: string; on: string; ms: number }[];
  note: string;
};
// shortcut: illustrative latencies, not measurements; real cold starts vary by runtime and package size.
export const COLD_MS = 900;
export const WARM_MS = 25;

export const MODES: { id: Mode; label: string }[] = [
  { id: "one", label: "One request per instance (Lambda)" },
  { id: "many", label: "Many per instance (Cloud Run, Workers)" },
];

const first: Frame[] = [
  {
    label: "first request",
    instances: [{ id: "A", state: "starting" }],
    requests: [{ id: "r1", on: "A", ms: COLD_MS }],
    note: "Nothing is running, so the platform starts an instance: a sandbox, your runtime, then your code outside the handler (imports, a database connection). Only then does the handler run. That wait is the cold start.",
  },
  {
    label: "a second later",
    instances: [{ id: "A", state: "busy" }],
    requests: [{ id: "r2", on: "A", ms: WARM_MS }],
    note: "The same instance takes the next request. Globals and the open connection are still there, so only the handler runs: a warm start.",
  },
];
// `instances` is how many were running before the quiet spell.
const last = (instances: number): Frame[] => [
  {
    label: "quiet",
    instances: ["A", "B", "C"].slice(0, instances).map((id) => ({ id, state: "frozen" as const })),
    requests: [],
    note: "Between requests an idle instance is frozen: no CPU and nothing billed. Work you start after sending the response may not run until the next request thaws it.",
  },
  {
    label: "quiet for a while",
    instances: [{ id: "A", state: "starting" }],
    requests: [{ id: "r6", on: "A", ms: COLD_MS }],
    note: "After some minutes idle the platform reclaims its instances, so the next request is cold again. To avoid it, keep instances warm (provisioned concurrency, minimum instances) and pay while they sit idle, or make starts cheaper: a smaller package, less work at init.",
  },
];

export const FRAMES: Record<Mode, Frame[]> = {
  one: [
    ...first,
    {
      label: "three at once",
      instances: [
        { id: "A", state: "busy" },
        { id: "B", state: "starting" },
        { id: "C", state: "starting" },
      ],
      requests: [
        { id: "r3", on: "A", ms: WARM_MS },
        { id: "r4", on: "B", ms: COLD_MS },
        { id: "r5", on: "C", ms: COLD_MS },
      ],
      note: "An instance serves one request at a time, so three at once need three instances: two cold starts. The concurrency limit (1,000 per Region by default on Lambda) counts these instances.",
    },
    ...last(3),
  ],
  many: [
    ...first,
    {
      label: "three at once",
      instances: [{ id: "A", state: "busy" }],
      requests: [
        { id: "r3", on: "A", ms: WARM_MS },
        { id: "r4", on: "A", ms: WARM_MS },
        { id: "r5", on: "A", ms: WARM_MS },
      ],
      note: "One instance takes all three at once (Cloud Run allows up to 1,000 per instance), so a burst rarely cold-starts. The catch: the requests share its memory and CPU, and any global state.",
    },
    ...last(1),
  ],
};
