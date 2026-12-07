"use strict";

const { test, expect } = require("@playwright/test");
const baseUrl = process.env.ALERTA_RUTA_URL || "http://127.0.0.1:8000";

for (const width of [390, 1440]) {
  for (const colorScheme of ["light", "dark"]) {
    test.describe(`${width}px en modo ${colorScheme}`, () => {
      test.use({ viewport: { width, height: 900 }, colorScheme });

      test("el vecino consulta horarios y avisos con códigos visibles de camión", async ({ page }, testInfo) => {
        await page.clock.setFixedTime(new Date("2026-11-24T12:30:00Z"));
        await page.route("https://**/*", route => route.abort());
        let incidents = [];
        await page.route("**/data/incidencias.json", route => route.fulfill({ json: { incidencias: incidents } }));

        async function searchNeighborhood() {
          await page.goto(baseUrl);
          await expect(page.locator("#incident-source")).toContainText("respaldo JSON local");
          await page.locator("#barrio-search").fill("CHACARRILLA");
          await expect(page.locator("#barrio-select option")).toHaveCount(2);
          await page.locator("#barrio-select").selectOption("D2-B11");
        }

        await searchNeighborhood();
        await expect(page.locator("#result-uv")).toHaveText("Unidad Vecinal 41");
        await expect(page.locator("#next-truck")).toHaveText("🚛 SIM-C02");
        const emojiFonts = await page.evaluate(async () => {
          const fonts = await document.fonts.load('12px "Alerta Ruta Truck"', "🚛");
          return fonts.map(font => font.status);
        });
        expect(emojiFonts).toEqual(["loaded"]);
        await expect(page.locator(".next-card")).toContainText("Camión simulado");
        await expect(page.locator("#week-grid .truck")).toHaveText(["🚛 SIM-C02", "🚛 SIM-C02", "🚛 SIM-C09", "🚛 SIM-C03"]);
        await expect(page.locator("#week-grid .active")).toHaveText([/Mar.*08:00–11:00/, /Jue.*08:00–11:00/, /Sáb.*08:00–11:00/, /Dom.*15:00–18:00/]);
        await expect(page.locator("#service-status")).toHaveClass(/status-normal/);
        await expect(page.locator("html")).toHaveAttribute("data-theme", colorScheme);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);

        for (const tab of await page.locator("#map-tabs button").all()) {
          await tab.click();
          await page.locator("#open-map").click();
          await expect(page.locator("#map-dialog")).toBeVisible();
          await expect(page.locator("#dialog-title")).toHaveText(await tab.textContent());
          await page.locator('[data-zoom="out"]').click();
          await expect(page.locator('[data-zoom="reset"]')).toHaveText("75%");
          for (let step = 0; step < 10; step++) await page.locator('[data-zoom="in"]').click();
          await expect(page.locator('[data-zoom="reset"]')).toHaveText("300%");
          await page.keyboard.press("Escape");
        }

        const incident = {
          estado: "DEMORA", motivo: "Lluvia en SIM-C02", estimacion_minutos: 45,
          inicio: "2026-11-24T12:00:00Z", vence: "2026-11-24T15:00:00Z",
          actualizada_en: "2026-11-24T12:00:00Z", objetivos: { camiones: ["SIM-C02", "SIM-C08"] },
        };
        incidents = [incident];
        await searchNeighborhood();
        await expect(page.locator("#service-status")).toHaveClass(/status-delay/);
        await expect(page.locator("#status-message")).toHaveText("Demora registrada: Lluvia en 🚛 SIM-C02");
        await expect(page.locator("#status-details")).toContainText("Camiones afectados: 🚛 SIM-C02, 🚛 SIM-C08");
        await expect(page.locator("#status-disclaimer")).toHaveText("Incidencia simulada.");
        await page.locator("#result").screenshot({ path: testInfo.outputPath("consulta.png") });

        incidents.push({ ...incident, estado: "SERVICIO_SUSPENDIDO" });
        await searchNeighborhood();
        await expect(page.locator("#service-status")).toHaveClass(/status-suspended/);
        await expect(page.locator("#next-truck")).toHaveText("🚛 SIM-C02");
      });

      test("el análisis decora etiquetas y envía el código original al filtrar", async ({ page }, testInfo) => {
        await page.route("https://**/*", route => route.abort());
        await page.addInitScript(() => {
          const run = {
            mode: "demo", record_count: 1, chart_data: { trucks: [{ label: "SIM-C08", count: 1 }] },
            association_rules: [{ antecedent_label: "Camión: SIM-C08", consequent_label: "Lluvia", interpretation: "Incidencia en SIM-C08" }],
            findings: ["Camión con mayor conteo: SIM-C08"],
          };
          window.chartLabels = {};
          window.Chart = class {
            constructor(canvas, config) { window.chartLabels[canvas.id] = config.data.labels; }
            destroy() {}
          };
          window.supabase = { createClient: () => ({
            auth: { getSession: async () => ({ data: { session: { user: { id: "test-user" } } } }) },
            from: table => {
              let mode = "demo";
              return {
                select() { return this; }, order() { return this; }, limit() { return this; },
                eq(column, value) { if (column === "mode") mode = value; return this; },
                maybeSingle: async () => ({ data: table === "admin_users" ? { display_name: "Sesión de prueba" } : { ...run, mode } }),
              };
            },
            functions: { invoke: async (_name, { body }) => {
              window.analysisRequest = body;
              return { data: { run: { ...run, mode: body.mode, filters: body.filters } } };
            } },
          }) };
        });

        await page.goto(`${baseUrl}/admin/mineria/`);
        await expect(page.locator("#mode-notice")).toContainText("DATOS SINTÉTICOS — DEMOSTRACIÓN ACADÉMICA");
        await expect(page.locator("#truck-comparison td").first()).toHaveText("🚛 SIM-C08");
        await expect(page.locator("#rules-list h3")).toContainText("Camión: 🚛 SIM-C08");
        await expect(page.locator("#rules-list p")).toHaveText("Incidencia en 🚛 SIM-C08");
        await expect(page.locator("#findings-list li")).toHaveText("Camión con mayor conteo: 🚛 SIM-C08");
        expect(await page.evaluate(() => window.chartLabels["truck-chart"])).toEqual(["🚛\u00a0SIM-C08"]);
        await expect(page.locator("canvas")).toHaveCount(7);
        await expect(page.locator("html")).toHaveAttribute("data-theme", colorScheme);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);

        await expect(page.locator('#truck-filter option[value="SIM-C08"]')).toHaveText("🚛 SIM-C08");
        await page.locator("#truck-filter").selectOption("SIM-C08");
        await page.locator("#refresh-analysis").click();
        expect(await page.evaluate(() => window.analysisRequest.filters.truckId)).toBe("SIM-C08");
        await expect(page.locator("#truck-filter")).toHaveValue("SIM-C08");
        await page.locator("#data-mode").selectOption("history");
        await expect(page.locator("#mode-notice")).toContainText("HISTORIAL REGISTRADO DEL PROTOTIPO");
        await page.locator("#data-mode").selectOption("demo");
        await expect(page.locator("#mode-notice")).toContainText("DATOS SINTÉTICOS — DEMOSTRACIÓN ACADÉMICA");
        await page.locator("#truck-comparison").screenshot({ path: testInfo.outputPath("analisis.png") });
      });
    });
  }
}
