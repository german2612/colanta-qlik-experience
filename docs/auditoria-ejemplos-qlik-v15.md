# Auditoría crítica de ejemplos técnicos — Qlik Studio · Colanta v15

**Fecha:** 11 de diciembre de 2026. **Público:** desarrolladores y analistas con nivel intermedio-alto en Qlik Sense.

## Alcance y criterio

Se revisaron **36 fundamentos** distribuidos en 6 módulos (y sus comparaciones antes/después), incluyendo los **6 casos técnicos detallados**. Se examinaron sintaxis esperada, contexto empresarial, granularidad, integridad de datos, disponibilidad de pruebas, carga optimizada, semántica y pertinencia para los participantes.

Se modificaron **28 ejemplos** (27 fundamentos secundarios y un caso avanzado de incrementalidad) y se conservaron **8** (5 casos avanzados y 3 fundamentos secundarios). No se cambió el currículo ni el proceso de evaluación.

La revisión es **estática, de diseño y referencias oficiales**. No se ejecutaron scripts dentro del motor Qlik ni se conectaron sistemas ERP o datos de Colanta. Los fragmentos que hacen referencia a rutas `lib://`, campos y conexiones son didácticos y deben adaptarse y validarse en un tenant real antes de usarse en producción.

## Hallazgos transversales

1. Muchos ejemplos estaban representados por comentarios o bocetos en vez de casos auditablemente relacionados con el comportamiento de Qlik.
2. Algunos ejemplos mezclaban **expresiones de gráficos** y **diseños UX** bajo el título «Qlik Script», lo que generaba una expectativa equivocada.
3. La carga incremental avanzada omitía consolidar la última versión y podía producir registros duplicados, en contradicción con el resultado esperado.
4. Faltaban controles de cortes de extracción, huérfanos, claves duplicadas, tiempo de carga y criterios claros de publicación.
5. Se necesitaba precisar las condiciones de uso de `Section Access` en Qlik Cloud frente a Qlik Sense Windows y explicar los supuestos de cada fragmento.

## Matriz de auditoría — 36 fundamentos

### Módulo 1. Arquitectura y organización de datos

| # | Fundamento | Decisión | Hallazgo o motivo |
|---:|---|---|---|
| 1 | Capas con propósito | Conservado | Caso de tres tareas ERP → QVD → consumo ya adecuado: tiene script de extracción, transformación, control y consumo. Se conserva. |
| 2 | Inventario de fuentes y reglas de actualización | **Mejorado** | Inventario pasó de anotaciones sin fuente a una carga reproducible con corte, clave técnica y controles. |
| 3 | QVD y cargas optimizadas | Conservado | El patrón de lectura QVD directa y transformación RESIDENT ejemplifica correctamente el límite del modo optimizado. |
| 4 | Recarga en cadena y recuperación | **Mejorado** | El texto sobre orquestación no mostraba qué validación ejecuta Qlik ni el límite con el scheduler. |
| 5 | Incrementalidad con integridad | **Mejorado** | Se sustituyó el listado de pasos por una consolidación de altas, cambios y anulaciones con datos reproducibles. |
| 6 | Calidad de origen y trazabilidad | **Mejorado** | El caso de huérfanos ahora conserva registros en una tabla de incidencias, en lugar de perder ventas. |

### Módulo 2. Modelamiento y motor asociativo

| # | Fundamento | Decisión | Hallazgo o motivo |
|---:|---|---|---|
| 1 | Cómo funciona la asociación | **Mejorado** | La asociación por coincidencia de nombres se convirtió en dos modelos auditables con claves intencionales. |
| 2 | Unicidad de dimensiones | **Mejorado** | Antes había instrucciones sin implementación. Ahora se detectan duplicados reales y se explicita el tratamiento de historización. |
| 3 | Llaves sintéticas y caminos ambiguos | **Mejorado** | El código previo dejaba campos comunes ambiguos. Ahora ilustra por qué un enlace compuesto debe respetar el grano real. |
| 4 | Tablas puente y hechos múltiples | **Mejorado** | Se pasó del falso JOIN narrativo a una muestra verificable de dos hechos y una dimensión de asociación. |
| 5 | Hechos con distinta granularidad | Conservado | Caso INLINE ya demuestra multiplicación 10,5 M vs 6,5 M por JOIN, solución con hechos separados, claves de enlace y KPI. Se conserva. |
| 6 | Valores posibles, seleccionados y excluidos | **Mejorado** | El ejemplo hablaba de estados pero solo mostraba Sum(Venta). Ahora usa funciones reales de Qlik Sense. |

### Módulo 3. Scripts de carga y transformación

| # | Fundamento | Decisión | Hallazgo o motivo |
|---:|---|---|---|
| 1 | Scripts organizados y observables | **Corregido** | Corrección crítica: el delta ahora incluye versiones y repetidos; resuelve la última versión, comprueba empates, anula y valida 215.000 COP antes de STORE. |
| 2 | Tipos, nulos y fechas | **Mejorado** | Se sustituyó la coerción Num genérica y el relleno de nulos por interpretación explícita que conserva ausencias. |
| 3 | JOIN, KEEP o Mapping | **Mejorado** | El ejemplo previo terminaba en un puente sin costo aplicado. Ahora usa IntervalMatch, une el costo vigente y comprueba la cardinalidad. |
| 4 | Validaciones ejecutables y TRACE | **Mejorado** | Las validaciones dejaron de ser comentarios: ahora deciden explícitamente si publicar y comprueban unicidad. |
| 5 | Llaves y conversiones | Conservado | Hash128 frente a AutoNumberHash128 ilustra correctamente claves persistentes entre recargas independientes. |
| 6 | Carga precedente y residente | Conservado | La separación de lectura QVD y transformación RESIDENT es técnicamente válida; requiere medir el costo total. |

### Módulo 4. Rendimiento y optimización

| # | Fundamento | Decisión | Hallazgo o motivo |
|---:|---|---|---|
| 1 | No confundir indicadores de rendimiento | Conservado | El ejemplo distingue tiempos del script de pruebas externas de memoria/objetos, y QVD optimizado frente a transformación residente. Se conserva. |
| 2 | Cuellos de botella por objeto | **Mejorado** | El tema de latencia por objeto pasa de un comentario sin medida a una expresión de cálculo condicionada y prueba reproducible. |
| 3 | Cardinalidad y estructuras | **Mejorado** | El ejemplo de cardinalidad dejó de cortar indiscriminadamente datos y ahora conserva fecha al grano aprobado y clave compacta. |
| 4 | Elegir qué datos cargar | **Mejorado** | El recorte temporal ahora muestra filtro real, control de alcance y advertencia de carga optimizada. |
| 5 | Optimizar sin mover el problema | **Mejorado** | El ejemplo genérico de métricas reutilizadas se sustituyó por medidas reproducibles con agregación correcta. |
| 6 | Pruebas de rendimiento justas | **Mejorado** | La pauta de benchmarking ahora incluye instrumentación Qlik y condiciones comparables en vez de tiempos sin método. |

### Módulo 5. Estándares, documentación y mantenimiento

| # | Fundamento | Decisión | Hallazgo o motivo |
|---:|---|---|---|
| 1 | Estándares que realmente ayudan | **Mejorado** | Se eliminó el LET con Sum() fuera del contexto LOAD, y se diferenció cálculo de datos y medida maestra. |
| 2 | Catálogo de indicadores | Conservado | Incluye catálogo funcional, transformación de VentasNetas y expresión de medida maestra con pruebas. Se conserva. |
| 3 | Calidad y aceptación | **Mejorado** | Se reemplazó el checklist abstracto por pruebas de duplicidad y bloqueo explícito de publicación. |
| 4 | Versionamiento y paso a producción | **Mejorado** | La gestión del cambio ya cuenta con código para identificar versión y evidencia; la aprobación sigue siendo externa. |
| 5 | Seguridad y mantenibilidad | **Mejorado** | Se añadió un ejemplo de Section Access adecuado a Qlik Cloud y se advirtió el contraste con USERID on-premise. |
| 6 | Monitoreo y operación continua | **Mejorado** | Operación ahora mide frescura real del dato y expone evidencia para alertas en vez de un listado estático. |

### Módulo 6. Visualización y experiencia de usuario

| # | Fundamento | Decisión | Hallazgo o motivo |
|---:|---|---|---|
| 1 | La pregunta guía la visualización | Conservado | El caso combina KPI, título dinámico, selecciones y ruta DAR en el contexto de análisis. Se conserva; son expresiones/diseño además de script. |
| 2 | Selecciones y contexto visible | **Mejorado** | Se reemplazó texto suelto por expresiones de título y contexto asociativo comprobables. |
| 3 | Escalas, color y comparación | **Mejorado** | El ejemplo anterior eran barras dibujadas en texto. Se reemplazó por especificación de gráfico Qlik verificable. |
| 4 | Diseñar para diferentes pantallas | **Mejorado** | Se reconvirtió texto sin estructura en una verificación concreta de usabilidad por resoluciones. |
| 5 | DAR: navegar según necesidad | **Mejorado** | El patrón DAR se mantuvo en esencia, añadiendo objetos y criterios de navegación observables. |
| 6 | Acción y narrativa en la analítica | **Mejorado** | La narrativa pasó a una expresión dinámica más una decisión concreta ligada al cumplimiento. |

## Criterios de aceptación incluidos

- Se conserva la comparación **Antes / Propuesta / Comparar**, con riesgos y supuestos por fundamento.
- Los ejemplos de script tienen archivos `.qvs` y los de expresiones o diseño identifican su naturaleza mediante títulos y nombres de archivo.
- Se preservan los 6 módulos, los 36 fundamentos, referencias oficiales y las actividades interactivas.
- La corrección de incrementalidad requiere una **clave de negocio**, una **versión ordenable**, unicidad y conciliación antes de almacenar el QVD.
- Los fragmentos con QVD incluyen rutas `lib://` ilustrativas; se debe validar la existencia de conexiones, permisos y campos en el entorno real.
- Los controles que usan `EXIT SCRIPT` detienen el script; **no sustituyen** la gestión de fallo, cuarentena y publicación en tareas u orquestadores.
- Si un cálculo depende de selecciones, debe clasificarse como **expresión de objeto**, no ejecutarse dentro del `LOAD`.
- El diseño DAR, la adaptación móvil y los ejes de un gráfico son **configuraciones de interfaz**, no sentencias Qlik Script.

## Documentación oficial contrastada

- [QVD y modo optimizado](https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Scripting/work-with-QVD-files.htm)
- [Cargas incrementales: altas, cambios y bajas](https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/LoadData/use-QVD-files-incremental-load.htm)
- [Sintaxis LOAD / INLINE / RESIDENT](https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Scripting/ScriptRegularStatements/Load.htm)
- [IntervalMatch y fechas históricas](https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Scripting/match-intervals-iterative-load.htm)
- [Section Access en Qlik Cloud](https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Scripting/Security/manage-security-with-section-access.htm)
- [Selecciones en expresiones](https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/ChartFunctions/FieldFunctions/getfieldselections.htm)

## Validaciones pendientes en un motor real

Para certificación técnica de los ejemplos antes de impartir la capacitación: ejecutar cada caso reproducible en un tenant de prueba, revisar el log de Qlik, confirmar totales y claves, comprobar modo QVD optimizado/estándar, probar `Section Access` con cuentas de prueba y validar los tiempos en condiciones repetibles. Las expresiones de objeto y ejercicios UX deben probarse en hojas reales y en dispositivos de distintos tamaños.
