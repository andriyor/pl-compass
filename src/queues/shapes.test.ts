import assert from "node:assert/strict";
import { test } from "node:test";
import { H, NODE_H, NODE_W, SHAPES, W } from "./shapes.ts";

test("every arrow joins two boxes of its own diagram", () => {
  for (const s of SHAPES) {
    const ids = new Set(s.nodes.map((n) => n.id));
    for (const e of s.edges)
      assert.ok(ids.has(e.from) && ids.has(e.to), `${s.id}: ${e.from} → ${e.to}`);
  }
});

test("every box fits inside the drawing", () => {
  for (const s of SHAPES)
    for (const n of s.nodes) {
      assert.ok(n.x - NODE_W / 2 >= 0 && n.x + NODE_W / 2 <= W, `${s.id}/${n.id} x`);
      assert.ok(n.y - NODE_H / 2 >= 0 && n.y + NODE_H / 2 <= H, `${s.id}/${n.id} y`);
    }
});
