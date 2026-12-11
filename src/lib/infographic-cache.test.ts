import { test } from "node:test";
import { strict as assert } from "node:assert";
import { reuseInfographicRequest } from "./infographic-cache.server";

test("concurrent requests for one user's paper generate only once", async () => {
  let calls = 0;
  const generate = async () => { calls++; return { id: "saved-visual" }; };
  const results = await Promise.all([
    reuseInfographicRequest("user", "paper", generate),
    reuseInfographicRequest("user", "paper", generate),
  ]);
  assert.equal(calls, 1);
  assert.deepEqual(results, [{ id: "saved-visual" }, { id: "saved-visual" }]);
});

test("never shares image requests between users or papers", async () => {
  let calls = 0;
  const generate = async () => { calls++; return "image"; };
  await Promise.all([
    reuseInfographicRequest("first-user", "paper", generate),
    reuseInfographicRequest("second-user", "paper", generate),
    reuseInfographicRequest("first-user", "other-paper", generate),
  ]);
  assert.equal(calls, 3);
});

test("failed requests release the slot for an explicit retry", async () => {
  await assert.rejects(reuseInfographicRequest("retry-user", "paper", async () => { throw new Error("Provider unavailable"); }));
  assert.equal(await reuseInfographicRequest("retry-user", "paper", async () => "recovered"), "recovered");
});