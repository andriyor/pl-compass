import { useState } from "react";
import { BrandIcon } from "../../components/BrandIcon.tsx";
import { CDC_DATABASES, CDC_KIND_LABEL, CDC_KIND_ORDER, readsFrom } from "../cdc-tools.ts";

const KAFKA: Record<string, string> = { yes: "required", no: "no", optional: "optional" };

export function CdcTools() {
  const [db, setDb] = useState<string | null>(null);
  const tools = readsFrom(db);
  const chip = (on: boolean) =>
    `rounded-full px-3 py-1 text-sm ring-1 ${on ? "bg-ink text-page ring-ink" : "text-ink-2 ring-white/15 hover:text-ink"}`;
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted">your database</span>
        <button
          type="button"
          aria-pressed={db == null}
          onClick={() => setDb(null)}
          className={chip(db == null)}
        >
          Any
        </button>
        {CDC_DATABASES.map((d) => (
          <button
            key={d}
            type="button"
            aria-pressed={db === d}
            onClick={() => setDb(d)}
            className={chip(db === d)}
          >
            {d}
          </button>
        ))}
      </div>
      <div className="overflow-x-auto rounded-xl ring-1 ring-white/10">
        <table className="w-full min-w-[64rem] text-sm">
          <thead className="bg-surface text-left text-muted">
            <tr>
              {["", "Reads from", "Writes to", "Needs Kafka", "You run", "Licence", "Stars"].map(
                (h) => (
                  <th key={h} className="p-3 font-normal">
                    {h}
                  </th>
                ),
              )}
            </tr>
          </thead>
          {CDC_KIND_ORDER.map((k) => {
            const rows = tools.filter((t) => t.kind === k);
            return (
              rows.length > 0 && (
                <tbody key={k}>
                  <tr className="border-t border-grid">
                    <td
                      colSpan={7}
                      className="px-3 pt-4 pb-1 text-xs tracking-wide text-muted uppercase"
                    >
                      {CDC_KIND_LABEL[k]}
                    </td>
                  </tr>
                  {rows.map((t) => (
                    <tr key={t.id} className="border-t border-grid align-top">
                      <td className="max-w-72 p-3">
                        <a
                          href={t.site || t.repo}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 font-medium text-ink hover:underline"
                        >
                          <BrandIcon id={`cdc-${t.id}`} name={t.name} size={16} />
                          {t.name}
                        </a>
                        <span className="text-xs text-muted"> · {t.year}</span>
                        <p className="mt-1 text-xs text-ink-2">{t.verdict}</p>
                        {t.status && <p className="mt-1 text-xs text-ch">{t.status}</p>}
                      </td>
                      <td className="p-3 text-xs text-ink-2">
                        {t.sources.map((s) => (
                          <span
                            key={s}
                            className={`mr-1 mb-1 inline-block rounded px-1.5 py-px ring-1 ${s === db ? "text-ink ring-ink" : "ring-white/15"}`}
                          >
                            {s}
                          </span>
                        ))}
                      </td>
                      <td className="p-3 text-xs text-ink-2">{t.targets}</td>
                      <td className={`p-3 text-xs ${t.kafka === "yes" ? "text-ch" : "text-ink-2"}`}>
                        {KAFKA[t.kafka]}
                      </td>
                      <td className="p-3 text-xs text-ink-2">{t.run}</td>
                      <td className="p-3 text-xs text-ink-2">{t.license}</td>
                      <td className="p-3 text-right font-mono text-ink-2">
                        {t.stars == null ? "—" : `${(t.stars / 1000).toFixed(1)}k`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              )
            );
          })}
        </table>
      </div>
      <p className="mt-2 text-xs text-muted">
        Rough pick: Debezium (or Debezium Server, without Kafka) for many databases and maturity;
        your cloud’s built-in stream or managed service to run nothing; PeerDB for Postgres to
        ClickHouse; Flink CDC if you already run Flink; a small poller for an outbox on a small
        system.
      </p>
    </>
  );
}
