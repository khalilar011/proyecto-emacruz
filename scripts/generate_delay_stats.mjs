import { readFileSync, writeFileSync } from "node:fs";
import { demoIncidentSequence } from "../supabase/functions/_shared/mining-engine.mjs";

const catalog = JSON.parse(readFileSync(new URL("../web/data/distrito-2.json", import.meta.url), "utf8"));
const destination = new URL("../web/data/demoras-sinteticas.json", import.meta.url);
const options = { count: 1_000_000, seed: 20261111, period: { start: "2005-01-01", end: "2026-11-19" } };
const byService = Object.fromEntries(catalog.servicios.map(({ id }) => [id, {}]));

for (const row of demoIncidentSequence(catalog, options)) {
  if (row.state !== "DEMORA") continue;
  const group = byService[row.primary_target_id];
  const stats = group[row.reason_code] ??= { count: 0, sumMinutes: 0 };
  stats.count += 1;
  stats.sumMinutes += row.estimated_delay_minutes;
}

const rows = Object.entries(byService).map(([id, stats]) => `    "${id}": ${JSON.stringify(stats)}`);
const output = `{\n  "source": ${JSON.stringify(options)},\n  "byService": {\n${rows.join(",\n")}\n  }\n}\n`;
if (process.argv.includes("--check")) {
  if (readFileSync(destination, "utf8") !== output) {
    throw new Error("El agregado de demoras no coincide. Ejecuta node scripts/generate_delay_stats.mjs.");
  }
} else {
  writeFileSync(destination, output);
}
console.log(`Estadísticas sintéticas verificadas para ${rows.length} servicios.`);
