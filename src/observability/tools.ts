import data from "./tools.json" with { type: "json" };

// Generated from the Obsidian vault by `pnpm sync` (every note with an `obs` property); edit the notes, not the JSON.
export type ObsKind = "cloud" | "hosted" | "self-hosted" | "standard";
export type Signal = "metrics" | "logs" | "traces" | "errors" | "alerts" | "dashboards";
export type Tool = {
  id: string;
  name: string;
  kind: ObsKind;
  // Other ways to run it (a hosted version of a self-hosted tool, or the reverse), and how.
  also: { key: ObsKind; how: string }[];
  signals: Signal[];
  // Signals it covers only with a companion product or an add-on, and which.
  addon: { key: Signal; how: string }[];
  verdict: string;
  query: string;
  retention: string;
  pricing: string;
  license: string;
  lang: string;
  repo: string;
  site: string;
  stars: number | null;
  year: number;
};

export const TOOLS = data as Tool[];
export const SIGNALS: Signal[] = ["metrics", "logs", "traces", "errors", "alerts", "dashboards"];
export const KIND_LABEL: Record<ObsKind, string> = {
  cloud: "Built into a cloud",
  hosted: "Hosted product",
  "self-hosted": "You run it",
  standard: "Standard for collecting, stores nothing",
};
export const ORDER: ObsKind[] = ["cloud", "hosted", "self-hosted", "standard"];
export const ORDERED = ORDER.flatMap((k) => TOOLS.filter((t) => t.kind === k));

export type Mark = { level: "native" | "addon"; how: string } | null;
export const signalMark = (t: Tool, s: Signal): Mark => {
  if (t.signals.includes(s)) return { level: "native", how: "built in" };
  const a = t.addon.find((x) => x.key === s);
  return a ? { level: "addon", how: a.how } : null;
};
// Can you get it hosted, or run it yourself, either as its main form or as an alternative.
export const canRun = (t: Tool, k: ObsKind) => t.kind === k || t.also.some((a) => a.key === k);
