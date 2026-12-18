import { useState } from "react";
import { breakEven, LAMBDA, lambdaMonthly, type Usage } from "../cost.ts";

const REQUESTS = [1e5, 1e6, 1e7, 1e8, 1e9];
const MEMORY = [128, 256, 512, 1024, 2048, 4096, 10240];
const SECONDS_PER_MONTH = 30 * 24 * 3600;
const money = (n: number) =>
  n < 0.01 ? "$0" : `$${n.toLocaleString("en-US", { minimumFractionDigits: n < 100 ? 2 : 0, maximumFractionDigits: n < 100 ? 2 : 0 })}`;
const count = (n: number) =>
  n >= 1e9 ? `${+(n / 1e9).toFixed(1)}B` : n >= 1e6 ? `${+(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${+(n / 1e3).toFixed(0)}k` : `${Math.round(n)}`;

export function Cost() {
  const [u, setU] = useState<Usage>({ requests: 1e7, ms: 120, mb: 512, arch: "arm" });
  const [server, setServer] = useState(30);
  const c = lambdaMonthly(u);
  const even = breakEven(u, server);
  const pill = (on: boolean) =>
    `rounded-full px-3 py-1 text-sm ring-1 ${on ? "bg-ink text-page ring-ink" : "text-ink-2 ring-white/15 hover:text-ink"}`;
  const field = "w-28 rounded-md bg-raised px-2 py-1 font-mono text-sm text-ink ring-1 ring-white/10";
  return (
    <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="grid content-start gap-3 text-sm">
          <div>
            <p className="mb-1.5 text-xs text-muted">requests a month</p>
            <div className="flex flex-wrap gap-2">
              {REQUESTS.map((r) => (
                <button key={r} type="button" aria-pressed={u.requests === r} onClick={() => setU({ ...u, requests: r })} className={pill(u.requests === r)}>
                  {count(r)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1.5 text-xs text-muted">memory</p>
            <div className="flex flex-wrap gap-2">
              {MEMORY.map((m) => (
                <button key={m} type="button" aria-pressed={u.mb === m} onClick={() => setU({ ...u, mb: m })} className={pill(u.mb === m)}>
                  {m >= 1024 ? `${m / 1024} GB` : `${m} MB`}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-end gap-4">
            <label className="grid gap-1.5 text-xs text-muted">
              average duration, ms
              <input type="number" min={1} max={1_800_000} value={u.ms} onChange={(e) => setU({ ...u, ms: Math.max(1, Number(e.target.value) || 1) })} className={field} />
            </label>
            <label className="grid gap-1.5 text-xs text-muted">
              your server, $ a month
              <input type="number" min={0} value={server} onChange={(e) => setServer(Math.max(0, Number(e.target.value) || 0))} className={field} />
            </label>
            <div className="flex gap-2">
              {(["arm", "x86"] as const).map((a) => (
                <button key={a} type="button" aria-pressed={u.arch === a} onClick={() => setU({ ...u, arch: a })} className={pill(u.arch === a)}>
                  {a === "arm" ? "Arm (Graviton)" : "x86"}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid content-start gap-2" aria-live="polite">
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-raised p-3">
              <p className="text-xs text-muted">Lambda</p>
              <p className={`font-mono text-2xl ${c.total <= server ? "text-own" : "text-ch"}`}>{money(c.total)}</p>
            </div>
            <div className="rounded-lg bg-raised p-3">
              <p className="text-xs text-muted">always-on server</p>
              <p className={`font-mono text-2xl ${server < c.total ? "text-own" : "text-ink-2"}`}>{money(server)}</p>
            </div>
          </div>
          <p className="text-xs text-ink-2">
            {money(c.requests)} for {count(Math.max(0, u.requests - LAMBDA.freeRequests))} billed requests, plus{" "}
            {money(c.compute)} for {count(Math.max(0, c.gbSeconds - LAMBDA.freeGbSeconds))} billed GB-seconds (memory ×
            time). The first 1M requests and 400,000 GB-seconds each month are free.
          </p>
          <p className="text-sm text-ink-2">
            Lambda costs the same as the server at about <span className="font-mono text-ink">{count(even)}</span>{" "}
            requests a month, an average of {+(even / SECONDS_PER_MONTH).toFixed(1)} a second. Below that, pay per
            request; well above it and steady, the server is cheaper.
          </p>
        </div>
      </div>
      <p className="mt-4 text-xs text-muted">
        AWS list prices for us-east-1. Not counted: API Gateway in front (a function URL is free), data
        transfer, CloudWatch logs. The server side assumes one server can carry the load; at the
        break-even point you may need several.
      </p>
    </div>
  );
}
