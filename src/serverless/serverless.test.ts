import assert from "node:assert/strict";
import { test } from "node:test";
import { COLD_MS, FRAMES } from "./coldstart.ts";
import { breakEven, lambdaMonthly } from "./cost.ts";
import { ORDER, PLATFORMS } from "./platforms.ts";
import { recommend } from "./recommend.ts";

test("every platform from the vault has a kind the table shows", () => {
  assert.ok(PLATFORMS.length > 0);
  for (const p of PLATFORMS) assert.ok(ORDER.includes(p.kind), p.id);
});

test("a request is cold exactly when its instance is starting, and Lambda never doubles up", () => {
  for (const [mode, frames] of Object.entries(FRAMES))
    for (const f of frames) {
      for (const r of f.requests) {
        const i = f.instances.find((x) => x.id === r.on);
        assert.ok(i, `${mode} ${f.label}: ${r.id} on a missing instance`);
        assert.equal(r.ms === COLD_MS, i.state === "starting", `${mode} ${f.label} ${r.id}`);
      }
      if (mode === "one")
        for (const i of f.instances)
          assert.ok(f.requests.filter((r) => r.on === i.id).length <= 1, `${f.label} ${i.id}`);
    }
});

test("Lambda cost matches a hand calculation, free tier included", () => {
  assert.equal(lambdaMonthly({ requests: 1e6, ms: 100, mb: 128, arch: "x86" }).total, 0);
  // 3M requests, 1 s, 512 MB: 2M billed requests ($0.40) and 1.1M billed GB-seconds ($18.33).
  const c = lambdaMonthly({ requests: 3e6, ms: 1000, mb: 512, arch: "x86" });
  assert.equal(c.gbSeconds, 1.5e6);
  assert.ok(Math.abs(c.total - 18.7334) < 0.001, String(c.total));
  const u = { ms: 200, mb: 512, arch: "arm" as const };
  const n = breakEven(u, 30);
  assert.ok(Math.abs(lambdaMonthly({ ...u, requests: n }).total - 30) < 0.01);
});

test("the chooser picks the obvious platform for the obvious answers", () => {
  const top = (a: Parameters<typeof recommend>[0]) => recommend(a)[0].p.id;
  assert.equal(top({ where: "aws", what: "events", code: "functions", ops: "managed" }), "aws-lambda");
  assert.equal(top({ where: "aws", what: "long", code: "container", ops: "managed" }), "aws-fargate");
  assert.equal(top({ where: "gcp", what: "api", code: "container", ops: "managed" }), "cloud-run");
  assert.equal(top({ where: "none", what: "edge", code: "functions", ops: "managed" }), "cloudflare-workers");
  assert.equal(top({ where: "none", what: "api", code: "container", ops: "kubernetes" }), "knative");
});
