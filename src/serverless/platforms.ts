import data from "./platforms.json" with { type: "json" };

// Generated from the Obsidian vault by `pnpm sync` (every note with a `faas` property); edit the notes, not the JSON.
export type FaasKind = "functions" | "edge" | "platform" | "containers" | "self-hosted";
export type Trigger = "http" | "queue" | "schedule" | "storage" | "database";
export type Platform = {
  id: string;
  name: string;
  kind: FaasKind;
  // The cloud it belongs to, when it is one cloud's own service.
  cloud: "" | "aws" | "azure" | "gcp";
  verdict: string;
  runtimes: string;
  triggers: Trigger[];
  maxDuration: string;
  memory: string;
  // Whether one instance serves one request at a time (Lambda) or many at once.
  concurrency: "one" | "many";
  scaleToZero: "yes" | "no" | "paid";
  coldStart: string;
  pricing: string;
  license: string;
  lang: string;
  repo: string;
  site: string;
  stars: number | null;
  year: number;
};

export const PLATFORMS = data as Platform[];
export const KIND_LABEL: Record<FaasKind, string> = {
  functions: "Cloud functions",
  edge: "Edge: runs in every location",
  platform: "Part of a hosting platform",
  containers: "Serverless containers",
  "self-hosted": "On your own Kubernetes",
};
export const ORDER: FaasKind[] = ["functions", "edge", "platform", "containers", "self-hosted"];
export const ORDERED = ORDER.flatMap((k) => PLATFORMS.filter((p) => p.kind === k));
export const TRIGGERS: { id: Trigger; label: string; example: string }[] = [
  { id: "http", label: "HTTP request", example: "an API call, a webhook" },
  { id: "queue", label: "Queue or stream", example: "SQS, Kafka, Pub/Sub, Service Bus" },
  { id: "schedule", label: "Schedule", example: "every night at 2:00" },
  { id: "storage", label: "File uploaded", example: "an object lands in S3 or Cloud Storage" },
  { id: "database", label: "Row changed", example: "a DynamoDB stream, Cosmos DB change feed" },
];
export const SCALE_LABEL = { yes: "yes", no: "no", paid: "paid editions only" } as const;
