import assert from "node:assert/strict";
import { test } from "node:test";
import {
  evaluate,
  type Failure,
  fires,
  periods,
  RULES,
  type Traffic,
  verdict,
} from "./alerting.ts";

const rule = (id: string) => RULES.find((r) => r.id === id)!;
const run = (id: string, t: Traffic, f: Failure) => evaluate(rule(id), periods(t, f));

test("the error rate flaps when traffic is uneven, and never fires when it is quiet", () => {
  assert.equal(fires(run("rate", "uneven", "all")), 3);
  assert.equal(fires(run("rate", "quiet", "all")), 0);
});

test("two periods of errors fire once for every traffic level", () => {
  for (const t of ["busy", "uneven", "quiet"] as Traffic[])
    assert.equal(fires(run("count2", t, "all")), 1, t);
});

test("a one-period burst trips the single-period count only", () => {
  assert.equal(verdict(rule("count1"), run("count1", "busy", "burst"), "burst").text, "false alarm");
  assert.equal(fires(run("count2", "busy", "burst")), 0);
});

test("a stopped consumer sends no data, so no alarm fires", () => {
  for (const r of RULES)
    assert.equal(verdict(r, evaluate(r, periods("busy", "stop")), "stop").text, "missed it", r.id);
});

test("nothing fires on a healthy consumer", () => {
  for (const t of ["busy", "uneven", "quiet"] as Traffic[])
    for (const r of RULES) assert.equal(fires(evaluate(r, periods(t, "none"))), 0);
});

test("the no-messages check does not claim to have missed a failure it never watches", () => {
  assert.equal(verdict(rule("zero"), run("zero", "busy", "all"), "all").good, null);
});
