import { test } from "node:test";
import assert from "node:assert/strict";
import { parseJson, readBody } from "./http.ts";

const streamed = (chunks: string[]) =>
  new Request("http://x/", {
    method: "POST",
    // Corps envoyé par morceaux, sans Content-Length : seule la lecture peut le mesurer.
    body: new ReadableStream({
      start(c) {
        for (const s of chunks) c.enqueue(new TextEncoder().encode(s));
        c.close();
      },
    }),
    duplex: "half",
  } as RequestInit);

test("readBody : lit un corps sous la limite, y compris en UTF-8 coupé entre deux morceaux", async () => {
  assert.equal(await readBody(streamed(["{\"a\":", "1}"]), 100), "{\"a\":1}");
  const e = new TextEncoder().encode("é");
  const req = new Request("http://x/", {
    method: "POST",
    body: new ReadableStream({ start(c) { c.enqueue(e.slice(0, 1)); c.enqueue(e.slice(1)); c.close(); } }),
    duplex: "half",
  } as RequestInit);
  assert.equal(await readBody(req, 100), "é");
  assert.equal(await readBody(new Request("http://x/"), 100), "");
});

test("readBody : null dès que le corps dépasse la limite, même sans Content-Length", async () => {
  assert.equal(await readBody(streamed(["x".repeat(60), "x".repeat(60)]), 100), null);
  assert.equal(await readBody(new Request("http://x/", { method: "POST", body: "x".repeat(101) }), 100), null);
});

test("parseJson : undefined si illisible", () => {
  assert.deepEqual(parseJson("{\"a\":1}"), { a: 1 });
  assert.equal(parseJson("{"), undefined);
});
