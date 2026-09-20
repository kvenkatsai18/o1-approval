import assert from "node:assert/strict";
import { test } from "node:test";
import { atLeast } from "./evaluate";

test("atLeast", () => {
  assert.equal(atLeast(0, [0.3]), 1);
  assert.ok(Math.abs(atLeast(1, [0.5, 0.5]) - 0.75) < 1e-9);
  assert.ok(Math.abs(atLeast(2, [0.5, 0.5]) - 0.25) < 1e-9);
  assert.equal(atLeast(3, [1, 1, 0]), 0);
});
