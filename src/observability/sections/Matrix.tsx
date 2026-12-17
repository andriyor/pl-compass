import { BrandIcon } from "../../components/BrandIcon.tsx";
import { ORDERED, SIGNALS, signalMark } from "../tools.ts";

// Filled: built in; ring: with a companion product or add-on. Drawn as SVG so both read at 14px.
function Dot({ full, title }: { full: boolean; title: string }) {
  return (
    <svg
      width={14}
      height={14}
      viewBox="0 0 14 14"
      role="img"
      aria-label={title}
      className="mx-auto"
    >
      <title>{title}</title>
      <circle
        cx={7}
        cy={7}
        r={full ? 6 : 5}
        fill={full ? "#f0efec" : "none"}
        stroke="#f0efec"
        strokeWidth={full ? 0 : 1.5}
      />
    </svg>
  );
}

export function Matrix({
  hover,
  onHover,
}: {
  hover: string | null;
  onHover: (id: string | null) => void;
}) {
  return (
    <>
      <div className="overflow-x-auto rounded-xl bg-surface p-4 ring-1 ring-white/10">
        <table className="w-full min-w-[36rem] text-sm" onMouseLeave={() => onHover(null)}>
          <thead>
            <tr className="text-muted">
              <th />
              {SIGNALS.map((s, i) => (
                <th
                  key={s}
                  className={`px-2 pb-2 text-center align-bottom font-normal text-ink-2 capitalize ${i === 4 ? "border-l border-grid" : ""}`}
                >
                  {s}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ORDERED.map((t) => (
              <tr
                key={t.id}
                onMouseEnter={() => onHover(t.id)}
                className={`border-t border-grid ${hover === t.id ? "bg-raised" : ""}`}
              >
                <th scope="row" className="py-1.5 pr-3 text-left font-normal whitespace-nowrap">
                  <a
                    href="#observability/compare-the-tools"
                    onClick={() => onHover(t.id)}
                    onFocus={() => onHover(t.id)}
                    className="inline-flex items-center gap-2 text-ink hover:underline"
                  >
                    <BrandIcon id={`obs-${t.id}`} name={t.name} size={16} />
                    {t.name}
                  </a>
                </th>
                {SIGNALS.map((s, i) => {
                  const m = signalMark(t, s);
                  return (
                    <td key={s} className={`px-2 py-1.5 ${i === 4 ? "border-l border-grid" : ""}`}>
                      {m && <Dot full={m.level === "native"} title={`${t.name}, ${s}: ${m.how}`} />}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5">
          <Dot full title="filled dot" />
          built in
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Dot full={false} title="ring" />
          with a companion product or add-on
        </span>
        <span>
          The first four are data it collects; the last two are what you do with it. Hover a dot for
          how.
        </span>
      </p>
    </>
  );
}
