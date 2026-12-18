import { useState } from "react";
import { COLD_MS, FRAMES, type InstanceState, MODES, type Mode } from "../coldstart.ts";

const STATE: Record<InstanceState, { text: string; cls: string }> = {
  starting: { text: "starting: cold", cls: "text-ch ring-ch/60" },
  busy: { text: "warm, serving", cls: "text-own ring-own/50" },
  frozen: { text: "frozen, not billed", cls: "text-muted ring-white/10" },
};

export function ColdStart() {
  const [mode, setMode] = useState<Mode>("one");
  const [i, setI] = useState(0);
  const frames = FRAMES[mode];
  const f = frames[i];
  const btn = "rounded-full px-3 py-1 text-sm ring-1 disabled:opacity-30";
  return (
    <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            aria-pressed={mode === m.id}
            onClick={() => {
              setMode(m.id);
              setI(0);
            }}
            className={`${btn} ${mode === m.id ? "bg-ink text-page ring-ink" : "text-ink-2 ring-white/15 hover:text-ink"}`}
          >
            {m.label}
          </button>
        ))}
        <span className="ml-auto font-mono text-xs text-muted">
          {i + 1}/{frames.length} · {f.label}
        </span>
        <button
          type="button"
          onClick={() => setI(i - 1)}
          disabled={i === 0}
          className={`${btn} text-ink-2 ring-white/15`}
        >
          Back
        </button>
        <button
          type="button"
          onClick={() => setI(i + 1)}
          disabled={i === frames.length - 1}
          className={`${btn} text-ink ring-white/30`}
        >
          Next
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <p className="mb-2 text-xs text-muted">instances</p>
          <ul aria-label="instances" className="grid grid-cols-3 gap-2">
            {f.instances.map((x) => (
              <li key={x.id} className={`rounded-lg p-2 text-xs ring-1 ${STATE[x.state].cls}`}>
                <p className="font-mono text-ink">instance {x.id}</p>
                <p>{STATE[x.state].text}</p>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-2 text-xs text-muted">requests, and how long each caller waits</p>
          {f.requests.length === 0 && <p className="text-xs text-muted">none</p>}
          <ul aria-label="requests" className="grid gap-1.5">
            {f.requests.map((r) => (
              <li key={r.id} className="grid grid-cols-[2.5rem_1fr_6rem] items-center gap-2 text-xs">
                <span className="font-mono text-ink-2">{r.id}</span>
                <span className="h-2 rounded-full bg-raised">
                  <span
                    className={`block h-2 rounded-full ${r.ms === COLD_MS ? "bg-ch" : "bg-own"}`}
                    style={{ width: `${Math.max(3, (r.ms / COLD_MS) * 100)}%` }}
                  />
                </span>
                <span className="text-right font-mono text-ink-2">
                  {r.ms} ms <span className="text-muted">· {r.on}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p aria-live="polite" className="mt-4 min-h-12 text-sm text-ink-2">
        {f.note}
      </p>
      <p className="text-xs text-muted">
        Times are illustrative: a cold start is anything from a few milliseconds (a V8 isolate) to
        seconds (a JVM, a large package or a container).
      </p>
    </div>
  );
}
