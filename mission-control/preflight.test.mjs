import test from "node:test";
import assert from "node:assert/strict";
import { inspectMission, preflight } from "./preflight.mjs";
const sample = ["lecteur-showcase", "Lecteur", "check the brief"];
const okBody = "## Mission brief: go, hold or return\n## What stays out of scope";

test("GO requires the mission brief and boundary", async () => {
  const pass = await inspectMission(sample, async () => new Response(okBody));
  const fail = await inspectMission(sample, async () => new Response("Mission brief: go, hold or return"));
  assert.equal(pass.state, "GO");
  assert.equal(fail.state, "HOLD");
});

test("missing and unavailable pages are not called ready", async () => {
  const missing = await inspectMission(sample, async () => new Response("missing", { status: 404 }));
  const unavailable = await inspectMission(sample, async () => { throw new Error("network"); });
  assert.equal(missing.detail, "HTTP 404");
  assert.equal(unavailable.state, "HOLD");
});

test("all six targets are checked with at most three in flight", async () => {
  let active = 0;
  let peak = 0;
  const report = await preflight(async (url, opts) => {
    assert.match(url, /^https:\/\/raw\.githubusercontent\.com\/Kvnbbg\//);
    assert.equal(opts.redirect, "error");
    peak = Math.max(peak, ++active);
    await new Promise((resolve) => setTimeout(resolve, 5));
    active--;
    return new Response(okBody);
  });
  assert.equal(report.readings.length, 6);
  assert.equal(peak, 3);
  assert.ok(report.readings.every((x) => x.state === "GO"));
});

test("retries a transient response only once", async () => {
  let calls = 0;
  let result = await inspectMission(sample, async () => ++calls === 1 ? new Response("", { status: 503 }) : new Response(okBody));
  assert.equal(result.state, "GO");
  assert.equal(calls, 2);
  calls = 0;
  result = await inspectMission(sample, async () => { calls++; return new Response("", { status: 404 }); });
  assert.equal(result.state, "HOLD");
  assert.equal(calls, 1);
});
