# Qlik Studio Colanta — validación técnica en un tenant Qlik Cloud

**Tenant indicado por su propietario:** https://preventagpstrategy.us.qlikcloud.com/

**Estado:** paquete generado para pruebas; **aún no se ha ejecutado en este tenant**. La URL no otorga sesión ni autorización por sí sola.

## Reglas para un tenant de producción

Este paquete está diseñado para ser ejecutado únicamente en una **aplicación nueva de validación** dentro de un espacio privado de QA. No modifica datos productivos. No crea automatizaciones, no comparte aplicaciones ni publica archivos QVD. Solo utiliza `LOAD INLINE`.

**Suite positiva:** `scripts/00_suite_positiva.qvs` agrupa cuatro casos seguros: validación de totales (QA01), ApplyMap (QA02), IntervalMatch (QA03) y versiones/anulaciones (QA04).

**Suite negativa:** `scripts/05_error_esperado_SOLO_APP_DESCARTABLE.qvs` está intencionalmente diseñada para **fallar** mediante `Exit Error`. Solo se ejecuta en otra app temporal de QA distinta de la suite positiva, para no interferir en las pruebas satisfactorias.

## Resultados esperados

| Caso | Validación |
|---|---|
| QA01 | 2 facturas; venta total 200 |
| QA02 | 3 facturas; una sin producto en el maestro |
| QA03 | 2 facturas; costo 48 en junio y 53 en julio; total 101 |
| QA04 | F01=100, F02=240, F04=70; F03 anulada; total 410 |
| QA05 | Recarga marcada como fallida; mensaje QA05_ERROR_ESPERADO |

## Evidencia requerida por caso

- Identificador de la app aislada y estado de la recarga.
- Línea QAxx_OK del log (o QA05_ERROR_ESPERADO).
- Registros y valores calculados tras cargar.
- Error de sintaxis o diferencia detectada.
- Versión del tenant/fecha y corrección aplicada.

**El paquete no garantiza resultados hasta ejecutar los scripts en Qlik Cloud.** Las pruebas en GitHub comprueban únicamente los archivos, su ausencia de conexiones externas y las condiciones de resultado.

## Límites importantes

No habilitar conexiones al ERP ni cargar usuarios, llaves o tokens. No ejecutar estos scripts en una app existente. Si se solicita autenticación, usar únicamente OAuth o el login oficial del tenant; nunca introducir contraseñas en el chat.

## Documentación Qlik

- https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Scripting/ScriptPrefixes/IntervalMatch.htm
- https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Scripting/ScriptPrefixes/Mapping.htm
- https://help.qlik.com/es-ES/cloud-services/Subsystems/Hub/Content/Sense_Hub/ChartLevelScripting/ControlStatements/exit-error.htm
