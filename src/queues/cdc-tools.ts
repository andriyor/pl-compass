import data from "./cdc-tools.json" with { type: "json" };

// Generated from the Obsidian vault by `pnpm sync` (every note with a `cdc` property); edit the notes, not the JSON.
export type CdcKind = "connector" | "pipeline" | "managed" | "built-in";
export type CdcTool = {
  id: string;
  name: string;
  kind: CdcKind;
  verdict: string;
  sources: string[];
  targets: string;
  kafka: "yes" | "no" | "optional";
  run: string;
  // Set when a project looks stalled or is winding down.
  status: string;
  license: string;
  lang: string;
  repo: string;
  site: string;
  stars: number | null;
  year: number;
};

export const CDC_TOOLS = data as CdcTool[];
export const CDC_KIND_LABEL: Record<CdcKind, string> = {
  connector: "Connectors: read the log, publish to a broker",
  pipeline: "Pipelines: their own runtime, from source to destination",
  managed: "Managed services",
  "built-in": "Built into the database",
};
export const CDC_KIND_ORDER: CdcKind[] = ["connector", "pipeline", "managed", "built-in"];
// The filter chips: the databases most tools read, in the order people ask about them.
export const CDC_DATABASES = ["PostgreSQL", "MySQL", "MongoDB", "SQL Server", "Oracle", "DynamoDB"];
export const readsFrom = (db: string | null) =>
  db ? CDC_TOOLS.filter((t) => t.sources.includes(db)) : CDC_TOOLS;
