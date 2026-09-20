import assert from "node:assert/strict";
import { test } from "node:test";
import { atLeast, combine } from "./evaluate";
import { createLimiter } from "./rate-limit";

const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);

test("atLeast", () => {
  assert.equal(atLeast(0, [0.3]), 1);
  near(atLeast(1, [0.5, 0.5]), 0.75);
  near(atLeast(2, [0.5, 0.5]), 0.25);
  assert.equal(atLeast(3, [1, 1, 0]), 0);
});

test("combine: criteria only", () => {
  near(combine({ minMet: 2, criteria: [0.5, 0.5], required: [] }), 0.25);
});

test("combine: one-time award is an alternative path", () => {
  near(combine({ minMet: 3, criteria: [0, 0, 0], required: [], award: 0.8 }), 0.8);
  near(combine({ minMet: 2, criteria: [0.5, 0.5], required: [], award: 0.5 }), 1 - 0.75 * 0.5);
});

test("combine: required items multiply in", () => {
  near(combine({ minMet: 2, criteria: [1, 1], required: [0.5, 0.5] }), 0.25);
});

test("combine: required-only rule (NIW)", () => {
  near(combine({ minMet: 0, criteria: [], required: [0.9, 0.8, 0.5] }), 0.36);
});

test("rate limiter: window, daily and global caps", () => {
  const check = createLimiter({ perWindow: 2, windowMs: 1000, perDay: 3, globalPerDay: 4 });
  assert.equal(check("a", 0).ok, true);
  assert.equal(check("a", 10).ok, true);
  const blocked = check("a", 20);
  assert.equal(blocked.ok, false);
  assert.equal(check("a", 1500).ok, true); // window passed, 3rd of the day
  assert.equal(check("a", 3000).ok, false); // daily cap of 3 reached
  assert.equal(check("b", 3100).ok, true); // 4th global
  assert.equal(check("c", 3200).ok, false); // global cap of 4 reached
});
