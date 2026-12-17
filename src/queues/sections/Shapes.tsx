import { useState } from "react";
import {
  H,
  NODE_H,
  NODE_W,
  type Node,
  type Role,
  SHAPES,
  type Shape,
  SIDES,
  W,
} from "../shapes.ts";

const STROKE: Record<Role, string> = {
  producer: "#3987e5",
  broker: "#c3c2b7",
  consumer: "#199e70",
  store: "#898781",
  bad: "#d95926",
};
const ROLE_LABEL: Record<Role, string> = {
  producer: "producer",
  broker: "topic or queue",
  consumer: "consumer",
  store: "store or service",
  bad: "failure path",
};

// Where the line from a box's centre towards (tx, ty) leaves the box.
function edgePoint(n: Node, tx: number, ty: number) {
  const dx = tx - n.x;
  const dy = ty - n.y;
  const t = Math.min(
    dx ? NODE_W / 2 / Math.abs(dx) : Infinity,
    dy ? NODE_H / 2 / Math.abs(dy) : Infinity,
  );
  return { x: n.x + dx * t, y: n.y + dy * t };
}

function Diagram({ s }: { s: Shape }) {
  const byId = Object.fromEntries(s.nodes.map((n) => [n.id, n]));
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`${s.label}: ${s.edges.map((e) => `${byId[e.from].label} to ${byId[e.to].label}`).join(", ")}`}
      className="mx-auto w-full max-w-3xl"
    >
      <defs>
        <marker
          id="arrow"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M0 0L10 5L0 10z" fill="#898781" />
        </marker>
      </defs>
      {s.edges.map((e) => {
        const a = byId[e.from];
        const b = byId[e.to];
        // A curved edge bends below the straight line through a control point.
        const cx = (a.x + b.x) / 2;
        const cy = (a.y + b.y) / 2 + (e.curve ?? 0);
        const p = edgePoint(a, e.curve ? cx : b.x, e.curve ? cy : b.y);
        const q = edgePoint(b, e.curve ? cx : a.x, e.curve ? cy : a.y);
        const d = e.curve
          ? `M${p.x} ${p.y}Q${cx} ${cy} ${q.x} ${q.y}`
          : `M${p.x} ${p.y}L${q.x} ${q.y}`;
        const lx = e.curve ? cx : (p.x + q.x) / 2;
        const ly = e.curve ? (a.y + b.y) / 2 + e.curve / 2 + 16 : (p.y + q.y) / 2 - 6;
        return (
          <g key={`${e.from}-${e.to}`}>
            <path
              d={d}
              fill="none"
              stroke={e.dashed ? "#d95926" : "#898781"}
              strokeWidth={1.5}
              strokeDasharray={e.dashed ? "5 4" : undefined}
              markerEnd="url(#arrow)"
            />
            {e.label && (
              <text
                x={lx}
                y={ly}
                textAnchor="middle"
                fontSize={11}
                fill={e.dashed ? "#d95926" : "#c3c2b7"}
                paintOrder="stroke"
                stroke="#1a1a19"
                strokeWidth={4}
              >
                {e.label}
              </text>
            )}
          </g>
        );
      })}
      {s.nodes.map((n) => (
        <g key={n.id}>
          <rect
            x={n.x - NODE_W / 2}
            y={n.y - NODE_H / 2}
            width={NODE_W}
            height={NODE_H}
            rx={8}
            fill="#232322"
            stroke={STROKE[n.role]}
            strokeWidth={1.5}
          />
          <text x={n.x} y={n.y + (n.sub ? -3 : 4)} textAnchor="middle" fontSize={12} fill="#f0efec">
            {n.label}
          </text>
          {n.sub && (
            <text x={n.x} y={n.y + 12} textAnchor="middle" fontSize={10} fill="#898781">
              {n.sub}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

export function Shapes() {
  const [id, setId] = useState(SHAPES[0].id);
  const s = SHAPES.find((x) => x.id === id)!;
  return (
    <>
      <div className="mb-6 grid gap-3 md:grid-cols-2">
        {SIDES.map((side) => (
          <div key={side.role} className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
            <p className="mb-3 text-sm font-medium" style={{ color: STROKE[side.role] }}>
              {side.title}
            </p>
            <ul className="space-y-2 text-sm">
              {side.kinds.map((k) => (
                <li key={k.name}>
                  <span className="text-ink">{k.name}</span>
                  <span className="text-muted"> · {k.example}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
        <div className="mb-4 flex flex-wrap gap-2">
          {SHAPES.map((x) => (
            <button
              key={x.id}
              type="button"
              aria-pressed={id === x.id}
              onClick={() => setId(x.id)}
              className={`rounded-full px-3 py-1 text-sm ring-1 ${id === x.id ? "bg-ink text-page ring-ink" : "text-ink-2 ring-white/15 hover:text-ink"}`}
            >
              {x.label}
            </button>
          ))}
        </div>
        <Diagram s={s} />
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
          {(Object.keys(STROKE) as Role[])
            .filter((r) => s.nodes.some((n) => n.role === r))
            .map((r) => (
              <span key={r} className="inline-flex items-center gap-1.5">
                <span
                  className="inline-block size-2.5 rounded-sm ring-[1.5px]"
                  style={{ "--tw-ring-color": STROKE[r] } as React.CSSProperties}
                />
                {ROLE_LABEL[r]}
              </span>
            ))}
        </p>
        <p aria-live="polite" className="mt-4 text-sm text-ink-2">
          {s.note}
        </p>
        <p className="mt-2 text-sm text-ink-2">
          <span className="text-ch">Watch out: </span>
          {s.watch}
        </p>
      </div>
    </>
  );
}
