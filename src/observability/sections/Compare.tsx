import { BrandIcon } from "../../components/BrandIcon.tsx";
import { KIND_LABEL, ORDER, TOOLS } from "../tools.ts";

export function Compare({
  hover,
  onHover,
}: {
  hover: string | null;
  onHover: (id: string | null) => void;
}) {
  return (
    <div className="overflow-x-auto rounded-xl ring-1 ring-white/10">
      <table className="w-full min-w-[64rem] text-sm">
        <thead className="bg-surface text-left text-muted">
          <tr>
            {["", "Query", "Retention by default", "Pricing", "Licence", "Stars"].map((h) => (
              <th key={h} className="p-3 font-normal">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        {ORDER.map((k) => {
          const rows = TOOLS.filter((t) => t.kind === k);
          return (
            rows.length > 0 && (
              <tbody key={k}>
                <tr className="border-t border-grid">
                  <td
                    colSpan={6}
                    className="px-3 pt-4 pb-1 text-xs tracking-wide text-muted uppercase"
                  >
                    {KIND_LABEL[k]}
                  </td>
                </tr>
                {rows.map((t) => (
                  <tr
                    key={t.id}
                    onMouseEnter={() => onHover(t.id)}
                    onMouseLeave={() => onHover(null)}
                    className={`border-t border-grid align-top transition-colors ${hover === t.id ? "bg-raised" : ""}`}
                  >
                    <td className="max-w-72 p-3">
                      <a
                        href={t.site || t.repo}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 font-medium text-ink hover:underline"
                      >
                        <BrandIcon id={`obs-${t.id}`} name={t.name} size={16} />
                        {t.name}
                      </a>
                      <span className="text-xs text-muted"> · {t.year}</span>
                      <p className="mt-1 text-xs text-ink-2">{t.verdict}</p>
                      {t.also.map((a) => (
                        <p key={a.key} className="mt-1 text-xs text-muted">
                          <span className="mr-1.5 rounded px-1.5 py-px text-ink-2 ring-1 ring-white/15">
                            also {a.key}
                          </span>
                          {a.how}
                        </p>
                      ))}
                    </td>
                    <td className="p-3 text-ink-2">{t.query}</td>
                    <td className="p-3 text-ink-2">
                      {t.retention || <span className="text-muted">—</span>}
                    </td>
                    <td className="p-3 text-ink-2">{t.pricing}</td>
                    <td className="p-3 text-ink-2">
                      {t.license || <span className="text-muted">—</span>}
                    </td>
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
  );
}
