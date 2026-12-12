# Qlik Studio Colanta v29.0 — Implementación y verificación de remediación transversal

**Fecha:** 12 de diciembre de 2026. **Rama:** `main`.

## 1. Estado y protección

- **Commit auditado original:** `cf945ba468bdf93d5ec69ac886d4abf52aec85a9`.
- **Backup realizado antes de editar:** `respaldo/pre-remediacion-integral-v29-2026-12-12`.
- **Último commit de implementación al crear este informe:** `dd781339ab1a719ee8292c3be6ee56fe2b0dfdfc`.
- **Dominio habitual:** https://colanta-qlik-experience.vercel.app/ (redirige desde el frontend al proyecto operativo).
- **Dominio operativo Neon:** https://colanta-qlik-experience-k1eq.vercel.app/.
- No se modificaron secretos, tablas de Neon, usuarios ni registros de evaluaciones.

## 2. Alcance técnico

Se implementaron los controles del QVD en secuencia, la parametrización DEV/QA/PROD, validaciones con Exit Error en Qlik Cloud, seis ejemplos de interpretación, IntervalMatch con costo y comprobaciones, limpieza de tablas RESIDENT, un ejemplo de incremental deduplicado, medidas por estado alterno y una guía responsive nativa.

Se ajustaron la tipografía, el despliegue progresivo de código, la altura del DAR en móvil y la introducción única de los límites de la simulación.

**Límite de verificación:** el navegador comprueba la presencia, coherencia estructural y cambios de estado de los laboratorios; no ejecuta Qlik Engine. Los ejemplos declarados como pendientes de validación Qlik no deben considerarse certificados para producción.

## 3. Matriz de 16 hallazgos

| ID | Prioridad | Fundamento | Problema y causa | Corrección concreta | Archivos | Evidencia / prueba | Estado |
|---|---|---|---|---|---|---|---|
| CT-01 | P1 | 3.1 | QVS controles insuficientes y STORE no condicionado. TRACE sin bloqueo | Se conectan control de duplicados, filas y totales a vControlOK; STORE solo tras condición y Exit Error | qlik-remediation-v26.js | Prueba v29 QVS + navegador | IMPLEMENTADO · PENDIENTE QLIK |
| CT-02 | P1 | 3.4 | Evitar STORE no garantizaba fallo operativo. Comentario no ejecutado | Tres casos reproducibles de facturas y control condicional con Exit Error; diferencia Cloud/Windows documentada | qlik-remediation-v26-1.js | Prueba v29 de tres escenarios | IMPLEMENTADO · PENDIENTE QLIK |
| CT-03 | P1 | 3.2 | Expresión Num#(...) incompleta. Placeholder copiable | Seis escenarios con expresiones completas Date#, Timestamp#, Num#, vacío, nulo e inválido | qlik-remediation-v26-1.js | Prueba v29 de seis conversiones | IMPLEMENTADO · PENDIENTE QLIK |
| CT-04 | P2 | 3.1 | Variables QVS sin uso real. Conexión y ruta fijas QA | Conexión ERP y ruta QVD parametrizadas por vAmbiente y definidas antes del uso | qlik-remediation-v26.js | Prueba v29 de expansión y STORE | IMPLEMENTADO · PENDIENTE QLIK |
| CT-05 | P2 | 3.3 | IntervalMatch no completaba costo y validación en el taller. Código cortado tras asociación | Puente temporal, unión de costo, recuentos de solapes, huecos y conservación de filas; código heredado sincronizado | qlik-remediation-v26.js; qlik-guided-v8.js | Prueba v29 de script y tabla de casos | IMPLEMENTADO · PENDIENTE QLIK |
| CT-06 | P2 | 3.6 | Tabla intermedia al ordenar sin limpieza. DROP incompleto | ORDER BY con RESIDENT y DROP TABLE Movimientos; código secundario desplegable | qlik-remediation-v26.js; qlik-ux-v27.css | Prueba v29 de limpieza y despliegue | IMPLEMENTADO · PENDIENTE QLIK |
| CT-07 | P2 | 6.4 | Responsive solo representado en maqueta. Sin pasos de Qlik nativo | Guía con Sheet size Responsive, Grid spacing, Small screen layout y enlace oficial | qlik-remediation-v26-1.js | Prueba v29 de tres vistas y guía | IMPLEMENTADO · VERIFICADO EN WEB |
| CT-08 | P2 | 1.5 | Incremental no elegía última versión entre novedades. Consolidación incompleta | Orden por modificación, deduplicación por clave, actualización de anulaciones, verificación y corte solo tras publicación | qlik-guided-v8.js | Prueba v29 de lectura de script | IMPLEMENTADO · PENDIENTE QLIK |
| CT-09 | P2 | 6.2 | Medida heredada usaba únicamente estado global $. Script de ejemplo desalineado del taller | Medidas Grupo_A y Grupo_B explícitas y selección global como contraejemplo | qlik-guided-v8.js | Prueba v29 de estados y contenido | IMPLEMENTADO · PENDIENTE QLIK |
| CT-10 | P2 | 5.5 | Referencias generales predominaban sobre Section Access. Orden de recomendación genérico | Prioridad para documentación Section Access, seguridad y Section en el fundamento | qlik-guided-v8.js | Prueba v29 de orden documental | IMPLEMENTADO · VERIFICADO EN CÓDIGO |
| UX-01 | P2 | Transversal | Controles tipográficamente pequeños. Cascadas de estilos heredadas | Se normalizan botones de laboratorio, Copiar código y acciones en 13px con áreas táctiles mejoradas | qlik-ux-v27.css | Auditoría Chromium 7 resoluciones | IMPLEMENTADO · VALIDACIÓN VISUAL EN CURSO |
| UX-02 | P2 | 3.6, 4.5, 6.5 | Contenido muy alto en pantallas pequeñas. Bloques técnicos abiertos simultáneamente | Código bajo detalles progresivos; hoja DAR sobrecargada desplegable en móvil | qlik-remediation-v26.js; qlik-dar-v25.js; qlik-ux-v27.css | Pruebas v29 y Chromium | IMPLEMENTADO · VALIDACIÓN VISUAL EN CURSO |
| UX-03 | P2 | Inicio | Faltaba explicación única de simulaciones. Se retiraron etiquetas repetidas | Nota discreta en visión general, sin repetir aviso bajo cada gráfico | qlik-guided-v8.js; qlik-ux-v27.css | Prueba v29 de presencia | IMPLEMENTADO · VERIFICADO EN CÓDIGO |
| UX-04 | P2 | Documentación | Recursos poco pertinentes al tema elegido. Primeros enlaces ordenados genéricamente | Tres recomendaciones enfocadas y catálogo secundario; seguridad priorizada en 5.5 | qlik-guided-v8.js | Prueba v29 de priorización | IMPLEMENTADO · VERIFICADO EN CÓDIGO |
| UX-05 | P3 | Transversal | Cascadas CSS históricas duplicadas. Múltiples capas acumuladas | Unificación visible de botones, paneles y notas; sin eliminar estilos heredados que puedan ser dependencias | qlik-ux-v27.css | Visual 7 resoluciones; refactor de origen pendiente | PARCIAL |
| EV-01 | P3 | 6 exámenes | Revisión integral de distractores y respuestas. Sesenta ítems sin validación en Qlik | Se preservan las 60 preguntas y 4 opciones; regresión verifica IDs y respuestas válidas; no se modificaron respuestas históricas | lib/assessment-bank-v14.js (sin editar); tests/qlik-v29.test.cjs | Pruebas v29 + regresión anterior | PARCIAL · VALIDACIÓN SEMÁNTICA MANUAL PENDIENTE |

## 4. Matriz individual de los 36 fundamentos

**Interpretación del estado:** `Web` indica que el laboratorio se incluye en el recorrido visual automatizado. Los temas Qlik que aparecen como `Qlik pendiente` requieren ejecución en el motor real para certificar sus scripts.

| Fundamento | Nombre | Cambio identificado | Estado técnico | Pedagógico | Visual / usabilidad | Interacciones verificadas |
|---|---|---|---|---|---|---|
| 1.1 | Capas con propósito | Conservado | Revisión de código | Conservado o ajustado | Chromium: recorrido programado | Opciones principales; revisar estados y accesibilidad real |
| 1.2 | Marca de agua y cambios tardíos | Conservado | Revisión de código | Conservado o ajustado | Chromium: recorrido programado | Opciones principales; revisar estados y accesibilidad real |
| 1.3 | QVD y cargas optimizadas | Conservado | Revisión de código | Conservado o ajustado | Chromium: recorrido programado | Opciones principales; revisar estados y accesibilidad real |
| 1.4 | Dependencias y consistencia de cortes | Conservado | Revisión de código | Conservado o ajustado | Chromium: recorrido programado | Opciones principales; revisar estados y accesibilidad real |
| 1.5 | Incrementalidad con integridad | CT-08 | Qlik pendiente | Conservado o ajustado | Chromium: recorrido programado | Opciones principales; revisar estados y accesibilidad real |
| 1.6 | Calidad de datos: ventas sin producto en el maestro | Conservado | Revisión de código | Conservado o ajustado | Chromium: recorrido programado | Opciones principales; revisar estados y accesibilidad real |
| 2.1 | Cómo funciona la asociación | Conservado | Revisión de código | Conservado o ajustado | Chromium: recorrido programado | Opciones principales; revisar estados y accesibilidad real |
| 2.2 | Familia histórica y vigencias | Conservado | Revisión de código | Conservado o ajustado | Chromium: recorrido programado | Opciones principales; revisar estados y accesibilidad real |
| 2.3 | Llaves sintéticas y caminos ambiguos | Conservado | Revisión de código | Conservado o ajustado | Chromium: recorrido programado | Opciones principales; revisar estados y accesibilidad real |
| 2.4 | Tablas de enlace para múltiples hechos | Conservado | Revisión de código | Conservado o ajustado | Chromium: recorrido programado | Opciones principales; revisar estados y accesibilidad real |
| 2.5 | Hechos con distinta granularidad | Corrección adicional: ejemplo de grano sin puntos suspensivos | Qlik pendiente | Conservado o ajustado | Chromium: recorrido programado | Opciones principales; revisar estados y accesibilidad real |
| 2.6 | Diagnosticar selecciones y valores excluidos | Conservado | Revisión de código | Conservado o ajustado | Chromium: recorrido programado | Opciones principales; revisar estados y accesibilidad real |
| 3.1 | Organizar scripts QVS reutilizables | CT-01 / CT-04 | Qlik pendiente | Conservado o ajustado | Chromium: recorrido programado | Opciones principales; revisar estados y accesibilidad real |
| 3.2 | Fechas, números y ausencias | CT-03 | Qlik pendiente | Conservado o ajustado | Chromium: recorrido programado | Opciones principales; revisar estados y accesibilidad real |
| 3.3 | Elegir JOIN, KEEP, Mapping o IntervalMatch | CT-05 | Qlik pendiente | Conservado o ajustado | Chromium: recorrido programado | Opciones principales; revisar estados y accesibilidad real |
| 3.4 | Controles y resultado de recarga | CT-02 | Qlik pendiente | Conservado o ajustado | Chromium: recorrido programado | Opciones principales; revisar estados y accesibilidad real |
| 3.5 | Llaves y conversiones | Conservado | Revisión de código | Conservado o ajustado | Chromium: recorrido programado | Opciones principales; revisar estados y accesibilidad real |
| 3.6 | Preceding LOAD frente a RESIDENT | CT-06 / UX-02 | Qlik pendiente | Conservado o ajustado | Chromium: recorrido programado | Opciones principales; revisar estados y accesibilidad real |
| 4.1 | No confundir indicadores de rendimiento | Conservado | Revisión de código | Conservado o ajustado | Chromium: recorrido programado | Opciones principales; revisar estados y accesibilidad real |
| 4.2 | Condición de cálculo frente a optimización | Conservado | Revisión de código | Conservado o ajustado | Chromium: recorrido programado | Opciones principales; revisar estados y accesibilidad real |
| 4.3 | Cardinalidad y estructuras | Conservado | Revisión de código | Conservado o ajustado | Chromium: recorrido programado | Opciones principales; revisar estados y accesibilidad real |
| 4.4 | Elegir qué datos cargar | Conservado | Revisión de código | Conservado o ajustado | Chromium: recorrido programado | Opciones principales; revisar estados y accesibilidad real |
| 4.5 | Precalcular o resolver en el objeto | UX-02 | Revisión de código | Conservado o ajustado | Chromium: recorrido programado | Opciones principales; revisar estados y accesibilidad real |
| 4.6 | Pruebas de rendimiento justas | Conservado | Revisión de código | Conservado o ajustado | Chromium: recorrido programado | Opciones principales; revisar estados y accesibilidad real |
| 5.1 | Convenciones y estructura de desarrollo | Conservado | Revisión de código | Conservado o ajustado | Chromium: recorrido programado | Opciones principales; revisar estados y accesibilidad real |
| 5.2 | Catálogo de indicadores | Conservado | Revisión de código | Conservado o ajustado | Chromium: recorrido programado | Opciones principales; revisar estados y accesibilidad real |
| 5.3 | Puerta de aceptación DEV · QA · PROD | Conservado | Revisión de código | Conservado o ajustado | Chromium: recorrido programado | Opciones principales; revisar estados y accesibilidad real |
| 5.4 | Control de versiones y reversión | Conservado | Revisión de código | Conservado o ajustado | Chromium: recorrido programado | Opciones principales; revisar estados y accesibilidad real |
| 5.5 | Seguridad y mantenibilidad | CT-10 | Revisión de código | Conservado o ajustado | Chromium: recorrido programado | Opciones principales; revisar estados y accesibilidad real |
| 5.6 | Frescura, corte y monitoreo | Conservado | Revisión de código | Conservado o ajustado | Chromium: recorrido programado | Opciones principales; revisar estados y accesibilidad real |
| 6.1 | Elegir el gráfico según la pregunta | Conservado | Revisión de código | Conservado o ajustado | Chromium: recorrido programado | Opciones principales; revisar estados y accesibilidad real |
| 6.2 | Comparaciones independientes con estados alternos | CT-09 | Qlik pendiente | Conservado o ajustado | Chromium: recorrido programado | Opciones principales; revisar estados y accesibilidad real |
| 6.3 | Color por expresión y significado de los indicadores | Conservado | Revisión de código | Conservado o ajustado | Chromium: recorrido programado | Opciones principales; revisar estados y accesibilidad real |
| 6.4 | Responsive: prioridad de información | CT-07 | Revisión de código | Conservado o ajustado | Chromium: recorrido programado | Opciones principales; revisar estados y accesibilidad real |
| 6.5 | DAR: navegar según necesidad | UX-02 | Revisión de código | Conservado o ajustado | Chromium: recorrido programado | Opciones principales; revisar estados y accesibilidad real |
| 6.6 | Comparación temporal y decisiones con Set Analysis | Conservado | Revisión de código | Conservado o ajustado | Chromium: recorrido programado | Opciones principales; revisar estados y accesibilidad real |

## 5. Pruebas y evidencias

- Pruebas unitarias y de regresión: https://github.com/german2612/colanta-qlik-experience/actions/workflows/ux-quality.yml
- Navegación de 36 fundamentos: https://github.com/german2612/colanta-qlik-experience/actions/workflows/ux-36-browser.yml
- Auditoría 252 vistas y 7 tamaños: https://github.com/german2612/colanta-qlik-experience/actions/workflows/audit-cross-cutting-36.yml
- Publicación, API y conexión Neon: https://github.com/german2612/colanta-qlik-experience/actions/workflows/vercel-smoke.yml
- La ejecución en Qlik Cloud y Qlik Sense on Windows no está disponible desde este repositorio; los scripts se verificaron como contenido, no como recargas reales.
- Se preservó el banco v14 de 60 preguntas; no se ajustaron respuestas simplemente para distribuir alternativas.

## Hallazgos adicionales cerrados

- **2.4 – Móvil 360 px:** se sustituyó el código de enlace conceptual por un script Qlik de 25 líneas con tablas temporales y clave Hash128; se presenta bajo demanda para reducir la altura del laboratorio.
- **1.3 – Rendimiento QVD:** se retiraron los tiempos de 88 y 57 segundos que se mostraban sin un benchmark real. La decisión requiere leer el log de carga, verificar optimización y medir comparativamente.
- **2.5 – Granularidad:** se sustituyó un esquema con puntos suspensivos por un script completo que separa hechos y comparte una clave Hash128; no se presenta como código vacío listo para copiar.

## 6. Fuentes oficiales contrastadas

- Exit Error Qlik Cloud: https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Scripting/ScriptControlStatements/exit%20error.htm
- Must_Include y scripts QVS: https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Scripting/SystemVariables/Include.htm
- IntervalMatch avanzado: https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/LoadData/matching-intervals-to-discrete-data.htm
- Responsive / Small screen layout: https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Sheets/changing-sheet-layout.htm
- Section Access: https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Scripting/Security/manage-security-with-section-access.htm

## 7. Limitaciones y tareas que no deben darse por cerradas

1. **Motor Qlik real:** es necesario probar los scripts en un Qlik Cloud o Qlik Sense on Windows autorizado, incluyendo permisos de carpetas, versión y tipos del ERP.
2. **Qlik Sense Windows:** Exit Error se validó en Qlik Cloud; la estrategia de error/rechazo debe adaptarse a la edición Windows instalada.
3. **Incrementalidad en producción:** deben definirse persistencia de watermark, desempate de versiones, cancelaciones, transacciones y conciliación con las características reales del ERP.
4. **CSS histórico:** la normalización visible se implementó sin eliminar hojas antiguas; la refactorización total permanece diferida para evitar regresión.
5. **Evaluación pedagógica:** las 60 preguntas permanecen intactas. Una prueba humana individual de distractores con Qlik real sigue pendiente.
6. **Aprobación autenticada real:** el navegador de QA utiliza sesión simulada de solo lectura. No equivale a probar credenciales reales, administrador ni pruebas sobre un proyector físico.
7. **Infraestructura:** la URL principal redirige a -k1eq porque el proyecto principal todavía carece de DATABASE_URL; este trabajo no expone ni cambia secretos.

## 8. Criterio de salida

El estado `IMPLEMENTADO · PENDIENTE QLIK` representa trabajo entregado en la aplicación, pero no certifica ejecución de script. Un hallazgo solamente se dará por verificado de punta a punta cuando exista evidencia de los pasos restantes. El despliegue público de Vercel y la continuidad de Neon se confirman mediante su workflow.