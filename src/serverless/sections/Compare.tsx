import { BrandIcon } from "../../components/BrandIcon.tsx";
import { KIND_LABEL, ORDER, PLATFORMS, SCALE_LABEL } from "../platforms.ts";

const HEAD = ["", "Runtimes", "Longest run", "Memory", "Cold start", "Scales to zero", "Pricing", "Licence"];

export function Compare() {
  return (
    <div className="overflow-x-auto rounded-xl ring-1 ring-white/10">
      <table className="w-full min-w-[84rem] text-sm">
        <thead className="bg-surface text-left text-muted">
          <tr>
            {HEAD.map((h) => (
              <th key={h} className="p-3 font-normal">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        {ORDER.map((k) => {
          const rows = PLATFORMS.filter((p) => p.kind === k);
          return (
            rows.length > 0 && (
              <tbody key={k}>
                <tr className="border-t border-grid">
                  <td colSpan={HEAD.length} className="px-3 pt-4 pb-1 text-xs tracking-wide text-muted uppercase">
                    {KIND_LABEL[k]}
                  </td>
                </tr>
                {rows.map((p) => (
                  <tr key={p.id} className="border-t border-grid align-top">
                    <td className="max-w-72 p-3">
                      <a href={p.site || p.repo} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 font-medium text-ink hover:underline">
                        <BrandIcon id={`faas-${p.id}`} name={p.name} size={16} />
                        {p.name}
                      </a>
                      <span className="text-xs text-muted"> · {p.year}</span>
                      <p className="mt-1 text-xs text-ink-2">{p.verdict}</p>
                    </td>
                    {[p.runtimes, p.maxDuration || "—", p.memory || "—", p.coldStart].map((v, i) => (
                      <td key={i} className="max-w-56 p-3 text-xs text-ink-2">
                        {v}
                      </td>
                    ))}
                    <td className={`p-3 text-xs ${p.scaleToZero === "yes" ? "text-ink-2" : "text-ch"}`}>{SCALE_LABEL[p.scaleToZero]}</td>
                    <td className="max-w-56 p-3 text-xs text-ink-2">{p.pricing}</td>
                    <td className="max-w-40 p-3 text-xs text-ink-2">{p.license}</td>
                  </tr>
                ))}
              </tbody>
            )
          );
        })}
      </table>
      <p className="px-3 py-2 text-xs text-muted">
        Limits and prices as of December 2026, from each provider’s docs. A dash means I haven’t
        checked that limit.
      </p>
    </div>
  );
}
