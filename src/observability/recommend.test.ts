import assert from "node:assert/strict";
import { test } from "node:test";
import { type Answers, recommend } from "./recommend.ts";
import { ORDERED, signalMark, TOOLS } from "./tools.ts";

const top = (a: Answers) => recommend(a)[0].t.id;

test("each cloud recommends its own monitoring when you want everything hosted", () => {
  assert.equal(
    top({ where: "aws", who: "hosted", need: "everything", budget: "paid" }),
    "cloudwatch",
  );
  assert.equal(
    top({ where: "azure", who: "hosted", need: "everything", budget: "paid" }),
    "azure-monitor",
  );
  assert.equal(
    top({ where: "gcp", who: "hosted", need: "everything", budget: "paid" }),
    "google-cloud-observability",
  );
});

test("a cloud tool never wins on another cloud or on your own servers", () => {
  for (const where of ["aws", "servers"] as const) {
    const ranked = recommend({ where, who: "any", need: "everything", budget: "paid" }).map(
      (s) => s.t.id,
    );
    assert.ok(ranked.indexOf("azure-monitor") > 5, where);
  }
});

test("free and self-hosted for a few servers picks a host monitor, not a hosted product", () => {
  const t = recommend({ where: "servers", who: "self", need: "servers", budget: "free" })[0].t;
  assert.equal(t.kind, "self-hosted");
});

test("asking for one signal ranks a tool that does it natively first", () => {
  for (const need of ["logs", "traces", "errors"] as const) {
    const t = recommend({ where: "servers", who: "self", need, budget: "free" })[0].t;
    assert.equal(signalMark(t, need)?.level, "native", need);
  }
});

test("every tool from the vault is in the matrix order, and no signal is both native and an add-on", () => {
  assert.equal(ORDERED.length, TOOLS.length);
  for (const t of TOOLS)
    for (const a of t.addon) assert.ok(!t.signals.includes(a.key), `${t.id} ${a.key}`);
});
