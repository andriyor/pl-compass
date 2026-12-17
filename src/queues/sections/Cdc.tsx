import { type ReactNode, useState } from "react";
import { CDC_ADVICE, CDC_COMPARE, CDC_FRAMES, CDC_MODES, type CdcMode } from "../cdc.ts";

function Box({
  title,
  children,
  down,
  dim,
}: {
  title: string;
  children: ReactNode;
  down?: boolean;
  dim?: boolean;
}) {
  return (
    <div
      className={`rounded-xl p-3 ring-1 ${down ? "ring-ch/60" : "ring-white/10"} ${dim ? "opacity-40" : ""}`}
    >
      <p className="mb-2 text-xs text-muted">
        {title}
        {down && <span className="text-ch"> · down</span>}
      </p>
      {children}
    </div>
  );
}

function Rows({ items, label, mark }: { items: string[]; label: string; mark?: number }) {
  return (
    <ul aria-label={label} className="grid min-h-8 gap-1">
      {items.length === 0 && <li className="text-xs text-muted">empty</li>}
      {items.map((x, i) => (
        <li
          key={i}
          className={`rounded-md px-2 py-0.5 font-mono text-xs ring-1 ${mark != null && i >= mark ? "bg-raised/40 text-muted ring-white/5" : "bg-raised text-ink ring-white/10"}`}
        >
          {x}
        </li>
      ))}
    </ul>
  );
}

// What the app itself writes in each mode; everything after the database is someone else's job except in dual write.
const APP_DOES: Record<CdcMode, string> = {
  dual: "saves the order, then publishes to the topic itself",
  cdc: "saves the order; never talks to the topic",
  outbox: "saves the order and its event in one transaction",
};

const Arrow = () => (
  <span aria-hidden className="hidden self-center text-muted md:block">
    →
  </span>
);

export function Cdc() {
  const [mode, setMode] = useState<CdcMode>("dual");
  const [i, setI] = useState(0);
  const frames = CDC_FRAMES[mode];
  const f = frames[i];
  const pick = (m: CdcMode) => {
    setMode(m);
    setI(0);
  };
  const btn = "rounded-full px-3 py-1 text-sm ring-1 disabled:opacity-30";

  return (
    <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {CDC_MODES.map((x) => (
          <button
            key={x.id}
            type="button"
            aria-pressed={mode === x.id}
            onClick={() => pick(x.id)}
            className={`${btn} ${mode === x.id ? "bg-ink text-page ring-ink" : "text-ink-2 ring-white/15 hover:text-ink"}`}
          >
            {x.label}
          </button>
        ))}
        <span className="ml-auto font-mono text-xs text-muted">
          step {i + 1}/{frames.length}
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

      <div className="grid gap-3 md:grid-cols-[0.8fr_auto_1fr_auto_1fr_auto_0.8fr_auto_1fr]">
        <Box title="app" down={f.down === "app"}>
          <div className="grid gap-1 text-xs">
            <p className="text-ink">order service</p>
            <p>
              {f.down === "app" ? (
                <span className="text-ch">crashed</span>
              ) : (
                <span className="text-own">running</span>
              )}
            </p>
            <p className="text-ink-2">{APP_DOES[mode]}</p>
          </div>
        </Box>
        <Arrow />
        <Box title="database">
          <p className="mb-1 text-[11px] text-muted">orders</p>
          <Rows items={f.table} label="orders table" />
          {f.outbox && (
            <>
              <p className="mt-2 mb-1 text-[11px] text-muted">outbox</p>
              <Rows items={f.outbox} label="outbox table" />
            </>
          )}
        </Box>
        <Arrow />
        <Box
          title={mode === "dual" ? "write-ahead log · not read" : "write-ahead log"}
          dim={mode === "dual"}
        >
          <Rows items={f.log} label="write-ahead log" mark={f.pos} />
        </Box>
        <Arrow />
        <Box title="connector" down={f.down === "connector"} dim={mode === "dual"}>
          {mode === "dual" ? (
            <p className="text-xs text-muted">none: the app publishes itself</p>
          ) : (
            <div className="grid gap-1 text-xs">
              <p className="text-ink">Debezium</p>
              <p className="text-ink-2">
                {f.down === "connector" ? (
                  <span className="text-ch">stopped</span>
                ) : (
                  <span className="text-own">running</span>
                )}
              </p>
              <p className="text-ink-2">
                saved position: <span className="font-mono text-ink">{f.pos}</span>
                <span className="text-muted"> of {f.log.length}</span>
              </p>
              {mode === "outbox" && <p className="text-muted">publishes outbox rows only</p>}
            </div>
          )}
        </Box>
        <Arrow />
        <Box title="topic">
          <Rows items={f.topic} label="topic" />
        </Box>
      </div>

      <p aria-live="polite" className="mt-4 min-h-12 text-sm text-ink-2">
        {f.note}
      </p>
      <p className="text-xs text-muted">
        Greyed log entries are past the connector’s saved position: not yet recorded as published, so a restart reads them again. In dual write
        the app publishes itself, so the log and connector play no part.
      </p>

      <h3 className="mt-6 mb-2 text-sm font-medium text-ink">Which one?</h3>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[40rem] text-sm">
          <thead>
            <tr className="text-left text-muted">
              <th className="p-2 font-normal" />
              {CDC_MODES.map((m) => (
                <th key={m.id} className={`p-2 font-normal ${m.id === mode ? "text-ink" : ""}`}>
                  {m.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {CDC_COMPARE.map((row) => (
              <tr key={row.label} className="border-t border-grid align-top">
                <th scope="row" className="p-2 text-left font-normal text-muted">
                  {row.label}
                </th>
                {CDC_MODES.map((m) => (
                  <td key={m.id} className={`p-2 ${m.id === mode ? "bg-raised" : ""} ${row.cells[m.id].bad ? "text-ch" : "text-ink-2"}`}>
                    {row.cells[m.id].text}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-ink-2">
        {CDC_ADVICE.map((a) => (
          <li key={a}>{a}</li>
        ))}
      </ul>
    </div>
  );
}
