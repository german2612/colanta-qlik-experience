# Implementación UX/UI — Qlik Studio Colanta v27

**Fecha:** 12 de diciembre de 2026. **Tipo:** implementación directa sobre main, sin modificación de Neon ni cambios del banco de exámenes.

## 1. Línea base y protección

- Commit de la auditoría: `9a6bcf1ac47ae156a20c4e4a77d7d22da7169a61`.
- Respaldo nuevo: `respaldo/pre-ux-ui-remediation-2026-12-12` apunta al commit de línea base.
- Se mantienen los respaldos v20 y v25.2.
- Dos despliegues Vercel asociados al repositorio: `colanta-qlik-experience` y `colanta-qlik-experience-k1eq`.
- El dominio principal continúa redirigiendo al proyecto -k1eq con Neon operativo. No se copiaron ni expusieron secretos.
- No se modificaron funciones backend, modelos Neon, usuarios, historial ni preguntas v14.

## 2. Mejoras ejecutadas

Se introdujo `qlik-ux-v27.css` como capa controlada de normalización visual y se ajustaron `auth-gate.js`, `qlik-guided-v8.js`, `auth-assessment.css`, `qlik-remediation-v26.js`, `qlik-remediation-v26-1.js`, `index.html`. Los componentes nuevos hacen más visible la decisión operativa sin duplicar contenido conceptual.

**Interfaz general:** tipografía y colores secundarios más legibles; mayor jerarquía de QLIK STUDIO; formularios responsivos; menú de cuenta móvil; apartados separados en administración; diálogo con Escape, foco inicial, confinamiento de Tab y retorno al disparador.

**Fundamentos:** selector accesible como grupo con `aria-pressed`, reinicio de scroll al cambiar de fundamento, no al cambiar selección dentro del laboratorio.

**Laboratorios:** 18 escenas nuevas simplificadas; patrones de riesgo/propuesta preservados solo cuando comparan alternativas reales; editor numerado/copiable compartido; contenedor responsive para comparadores.

**Casos más sustanciales:** dependencia de cortes 1.4 corregida; 6.4 ahora presenta la misma hoja en tres dispositivos; 6.6 usa tres indicadores prioritarios, barras de comparación y Set Analysis bajo demanda.

## 3. Matriz de 25 hallazgos

| ID | Prioridad | Estado | Cambio y validación |
|---|---|---|---|
| UX-001 | P1 | Implementado, regresión aprobada | Los 18 talleres v26/v26.1 ya no duplican los tres paneles .q26-explainer; muestran instrucción breve y resultado. |
| UX-002 | P1 | Implementado en CSS; proyección autenticada NV | Tipografía 13–14px en tablas, scripts, opciones y controles, y mejora de indicadores DAR. |
| UX-003 | P1 | Corrección CSS; contraste computado autenticado NV | Se oscurecen textos del login, KPI DAR, resultados y token muted; verificar AA en vistas autenticadas. |
| UX-004 | P1 | Implementado; prueba lector NV | El selector de fundamentos usa grupo de botones y aria-pressed por selección. |
| UX-005 | P1 | Implementado; prueba autenticada NV | Modales con foco inicial, Tab restringido, Escape y restauración del disparador; confirmación ante datos sin guardar. |
| UX-006 | P1 | Implementado CSS; QA responsive autenticado NV | Los comparadores se apilan mediante container queries según ancho efectivo, no ventana. |
| UX-007 | P1 | Implementado; prueba de 18 laboratorios aprobada | Solo se ofrecen modos Riesgos/Propuesta/Comparar cuando aportan comparación; en diagnósticos se muestra resultado directo. |
| UX-008 | P1 | Implementado; móvil autenticado NV | Menú Cuenta conserva Mis resultados, acciones de administración por rol y Salir. |
| UX-009 | P1 | Implementado; prueba de datos aprobada | 6.4 representa una misma hoja con disposición de escritorio, portátil y móvil; los números son consistentes. |
| UX-010 | P1 | Implementado; prueba de 3 estados aprobada | 1.4 distingue Corte A consistente, Corte B mezclado/bloqueado y Corte B validado. |
| UX-011 | P1 | Implementado; prueba de 12 estados aprobada | 6.6 utiliza 3 KPI principales, barras de comparación, presupuesto de apoyo y expresiones Set Analysis desplegables. |
| UX-012 | P2 | Implementado; prueba de editor aprobada | Los ejemplos v26/v26.1 comparten numeración, botón Copiar, estado y presentación. |
| UX-013 | P2 | Pendiente recurso oficial | El SVG GPStrategy continúa envolviendo una imagen raster; no se redibujó ni sustituyó sin vector oficial. |
| UX-014 | P2 | Parcial, refactor diferido | Se incorporó capa de tokens y estilos unificados; no se borraron cascadas históricas sin QA visual autenticado. |
| UX-015 | P2 | Inventariado, sin eliminación | Se preservan 8 CSS históricos no enlazados en index; falta confirmar consumidores externos antes de retirarlos. |
| UX-016 | P2 | Implementado | Se quitó tabulación de tres grupos SVG decorativos del login; la descripción global permanece. |
| UX-017 | P2 | Implementado CSS; móvil autenticado NV | Código en 13px, tablas con wrap descriptivo y scroll de script intencional. |
| UX-018 | P2 | Implementado; Chromium público probado | Login permite scroll cuando hace falta; 7 tamaños de pantalla auditados y tableta de 768px mejorada. |
| UX-019 | P2 | Implementado; prueba lector NV | Botones de modo del curso anuncian aria-pressed; selección visual consistente. |
| UX-020 | P2 | Parcial | v26/v26.1 comparten editor numerado/copiable; editor histórico conserva componente propio para evitar regresiones. |
| UX-021 | P2 | Pendiente infraestructura | No se modificó DATABASE_URL ni se retiró la redirección principal→-k1eq; el dominio operativo está saludable. |
| UX-022 | P2 | Implementado; QA admin autenticado NV | Administración separa Participantes, Evaluaciones y Registrar/importar, con los endpoints existentes. |
| UX-023 | P2 | Implementado CSS; login público probado | QLIK STUDIO recupera jerarquía de marca en tamaños monitor/tableta/móvil. |
| UX-024 | P3 | Implementado CSS; interior autenticado NV | Acordeón documental más compacto sin eliminar enlaces ni detalles nativos. |
| UX-025 | P3 | Implementado; prueba pública con movimiento reducido | Los nodos SVG animados se eliminan al activar reduced-motion y se preserva el diseño estable. |

**NV** significa que falta inspección de la interfaz autenticada o verificación visual manual; no equivale a error ni aprobación.

## 4. Matriz de 19 tareas

| Tarea | Alcance | Estado | Hallazgos |
|---|---|---|---|
| M01 | Duplicación en 18 labs | Aplicado | UX-001 |
| M02 | Semántica fundamentos | Aplicado | UX-004 |
| M03 | Foco modal | Aplicado; requiere navegador autenticado | UX-005 |
| M04 | Comparadores por contenedor | Aplicado | UX-006 |
| M05 | Modos didácticos pertinentes | Aplicado | UX-007 |
| M06 | Acceso resultados móvil | Aplicado; requiere sesión | UX-008 |
| M07 | Maqueta responsive | Aplicado | UX-009 |
| M08 | Cortes A/B coherentes | Aplicado | UX-010 |
| M09 | Comparación temporal jerarquizada | Aplicado | UX-011 |
| M10 | Código y copiar | Aplicado nuevo; editor legado pendiente de convergencia total | UX-012/020 |
| M11 | Tipografía/tabla nueva | Aplicado CSS; pendiente vista autenticada | UX-002/003/017 |
| M12 | KPI DAR | Aplicado CSS; pendiente vista autenticada | UX-002/003 |
| M13 | Exámenes y cuenta | Aplicado CSS; 60 ítems intactos | UX-002/008 |
| M14 | Login bajo zoom/altura | Aplicado; prueba pública 7 resoluciones | UX-018 |
| M15 | SVG decorativo | Aplicado | UX-016 |
| M16 | Consolidación CSS | Parcial; retirada de históricos diferida | UX-014 |
| M17 | Logo vector oficial | Pendiente asset autorizado | UX-013 |
| M18 | Dominio Vercel único | Pendiente DATABASE_URL en proyecto principal | UX-021 |
| M19 | Administración organizada | Aplicado; permisos y sesión NV | UX-022 |

## 5. Cobertura de los 36 fundamentos

**Todos los fundamentos** se conservan en el currículo. El motor de escenarios se cargó y se verificó con las funciones JavaScript sin errores; esta prueba no sustituye una revisión visual dentro de una sesión autenticada.

| ID | Nombre | Estado técnico | Revisión visual de sesión |
|---|---|---|---|
| 1.1 | Capas con propósito | Fundamento heredado conservado; escena/código cargados | NV |
| 1.2 | Marca de agua y cambios tardíos | Laboratorio v26/v26.1 ajustado y renderizado | NV |
| 1.3 | QVD y cargas optimizadas | Fundamento heredado conservado; escena/código cargados | NV |
| 1.4 | Dependencias y consistencia de cortes | Laboratorio v26/v26.1 ajustado y renderizado | NV |
| 1.5 | Incrementalidad con integridad | Fundamento heredado conservado; escena/código cargados | NV |
| 1.6 | Calidad de datos: ventas sin producto en el maestro | Fundamento heredado conservado; escena/código cargados | NV |
| 2.1 | Cómo funciona la asociación | Fundamento heredado conservado; escena/código cargados | NV |
| 2.2 | Familia histórica y vigencias | Laboratorio v26/v26.1 ajustado y renderizado | NV |
| 2.3 | Llaves sintéticas y caminos ambiguos | Fundamento heredado conservado; escena/código cargados | NV |
| 2.4 | Tablas de enlace para múltiples hechos | Laboratorio v26/v26.1 ajustado y renderizado | NV |
| 2.5 | Hechos con distinta granularidad | Fundamento heredado conservado; escena/código cargados | NV |
| 2.6 | Diagnosticar selecciones y valores excluidos | Laboratorio v26/v26.1 ajustado y renderizado | NV |
| 3.1 | Organizar scripts QVS reutilizables | Laboratorio v26/v26.1 ajustado y renderizado | NV |
| 3.2 | Fechas, números y ausencias | Laboratorio v26/v26.1 ajustado y renderizado | NV |
| 3.3 | Elegir JOIN, KEEP, Mapping o IntervalMatch | Laboratorio v26/v26.1 ajustado y renderizado | NV |
| 3.4 | Controles y resultado de recarga | Laboratorio v26/v26.1 ajustado y renderizado | NV |
| 3.5 | Llaves y conversiones | Fundamento heredado conservado; escena/código cargados | NV |
| 3.6 | Preceding LOAD frente a RESIDENT | Laboratorio v26/v26.1 ajustado y renderizado | NV |
| 4.1 | No confundir indicadores de rendimiento | Fundamento heredado conservado; escena/código cargados | NV |
| 4.2 | Condición de cálculo frente a optimización | Laboratorio v26/v26.1 ajustado y renderizado | NV |
| 4.3 | Cardinalidad y estructuras | Fundamento heredado conservado; escena/código cargados | NV |
| 4.4 | Elegir qué datos cargar | Fundamento heredado conservado; escena/código cargados | NV |
| 4.5 | Precalcular o resolver en el objeto | Laboratorio v26/v26.1 ajustado y renderizado | NV |
| 4.6 | Pruebas de rendimiento justas | Fundamento heredado conservado; escena/código cargados | NV |
| 5.1 | Convenciones y estructura de desarrollo | Laboratorio v26/v26.1 ajustado y renderizado | NV |
| 5.2 | Catálogo de indicadores | Fundamento heredado conservado; escena/código cargados | NV |
| 5.3 | Puerta de aceptación DEV · QA · PROD | Laboratorio v26/v26.1 ajustado y renderizado | NV |
| 5.4 | Control de versiones y reversión | Laboratorio v26/v26.1 ajustado y renderizado | NV |
| 5.5 | Seguridad y mantenibilidad | Fundamento heredado conservado; escena/código cargados | NV |
| 5.6 | Frescura, corte y monitoreo | Laboratorio v26/v26.1 ajustado y renderizado | NV |
| 6.1 | Elegir el gráfico según la pregunta | Fundamento heredado conservado; escena/código cargados | NV |
| 6.2 | Comparaciones independientes con estados alternos | Fundamento heredado conservado; escena/código cargados | NV |
| 6.3 | Color por expresión y significado de los indicadores | Fundamento heredado conservado; escena/código cargados | NV |
| 6.4 | Responsive: prioridad de información | Laboratorio v26/v26.1 ajustado y renderizado | NV |
| 6.5 | DAR: navegar según necesidad | Fundamento heredado conservado; escena/código cargados | NV |
| 6.6 | Comparación temporal y decisiones con Set Analysis | Laboratorio v26/v26.1 ajustado y renderizado | NV |

## 6. Verificación funcional y visual

- Prueba automatizada `Regresión UX/UI Qlik Studio`: 8 casos, cubriendo 6 módulos, 36 fundamentos, 18 laboratorios, 12 estados Set Analysis, tres estados de cortes y 60 preguntas; [workflow](https://github.com/german2612/colanta-qlik-experience/actions/workflows/ux-quality.yml).
- Workflow `Verificar Vercel Colanta`: prueba redirección, JS, pantalla pública, conexión y API de Neon; [workflow](https://github.com/german2612/colanta-qlik-experience/actions/workflows/vercel-smoke.yml).
- Prueba Chromium real del **login público en 7 resoluciones** con capturas auténticas: 1920×1080, 1366×768, 1440×900, 1024×768, 768×1024, 390×844 y 360×800. Se comprobó ausencia de overflow horizontal, visibilidad de campos, proporciones y acceso al dominio -k1eq; [workflow](https://github.com/german2612/colanta-qlik-experience/actions/workflows/ux-browser.yml).
- El primer ciclo Chromium detectó ancho limitado en la contraseña a 768px. El login se adaptó a una columna entre 761 y 900px, con prueba de ancho mínimo añadida.
- **No probado por sesión real:** inicio de sesión con contraseña, resultados, administración, 36 fundamentos visualizados en navegador autenticado, proyección física, zoom real y lector de pantalla. Esas pruebas se consideran NV.

## 7. Trabajo pendiente y decisiones deliberadas

1. **Logo GPStrategy:** no hay arte vectorial alternativo oficial entre los archivos disponibles. Preservar imagen autorizada. No inventar una marca.
2. **CSS heredado:** ocho estilos de etapas anteriores siguen en el repositorio sin enlace directo en `index.html`. No se eliminaron; la retirada de reglas `!important` exige comparación visual autenticada para evitar regresiones.
3. **Editor histórico:** el código nuevo usa un editor uniforme, pero se conservó el editor histórico que tiene anotaciones y destacados específicos.
4. **Dominio original:** configurar `DATABASE_URL` con permiso administrativo en Vercel antes de quitar la redirección. No cambiar secretos desde este trabajo.
5. **QA autenticada:** falta una revisión en navegador con usuario autorizado de 36 fundamentos, evaluaciones, resultados, administración, teclado, zoom y responsive.

## 8. Elementos conservados

Se conservan la estructura Detectar → Comprender → Verificar, 6 módulos, 36 fundamentos, 18 casos renovados, 60 preguntas v14, corrección servidor, progreso, resultados históricos, DAR v25.2, estados alternos nativos, navegación general, advertencia de simulación y conexión a Neon.

**Conclusión:** se implementó la mayor parte de la remediación visual y de interacción verificable en código sin romper la publicación; las actividades dependientes de recursos oficiales, infraestructura o navegación autenticada se mantienen registradas expresamente. La revisión de login público con Chromium no debe confundirse con certificación UX completa de toda la plataforma.