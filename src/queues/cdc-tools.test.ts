import assert from "node:assert/strict";
import { test } from "node:test";
import { CDC_DATABASES, CDC_KIND_ORDER, CDC_TOOLS, readsFrom } from "./cdc-tools.ts";

test("every CDC tool from the vault has a kind the table shows", () => {
  assert.ok(CDC_TOOLS.length > 0);
  for (const t of CDC_TOOLS) assert.ok(CDC_KIND_ORDER.includes(t.kind), t.id);
});

test("every database filter finds at least one tool, and Debezium reads Postgres and MySQL", () => {
  for (const db of CDC_DATABASES) assert.ok(readsFrom(db).length > 0, db);
  for (const db of ["PostgreSQL", "MySQL"])
    assert.ok(
      readsFrom(db).some((t) => t.id === "debezium"),
      db,
    );
  assert.equal(readsFrom(null).length, CDC_TOOLS.length);
});
