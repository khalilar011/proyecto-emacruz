# Dictamen previo a publicación de SCRUM-44

**Dictamen técnico: APROBADO.** Historia verificada en Jira el 30/11/2026 (America/La_Paz), bajo SCRUM-32, Fase 6 de CRISP-DM. La relación con SCRUM-40 consta en Jira. El alcance vigente es la presentación y su regresión local; la verificación de GitHub Pages ocurre tras publicar. [SCRUM-44](https://misabelbr.atlassian.net/browse/SCRUM-44)

**Versión revisada.** Base `84f06d6efb7326a5ef4bfe2bfe2082a95470eb64`, confirmada también en `origin/main`. El diff de `tests/ web/` conserva la huella SHA-256 `8cdf7f5f2012de5b176b10796ac64311d703ee1ddb29a475c255fe5bfd81d67c`. El árbol incluye los seis archivos de ese diff y los dos dictámenes. El [dictamen previo](SCRUM-40-SCRUM-43-limpieza-visual-2026-11-30.md) documenta la revisión anterior con su alcance original y la evidencia local reutilizada.

| Criterio | Artefacto y comprobación | Resultado | Estado |
| --- | --- | --- | --- |
| 1. Consulta | `web/index.html`, `web/app.js`, `/tmp/alerta-ruta-visual.cjs` | Chacarrilla muestra UV 41 y cuatro servicios, tres estados con colores distintos y tres mapas con zoom de 75 a 300 %. | cumple |
| 2. Limpieza | Diff, DOM, `tests/test_visual_regression.js` y comparación literal de ambos pies | Se retiraron la tarjeta redundante, la sección y sus enlaces y la franja en simulación. Aclaración GPS y etiqueta breve visibles. Ambos pies coinciden con la base. | cumple |
| 3. Paneles | `web/admin/index.html`, `web/admin/mineria/index.html`, `tests/test_mining_integration.mjs`, Chromium con sesión simulada | Formulario administrativo presente. El aviso sintético aparece al entrar en demo y al volver desde historial. Siete canvas y ausencia de avisos generales. | cumple |
| 4. Presentación y simulación | `tests/test_route_simulation_browser.spec.js`, `/tmp/alerta-ruta-visual.cjs` y capturas de la revisión previa | Cuatro rutas a 390/1440 px en claro y oscuro sin desbordamiento. Cinco pruebas Playwright aprobadas. Los controles funcionan y la corrida termina a las 10:29 con tres paradas. | cumple |
| 5. Integridad | `git diff --check`, diff contra la base, `git status`, pruebas visual y de integración, inspección de líneas añadidas | Solo se modifican presentación, prueba visual y trazabilidad. Sin cambios en datos, backend, permisos, administración, Apriori, gráficas, motor de simulación o automatizaciones. Sin credenciales, datos locales ni documentos institucionales en el diff. | cumple |

La autorización para publicar la limpieza está en la solicitud del responsable y es independiente de este dictamen. La publicación no implica cambiar el estado de SCRUM-40 ni de SCRUM-43. El commit se publica solo si la revisión del índice confirma esta versión exacta.
