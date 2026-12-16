import { test } from "node:test";
import assert from "node:assert/strict";
import { formatDuration, topPercent } from "./leaderboard.ts";

test("topPercent : arrondi au-dessus, jamais 0", () => {
  assert.equal(topPercent(12, 340), 4);
  assert.equal(topPercent(1, 1000), 1);
  assert.equal(topPercent(1, 1), 100);
  assert.equal(topPercent(340, 340), 100);
});

test("formatDuration", () => {
  assert.equal(formatDuration(0), "0:00");
  assert.equal(formatDuration(75), "1:15");
  assert.equal(formatDuration(3725), "62:05");
});
