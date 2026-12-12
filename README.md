# Qlik Studio · Colanta

## Qlik Cloud nativo — versión 30.0 (12/12/2026)

Se crearon 3 aplicaciones Qlik de laboratorio aisladas y 9 hojas reales (7 de visualización y 2 de scripts). Se integraron enlaces desde 12 fundamentos y se preparó `qlik-embed` con OAuth SPA pendiente de activar. Qlik Engine ejecutó la suite positiva y demostró una recarga negativa fallida de forma controlada. No se modificaron aplicaciones comerciales ni datos Neon. [Informe técnico y scripts reproducibles](qlik-cloud-native/README.md).


## Remediación integral de contenido y usabilidad — v29.0 (12/12/2026)

Se incorporaron correcciones Qlik y de presentación derivadas de la auditoría transversal de 16 hallazgos, con respaldos y pruebas de regresión. Se mantienen seis módulos, 36 fundamentos, 60 preguntas, usuarios y datos de Neon.

- **QVS 3.1:** parámetros de ambiente DEV/QA/PROD utilizados en conexión y destino, controles de duplicados/filas/importes y publicación condicionada con un error explícito en Qlik Cloud.
- **Calidad y conversiones 3.2–3.4:** seis ejemplos completos sin parámetros omitidos; tres escenarios de validación y salida; IntervalMatch incorpora costos y verifica cobertura, solapamientos y cantidad de facturas.
- **Incrementalidad, granularidad y estados:** ejemplo de última versión, anulaciones, claves de enlace estables y expresiones de estados alternos Grupo_A/Grupo_B.
- **QVD y rendimiento:** eliminación de tiempos de supuesta mejora no medidos; se propone comparar alternativas mediante registros de Qlik reales.
- **Usabilidad:** código opcional en laboratorios extensos, guía nativa responsive, botones legibles, documentación priorizada y ayuda única sobre la naturaleza de las simulaciones.
- **Regresión:** pruebas de contenido, 60 preguntas, salud de API/Neon y auditoría Chromium en 7 resoluciones.

[Informe de los 16 hallazgos y los 36 fundamentos](docs/implementacion-remediacion-integral-v29.md).

Los scripts publicados son ejemplos didácticos y requieren comprobación en una instalación Qlik autorizada antes de utilizarlos en producción. La URL principal mantiene la redirección al proyecto Vercel con conexión Neon operativa. No se modificaron secretos ni registros de usuarios.

---


## Rediseño del ejercicio DAR · versión 25.2 (12/12/2026)

Se corrigió **Visualización → 05. DAR: navegar según necesidad**. En Riesgos, la antigua cuadrícula de títulos vacíos fue sustituida por una hoja comercial con datos sintéticos, filtros, cuatro KPI, tendencia de ventas, cumplimiento y ventas por familia, clientes, devoluciones y tabla de facturas. Todos los objetos tienen cifras y contenido visible, para mostrar realmente cómo una hoja sobrecargada dificulta encontrar la causa de un incumplimiento.

En Propuesta, la opción **Resumen** prioriza solo ventas netas, presupuesto y cumplimiento, con una pregunta que lleva a **Análisis** por familia. La opción **Detalle** conserva la tabla de facturas del caso. Los controles **Riesgos, Propuesta, Comparar** y **Resumen, Análisis, Detalle** siguen disponibles. En **Riesgos**, los tres botones resaltan el grupo de KPI, el gráfico de familias o la tabla de facturas dentro de la hoja sobrecargada; en **Propuesta**, cada botón abre su vista específica. En **Comparar**, ambas experiencias aparecen juntas.

Los datos del ejemplo corresponden al período **julio–diciembre de 2026**: las ventas mensuales de 268, 294, 310, 329, 337 y 352 millones suman $1.890 millones, utilizados en el KPI de ventas del semestre. El presupuesto de práctica es de $2.450 millones (cumplimiento aproximado del 77 %). Las cifras son didácticas y no proceden del ERP real.

La vista utiliza `qlik-dar-v25.js` y `qlik-dar-v25.css`, cargados después de los componentes visuales anteriores para no cambiar los otros 35 fundamentos. No se modificaron exámenes, resultados, usuarios ni tablas de Neon. El punto de recuperación de la versión 20.0 continúa disponible.


## Fundamentos centrados en capacidades nativas de Qlik Sense · versión 24.0 (12/12/2026)

Se reemplazaron cuatro ejercicios de **Comprender** y se revisaron siete descripciones conceptuales para eliminar ejemplos que duplicaban funcionalidades nativas o no representaban correctamente a Qlik Sense.

- **Arquitectura 06 — Calidad de datos / integridad:** nuevo caso de cinco facturas del ERP, una con producto sin maestro. El ejercicio permite seleccionar una factura real del conjunto y observar lo que cambia. La asociación de Qlik no descarta el registro por sí sola; una condición `WHERE Exists(ProductoID,ProductoFacturaID)` en el script sí puede hacerlo. En el ejemplo, sin esa condición se conservan cinco facturas por $4.855.000; con ella entran cuatro, por $4.575.000. La diferencia de $280.000 corresponde a FV-105. La solución conserva los importes y separa las ventas con producto pendiente de clasificar. Se retiraron el botón ambiguo “cuando se filtra / incidencia”, la suma fija de “150 = 149 + 1” y las llamadas “Comprueba esto”.
- **Visualización 01 — Elegir un gráfico para la pregunta:** nueva comparación interactiva entre objetos Qlik de barras, líneas y gráficos combinados. Incluye la dimensión, medida y finalidad de cada uno. Se evita presentar un ranking de centros como si fuera una funcionalidad que Qlik no tuviera.
- **Visualización 02 — Estados alternos:** se sustituye la enseñanza de mostrar/limpiar filtros (que Qlik incluye de forma nativa) por una comparación con dos estados `Grupo_A` y `Grupo_B`. Cada estado tiene su propio filtro de centro; se muestran medidas con `Sum({[Grupo_A]} VentaNeta)` y `Sum({[Grupo_B]} VentaNeta)`. Los 16 pares de centros posibles se seleccionan independientemente.
- **Visualización 03 — Color por expresión:** se elimina el gráfico anterior de escalas recortadas y se compara el color por dimensión con el color por expresión, que Qlik permite configurar en “Colores y leyenda”. Los umbrales de ejemplo, 80 % y 90 %, distinguen centros por debajo y por encima; no son opciones predeterminadas de Qlik Sense. La medida de porcentaje se representa en escala 0–100 %.

Se ajustaron también los textos de **Visualización 04–06** para nombrar la navegación y el comportamiento responsive propios de Qlik Sense. Los nuevos componentes están en `qlik-sense-cases-v24.js`, `qlik-visual-labs-v24.js` y `qlik-visual-labs-v24.css`. Se añadieron las referencias oficiales de Qlik sobre `Exists()`, estados alternos y colores por expresión.

El material presenta datos sintéticos y simulaciones didácticas; no ejecuta un motor Qlik conectado. **No se modificaron los exámenes, los resultados ni las cuentas de Neon**. Se conserva la rama de recuperación `respaldo/qlik-studio-colanta-v20-2026-12-12` y la instantánea de la base `snap-round-block-b6hotpeb`. La publicación de Vercel debe verificarse por separado.


## Arquitectura 03: recarga de QVD optimizada · versión 23.0 (12/12/2026)

La tercera sección del módulo Arquitectura vuelve a utilizar **Qlik Script** para enseñar la diferencia entre una lectura estándar y una lectura optimizada del QVD. La vista **Riesgos** contiene un `Date(Floor(FechaHora))` calculado en el `LOAD` del QVD, que desactiva la lectura optimizada. En **Propuesta**, `FactVentasRaw` lee los campos `FacturaID`, `FechaHora` y `VentaNeta` directamente del QVD sin filtros ni transformaciones; a continuación, una carga `NoConcatenate LOAD ... RESIDENT FactVentasRaw` calcula la fecha, y `DROP TABLE` elimina la tabla intermedia.

El encabezado de cada editor identifica si el script corresponde a lectura estándar u optimizada. Los controles **Riesgos / Propuesta / Comparar** y **Copiar** se mantienen. El participante debe comprobar el modo de lectura en el **registro real de recarga** de Qlik: una lectura optimizada del archivo no implica que el tiempo total de la app sea menor, porque la transformación residente también consume tiempo. No se muestran tiempos inventados ni se afirma haber ejecutado el QVD de prueba.

La app ahora tiene **27 ejercicios visuales + 9 ejemplos de Qlik Script**. Los exámenes, las cuentas y el punto de recuperación de la versión 20.0 no cambian.


## Auditoría de ejemplos y rediseño didáctico · versión 22.0 (12/12/2026)

La sección Comprender mantiene **36 fundamentos**: 28 experiencias visuales y ocho ejercicios en Qlik Script. Ahora cada experiencia visual presenta tres explicaciones breves y visibles: **La situación**, **Qué está fallando** y **Cómo se resuelve**, seguidas de una comprobación concreta. Se eliminaron frases de relleno como “Ejemplo ilustrativo” y los encabezados repetidos.

Los tres ejemplos de Arquitectura que necesitaban mayor claridad se rehicieron con mecanismos propios:
- **03 / QVD**: comparación explícita entre transformar durante la lectura (88 s) y separar lectura (24 s) más carga residente (33 s), total 57 s. Los números son exclusivamente de práctica; no son mediciones del ERP ni de Qlik en Colanta.
- **04 / Dependencias de recarga**: el usuario elige si Productos termina bien o falla. Si falla, la app mantiene el último corte completo en vez de combinar ventas del día 12 con productos del día 11. El estado inicial muestra el fallo para que el problema sea visible.
- **06 / Productos sin maestro**: se siguen 150 facturas desde origen; el filtro `WHERE Exists` deja 149, mientras la propuesta registra 149 ventas identificadas más una incidencia de $280.000, con conciliación 149 + 1 = 150.

También se corrigieron las cifras del modelo asociativo para demostrar la duplicación parcial del presupuesto: dos facturas de P01 replican una meta de $4 M y una factura de P02 conserva una meta de $2,5 M. La meta publicada por JOIN sería $10,5 M, frente a los $6,5 M originales. Los cumplimientos son 47,62 % y 76,92 %, respectivamente, para ventas de $5 M.

Los seis ejercicios de **Visualización** ahora tienen seis estructuras y objetivos distintos: ranking horizontal de centros, selección visible y KPI contextual, dos ejes comparativos, prototipos responsivos, recorrido Dashboard–Analysis–Reporting y desglose de brecha comercial de centro a familias/productos. En la brecha se conservan sumas consistentes: -$170 M = -$95 M Leches -$50 M Quesos -$25 M Yogures. Las facturas son ejemplos de detalle, no cálculos directos de la brecha.

Los cambios de presentación se implementan en `qlik-visual-labs-v22.js` y `qlik-visual-labs-v22.css`, sobre los escenarios auditados de `qlik-visual-cases-v21.js`. Se mantienen los controles Riesgos / Propuesta / Comparar y la persistencia local de las selecciones. Las evaluaciones, su calificación, el inicio de sesión y la base de datos Neon no se modificaron.

El punto de recuperación de la versión **20.0** continúa en la rama `respaldo/qlik-studio-colanta-v20-2026-12-12`. La publicación efectiva en Vercel debe comprobarse por separado.


## Experiencias técnicas diferenciadas · versión 21.0 (12/12/2026)

El bloque 02 de **Comprender** ya no muestra Qlik Script por defecto. Selecciona una experiencia adecuada a cada fundamento:

| Módulo | Ejemplos interactivos | Código Qlik conservado | Experiencia |
| --- | ---: | ---: | --- |
| Arquitectura | 4 | 2 | Flujos de extracción, dependencias, controles y tiempos de lectura QVD |
| Modelo asociativo | 6 | 0 | Simulaciones de asociaciones, tablas, claves y granularidades |
| Scripts de carga | 0 | 6 | Qlik Script con riesgos, propuesta y comparación |
| Rendimiento | 6 | 0 | Indicadores seleccionables, barras antes/después y análisis de condiciones |
| Estándares | 6 | 0 | Revisiones interactivas de catálogo, calidad, cambios, seguridad y operación |
| Visualización | 6 | 0 | Prototipos de dashboard, filtros, escalas y recorridos de análisis |

Total: **28 ejercicios visuales interactivos + 8 ejemplos de Qlik Script**. Se conservan los tres modos **Riesgos, Propuesta y Comparar** en cada fundamento y la documentación oficial Qlik continúa contraída por defecto. El contenido de las evaluaciones y sus resultados no se modifica.

Los casos se definen en `qlik-visual-cases-v21.js`, se presentan con `qlik-visual-labs-v21.js` y se diseñan en `qlik-visual-labs-v21.css`. El botón de selección guarda el estado por fundamento mediante `visualChoices`, sin calificación ni efecto sobre intentos de examen. **Todos los valores presentados son sintéticos y didácticos**, no mediciones conectadas al motor Qlik ni a un ERP de Colanta. Los casos visuales y los ocho scripts se muestran con los mismos encabezados y sin alterar la navegación.

Documentación contrastada: Qlik Data Model Viewer, evaluación del rendimiento de aplicaciones y buenas prácticas de visualización. Como versión de recuperación del estado previo siguen disponibles la rama `respaldo/qlik-studio-colanta-v20-2026-12-12` y la instantánea de Neon `snap-round-block-b6hotpeb`.


## Estándar de formato para todos los ejemplos de código · versión 20.0

La aplicación utiliza `qlik-code-style-v20.js` para mostrar **un campo por renglón** en las instrucciones `LOAD` y `SQL SELECT`, con sangría uniforme, separación entre bloques y nombres de tabla visibles. Se conserva el mismo formato en el modo **Riesgos**, **Propuesta** y **Comparar**, así como en los fragmentos de script de las evaluaciones. El botón **Copiar** entrega el script ya formateado.

El formateador se aplica después de la carga del contenido curricular (`qlik-editorial-v19.js`) y antes de renderizar la interfaz. Respeta los datos `INLINE`, literales y expresiones; no convierte contenido de diseño UX o fichas descriptivas en script. Ajusta las referencias de línea del panel de revisión a las nuevas posiciones, para mantener los resaltados técnicos. Las revisiones anteriores en GitHub permiten recuperar la versión original de los ejemplos.

Se compararon los tokens de código anteriores y posteriores, excluyendo espacios y comentarios, y se revisaron las 17 muestras técnicas QVS y los 28 fundamentos con scripts. La revisión no sustituye una recarga real en Qlik Engine.


## Ajustes editoriales y técnicos · versión 19.0 (12/12/2026)

Se revisaron los textos de **los 36 fundamentos** y las explicaciones de los **6 casos técnicos** para usar español natural de capacitación. Los textos ahora distinguen qué ocurre en el negocio, qué falla exactamente en el script y qué cambia en la solución, evitando repetir la misma justificación en varias cajas.

**Arquitectura:** el fundamento 02 ahora muestra la diferencia entre `FechaFactura` y `FechaModificacion` mediante una consulta SQL al ERP. El fundamento 05 es una carga incremental básica de altas/cambios y anulaciones lógicas: consulta por `FechaModificacion`, lectura de QVD histórico, exclusión con `WHERE NOT Exists(FacturaID)`, filtro de activas y `STORE`. No utiliza `INLINE`; supone un QVD previo y que el ERP conserva el estado actual y marca las anulaciones. Las bajas físicas requieren una estrategia adicional. El ejercicio de productos sin maestro utiliza un código realista en vez de P99/P08.

**Presentación:** el encabezado técnico ya no repite el ejemplo de Fundamentos. Para los 30 ejemplos secundarios, el panel derecho muestra una explicación específica del fragmento, sin tarjetas repetidas ni botón de única opción. Los casos extendidos conservan sus hallazgos y etapas interactivas. Las condiciones del ejercicio se consultan bajo demanda y los editores de pocos renglones ya no ocupan una altura innecesaria.

El ajuste se carga desde `qlik-editorial-v19.js` después de `qlik-script-examples-audit-v15.js` y antes de `qlik-guided-v8.js`. El código técnico se ha comparado con la guía oficial de Qlik sobre cargas incrementales y QVD; **no se ha ejecutado en un motor Qlik real**, por lo que conexiones y nombres de tablas son ilustrativos y deben adaptarse al ERP de la organización.


## Banco de evaluación revisado · versión 17.4 (11/12/2026)

Se reescribieron las alternativas y se verificaron las **60 preguntas** del examen (10 por cada uno de los seis módulos). Las respuestas incorrectas ahora son distractores técnicos plausibles, centrados en errores reales de diseño, granularidad, cargas incrementales, expresiones, rendimiento, seguridad y experiencia de usuario. Se ajustaron algunos enunciados y fragmentos para evitar respuestas ambiguas. El banco mantiene **27 preguntas con fragmentos de código** y la distribución de la opción correcta equilibrada (15 A, 15 B, 15 C y 15 D).

Se conservan las claves e identificadores de pregunta, la evaluación en el servidor, la aprobación en **80/100** y el historial de notas/intentos de Neon. Los borradores incompletos del examen usan un nuevo espacio de almacenamiento local (`colanta-exam-v13-advanced-20261211-*`) para impedir que respuestas seleccionadas con las alternativas antiguas se envíen de forma accidental. Las evaluaciones previas no se eliminan ni se recalculan.

Verificaciones: 60 IDs únicos, 4 opciones distintas por pregunta, catálogo público sin respuestas correctas, 10 preguntas por módulo, coherencia de puntajes con 100/80/70, sintaxis JavaScript y versión de archivos actualizada. La redacción fue contrastada con conceptos documentados por Qlik, pero **no se ejecutaron scripts de ejemplo en Qlik Engine**.


## Ruta vigente · versión 17.0 (tres etapas)

El recorrido de cada uno de los seis módulos es exclusivamente **Detectar → Comprender → Verificar**.

- **Detectar:** presenta el problema empresarial y la pregunta que orienta el análisis.
- **Comprender:** explica seis fundamentos por módulo, sus patrones Qlik, comparaciones de código y documentación oficial plegable.
- **Verificar:** contiene el examen individual de **10 preguntas por módulo (60 en total)**, con calificación del servidor, aprobación desde 80/100 y registro de intentos en Neon.

Se ha **eliminado Intervenir** de la interfaz, navegación, progresión y carga de recursos. Las aplicaciones abren Verificar directamente después de Comprender. Los avances de versiones anteriores se migran: paso antiguo 2 (Intervenir) → Comprender; paso antiguo 3 (Verificar) → Verificar. Se conservan los estados de aprobación y resultados del examen. La implementación del antiguo taller permanece en el historial de GitHub, pero **no se ejecuta ni se carga**.

> Las secciones de versiones 16.1 y anteriores que siguen en este README documentan diseños históricos y no describen el flujo activo.


## Ruta pedagógica v16.1: Intervenir ≠ Verificar

Las cuatro etapas conservan **Detectar → Comprender → Intervenir → Verificar**, pero los dos últimos pasos tienen objetivos y mecanismos diferentes:

- **Intervenir — taller de construcción:** seis estaciones prácticas (una por módulo), con **18 fragmentos editables** en total. El participante corrige Qlik Script, expresiones de objeto o configuraciones UX; consulta pistas y ejecuta **53 criterios de revisión estructural**. No hay opciones de respuesta A/B ni calificación numérica. La revisión detecta patrones de texto, **no ejecuta el Qlik Engine**. Los borradores se almacenan localmente bajo la clave de taller v16, separada de las evaluaciones.
- **Verificar — examen de transferencia:** conserva **10 preguntas por módulo** (60 en total), con respuesta individual, calificación del lado del servidor y registro de intentos en Neon. Se adaptaron **12 preguntas** a situaciones diferentes de las trabajadas en el taller. Se aprueba desde **80/100**. Los resultados existentes permanecen en la base de datos.

El botón del final del taller lleva al examen únicamente después de que los tres fragmentos cumplan la revisión estructural. La implementación vive en `qlik-lab-v16.js` y `qlik-practice-v16.css`; el examen continúa en `assessment-v13.js` y `lib/assessment-bank-v13.js` por compatibilidad con los intentos guardados.

**Límite:** los comprobadores por expresiones regulares no validan la totalidad de la sintaxis ni el comportamiento del Qlik Engine. Antes de tratar los ejemplos como patrones productivos deben ejecutarse y conciliarse en un entorno Qlik real.


## Auditoría de ejemplos Qlik Sense · versión 15 (11/12/2026)

Se auditaron los **36 ejemplos de los seis módulos** con un criterio orientado a participantes de nivel intermedio-alto.

- **28 ejemplos actualizados**: 27 fundamentos secundarios y el caso avanzado de incrementalidad (resolución de última versión y control de duplicados).
- **8 ejemplos conservados**: sus patrones técnicos ya eran adecuados.
- **Distinción explícita** entre Qlik Script, expresiones de gráfico y diseño UX.
- **Supuestos y limitaciones** explicados en la interfaz para evitar copiar sin contexto.
- Comprobaciones de sintaxis JavaScript e integridad de contenidos; **los fragmentos Qlik no se han ejecutado en un motor Qlik real**.

La matriz completa y las decisiones se encuentran en [Auditoría técnica de ejemplos Qlik](docs/auditoria-ejemplos-qlik-v15.md). Los ejemplos se actualizan mediante `qlik-script-examples-audit-v15.js`, cargado después del currículo y antes de `qlik-guided-v8.js`. Los seis casos extendidos residen en `qlik-tech-cases-v1.js`.


## Novedades del recorrido interactivo · versión 13

La ruta guiada mantiene los seis módulos y el recorrido **Detectar → Comprender → Intervenir → Verificar**, con dos cambios en profundidad:

- **Intervenir:** seis laboratorios técnicos nuevos. Cada módulo presenta un incidente Qlik, tres decisiones configurables, ejemplos de Qlik Script, consecuencias calculadas con datos sintéticos y **tres pruebas de aceptación**. La ruta no avanza hasta que se ejecutan y se superan las pruebas. Estas simulaciones son educativas y no ejecutan el motor Qlik Engine.
- **Verificar:** examen integral de **10 preguntas por módulo (60 en total)**, incluidas 26 preguntas que incorporan fragmentos de código. Las preguntas evalúan los seis fundamentos reales de cada módulo. Cada respuesta correcta vale 10 puntos, la aprobación requiere 80/100, y la calificación se realiza exclusivamente en el servidor.
- **Persistencia:** Neon conserva los intentos, puntuaciones, criterios y resultados por participante. Las evaluaciones del formato anterior se mantienen en el historial, pero no certifican las evaluaciones v13.
- **Presentación:** Powered by GPStrategy by Mercanza se dispone centrado debajo del progreso, con el texto encima del logotipo. La documentación oficial Qlik permanece plegada hasta que el participante decide consultarla.

Componentes: `qlik-lab-v13.js`, `assessment-v13.js`, `qlik-v13.css`, `lib/assessment-bank-v13.js`, `lib/grading.js` y `api/assessments.js`.

El servidor expone el banco público de preguntas (sin claves de corrección) por medio del GET autenticado `/api/assessments?catalog=1` y valida el examen mediante POST `/api/assessments`.

> El apartado siguiente describe la arquitectura de autenticación original de la versión 9.2, conservada para referencia histórica.


Aplicación interactiva de **buenas prácticas de desarrollo en Qlik Sense** con un recorrido didáctico basado en un mismo caso comercial ficticio.

## Acceso y evaluación multiusuario (versión 9.2)

La aplicación ahora funciona mediante una pantalla de **inicio de sesión**. El navegador carga los módulos de Qlik Studio después de validar la sesión en el servidor.

### Arquitectura instalada

- **Frontend:** Qlik Studio con seis laboratorios evaluables, en el mismo repositorio GitHub.
- **Backend:** funciones Node.js de Vercel bajo `/api/`.
- **Datos:** Neon PostgreSQL, proyecto separado `colanta-qlik-studio-evaluaciones` (`polished-grass-77604873`), base `colanta_training` en São Paulo.
- **Autenticación:** contraseñas PBKDF2-SHA256 con sal única y 310.000 iteraciones, sesiones temporales en base de datos y cookie HttpOnly + Secure.
- **Privacidad de resultados:** cada participante solo consulta sus intentos. El administrador tiene un panel para registrar usuarios y consultar resultados.
- **Corrección:** el servidor califica las respuestas, no acepta un puntaje enviado desde el navegador. Se guarda la respuesta completa, la puntuación, el detalle de criterios y la fecha de cada intento.

El usuario administrador inicial es **GPSTRATEGY**. Su contraseña inicial fue configurada en la base de datos y **nunca debe agregarse a este repositorio**.

### Habilitación del entorno Vercel

**Pendiente una sola vez por proyecto desplegado:** en la configuración del proyecto Vercel activo, abre *Settings → Environment Variables* y agrega:

- `DATABASE_URL`: cadena PostgreSQL obtenida en **Neon → colanta-qlik-studio-evaluaciones → Connect**.
- Entornos: **Production** y, si corresponde, **Preview**.
- Tipo: **Sensitive** o **Encrypted**. No seleccionar Plain.

Al guardar, ejecuta **Redeploy** del despliegue de producción para que las funciones reciban la variable. No pegues la cadena en GitHub, código fuente, tickets ni chat.

Se puede verificar el servicio visitando `/api/health` en el dominio publicado:
- `{"status":"ready","database":true}`: conexión operativa.
- `{"status":"setup_required","database":false}`: falta la variable.
- `{"status":"connection_failed","database":false}`: revisar host, SSL y credenciales.

### Rutas del backend

| Ruta | Método | Uso |
|---|---|---|
| `/api/auth/login` | POST | Validación de credenciales y creación de sesión |
| `/api/auth/me` | GET | Identificación de usuario conectado |
| `/api/auth/logout` | POST | Cerrar sesión |
| `/api/assessments` | GET/POST | Consultar evaluaciones propias o enviar y calificar un intento |
| `/api/admin/users` | GET/POST | Administrar participantes; solo administrador |
| `/api/admin/results` | GET | Consultar resultados de todos; solo administrador |
| `/api/health` | GET | Diagnóstico público sin exponer secretos |

### Seis evaluaciones prácticas

Cada módulo incluye una actividad que se resuelve dentro de la aplicación sin Qlik Sense instalado:

1. Arquitectura: configurar tres consumidores de datos, transformación común, conciliación y dependencias.
2. Modelo: elegir relaciones, definir el nivel del presupuesto y calcular el cumplimiento con una factura adicional.
3. Scripts: procesar anulación, corrección y repetición de facturas; conciliar un total numérico.
4. Rendimiento: determinar si dos pruebas son comparables y elegir mediciones adecuadas.
5. Estándares: corregir cuatro hallazgos de métrica, responsabilidad, conciliación y permisos.
6. Visualización: elegir la representación, priorizar KPI, identificar la región crítica y calcular la brecha.

El sistema asigna **0 a 100 puntos por evaluación** y conserva todos los intentos. La aprobación se configura actualmente en 80 puntos. Los seis módulos requieren aprobación para completar la ruta. El administrador podrá incorporar más participantes desde la propia aplicación cuando se confirme la lista de usuarios.

## Entra, entiende y trabaja

La experiencia evita menús y modos de aprendizaje paralelos. Una sola acción principal orienta cada práctica:

**Detectar → Comprender → Intervenir → Verificar**

- Detectar: observar el error en la aplicación comercial.
- Comprender: conectar el problema con fundamentos y ejemplos de Qlik Script; una biblioteca opcional contiene 36 conceptos técnicos desarrollados.
- Intervenir: modificar el modelo, las reglas, las mediciones o la interfaz mediante controles propios del caso.
- Verificar: revisar las consecuencias y avanzar al siguiente problema.

El progreso de seis prácticas se guarda localmente en el navegador. Se puede explorar cada práctica desde la navegación lateral; la ruta sugerida es avanzar en orden.

## Comprender: cada fundamento unido a su código

La etapa **Comprender** se organiza ahora como una única experiencia, sin paneles separados ni una biblioteca que haya que abrir:

1. Se muestran seis fundamentos del tema; elegir uno actualiza el contenido de esa misma sección.
2. Aparecen su explicación, el error que conviene evitar, la buena práctica y la relación con el caso comercial.
3. Debajo se muestra **el código asociado a ese fundamento**, con revisión de riesgos por línea, propuesta de implementación y comparación.
4. Finaliza con referencias **oficiales de Qlik**, priorizando las más relevantes para ese fundamento y mostrando el resto del material del módulo.

Se **eliminó** por completo la tabla repetitiva «Controles de salida», los checks genéricos y el texto de cierre que se mostraba al final del taller. Las orientaciones técnicas se mantienen en la explicación y en los hallazgos concretos del código.

El repositorio incluye **63 enlaces oficiales de Qlik**, distribuidos en seis módulos (11, 10, 11, 10, 10 y 11) y contextualizados para los 36 fundamentos. Se agrupan en arquitectura y QVD, modelo asociativo, scripts e incrementalidad, rendimiento, definiciones y acceso, visualización y accesibilidad.

Cada archivo del editor puede copiarse al portapapeles. Los scripts de los seis casos centrales tienen múltiples secciones y hallazgos anotados; el resto de los fundamentos muestran patrones concretos de código o expresiones Qlik relacionados con el tema seleccionado.

### Archivos de la experiencia técnica

- `qlik-guided-v8.js`: presentación de fundamentos, código asociado y navegación interna sin saltos.
- `qlik-tech-cases-v1.js`: seis implementaciones principales con scripts, archivos y explicaciones por línea.
- `qlik-official-resources-v1.js`: 63 vínculos a la documentación oficial de Qlik, clasificados por tema y fundamento.
- `curriculum-v5.js` y `studio-v6-content.js`: 36 conceptos y ejemplos de Qlik Sense.

## Intervenir: tomar una decisión y observar su efecto

La etapa **Intervenir** ya no presenta controles aislados sin un propósito visible. Cada módulo contiene una actividad guiada con:

1. **El problema:** qué cifra, proceso o visualización está fallando.
2. **El objetivo:** qué resultado debe lograr la persona.
3. **Una tarea concreta:** qué decisión debe tomar o qué cambio debe aplicar.
4. **Efecto inmediato:** datos, tablas, diagramas, facturas, indicadores o revisiones que cambian dentro del mismo caso.
5. **Comprobación contextual:** retroalimentación diferente para un estado incorrecto, parcial o corregido; progreso y botón para verificar.

| Módulo | Intervención práctica | Resultado observable |
| --- | --- | --- |
| Arquitectura | Elegir cómo las tres aplicaciones reciben los datos | De tres consultas directas al ERP a una tarea compartida y QVD |
| Modelo asociativo | Cambiar una unión que repite el presupuesto | Presupuesto de $10,5 millones a $6,5 millones y cumplimiento de 47,62 % a 76,92 % |
| Scripts | Aplicar anulación F001, corrección F002 y conciliación | Histórico de dos facturas y total de $215.000 |
| Rendimiento | Elegir el indicador apropiado para tres síntomas | Se identifican medidas de recarga, memoria y respuesta de objetos, sin inventar tiempos |
| Estándares | Resolver cuatro hallazgos de una revisión técnica | Fórmula común, responsable, conciliación y revisión de perfiles |
| Visualización | Ordenar un dashboard y localizar la región con menor cumplimiento | Vista de comparación regional con filtros y selección de Occidente |

El botón **Verificar resultado** permite continuar cuando se alcanza el objetivo. Las elecciones muestran retroalimentación concreta y no vuelven a cargar la pantalla completa. El progreso también se actualiza en el lugar. Si un usuario modifica una factura después de conciliar el histórico, se anula la conciliación anterior.

## Verificar: una prueba independiente de la intervención

**Objetivo:** comprobar que la buena práctica aprendida funciona ante una **situación que no se había mostrado durante Intervenir**. Verificar no repite los KPI ni una tabla de antes/después.

Cada práctica ofrece una prueba distinta, con nuevo escenario, datos, decisión, ejecución y criterios de aprobación. La siguiente práctica solo se habilita cuando se supera esta prueba.

| Tema | Nuevo caso para poner a prueba el aprendizaje | Evidencia a obtener |
|---|---|---|
| Arquitectura | Se solicita una cuarta aplicación, Canal Digital | Reutiliza QVD y definición común sin agregar extracciones directas al ERP |
| Modelo | Llega F004 para un producto que ya tenía facturas | Ventas $5.800.000; presupuesto sigue $6.500.000; cumplimiento 89,23 % |
| Scripts | Nuevo archivo corrige F002 y repite F003 | Se actualiza F002, no se duplica F003 y el total es $220.000 |
| Rendimiento | Se compara 1.000.000 de filas / 80 s contra 600.000 / 60 s | Se detecta que el ensayo no permite atribuir la diferencia al script |
| Estándares y permisos | Un usuario de Norte puede ver una factura de Costa | Se exige prueba de autorización por perfil y reducción de datos |
| Visualización | Un nuevo corte de Fermentados cambia la región crítica | Se identifica Costa (71 %) y una brecha de $29 millones |

Cada usuario elige una estrategia y pulsa **Ejecutar prueba**. El resultado muestra condiciones que se cumplen o fallan, explica la causa y permite volver a probar. Un nuevo intento invalida un resultado anterior; cambiar la intervención también exige repetir la verificación.

La revisión se guarda en el navegador y utiliza nuevos datos del caso de trabajo. El informe anterior que repetía los resultados de Intervenir fue retirado.

El archivo `qlik-acceptance-tests-v1.js` contiene las pruebas y sus criterios, y `qlik-guided-v8.js` gestiona su ejecución y el avance.

## Contenido técnico

| Práctica | Problema concreto | Experimento |
|---|---|---|
| Arquitectura y organización de datos | Consultas y reglas duplicadas | Cambiar conexiones individuales por extracción compartida y QVD |
| Modelamiento y motor asociativo | Presupuesto replicado por un JOIN | Comparar hechos separados frente a unión física con granularidades distintas |
| Scripts y transformación | Correcciones y anulaciones ignoradas | Construir una carga incremental que gestione cambios, bajas y controles |
| Rendimiento | Recarga, memoria y latencia confundidas | Definir mediciones comparables para los tres síntomas |
| Estándares, documentación y mantenimiento | Dos definiciones de Ventas Netas | Completar una auditoría de métricas, responsables, pruebas y accesos |
| Visualización y experiencia de usuario | Dashboard saturado sin respuestas | Simplificar la interfaz y explorar indicadores con filtros calculados |

Los laboratorios modifican el resultado visible, no solo seleccionan respuestas de opción múltiple.

### Control de modelamiento

Caso sintético de Norte, enero de 2026:

- Ventas: F001 $2.000.000, F002 $1.000.000 y F003 $2.000.000; total **$5.000.000**.
- Presupuesto: P01 $4.000.000 y P02 $2.500.000; total **$6.500.000**.
- JOIN incorrecto: duplica P01 en ambas facturas y reporta **$10.500.000** de presupuesto; cumplimiento **47,62 %**.
- Hechos conservados al grano adecuado: presupuesto **$6.500.000**; cumplimiento **76,92 %**.

### Control incremental

- F001 anulada: $220.000 debe excluirse.
- F002 corregida: $120.000 pasa a $125.000.
- F003 nueva: $90.000.
- Resultado correcto: **2 facturas, $215.000**.

La validación de rendimiento no presenta supuestos ahorros ni tiempos falsos: registra controles y explica qué debe medirse posteriormente en Qlik.

## Componentes activos

- `index.html`: entrada única minimalista.
- `qlik-guided-v8.css`: diseño responsive, espacio de trabajo con desplazamiento interno y navegación estable.
- `qlik-guided-v8.js`: estado, progresión, seis prácticas y editor técnico con inspector interactivo.
- `qlik-tech-cases-v1.js`: scripts de los seis casos completos, hallazgos por línea y rutas de refactorización.
- `curriculum-v5.js`: contenidos técnicos y ejemplos.
- `studio-v6-content.js`: ampliación de los conceptos, hasta 36 fundamentos.
- `assets/colanta-logo.svg`: recurso visual.
- `.github/workflows/pages.yml`: flujo de publicación estática en GitHub Pages; puede requerir habilitar una sola vez GitHub Pages con origen «GitHub Actions» en Settings → Pages.

Los recursos anteriores siguen en el repositorio para conservar trazabilidad, pero **no se cargan en la aplicación actual**. Una rama de respaldo conserva la versión previa.

## Publicación

La aplicación es estática: no requiere instalación, dependencias NPM ni compilación. Se publica desde la raíz del repositorio con cualquier servidor de archivos estáticos (por ejemplo, importación de GitHub en Vercel).

La tarea automática para GitHub Pages intenta publicar desde `main`. Si GitHub Pages no se encuentra habilitado, un administrador debe elegir **Settings → Pages → Build and deployment → Source: GitHub Actions**; después, el flujo puede volver a ejecutarse desde la pestaña Actions.

## Alcance y limitaciones

La aplicación contiene exclusivamente datos sintéticos y ejemplos pedagógicos. **No** se conecta a fuentes reales de Colanta ni al motor asociativo de Qlik; los controles simulan resultados para enseñar decisiones de desarrollo. Los scripts de muestra deben adaptarse y validarse en Qlik Sense antes de su uso productivo.

Los resultados del caso no son mediciones de performance reales ni certificaciones de seguridad. La publicación de una aplicación empresarial requiere las pruebas y aprobaciones de cada entorno.

## Referencias oficiales

- [Documentación general Qlik Cloud](https://help.qlik.com/en-US/cloud-services/)
- [QVD y script de carga](https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Scripting/QVD-files-scripting.htm)
- [Modelo de datos](https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/DataModeling/view-data-model.htm)
- [Rendimiento de aplicaciones](https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Apps/app-performance.htm)
