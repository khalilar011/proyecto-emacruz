# Revisión de limpieza visual de Alerta Ruta

- **Fecha** 30/11/2026, America/La_Paz.
- **Dictamen de alerta-ruta-jira** **BLOQUEADO**.
- **Versión** Diff local sobre `84f06d6efb7326a5ef4bfe2bfe2082a95470eb64`, con SHA-256 `8cdf7f5f2012de5b176b10796ac64311d703ee1ddb29a475c255fe5bfd81d67c` mediante `git diff --binary -- tests web | sha256sum`. El índice está vacío y este dictamen documenta los seis archivos del diff.

Se consultaron las historias vigentes en Jira. SCRUM-40 pertenece a Fase 4 de CRISP-DM y conserva evidencia de Evaluación y Despliegue. El vecino consulta el catálogo derivado del Excel y las incidencias del prototipo. El administrador autorizado gestiona incidencias y consulta el análisis. SCRUM-43 pertenece a Fase 6 y permite al visitante observar y controlar el recorrido ilustrativo de SIM-C01 con el catálogo JSON. [SCRUM-40](https://misabelbr.atlassian.net/browse/SCRUM-40) · [SCRUM-43](https://misabelbr.atlassian.net/browse/SCRUM-43)

La solicitud autoriza retirar la tarjeta redundante de Cobertura, la sección informativa con sus enlaces y la franja amarilla del simulador. La UV se conserva en el encabezado. La aclaración sobre GPS se integra en el encabezado del simulador y la identificación de incidencias queda como texto breve. Las dos capturas anunciadas no se recibieron y se usaron los elementos identificados por texto.

| Historia y criterio | Artefacto y comprobación | Resultado | Estado |
| --- | --- | --- | --- |
| SCRUM-40 CV1 | `web/index.html`, `web/app.js`, `web/styles.css`. Inspección del diff, regresión visual y Chromium. | Búsqueda de Chacarrilla, UV 41, 4 servicios, camiones, 3 estados y colores, 3 mapas y zoom 75–300 %. Teclado y temas a 390/1440 px. Se retiran Cobertura duplicada, la sección y sus enlaces según la solicitud. | cumple en la comprobación local |
| SCRUM-40 CV2 | `supabase/functions/_shared/mining-engine.mjs`, `tests/test_mining_engine.mjs`. | El millón, la semilla, el intervalo y las invariantes pasan localmente. Sin actualización remota ni comparación nueva de incidencias. | bloqueado para verificación remota |
| SCRUM-40 CV3 | `scripts/benchmark_mining.mjs`, `supabase/functions/mining-analysis/index.ts`. | 1.000.000 registros y transacciones, 2.985 perfiles, 44 reglas, 1.641 ms y 101,96 MiB de RSS. Falta constatar la respuesta y fila privada persistida. | bloqueado |
| SCRUM-40 CV4 | `tests/test_mining_engine.mjs`. | Pasan equivalencia ponderada, respaldo y fórmulas de soporte, confianza y lift. | cumple |
| SCRUM-40 CV5 | `tests/test_mining_engine.mjs`, `web/admin/mineria/index.html`. | Pasan invariantes locales y regresión de historial. Los siete canvas están presentes y no aparecen en el diff. | cumple |
| SCRUM-40 CV6 | `web/admin/mineria/index.html`, `mining.js`, `tests/test_mining_integration.mjs`. | El rótulo sintético literal aparece al entrar en demo y al volver desde historial en Chromium. Se conservan las notas sobre tasas. | cumple |
| SCRUM-40 CV7 | `web/admin/index.html`, `web/admin/mineria/index.html`, `tests/test_mining_integration.mjs`. | Ruta local y terminología verificadas. | cumple |
| SCRUM-40 CV8 | `web/admin/mineria/mining-view.js`, `tests/test_mining_frontend.js`. | Pasan pruebas locales de fechas, ejecución y zona horaria. Falta contrastar los campos con una fila privada remota. | bloqueado |
| SCRUM-40 CV9 | `web/index.html`, `web/app.js`, `web/simulacion/index.html`, `tests/test_visual_regression.js`. | Textos editados verificados, marca y estados conservados. Los rótulos de gráficas quedan fuera del cambio visual. | cumple en el alcance del cambio |
| SCRUM-40 CV10 | Suites del README, `git diff`, `supabase/`, `.github/workflows/`. | Pruebas locales y validadores pasan. Administración y análisis se ejercitaron con sesión controlada. Faltan verificación administrativa y RLS remotas, función y cron. | bloqueado |
| SCRUM-40 CV11 | Este dictamen y estado de Git. | Matriz y huella guardadas. La evidencia pendiente impide aprobar la versión. | bloqueado |
| SCRUM-43 CV1 | `web/index.html`, `web/simulacion/index.html`, `tests/test_route_simulation.js`. | Enlace de escritorio, catálogo, orden y ventanas sabatinas verificados. | cumple |
| SCRUM-43 CV2 | `web/simulacion/index.html`, prueba de navegador. | Ambos textos exigidos visibles. La advertencia GPS se lee debajo del título, sin franja. | cumple |
| SCRUM-43 CV3 | `tests/test_route_simulation.js`, `tests/test_route_simulation_browser.spec.js`. | Estados, avance y posición intermedia del camión pasan. | cumple |
| SCRUM-43 CV4 | Mismas pruebas de simulación. | Inicio, pausa, reanudación, velocidad y reinicio pasan. | cumple |
| SCRUM-43 CV5 | `web/simulacion/simulacion.js`, `tests/test_route_simulation.js`. | Semilla, reproducibilidad y rangos pasan. | cumple |
| SCRUM-43 CV6 | Mismas pruebas de simulación. | 149 = 61 + 77 + 11 minutos, tres paradas, final 10:29. | cumple |
| SCRUM-43 CV7 | `web/simulacion/simulacion.css`, prueba de navegador. | 390/1440 px en claro/oscuro, inicio por teclado y sin desbordamiento horizontal. El código para movimiento reducido queda intacto. | cumple |
| SCRUM-43 CV8 | `README.md`, validadores, suites y este dictamen. | Regresión local pasa. La publicación y verificación de GitHub Pages quedan pendientes del dictamen conjunto. | bloqueado |

## Evidencia local

- `python -m unittest discover -s tests -p 'test_*.py' -v` dio 12/12. Pasaron los cuatro validadores con `--check`, `python scripts/manage_alerts.py validar`, las ocho suites Node, el benchmark y la comprobación de sintaxis.
- Playwright 1.56.1 ejecutó `tests/test_route_simulation_browser.spec.js` sobre `python -m http.server 8910 --bind 127.0.0.1 --directory web` con `ALERTA_RUTA_URL=http://127.0.0.1:8910`. Resultado 5/5.
- `node /tmp/alerta-ruta-visual.cjs` verificó las cuatro combinaciones de ancho y tema. Simuló las respuestas de incidencias y la sesión administrativa y comprobó el cambio demo → historial → demo. Capturas locales en `/tmp/alerta-ruta-*.png`.
- `git diff --check` y `git diff --cached --check` pasan. El diff afecta cinco archivos de presentación y una prueba. Los pies de página, colores de estado, permisos, fuentes, horarios, alertas, Admin, Análisis, Apriori, lógica de Simulación y automatizaciones quedan fuera del diff. No hay datos locales, credenciales ni documentos institucionales en el cambio.

La corrección pendiente es obtener evidencia remota autorizada de los criterios de SCRUM-40 que la inspección local no cubre y repetir la revisión sobre la versión exacta. Se conserva el estado de las historias y el diff queda local hasta un dictamen APROBADO.
