import { type Platform, PLATFORMS } from "./platforms.ts";

export type Answers = {
  where: "aws" | "azure" | "gcp" | "none";
  what: "api" | "events" | "long" | "edge" | "site";
  code: "functions" | "container";
  ops: "managed" | "kubernetes";
};
export type Scored = { p: Platform; score: number; why: string[] };

const CLOUD_NAME = { aws: "AWS", azure: "Azure", gcp: "Google Cloud" } as const;
const ANY_CONTAINER = (p: Platform) => p.runtimes.includes("any container");
const NO_LIMIT = (p: Platform) => p.maxDuration.startsWith("none") || p.maxDuration === "you set it";

// shortcut: hand-tuned weights for teaching, not a benchmark.
export function recommend(a: Answers): Scored[] {
  return PLATFORMS.map((p) => {
    let score = 50;
    const why: string[] = [];
    const add = (n: number, text: string) => {
      score += n;
      why.push((n > 0 ? "+ " : "− ") + text);
    };

    if (p.cloud) {
      if (a.where === p.cloud) add(35, `${CLOUD_NAME[p.cloud]}’s own: same account, IAM and billing`);
      else if (a.where === "none") add(-5, `ties you to ${CLOUD_NAME[p.cloud]}`);
      else add(-50, `only on ${CLOUD_NAME[p.cloud]}`);
    }

    if (a.what === "api") {
      if (p.concurrency === "many")
        add(10, "one instance serves many requests at once, so fewer cold starts");
      else add(-5, "one request per instance: a burst means cold starts");
    } else if (a.what === "events") {
      if (p.triggers.includes("queue")) add(25, "reads the queue or stream for you and retries failures");
      else add(-30, "no queue trigger: you would poll it yourself");
      const extra = p.triggers.filter((t) => t === "storage" || t === "database");
      if (extra.length) add(10, `also starts on ${extra.join(" and ")} events`);
    } else if (a.what === "long") {
      if (NO_LIMIT(p)) add(30, "no time limit");
      else add(p.kind === "edge" || p.kind === "platform" ? -40 : -20, `time limit: ${p.maxDuration || "short"}`);
      if (p.scaleToZero === "no") add(10, "always on: no cold starts, a steady bill");
    }
    if (a.what !== "long" && p.scaleToZero === "no") add(-15, "always on: billed while idle");
    if (a.what === "edge") {
      if (p.kind === "edge") add(40, "runs in every location, close to each user");
      else add(-10, "runs in the regions you pick");
    } else if (a.what === "site") {
      if (p.kind === "platform") add(40, "deploys with your front end, from the same repo");
      else if (p.kind === "edge") add(10, "pairs with a static site on the same network");
      if (p.concurrency === "many") add(5, "one instance serves many requests at once");
    }

    if (a.code === "container") {
      if (ANY_CONTAINER(p)) add(20, "runs your container as it is");
      else if (p.runtimes.includes("container image"))
        add(5, "takes a container image, but it must speak the Lambda runtime API");
      else add(-25, "you rewrite the server as handlers");
    } else if (p.kind === "containers") add(-5, "you write and run a whole server");
    else add(10, "write a handler; the platform does the rest");

    if (a.ops === "kubernetes") {
      if (p.kind === "self-hosted") add(40, "runs on your cluster");
    } else if (p.kind === "self-hosted") add(-40, "you run Kubernetes and keep it up");
    if (p.scaleToZero === "paid") add(-10, "scales to zero only in paid editions");
    if (p.license.includes("non-commercial")) add(-15, "the free edition is not for business use");
    return { p, score, why };
  }).sort((x, y) => y.score - x.score || x.p.year - y.p.year);
}
