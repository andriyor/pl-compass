import assert from "node:assert/strict";
import { test } from "node:test";
import { CDC_FRAMES } from "./cdc.ts";

const last = <T>(xs: T[]) => xs[xs.length - 1];

test("dual write ends with a saved order the topic never got", () => {
  const f = last(CDC_FRAMES.dual);
  assert.ok(f.table.some((row) => !f.topic.some((e) => e.endsWith(row.split(" ")[0]))));
});

test("CDC publishes every change it has read, in log order, and the last step repeats one", () => {
  for (const f of CDC_FRAMES.cdc) assert.deepEqual(f.topic.slice(0, f.pos), f.log.slice(0, f.pos));
  const f = last(CDC_FRAMES.cdc);
  assert.ok(f.topic.length > new Set(f.topic).size);
});

test("the connector never reads past the end of the log", () => {
  for (const frames of Object.values(CDC_FRAMES))
    for (const f of frames) assert.ok((f.pos ?? 0) <= f.log.length);
});

test("the CDC duplicate follows a crash between publishing and saving the position", () => {
  const frames = CDC_FRAMES.cdc;
  const crash = frames[frames.length - 2];
  assert.equal(crash.down, "connector");
  assert.ok(crash.topic.length > (crash.pos ?? 0), "published past the saved position");
});
