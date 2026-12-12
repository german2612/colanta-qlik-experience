# Qlik Studio Colanta — Implementación de auditoría v26.1

Fecha: 2026-12-12.
Origen revisado: v25.2 / 106f1418b483e5c53e908c407d9640caa94c395f.
Respaldo previo: respaldo/antes-auditoria-v25-2-2026-12-12.
Respaldo histórico conservado: respaldo/qlik-studio-colanta-v20-2026-12-12.

## Cambios realizados

### Laboratorios rediseñados integralmente (18)
- Arquitectura 02: watermark, cambios tardíos, corte de modificación.
- Arquitectura 04: fallos de dependencias y política de publicación.
- Modelamiento 02: historización de producto y solapamiento de vigencias.
- Modelamiento 04: tabla de enlace con ventas y devoluciones.
- Modelamiento 06: diagnóstico de valores posibles y excluidos.
- Scripts 01: organización de archivos QVS y Must_Include.
- Scripts 02: conversiones Date#, Timestamp#, Num# y nulos.
- Scripts 03: JOIN, KEEP, Mapping, IntervalMatch.
- Scripts 04: validación, publicación y resultado operativo.
- Scripts 06: preceding LOAD y RESIDENT con ordenación.
- Rendimiento 02: condición de cálculo frente a optimización.
- Rendimiento 05: precálculo y compromisos de recarga/memoria/semántica.
- Estándares 01: convenciones técnicas.
- Estándares 03: puerta de aceptación DEV → QA → PROD.
- Estándares 04: versionamiento, evidencias y reversión.
- Estándares 06: monitoreo y frescura.
- Visualización 04: priorización en escritorio, portátil y móvil.
- Visualización 06: Set Analysis y comparación temporal por centro.

### Fundamentos conservados y ajustados
- Arquitectura 01, 03, 05, 06: capas, modo QVD, incrementalidad e integridad.
- Modelamiento 01, 03, 05: asociaciones, claves sintéticas y presupuestos por grano.
- Scripts 05: claves Hash128/AutoNumberHash128.
- Rendimiento 01, 03, 04, 06: métricas, cardinalidad, alcance y benchmark.
- Estándares 02, 05: catálogo de métricas y seguridad.
- Visualización 01, 02, 03, 05: gráfico adecuado, estados alternos, color por expresión y DAR v25.2.
En el primer commit v26 se ajustó la redacción y criterio de 19 fundamentos, además de conservar y mejorar los ejemplos anteriores.

### Evaluaciones
- Se conserva un banco de 60 preguntas distribuidas 10 por módulo.
- Se creó lib/assessment-bank-v14.js, manteniendo lib/assessment-bank-v13.js para trazabilidad.
- 7 preguntas modificadas: m1q09, m2q06, m3q06, m4q10, m5q06, m6q03, m6q08.
- La UI y el servidor utilizan versión v14 y calificación del lado del servidor.
- El resumen de intentos filtra v14; los intentos v13 persisten sin modificación en la base.

## Validaciones efectuadas
- Análisis estático de sintaxis de ambas capas JavaScript v26 / v26.1.
- Simulación de renderizado de las 8 experiencias v26 en los tres modos y opciones extremas.
- Simulación de renderizado de las 10 experiencias v26.1 en los tres modos y todas las opciones.
- Inspección del banco v14: seis grupos de diez, 60 ID únicos y cuatro opciones por pregunta.
- Revisión de la secuencia de carga para preservar los módulos originales y el wrapper DAR v25.2.
- Verificación de que no se requieren cambios de esquema ni mutaciones de Neon.

## Limitaciones pendientes
- Los laboratorios visuales son simulaciones en JavaScript, no se ejecutan en Qlik Sense.
- Los ejemplos QVS, las expresiones Set Analysis y Section Access deben probarse en Qlik Cloud o Windows para certificación técnica.
- No se verificaron sesiones reales de administrador y participante ni se ejercitaron endpoints de evaluación con Neon.
- No se comprobó aún mediante una sesión de Vercel vinculada el despliegue de producción ni la experiencia visual autenticada.
- Deben realizarse pruebas visuales de proyector, portátil, móvil, teclado y accesibilidad antes de declarar aceptación final.

La versión es una remediación de código y contenido, no una certificación de ejecución de Qlik ni aprobación de producción.
