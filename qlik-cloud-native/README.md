# Integración nativa Qlik Cloud — Qlik Studio Colanta v30.0

## Entorno realmente creado

Se crearon dos aplicaciones **nuevas** en el espacio compartido existente `CAP_COLANTA_BUENAS_PRACTICAS`. No se modificaron `CAP_01_DIAGNOSTICO_TECNICO` ni `CAP_02_MODELO_OPTIMIZADO`.

- [LAB NATIVO 01 — Visualizaciones](https://preventagpstrategy.us.qlikcloud.com/sense/app/8fe6a5cd-7fe0-41fb-83b3-4cde35911413): siete hojas, filtros, KPIs, barras, línea, circular, scatter, combinado y tablas. Carga real **SUCCEEDED**, 96 ventas + 24 presupuestos + dimensión 24 filas.
- [LAB NATIVO 02 — Scripts y Modelo](https://preventagpstrategy.us.qlikcloud.com/sense/app/1c1c8f46-dd6b-46a8-b2fa-4ca6a554c881): dos hojas, controles Mapping, IntervalMatch y versiones. Recarga real **SUCCEEDED**. QA01=200, QA02=3 filas, QA03 costos 48/53 y QA04=410.

Los scripts exactos actualmente almacenados están archivados bajo `scripts/`. Solo contienen datos INLINE, sin conexiones ni fuentes productivas.

## Integración en Colanta

El módulo web `qlik-native-labs-v30.js` conecta **12 fundamentos** a sus hojas y gráficos Qlik. Con OAuth no configurado, la web ofrece enlaces reales a Qlik Cloud; se conserva la simulación interactiva anterior como acceso universal. Cuando se configure el cliente OAuth2 SPA, el mismo componente permitirá mostrar objetos directamente mediante `qlik-embed` (sin entregar tokens del conector a usuarios).

**Pendiente indispensable:** registrar cliente OAuth SPA en la consola administrativa Qlik, autorizar el origen de Vercel y el callback, y asignar permisos de Qlik a las cuentas destinatarias. El conector disponible **no expone crear espacios ni clientes OAuth**; no se ha simulado que estén configurados. Los estados alternos reales `Grupo_A` y `Grupo_B` tampoco se han creado: la hoja 07 está identificada como preparación.

## Límites

- La prueba QA05 con error deliberado no se ejecutó: requiere una app descartable independiente.
- El Qlik Studio usa autenticación Neon, que no otorga permisos Qlik.
- El modelo nativo es un conjunto aislado de capacitación y no contiene datos reales de Colanta.
- El checkpoint GitHub previo a esta integración sigue apuntando a `d3454509284f8dc99501234d8cc121fc77493a64`.

## Verificación

Pruebas de GitHub incluyen regresión de 36 fundamentos, 60 preguntas y validación de catálogo de objetos nativos. Consultar `native-manifest.json` para IDs reproducibles y el estado de autenticación.