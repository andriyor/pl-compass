import { BrandIcon } from "../../components/BrandIcon.tsx";
import { ORDERED, TRIGGERS } from "../platforms.ts";

export function Triggers() {
  return (
    <>
      <div className="overflow-x-auto rounded-xl ring-1 ring-white/10">
        <table className="w-full min-w-[44rem] text-sm">
          <thead className="bg-surface text-left text-muted">
            <tr>
              <th className="p-3 font-normal" />
              {TRIGGERS.map((t) => (
                <th key={t.id} className="p-3 text-center font-normal" title={t.example}>
                  {t.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ORDERED.map((p) => (
              <tr key={p.id} className="border-t border-grid">
                <th scope="row" className="p-2.5 text-left font-normal">
                  <span className="inline-flex items-center gap-2 text-ink">
                    <BrandIcon id={`faas-${p.id}`} name={p.name} size={16} />
                    {p.name}
                  </span>
                </th>
                {TRIGGERS.map((t) => {
                  const on = p.triggers.includes(t.id);
                  return (
                    <td key={t.id} className="p-2.5 text-center">
                      <span
                        role="img"
                        aria-label={on ? "yes" : "no"}
                        className={`inline-block size-2.5 rounded-full ${on ? "bg-own" : "ring-1 ring-white/10"}`}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-ink-2">
        <li>
          On a queue or stream the platform does the polling: it reads a batch and calls your
          function with it, the serverless consumer in{" "}
          <a href="#queues/producers-consumers-and-common-shapes" className="underline decoration-axis underline-offset-2 hover:text-ink">
            Queues
          </a>
          . You never write the loop.
        </li>
        <li>
          When the function throws, an SQS message comes back after its visibility timeout, but a
          Kafka or Kinesis batch is retried in place and blocks its partition. Nothing else moves, so
          alarm on errors, not on traffic stopping (
          <a href="#observability/knowing-when-something-is-broken" className="underline decoration-axis underline-offset-2 hover:text-ink">
            Observability
          </a>
          ).
        </li>
        <li>
          A schedule or a file upload starts one invocation, at least once: the same event can
          arrive twice, so the handler should be safe to repeat.
        </li>
      </ul>
    </>
  );
}
