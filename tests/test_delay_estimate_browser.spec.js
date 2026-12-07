"use strict";

const { test, expect } = require("@playwright/test");
const baseUrl = process.env.ALERTA_RUTA_URL || "http://127.0.0.1:8000";

async function openAdmin(page, failStats = false) {
  await page.clock.setFixedTime(new Date("2026-11-23T11:00:00Z"));
  await page.route("https://**/*", route => route.abort());
  if (failStats) await page.route("**/demoras-sinteticas.json", route => route.fulfill({ status: 503 }));
  await page.addInitScript(() => {
    window.testRpcCalls = [];
    const session = { user: { id: "test-user", email: "test@example.test" } };
    const history = [{
      id: "test-incident", state: "DEMORA", reason_code: "OTRO", reason_detail: "Inspección simulada",
      primary_target_type: "service", primary_target_id: "D2-S001",
      affected_service_ids: ["D2-S001"], affected_neighborhood_ids: ["D2-B09"],
      estimated_delay_minutes: 91, starts_at: "2026-11-23T12:00:00Z", expires_at: "2026-11-23T15:00:00Z",
    }];
    window.supabase = { createClient: () => ({
      auth: { getSession: async () => ({ data: { session } }), onAuthStateChange() {} },
      from: table => ({
        select() { return this; }, eq() { return this; },
        maybeSingle: async () => ({ data: { display_name: "Sesión de prueba" } }),
        order: async () => ({ data: table === "incidents" ? history : [] }),
      }),
      channel: () => ({ on() { return this; }, subscribe() { return this; } }),
      removeChannel() {},
      rpc: async (name, params) => { window.testRpcCalls.push({ name, params }); return {}; },
    }) };
  });
  await page.goto(`${baseUrl}/admin/`);
  await expect(page.locator("#incident-form")).toBeVisible();
}

for (const width of [390, 1440]) {
  for (const colorScheme of ["light", "dark"]) {
    test(`sugerencia a ${width}px en modo ${colorScheme}`, async ({ browser }, testInfo) => {
      const page = await browser.newPage({ viewport: { width, height: 900 }, colorScheme });
      const statsRequests = [];
      page.on("request", (request) => {
        if (request.url().includes("demoras-sinteticas.json")) statsRequests.push(request.url());
      });
      await openAdmin(page);
      const text = page.locator("#delay-recommendation-text");
      const detail = page.locator("#delay-recommendation-detail");
      const minutes = page.locator("#delay-minutes");
      await expect(text).toHaveText("Recomendación basada en datos sintéticos: 67 minutos");
      await expect(detail).toContainText("🚛 SIM-C01 · Lluvia");
      await expect(page.locator('#target-id option[value="SIM-C08"]')).toHaveText("🚛 SIM-C08");
      await expect(page.locator("#scope-preview li").first()).toContainText("🚛 SIM-C01");
      await page.locator("#alerts-body details summary").click();
      await expect(page.locator("#alerts-body details li")).toContainText(/🚛\s+SIM-C\d{2}/);
      await expect(detail).toContainText("observaciones sintéticas");
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await expect(page.locator("html")).toHaveAttribute("data-theme", colorScheme);
      await page.locator("#delay-recommendation").screenshot({ path: testInfo.outputPath("sugerencia.png") });
      await minutes.fill("95");
      await page.locator("#reason-code").selectOption("FALLA_MECANICA");
      await expect(text).toContainText("68 minutos");
      await page.locator("#target-id").selectOption("SIM-C02");
      await expect(text).toContainText("64 minutos");
      await expect(minutes).toHaveValue("95");
      await page.locator("#apply-delay-recommendation").click();
      await expect(minutes).toHaveValue("64");
      expect(await page.evaluate(() => window.testRpcCalls.length)).toBe(0);
      await page.locator("#incident-state").selectOption("SERVICIO_SUSPENDIDO");
      await expect(page.locator("#delay-recommendation")).toBeHidden();
      expect(statsRequests).toHaveLength(1);
      await page.close();
    });
  }
}

test("filtra por servicio, barrio y vigencia; conserva alta y edición manuales", async ({ page }) => {
  await openAdmin(page);
  const suggestion = page.locator("#delay-recommendation-text");
  const details = page.locator("#delay-recommendation-detail");
  const minutes = page.locator("#delay-minutes");
  await expect(suggestion).toContainText("67 minutos");
  await page.locator("#expires-at").fill("2026-11-23T14:30");
  await page.locator("#expires-at").dispatchEvent("change");
  await expect(details).toContainText(/3[.,\s]?270 observaciones/);
  await page.locator(".optional-scope summary").click();
  await page.locator("#neighborhoods").selectOption("D2-B09");
  await expect(suggestion).toContainText("67 minutos");
  await expect(details).toContainText(/1[.,\s]?579 observaciones/);
  await page.locator("#target-type").selectOption("service");
  await page.locator("#target-id").selectOption("D2-S002");
  await expect(suggestion).toContainText("66 minutos");
  await page.locator("#starts-at").fill("");
  await page.locator("#starts-at").dispatchEvent("change");
  await expect(suggestion).toContainText("Elige un motivo y una vigencia");
  await expect(page.locator("#apply-delay-recommendation")).toBeHidden();
  await page.locator("#next-service-window").click();
  await minutes.fill("79");
  await page.locator("#publish-button").click();
  await expect(page.locator("#form-message")).toHaveText("Alerta publicada.");

  await page.getByRole("button", { name: "Editar", exact: true }).click();
  await expect(minutes).toHaveValue("91");
  await expect(suggestion).toContainText("62 minutos");
  await page.locator("#apply-delay-recommendation").click();
  await expect(minutes).toHaveValue("62");
  await minutes.fill("83");
  await page.locator("#publish-button").click();
  await expect(page.locator("#form-message")).toHaveText("Alerta actualizada.");
  await page.getByRole("button", { name: "Editar", exact: true }).click();
  await page.locator("#apply-delay-recommendation").click();
  await page.locator("#publish-button").click();
  await expect(page.locator("#form-message")).toHaveText("Alerta actualizada.");
  const calls = await page.evaluate(() => window.testRpcCalls);
  expect(calls.map(({ name, params }) => [name, params.p_estimated_delay_minutes])).toEqual([
    ["create_alerta_ruta_incident", 79], ["update_alerta_ruta_incident", 83], ["update_alerta_ruta_incident", 62],
  ]);
  expect(calls[1].params.p_id).toBe("test-incident");
});

test("si falla el agregado, una alerta manual sigue publicándose", async ({ page }) => {
  await openAdmin(page, true);
  await expect(page.locator("#delay-recommendation-text")).toHaveText("La recomendación sintética no está disponible.");
  await expect(page.locator("#apply-delay-recommendation")).toBeHidden();
  await page.locator("#delay-minutes").fill("79");
  await page.locator("#publish-button").click();
  await expect(page.locator("#form-message")).toHaveText("Alerta publicada.");
  const [{ params }] = await page.evaluate(() => window.testRpcCalls);
  expect(params.p_target_id).toBe("SIM-C01");
});
