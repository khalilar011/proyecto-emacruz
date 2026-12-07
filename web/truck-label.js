"use strict";

function formatTruckCodes(text) {
  return String(text ?? "").replace(/(?:🚛\s+)?\b(SIM-C\d{2})\b/gu, "🚛\u00a0$1");
}
