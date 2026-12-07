"use strict";

const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), "utf8");
const hash = (relativePath) => crypto.createHash("sha256").update(fs.readFileSync(path.join(root, relativePath))).digest("hex");

const protectedHashes = {
  "web/app.js": "fa689a531c39058d86e9fef4b6bb13e0f1708c93bf804ba63f13714a09f45a1b",
  "web/incidents.js": "3eee6d2bd7d618c6e3ada77a4bb8dd2062b9bf1adfaf331f34a5ac265be95ed0",
  "web/map-viewer.js": "8ef166c23919135fa2bd8300803304d472fd931161b598568e2b0f5bfc42e90f",
  "web/schedule-utils.js": "eed8abc0c9c90c869ddf75dbefee5395f3e8939ccd19eb59f2a1a9f0404cca2e",
  "web/supabase-data.js": "7c976b949416f5b8a5f95019491e6950307143851180fc3626c08dbce7fc6000",
  "web/admin/admin-core.js": "66794dc48635fa40a47e5c645c578ee959be00881ae62cc50abdf2aaa3ed8576",
  "web/admin/admin.js": "a9f86816e6e70a1e48d2a125b79ca8768950ecf44e99735ebfc42c660ec33b2f",
  "web/config.js": "ef8bad501d1d4c47e996baf2e53e92103b2f966c08f45d817aacae884f678c38",
  "supabase/functions/mining-analysis/index.ts": "ff24105819947d4609ecf9f01a5d75ac32ffd5e0d502a6b81e858507191177a5",
  "supabase/functions/_shared/mining-engine.mjs": "bee36d5df3b904bb4c9b3d240968840c489699847a58a6a2ce11c21e87ef8c24",
  ".github/workflows/mining-weekly.yml": "cdf4bb490ebf92c944b1056532c96f95f76f1be9022c4cf23143669805630396",
  "supabase/migrations/0001_alerta_ruta_schema.sql": "0b61155b47bdc01b2a83f6ff3b944adf7e279d2a434d59f23be932d261017087",
  "supabase/migrations/0002_catalog.sql": "b70bcc1737ebb74cb61c8969e9687b3c1e8257b2d58b2bf4c35d10db6accffb3",
  "supabase/migrations/0003_mining_analysis.sql": "c50504e92a4f8c22a096ff645a6e065ad8d17075594b24b4a1ab80b063069b14",
};

for (const [relativePath, expected] of Object.entries(protectedHashes)) {
  assert.equal(hash(relativePath), expected, `La fase no debe modificar sin control ${relativePath}`);
}

const pages = [
  ["web/index.html", "theme.js", "assets/brand/favicon.png", "assets/brand/alerta-ruta-mark.webp"],
  ["web/simulacion/index.html", "../theme.js", "../assets/brand/favicon.png", "../assets/brand/alerta-ruta-mark.webp"],
  ["web/admin/index.html", "../theme.js", "../assets/brand/favicon.png", "../assets/brand/alerta-ruta-mark.webp"],
  ["web/admin/mineria/index.html", "../../theme.js", "../../assets/brand/favicon.png", "../../assets/brand/alerta-ruta-mark.webp"],
];

for (const [relativePath, themePath, faviconPath, logoPath] of pages) {
  const html = read(relativePath);
  assert.match(html, new RegExp(`<script src="${themePath.replaceAll(".", "\\.")}"></script>`));
  assert.ok(html.includes(`href="${faviconPath}"`), `Falta favicon en ${relativePath}`);
  assert.ok(html.includes(`src="${logoPath}"`), `Falta logo en ${relativePath}`);
  assert.match(html, /data-theme-toggle/);
}

const requiredPublicIds = ["barrio-count", "barrio-search", "barrio-select", "search-status", "result", "result-uv", "service-status", "open-map", "main-map", "map-tabs", "map-dialog", "dialog-image"];
const requiredSimulationIds = ["route-map", "route-truck", "simulation-clock", "state-badge", "next-destination", "start-simulation", "pause-simulation", "reset-simulation", "metric-total", "metric-travel", "metric-collection", "metric-delay", "metric-stops", "metric-finish"];
const requiredAdminIds = ["login-form", "incident-form", "target-type", "target-id", "incident-state", "reason-code", "publish-button", "status-filter", "alerts-body", "logout"];
const requiredMiningIds = ["refresh-analysis", "data-mode", "period-start", "period-end", "neighborhood-filter", "truck-filter", "analysis-period-start", "analysis-period-end", "analysis-execution-at", "analysis-execution-type", "neighborhood-chart", "timeline-chart", "rules-list", "findings-list", "logout"];

for (const [relativePath, ids] of [["web/index.html", requiredPublicIds], ["web/simulacion/index.html", requiredSimulationIds], ["web/admin/index.html", requiredAdminIds], ["web/admin/mineria/index.html", requiredMiningIds]]) {
  const html = read(relativePath);
  for (const id of ids) assert.ok(html.includes(`id="${id}"`), `Falta #${id} en ${relativePath}`);
}

const publicPage = read("web/index.html");
const simulationPage = read("web/simulacion/index.html");
assert.doesNotMatch(publicPage, /id="(?:coverage-uv|map-reference|informacion)"|Qué significa este prototipo|Ruta operativa:/);
for (const html of [publicPage, simulationPage]) assert.doesNotMatch(html, /href="(?:\.\.\/)?#informacion"/);
assert.doesNotMatch(simulationPage, /class="simulation-warning"/);

for (const asset of [
  "web/assets/brand/alerta-ruta-mark.webp",
  "web/assets/brand/alerta-ruta-lockup.webp",
  "web/assets/brand/favicon.png",
  "web/assets/illustrations/santa-cruz-smart-city.webp",
  "web/assets/illustrations/santa-cruz-smart-city-960.webp",
]) assert.ok(fs.statSync(path.join(root, asset)).size > 0, `Recurso vacío: ${asset}`);

const styles = read("web/styles.css");
assert.match(styles, /\.hero \{[^}]*min-height: 440px/);
assert.match(styles, /\.search-panel \{[^}]*grid-template-columns: 1\.2fr 1fr/);
assert.match(styles, /@media \(max-width: 720px\)[\s\S]*?\.hero \{ min-height: 485px/);
assert.match(styles, /\.day-card \{[^}]*min-height: 88px/);
const simulationStyles = read("web/simulacion/simulacion.css");
assert.match(simulationStyles, /@media \(max-width: 720px\)/);
assert.match(simulationStyles, /@media \(max-width: 390px\)/);
assert.match(simulationStyles, /\.metrics-grid \{ display: grid;/);
assert.match(simulationStyles, /:root\[data-theme="dark"\]|var\(--surface\)/);

const controls = [];
const listeners = {};
const storage = new Map();
const meta = { content: "" };
const systemPreference = { matches: true, addEventListener() {} };
const documentElement = { dataset: {}, style: {} };
const button = {
  dataset: {},
  attributes: {},
  setAttribute(name, value) { this.attributes[name] = value; },
  addEventListener(name, callback) { listeners[`button:${name}`] = callback; },
};
controls.push(button);

const context = {
  CustomEvent: class CustomEvent { constructor(type, init) { this.type = type; this.detail = init.detail; } },
  document: {
    documentElement,
    querySelector(selector) { return selector === 'meta[name="theme-color"]' ? meta : null; },
    querySelectorAll(selector) { return selector === "[data-theme-toggle]" ? controls : []; },
    addEventListener(name, callback) { listeners[`document:${name}`] = callback; },
  },
  window: {
    localStorage: { getItem: (key) => storage.get(key) || null, setItem: (key, value) => storage.set(key, value) },
    matchMedia: () => systemPreference,
    dispatchEvent(event) { listeners[`window:${event.type}`]?.(event); },
  },
};
context.window.window = context.window;
context.window.document = context.document;
context.window.CustomEvent = context.CustomEvent;

vm.runInNewContext(read("web/theme.js"), context, { filename: "web/theme.js" });
assert.equal(documentElement.dataset.theme, "dark", "La primera visita debe respetar el tema oscuro del sistema");
assert.equal(meta.content, "#0B1720");
listeners["document:DOMContentLoaded"]();
listeners["button:click"]();
assert.equal(documentElement.dataset.theme, "light", "El selector debe cambiar el tema inmediatamente");
assert.equal(storage.get("alerta-ruta-theme"), "light", "El selector debe persistir la preferencia");
assert.equal(button.attributes["aria-pressed"], "false");

console.log("Regresión visual validada: módulos protegidos intactos, identidad local y tema persistente en las cuatro rutas.");
