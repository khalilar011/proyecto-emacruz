import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { demoIncidentSequence } from "../supabase/functions/_shared/mining-engine.mjs";
import delayEstimate from "../web/admin/delay-estimate.js";

const readData = (name) => JSON.parse(readFileSync(new URL(`../web/data/${name}.json`, import.meta.url), "utf8"));
const { servicios: services, ...otherCatalogData } = readData("distrito-2");
const { source, byService } = readData("demoras-sinteticas");
const { estimate } = delayEstimate;
assert.deepEqual(source, { count: 1_000_000, seed: 20261111, period: { start: "2005-01-01", end: "2026-11-19" } });

let generated = 0;
const expected = new Map();
for (const row of demoIncidentSequence({ ...otherCatalogData, servicios: services }, source)) {
  generated += 1;
  if (row.state !== "DEMORA") continue;
  const key = `${row.primary_target_id}/${row.reason_code}`;
  const totals = expected.get(key) || [0, 0];
  totals[0] += 1;
  totals[1] += row.estimated_delay_minutes;
  expected.set(key, totals);
}
assert.equal(generated, 1_000_000);
const observed = new Map(Object.entries(byService).flatMap(([id, reasons]) =>
  Object.entries(reasons).map(([reason, { count, sumMinutes }]) => [`${id}/${reason}`, [count, sumMinutes]])));
assert.deepEqual(observed, expected);
const [firstCount, firstSum] = expected.get("D2-S001/FALLA_MECANICA");
const [secondCount, secondSum] = expected.get("D2-S002/FALLA_MECANICA");
assert.deepEqual(estimate(byService, services, ["D2-S001", "D2-S002", "D2-S001"], "FALLA_MECANICA"), {
  level: "services", count: firstCount + secondCount, minutes: Math.round((firstSum + secondSum) / (firstCount + secondCount)),
});
assert.equal(estimate(byService, services, ["D2-S001"], "FALLA_MECANICA").minutes, 68);
assert.equal(estimate(byService, services, ["D2-S003"], "FALLA_MECANICA").minutes, 64);
assert.equal(estimate(byService, services, ["D2-S001"], "OTRO").minutes, 62);

const fixture = [
  { id: "a", camion: "C1", dia_indice: 0 },
  { id: "b", camion: "C1", dia_indice: 0 },
  { id: "c", camion: "C1", dia_indice: 1 },
  { id: "d", camion: "C2", dia_indice: 0 },
];
const group = (count, minutes) => ({ LLUVIA: { count, sumMinutes: count * minutes } });
const sparse = { a: group(29, 20), b: group(1, 50), c: group(1, 80), d: group(30, 100) };
assert.deepEqual(estimate(sparse, fixture, ["a"], "LLUVIA"), { level: "truck-days", count: 30, minutes: 21 });
delete sparse.b;
assert.deepEqual(estimate(sparse, fixture, ["a"], "LLUVIA"), { level: "trucks", count: 30, minutes: 22 });
delete sparse.c;
assert.deepEqual(estimate(sparse, fixture, ["a"], "LLUVIA"), { level: "reason", count: 59, minutes: 61 });
delete sparse.d;
assert.equal(estimate(sparse, fixture, ["a"], "LLUVIA"), null);
assert.equal(estimate(byService, services, [], "LLUVIA"), null);
assert.equal(estimate(byService, services, ["D2-S001"], ""), null);
console.log(`Demoras verificadas contra ${generated} registros: ${expected.size} grupos exactos, medias ponderadas y respaldo.`);
