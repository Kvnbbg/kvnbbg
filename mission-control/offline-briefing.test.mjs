import test from "node:test";
import assert from "node:assert/strict";
import { missions } from "./preflight.mjs";
import { briefing } from "./offline-briefing.mjs";

const checkedAt = "2026-12-21T01:33:11.492Z";
const timestamp = Date.parse(checkedAt);
const snapshot = () => ({
  checkedAt,
  readings: missions.map(([repo], index) => ({ repo, state: index === 1 ? "HOLD" : "GO" })),
});

test("shows all six historical observations and no live GO labels", () => {
  const report = briefing(snapshot(), timestamp + 60_000);
  assert.match(report, /HISTORIQUE/);
  assert.doesNotMatch(report, /\bGO\b/);
  assert.match(report, /Lecteur Showcase : carte non vérifiée lors du relevé/);
  assert.match(report, /Disponibilité des applications inconnue/);
  assert.equal(report.split("À la reprise").length - 1, 6);
});

test("marks a snapshot stale at the exact 24-hour boundary", () => {
  assert.match(briefing(snapshot(), timestamp + 86_400_000), /PÉRIMÉ/);
  assert.doesNotMatch(briefing(snapshot(), timestamp + 86_399_999), /PÉRIMÉ/);
});

test("rejects a future clock, invalid state, missing module and duplicate", () => {
  assert.throws(() => briefing(snapshot(), timestamp - 1), /Horodatage/);
  const incomplete = snapshot();
  incomplete.readings.pop();
  assert.throws(() => briefing(incomplete, timestamp), /incomplet/);
  const duplicate = snapshot();
  duplicate.readings[1] = duplicate.readings[0];
  assert.throws(() => briefing(duplicate, timestamp), /en double/);
  const bad = snapshot();
  bad.readings[2].state = "READY";
  assert.throws(() => briefing(bad, timestamp), /état inconnu/);
});
