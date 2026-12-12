import { test } from "node:test";
import assert from "node:assert/strict";
import { parseConsent } from "./analytics.ts";

test("parseConsent : choix valable 6 mois, tout le reste repose la question", () => {
  const now = Date.UTC(2026, 11, 12);
  const daysAgo = (n: number) => now - n * 24 * 3600 * 1000;
  assert.equal(parseConsent(`granted:${daysAgo(0)}`, now), "granted");
  assert.equal(parseConsent(`denied:${daysAgo(181)}`, now), "denied");
  assert.equal(parseConsent(`granted:${daysAgo(183)}`, now), null);
  for (const raw of [null, "", "granted", "granted:abc", `autre:${now}`]) assert.equal(parseConsent(raw, now), null);
});
