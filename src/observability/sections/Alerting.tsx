import { useState } from "react";
import {
  evaluate,
  type Failure,
  periods,
  RULES,
  type State,
  type Traffic,
  verdict,
} from "../alerting.ts";

const btn = "rounded-full px-3 py-1 text-sm ring-1";
const on = "bg-ink text-page ring-ink";
const off = "text-ink-2 ring-white/15 hover:text-ink";

const TRAFFIC: { id: Traffic; label: string }[] = [
  { id: "busy", label: "Busy" },
  { id: "uneven", label: "Uneven" },
  { id: "quiet", label: "Quiet" },
];
const FAILURES: { id: Failure; label: string }[] = [
  { id: "none", label: "Healthy" },
  { id: "burst", label: "Short burst" },
  { id: "all", label: "Every message fails" },
  { id: "stop", label: "Consumer stops" },
];
const NOTE: Record<Failure, string> = {
  none: "Nothing is wrong. Quiet periods send no numbers at all, and every alarm treats that as OK.",
  burst:
    "One bad period, then back to normal: a deploy or a blip downstream. Waking someone for it trains them to ignore the alarm.",
  all: "From period 3 every message fails, and the stuck message is retried, so failures keep coming even when traffic is quiet. The rate alarm only looks once there are 50 messages; under that it reads 0% and resolves.",
  stop: 'From period 3 nothing runs, so nothing is measured: no messages, no errors, no datapoint. An alarm on "no messages" can’t see a number that is never sent. Alert on lag instead (messages waiting to be read): it keeps growing when the consumer stops.',
};
const DOT: Record<State, string> = { alarm: "bg-ch", ok: "bg-own", nodata: "ring-1 ring-muted" };
const MAX = 130;

export function Alerting() {
  const [traffic, setTraffic] = useState<Traffic>("uneven");
  const [failure, setFailure] = useState<Failure>("all");
  const data = periods(traffic, failure);

  return (
    <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className="w-16 text-sm text-muted">traffic</span>
        {TRAFFIC.map((x) => (
          <button
            key={x.id}
            type="button"
            aria-pressed={traffic === x.id}
            onClick={() => setTraffic(x.id)}
            className={`${btn} ${traffic === x.id ? on : off}`}
          >
            {x.label}
          </button>
        ))}
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="w-16 text-sm text-muted">failure</span>
        {FAILURES.map((x) => (
          <button
            key={x.id}
            type="button"
            aria-pressed={failure === x.id}
            onClick={() => setFailure(x.id)}
            className={`${btn} ${failure === x.id ? on : off}`}
          >
            {x.label}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto">
        <div className="grid min-w-[36rem] grid-cols-[11rem_repeat(12,minmax(0,1fr))_9rem] items-end gap-x-1.5 gap-y-2">
          <span className="text-xs text-muted">
            messages per 5 min
            <br />
            <span className="text-ch">failed</span> · <span className="text-ink-2">ok</span>
          </span>
          {data.map((p, i) => (
            <div
              key={i}
              title={p ? `${p.msgs} messages, ${p.errors} failed` : "no datapoint"}
              className="flex h-24 flex-col justify-end"
            >
              {p ? (
                <>
                  <div
                    className="rounded-t-sm bg-raised ring-1 ring-white/10"
                    style={{ height: `${((p.msgs - p.errors) / MAX) * 100}%` }}
                  />
                  <div className="bg-ch/80" style={{ height: `${(p.errors / MAX) * 100}%` }} />
                </>
              ) : (
                <div className="h-full rounded-sm border border-dashed border-axis" />
              )}
            </div>
          ))}
          <span />

          <span />
          {data.map((_, i) => (
            <span key={i} className="text-center font-mono text-[10px] text-muted">
              {i + 1}
            </span>
          ))}
          <span />

          {RULES.map((r) => {
            const states = evaluate(r, data);
            const v = verdict(r, states, failure);
            return [
              <span key={`${r.id}-l`} className="text-sm text-ink">
                {r.label}
                <span className="block text-xs text-muted">{r.detail}</span>
              </span>,
              ...states.map((s, i) => (
                <span key={`${r.id}-${i}`} className="grid h-6 place-items-center">
                  <span
                    title={s === "nodata" ? "no data, treated as OK" : s}
                    className={`size-3 rounded-full ${DOT[s]}`}
                  />
                </span>
              )),
              <span
                key={`${r.id}-v`}
                className={`self-center text-xs ${v.good == null ? "text-muted" : v.good ? "text-own" : "text-ch"}`}
              >
                {v.text}
              </span>,
            ];
          })}
        </div>
      </div>

      <p className="mt-3 flex flex-wrap gap-4 text-xs text-muted">
        <span>
          <span className="mr-1 inline-block size-2.5 rounded-full bg-ch align-middle" />
          alarm
        </span>
        <span>
          <span className="mr-1 inline-block size-2.5 rounded-full bg-own align-middle" />
          OK
        </span>
        <span>
          <span className="mr-1 inline-block size-2.5 rounded-full ring-1 ring-muted align-middle" />
          no datapoint, treated as OK
        </span>
      </p>
      <p aria-live="polite" className="mt-4 min-h-12 text-sm text-ink-2">
        {NOTE[failure]}
      </p>
      <p className="text-xs text-muted">
        Illustrative numbers. An alarm here fires when its last 1 or 2 periods all break the rule,
        and resolves on the first period that doesn’t.
      </p>
    </div>
  );
}
