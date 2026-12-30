import { test } from "node:test";
import assert from "node:assert/strict";

test("lire la session d'un visiteur ne touche pas la base (elle est facturée à chaque réveil)", async () => {
  // Base injoignable : la moindre requête échouerait.
  Object.assign(process.env, {
    DATABASE_URL: "postgres://x:x@127.0.0.1:1/x",
    BETTER_AUTH_SECRET: "test-secret-test-secret-test-secret",
    BETTER_AUTH_URL: "http://localhost:3000",
  });
  const { auth } = await import("./auth.ts");
  const { db } = await import("./db.ts");
  const res = await auth!.handler(new Request("http://localhost:3000/api/auth/get-session"));
  assert.equal(res.status, 200);
  assert.equal(await res.json(), null);
  assert.equal(db()!.totalCount, 0);
});
