"use strict";

const AlertaRutaDelayEstimate = (() => {
  const minimumCount = 30;

  function estimate(byService, services, selectedIds, reason) {
    const ids = new Set(selectedIds);
    const selected = services.filter(({ id }) => ids.has(id));
    if (!reason || !selected.length) return null;

    const truckDays = new Set(selected.map(({ camion, dia_indice }) => `${camion}:${dia_indice}`));
    const trucks = new Set(selected.map(({ camion }) => camion));
    const levels = [
      ["services", selected],
      ["truck-days", services.filter(({ camion, dia_indice }) => truckDays.has(`${camion}:${dia_indice}`))],
      ["trucks", services.filter(({ camion }) => trucks.has(camion))],
      ["reason", services],
    ];

    for (const [level, pool] of levels) {
      let count = 0;
      let sum = 0;
      for (const { id } of pool) {
        const stats = byService[id]?.[reason];
        if (!stats || !Number.isSafeInteger(stats.count) || stats.count < 1 ||
          !Number.isSafeInteger(stats.sumMinutes) || stats.sumMinutes < stats.count ||
          stats.sumMinutes > stats.count * 1440) continue;
        count += stats.count;
        sum += stats.sumMinutes;
      }
      if (count >= minimumCount) return { level, count, minutes: Math.round(sum / count) };
    }
    return null;
  }

  return { estimate };
})();

if (typeof module === "object" && module.exports) module.exports = AlertaRutaDelayEstimate;
