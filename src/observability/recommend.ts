import { canRun, type Signal, signalMark, TOOLS, type Tool } from "./tools.ts";

export type Answers = {
  where: "aws" | "azure" | "gcp" | "servers";
  who: "hosted" | "self" | "any";
  need: "everything" | "servers" | "logs" | "traces" | "errors";
  budget: "free" | "paid";
};
export type Scored = { t: Tool; score: number; why: string[] };

const CLOUD: Record<string, Answers["where"]> = {
  cloudwatch: "aws",
  "azure-monitor": "azure",
  "google-cloud-observability": "gcp",
};
const CLOUD_NAME: Record<Answers["where"], string> = {
  aws: "AWS",
  azure: "Azure",
  gcp: "Google Cloud",
  servers: "your servers",
};
// shortcut: hand-kept fact the notes don't record — which tools are made for watching a few hosts.
const HOSTS = new Set(["beszel", "netdata", "zabbix"]);

// shortcut: hand-tuned weights for teaching, not a benchmark.
export function recommend(a: Answers): Scored[] {
  return TOOLS.map((t) => {
    let score = 50;
    const why: string[] = [];
    const add = (n: number, text: string) => {
      score += n;
      why.push((n > 0 ? "+ " : "− ") + text);
    };

    if (t.kind === "standard") {
      add(-20, "collects and sends data, but you still need somewhere to store and alert on it");
      if (a.where !== "servers" || a.who !== "self")
        add(10, "instrument once with it, and switching backends later needs no code change");
    }

    if (t.kind === "cloud") {
      if (CLOUD[t.id] === a.where)
        add(
          40,
          `already on in ${CLOUD_NAME[a.where]}: its services send it metrics and logs with no setup`,
        );
      else add(-60, `only for ${CLOUD_NAME[CLOUD[t.id]]}`);
    }

    if (a.who === "hosted") {
      if (canRun(t, "hosted") || t.kind === "cloud")
        add(
          t.kind === "hosted" ? 15 : 5,
          t.kind === "self-hosted"
            ? `hosted version: ${t.also.find((x) => x.key === "hosted")?.how}`
            : "nothing to run",
        );
      else if (t.kind !== "standard") add(-30, "you run it yourself");
    } else if (a.who === "self") {
      if (canRun(t, "self-hosted"))
        add(
          15,
          t.kind === "self-hosted"
            ? "runs on your servers"
            : `can be self-hosted: ${t.also.find((x) => x.key === "self-hosted")?.how}`,
        );
      else if (t.kind !== "standard") add(-40, "hosted only: your data leaves your servers");
    }

    const need: Signal[] =
      a.need === "everything"
        ? ["metrics", "logs", "traces", "alerts"]
        : a.need === "servers"
          ? ["metrics", "alerts", "dashboards"]
          : [a.need];
    const missing = need.filter((s) => !signalMark(t, s));
    const native = need.filter((s) => signalMark(t, s)?.level === "native");
    if (a.need === "servers" && HOSTS.has(t.id))
      add(25, "made for watching a few hosts: install an agent and get charts and alerts");
    if (native.length === need.length)
      add(
        need.length > 1 ? 25 : 35,
        need.length > 1 ? `covers ${need.join(", ")} itself` : `built for ${a.need}`,
      );
    else if (!missing.length) add(5, `covers ${need.join(", ")}, some with add-ons`);
    else if (missing.length === need.length) add(-45, `no ${missing.join(", ")}`);
    else add(-10 * missing.length, `no ${missing.join(", ")}`);
    if (a.need === "everything" && t.signals.includes("errors")) add(5, "groups exceptions too");

    if (a.budget === "free") {
      if (t.kind === "hosted" && !canRun(t, "self-hosted"))
        add(-25, `paid as you grow: ${t.pricing}`);
      else if (t.kind === "self-hosted" || t.kind === "standard")
        add(10, "free; you pay only for the servers");
    }
    return { t, score, why };
  }).sort((x, y) => y.score - x.score || (y.t.stars ?? 0) - (x.t.stars ?? 0));
}
