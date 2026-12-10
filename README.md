# Qlik Studio · Colanta

Aplicación interactiva de **buenas prácticas de desarrollo en Qlik Sense** con un recorrido didáctico basado en un mismo caso comercial ficticio.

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
