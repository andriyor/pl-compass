import { useState } from "react";

type View = "metric" | "log" | "trace";
const VIEWS: { id: View; label: string; asks: string; cost: string }[] = [
  {
    id: "metric",
    label: "Metric",
    asks: "Is something wrong, and how much? A metric is one number per period per series, so it is cheap to keep for months and fast to alert on. It can’t tell you which request failed.",
    cost: "cheapest · kept for months",
  },
  {
    id: "log",
    label: "Log",
    asks: "What exactly happened to this request? A log line carries the details: the order, the error, the upstream response. You pay for every line, so busy services keep logs for days or weeks.",
    cost: "per line · kept for days to weeks",
  },
  {
    id: "trace",
    label: "Trace",
    asks: "Where did the time go? A trace follows one request through every service as a tree of spans. Usually only a sample of requests is kept.",
    cost: "per span · often sampled",
  },
];
// Errors per minute on the checkout route; the incident starts at minute 6.
const ERRORS = [0, 1, 0, 0, 1, 14, 22, 19, 25, 21];
const SPANS = [
  { name: "POST /checkout", service: "api", start: 0, ms: 820, depth: 0 },
  { name: "check session", service: "auth", start: 10, ms: 20, depth: 1 },
  { name: "load cart", service: "cart", start: 35, ms: 40, depth: 1 },
  { name: "charge card", service: "payments", start: 80, ms: 730, depth: 1, error: true },
  { name: "call provider", service: "payments", start: 90, ms: 700, depth: 2, error: true },
];

export function Signals() {
  const [view, setView] = useState<View>("metric");
  const v = VIEWS.find((x) => x.id === view)!;
  return (
    <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {VIEWS.map((x) => (
          <button
            key={x.id}
            type="button"
            aria-pressed={view === x.id}
            onClick={() => setView(x.id)}
            className={`rounded-full px-3 py-1 text-sm ring-1 ${view === x.id ? "bg-ink text-page ring-ink" : "text-ink-2 ring-white/15 hover:text-ink"}`}
          >
            {x.label}
          </button>
        ))}
        <span className="ml-auto font-mono text-xs text-muted">{v.cost}</span>
      </div>

      <div className="min-h-44 rounded-xl p-3 ring-1 ring-white/10">
        {view === "metric" && (
          <>
            <p className="mb-2 font-mono text-xs text-ink-2">
              http_requests_total{"{"}route="/checkout", status="500"{"}"} · per minute
            </p>
            <div
              className="flex h-28 items-end gap-1.5"
              aria-label={`errors per minute: ${ERRORS.join(", ")}`}
            >
              {ERRORS.map((n, i) => (
                <div key={i} className="flex flex-1 flex-col items-center justify-end gap-1">
                  <span className="font-mono text-[10px] text-muted">{n}</span>
                  <div
                    className={`w-full rounded-t-sm ${n > 5 ? "bg-ch/80" : "bg-raised ring-1 ring-white/10"}`}
                    style={{ height: `${(n / 25) * 80 + 2}px` }}
                  />
                </div>
              ))}
            </div>
          </>
        )}
        {view === "log" && (
          <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-ink-2">
            {`{
  "time": "12:06:14.218Z", "level": "error", "service": "payments",
  "msg": "card charge failed", "order_id": "ord_8812", "amount_cents": 4599,
  "provider_status": 504, "duration_ms": 730,
  "trace_id": "`}
            <span className="text-gc">4bf92f35</span>
            {`"
}`}
          </pre>
        )}
        {view === "trace" && (
          <div className="grid gap-1.5">
            <p className="font-mono text-xs text-muted">
              trace <span className="text-gc">4bf92f35</span> · 820 ms
            </p>
            {SPANS.map((s) => (
              <div key={s.name} className="grid grid-cols-[10rem_1fr] items-center gap-3 text-xs">
                <span
                  className="truncate text-ink-2"
                  style={{ paddingLeft: `${s.depth * 0.75}rem` }}
                >
                  {s.name} <span className="text-muted">· {s.service}</span>
                </span>
                <div className="relative h-4">
                  <div
                    className={`absolute h-full rounded-sm ${s.error ? "bg-ch/80" : "bg-gc/70"}`}
                    style={{
                      left: `${(s.start / 820) * 100}%`,
                      width: `${Math.max((s.ms / 820) * 100, 1)}%`,
                    }}
                  />
                  <span className="absolute top-0 right-0 font-mono text-[10px] text-muted">
                    {s.ms} ms
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <p aria-live="polite" className="mt-4 min-h-12 text-sm text-ink-2">
        {v.asks}
      </p>
      <p className="text-xs text-muted">
        The same failing checkout, three ways. The <span className="text-gc">trace_id</span> ties
        them together: the alert on the metric leads to the log line, and the log line leads to the
        trace with the slow call.
      </p>
    </div>
  );
}
