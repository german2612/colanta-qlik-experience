/* Currículo técnico Colanta: seis módulos basados en documentación oficial Qlik. 
 * El contenido se organiza en seis módulos de desarrollo en Qlik Sense. */
window.QLIK_LEARNING={
  "modules": [
    {
      "id": "arquitectura",
      "number": "01",
      "title": "Arquitectura y organización de datos",
      "short": "Arquitectura",
      "strap": "De los sistemas de origen a un modelo reutilizable",
      "question": "¿Qué debería quedar preparado antes de construir el primer dashboard?",
      "intro": "El objetivo no es tener muchas capas: es evitar extracciones repetidas, separar responsabilidades y conocer el origen de cada dato. Diseñaremos un flujo de ventas para cuatro centros operativos, con procesos que pueden recargarse y validarse de forma independiente.",
      "outcome": "Distinguir extracción, preparación, presentación y consumo; decidir dónde aplicar transformaciones y justificar cuándo usar QVD e incrementalidad.",
      "focus": [
        "Fuentes confiables y accesos acotados",
        "Capas que no duplican lógica de negocio",
        "QVD como formato de intercambio y reutilización",
        "Incrementalidad con cambios y eliminaciones"
      ],
      "evidence": [
        "Diagrama de dependencias y responsables.",
        "Conciliación de filas e importes entre fuente y QVD.",
        "Definición de cómo detectar nuevos, modificados y eliminados."
      ],
      "labs": [
        {
          "scene": 2,
          "label": "Arquitectura reutilizable",
          "hint": "Compara conexiones directas con un flujo por capas."
        },
        {
          "scene": 3,
          "label": "Organiza los procesos",
          "hint": "Arrastra extracciones, transformaciones y consumo a cada capa."
        },
        {
          "scene": 4,
          "label": "¿Carga QVD optimizada?",
          "hint": "Cambia transformaciones y observa cuándo se pierde la lectura optimizada."
        },
        {
          "scene": 5,
          "label": "Recarga incremental",
          "hint": "Prueba estrategias para inserciones, cambios y bajas."
        }
      ],
      "concepts": [
        {
          "title": "Capas con propósito",
          "eyebrow": "Diseño de solución",
          "what": "Una fuente ERP, un archivo de presupuesto y una API no deberían transformarse con reglas distintas en cada aplicación. Conviene separar la obtención de datos, la depuración común y la construcción del modelo destinado al análisis.",
          "risk": "Cada dashboard consulta las mismas fuentes, convierte tipos por su cuenta y define clientes activos con filtros diferentes. El mismo indicador termina teniendo cifras diferentes.",
          "decision": "Organizar Extracción → Transformación → Presentación → Consumo, asignar responsables y separar frecuencias de recarga. Es una arquitectura de referencia, no un requisito obligatorio de Qlik.",
          "example": "La tabla de productos se extrae una vez y se reutiliza para ventas, márgenes y disponibilidad. Una regla central determina las unidades comerciales; el dashboard solo consume productos preparados.",
          "before": "// Cada aplicación repite\nLIB CONNECT TO 'ERP';\nSQL SELECT * FROM Ventas;\n// Transformaciones locales duplicadas",
          "after": "// Proceso de extracción compartido\nVentasRaw:\nSQL SELECT * FROM Ventas;\nSTORE VentasRaw INTO [lib://QVD/VentasRaw.qvd] (qvd);\nDROP TABLE VentasRaw;",
          "validation": "Comparar conteos de origen y extracción; verificar duplicados por llave y documentar cuándo se actualizó cada QVD.",
          "source": "https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Scripting/QVD-files-scripting.htm"
        },
        {
          "title": "QVD y cargas optimizadas",
          "eyebrow": "Persistencia y recargas",
          "what": "QVD es un formato nativo orientado a cargas y reutilización. Qlik puede leerlo en modo optimizado o estándar según la operación; transformar los registros durante el LOAD desde QVD generalmente desactiva la ruta optimizada.",
          "risk": "Convertir fechas y ejecutar lógica fila a fila sobre un QVD durante su lectura puede impedir la carga optimizada, sin que el resultado funcional lo haga evidente.",
          "decision": "Si la transformación es necesaria, evaluar hacerla antes de almacenar el QVD o leer primero el QVD y transformar mediante una segunda carga residente. Medir consumo y tiempo, porque el paso residente también tiene costo.",
          "example": "El campo FechaHora existe en la extracción, pero el análisis diario necesita Fecha sin horas. La transformación puede ubicarse en la preparación, no repetirse en cada app.",
          "before": "Ventas:\nLOAD Date(Floor(FechaHora)) as Fecha,\n     ID_Factura, Venta\nFROM [lib://QVD/VentasRaw.qvd] (qvd);",
          "after": "VentasRaw:\nLOAD *\nFROM [lib://QVD/VentasRaw.qvd] (qvd);\nVentas:\nNoConcatenate LOAD\n  ID_Factura,\n  Date(Floor(FechaHora)) as Fecha,\n  Venta\nResident VentasRaw;\nDROP TABLE VentasRaw;",
          "validation": "Revisar el registro de recarga y comparar tiempos y memoria entre estrategias con idéntico resultado de ventas.",
          "source": "https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Scripting/work-with-QVD-files.htm"
        },
        {
          "title": "Incrementalidad con integridad",
          "eyebrow": "Actualizaciones de origen",
          "what": "Una carga incremental requiere identificar cambios y reconstruir un estado consistente, no limitarse a anexar registros. El origen puede tener actualizaciones de facturas, anulaciones, correcciones e incluso borrados.",
          "risk": "Un proceso que solo agrega nuevas facturas conserva versiones obsoletas y no elimina transacciones anuladas. La recarga termina, pero la cifra final deja de conciliar.",
          "decision": "Definir llave de negocio, marca de modificación o estrategia CDC y mecanismo para eliminaciones. Si el origen no informa bajas, programar conciliaciones o reconstrucciones periódicas.",
          "example": "La factura FV-104 se corrige después de su primera extracción. Si no reemplazas la versión anterior, el importe queda duplicado.",
          "before": "// Riesgo: solo insertamos\nCONCATENATE (VentasHist)\nLOAD * FROM [lib://QVD/VentasNuevas.qvd] (qvd);",
          "after": "// Patrón conceptual\n// 1. Detectar IDs nuevos o modificados.\n// 2. Retirar versiones anteriores de esos IDs.\n// 3. Incorporar versión actual.\n// 4. Aplicar bajas documentadas.\n// 5. Conciliar y persistir.",
          "validation": "Comprobar inserción, actualización y baja con casos controlados; conciliación por período y total antes de publicar.",
          "source": "https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Scripting/QVD-files-scripting.htm"
        }
      ],
      "questions": [
        {
          "q": "Tres aplicaciones repiten la misma conversión de unidades de producto. ¿Cuál es la decisión más sostenible?",
          "options": [
            "Mantener tres fórmulas independientes.",
            "Centralizar la regla común en preparación y versionarla.",
            "Crear una cuarta app que replique las tres."
          ],
          "correct": 1,
          "why": "La lógica compartida se gobierna en una capa reutilizable. Cada aplicación debe seguir validando el resultado según su contexto."
        },
        {
          "q": "La fuente elimina una factura y tu incremental solo busca fechas de creación nuevas. ¿Qué debes revisar?",
          "options": [
            "Nada: el proceso es incremental.",
            "Que haya un mecanismo de bajas o conciliación periódica.",
            "Cambiar todos los QVD a CSV."
          ],
          "correct": 1,
          "why": "Eliminaciones y actualizaciones no se capturan necesariamente mediante una fecha de creación."
        }
      ]
    },
    {
      "id": "modelo",
      "number": "02",
      "title": "Modelamiento y motor asociativo",
      "short": "Modelo asociativo",
      "strap": "Relaciones que conservan el significado de las cifras",
      "question": "¿Por qué un modelo que carga sin errores puede producir indicadores incorrectos?",
      "intro": "Las asociaciones permiten explorar datos sin construir un JOIN para cada consulta; sin embargo, las llaves, sus nombres y las granularidades requieren diseño. Aquí comprobarás cómo una asociación modifica valores posibles y cuándo un modelo distorsiona un presupuesto.",
      "outcome": "Interpretar asociaciones y estados de selección; detectar llaves ambiguas, circularidad y mezclas de granularidad antes de aprobar indicadores.",
      "focus": [
        "Campos compartidos y estados asociativos",
        "Hechos y dimensiones con granularidad explícita",
        "Llaves sintéticas y referencias circulares",
        "Ventas transaccionales y presupuestos centro-mes"
      ],
      "evidence": [
        "Unicidad de las dimensiones por su clave.",
        "Totales de ventas y presupuesto que no se duplican.",
        "Selecciones que respetan el dominio de cada medida."
      ],
      "labs": [
        {
          "scene": 6,
          "label": "Motor asociativo",
          "hint": "Selecciona familia y centro y observa valores posibles y excluidos."
        },
        {
          "scene": 7,
          "label": "Diferencias de granularidad",
          "hint": "Revisa la relación entre ventas por factura y presupuesto mensual."
        },
        {
          "scene": 8,
          "label": "Visor de tablas y llaves",
          "hint": "Investiga campos comunes en un modelo editable."
        },
        {
          "scene": 9,
          "label": "Referencia circular",
          "hint": "Identifica caminos ambiguos y decide cómo resolverlos."
        },
        {
          "scene": 10,
          "label": "Presupuesto sin duplicación",
          "hint": "Evalúa qué interpretación se puede hacer por centro y mes."
        }
      ],
      "concepts": [
        {
          "title": "Cómo funciona la asociación",
          "eyebrow": "Motor asociativo",
          "what": "Qlik vincula valores entre tablas mediante campos con el mismo nombre. Al seleccionar un producto, evalúa valores relacionados y actualiza las visualizaciones. No equivale a materializar todas las tablas en una gran unión SQL.",
          "risk": "Campos llamados Centro en tablas distintas pueden asociarse aunque pertenezcan a definiciones diferentes. La coincidencia de nombres no garantiza igualdad semántica.",
          "decision": "Diseñar y auditar campos comunes de forma explícita. Nombrar de forma distinta atributos que no deban asociarse; usar llaves técnicas controladas cuando convenga.",
          "example": "La elección de familia 'Yogures' reduce ventas y clientes posibles. Los centros sin registros de esa familia pueden aparecer excluidos; el universo cambia sin rehacer SQL.",
          "before": "// Dos campos comparten nombre,\n// pero quizás NO significado\nVentas: LOAD Centro, Importe ...;\nPresupuesto: LOAD Centro, Valor ...;",
          "after": "// Crear claves intencionales y\n// aclarar dimensiones del análisis\nVentas: LOAD %CentroMes, Importe ...;\nPresupuesto: LOAD %CentroMes, Valor ...;",
          "validation": "Probar selecciones por producto, centro y período; contrastar universos posibles con filas del origen.",
          "source": "https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Selections/selection-states.htm"
        },
        {
          "title": "Llaves sintéticas y caminos ambiguos",
          "eyebrow": "Diagnóstico del modelo",
          "what": "Cuando dos tablas comparten más de un campo, Qlik puede generar una llave sintética. No es automáticamente un defecto: es una señal que exige revisar el modelo. Las referencias circulares pueden introducir caminos alternativos de asociación.",
          "risk": "Ventas y presupuesto comparten Centro, Mes y Categoria aunque el presupuesto no fue asignado por categoría. La selección puede sugerir una precisión que los datos no tienen.",
          "decision": "Reducir asociaciones no intencionales; definir campos con significado común y, cuando exista más de un hecho, considerar dimensiones compartidas o llaves al nivel adecuado.",
          "example": "Al seleccionar un producto no debe asumirse que su presupuesto está calculado por ese producto si únicamente existe a nivel centro-mes.",
          "before": "// Coincidencia involuntaria\nVentas: LOAD Centro, Mes, Importe ...;\nPresupuesto: LOAD Centro, Mes, Presupuesto ...;",
          "after": "// Una relación intencional al grano común\nVentas: LOAD Centro&'|'&Mes AS %CentroMes, Importe ...;\nPresupuesto: LOAD Centro&'|'&Mes AS %CentroMes, Presupuesto ...;\n// Evitar campos extra compartidos no planeados.",
          "validation": "Inspeccionar la vista del modelo, investigar $Syn y bucles; validar sumas con y sin filtros de detalle.",
          "source": "https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/DataModeling/view-data-model.htm"
        },
        {
          "title": "Hechos con distinta granularidad",
          "eyebrow": "Conciliación de indicadores",
          "what": "La granularidad determina qué representa una fila. Una venta puede estar a nivel de factura-producto, mientras el presupuesto se define por centro y mes. Unirlos físicamente por centro-mes repite el importe presupuestado por cada venta.",
          "risk": "Presupuesto de un centro por mes: $12 millones. Si el mismo importe aparece en 300 movimientos y se suma, el dashboard podría informar $3.600 millones.",
          "decision": "Mantener hechos separados y relacionarlos a un nivel compartido sin agregar el presupuesto como atributo repetido por transacción. No filtrar presupuesto por producto sin una regla de asignación legítima.",
          "example": "El cumplimiento presupuestal se compara por centro y mes. Para mostrarlo por producto haría falta un presupuesto por producto o una distribución aprobada.",
          "before": "LEFT JOIN (Ventas)\nLOAD Centro, Mes, Presupuesto\nResident Presupuesto;\n// Riesgo: repetición por transacción",
          "after": "// Dos tablas de hechos independientes\n// Ventas(%CentroMes, ...)\n// Presupuesto(%CentroMes, ...)\n// Comprobar una sola fila por centro-mes\n// en el presupuesto.",
          "validation": "Calcular presupuesto total antes y después del modelo; verificar unicidad de centro-mes y el efecto de filtros de producto.",
          "source": "https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/DataModeling/data-model-viewer-overview.htm"
        }
      ],
      "questions": [
        {
          "q": "Una llave sintética aparece en el visor. ¿Cuál es la primera reacción adecuada?",
          "options": [
            "Borrarla siempre sin análisis.",
            "Inspeccionar campos comunes, semántica y efecto sobre agregaciones.",
            "Ignorarla porque Qlik la maneja automáticamente."
          ],
          "correct": 1,
          "why": "Las llaves sintéticas deben investigarse; su existencia no demuestra por sí sola un error, pero puede revelar asociaciones no deseadas."
        },
        {
          "q": "Presupuesto mensual por centro y ventas por producto. ¿Qué no puedes inferir directamente?",
          "options": [
            "Ventas por producto.",
            "Presupuesto específico por producto sin criterio de reparto.",
            "Presupuesto por centro-mes."
          ],
          "correct": 1,
          "why": "El presupuesto no tiene la granularidad de producto; asignarlo requiere una regla de negocio explícita."
        }
      ]
    },
    {
      "id": "scripts",
      "number": "03",
      "title": "Scripts de carga y transformación",
      "short": "Scripts de carga",
      "strap": "Código claro, integraciones seguras y reglas auditables",
      "question": "¿Qué diferencia un script que funciona de uno que otro equipo puede mantener?",
      "intro": "La organización del código, las decisiones de JOIN y el uso de mapeos pueden alterar la integridad del resultado. El laboratorio muestra por qué una relación de uno a muchos puede multiplicar registros sin errores de sintaxis.",
      "outcome": "Organizar cargas Qlik, elegir JOIN / KEEP / ApplyMap según el objetivo y verificar el efecto de las transformaciones sobre hechos y claves.",
      "focus": [
        "Secciones, nombres y reglas identificables",
        "Cardinalidad y semántica de JOIN / KEEP",
        "Mapping Load y ApplyMap con valores faltantes",
        "Llaves compactas y trazabilidad de transformación"
      ],
      "evidence": [
        "Conteo de registros antes y después del JOIN.",
        "Importes conciliados por llave y período.",
        "Scripts legibles, versionados y sin temporales residuales."
      ],
      "labs": [
        {
          "scene": 11,
          "label": "Refactoriza un script",
          "hint": "Diagnostica código disperso y aplica una corrección mantenible."
        },
        {
          "scene": 12,
          "label": "El JOIN que alteró ventas",
          "hint": "Prueba integraciones alternativas y observa duplicados."
        },
        {
          "scene": 13,
          "label": "JOIN, KEEP y ApplyMap",
          "hint": "Selecciona técnica según el problema y sus claves."
        },
        {
          "scene": 14,
          "label": "Diseño de identificadores",
          "hint": "Examina AutoNumber, hashes y ámbito de carga."
        }
      ],
      "concepts": [
        {
          "title": "Scripts organizados y observables",
          "eyebrow": "Estructura y mantenimiento",
          "what": "Un script sostenible separa configuración, extracción, transformaciones, validaciones y persistencia. Las convenciones de nombre y los comentarios explican decisiones y reglas, no describen cada línea sin aportar contexto.",
          "risk": "Campos con nombres genéricos, SQL y LOAD mezclados, tablas temporales activas y reglas dispersas dificultan corregir inconsistencias.",
          "decision": "Nombrar hechos y dimensiones, incluir variables controladas, comentar claves y validaciones, centralizar definiciones y eliminar temporales cuando dejan de utilizarse.",
          "example": "El equipo necesita rastrear por qué una factura se excluyó del monto neto. Debe encontrarse la regla y su evidencia sin leer miles de líneas.",
          "before": "Fact1:\nLOAD * FROM [lib://QVD/data.qvd] (qvd);\nLET x=1;\n// corregir\n// final v4",
          "after": "// 01 - Fuente / Extracción\nVentasRaw:\nLOAD ID_Factura, ClienteID, Venta\nFROM [lib://QVD/VentasRaw.qvd] (qvd);\n// 02 - Validaciones documentadas\nLET vFilasVentas = NoOfRows('VentasRaw');\nTRACE Ventas cargadas: $(vFilasVentas);",
          "validation": "Comprobar conteos, cálculos, dependencias, errores de carga y eliminación de tablas temporales.",
          "source": "https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Scripting/introduction-data-modeling.htm"
        },
        {
          "title": "JOIN, KEEP o Mapping",
          "eyebrow": "La técnica depende del objetivo",
          "what": "JOIN incorpora campos mediante una combinación física y puede multiplicar filas; KEEP filtra conjuntos conservando tablas separadas; Mapping Load prepara búsquedas puntuales accesibles mediante ApplyMap. No son equivalentes funcionales.",
          "risk": "Aplicar un LEFT JOIN de ventas contra costos históricos con varias vigencias por producto multiplica facturas, unidades e importes.",
          "decision": "Verificar unicidad de la tabla de búsqueda por clave y vigencia; si necesitas un atributo, evaluar mapeo de una única coincidencia válida; si el caso es multivaluado, resolverlo según el modelo.",
          "example": "Producto P01 tiene dos costos históricos. Una factura de febrero debe tomar el costo vigente en febrero, no ambos costos.",
          "before": "LEFT JOIN (Ventas)\nLOAD ProductoID, Costo\nResident CostosHistoricos;\n// P01 tiene dos costos: multiplica ventas",
          "after": "// Primero resolver costo vigente por fecha\n// y producto: una sola coincidencia válida.\n// Después decidir Mapping o JOIN\n// con cardinalidad verificada.\n// Conciliar suma de Venta antes y después.",
          "validation": "Medir total de ventas y cantidad de filas antes/después; revisar claves sin correspondencia y claves con múltiples coincidencias.",
          "source": "https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Scripting/use-mapping-as-alternative-join.htm"
        },
        {
          "title": "Llaves y conversiones",
          "eyebrow": "Precisión y memoria",
          "what": "Las llaves pueden ser compuestas, de texto o autonumeradas. AutoNumberHash128 genera identificadores enteros para la sesión de carga; no se deben usar como IDs persistentes entre procesos de recarga independientes.",
          "risk": "Generar por separado una llave autonumerada en dos apps y asumir que el entero identifica exactamente la misma relación es incorrecto.",
          "decision": "Seleccionar una clave semántica y estable cuando el intercambio entre procesos lo exija. Considerar Hash128 para persistencia y AutoNumberHash128 para asociaciones dentro de la misma carga, con validación.",
          "example": "La dimensión Producto-Centro se comparte entre dos modelos; la llave persistida debe poder reconstruirse sin depender del orden de carga.",
          "before": "// Riesgo conceptual\nAutoNumberHash128(ProductoID,CentroID) AS ID\n// en procesos independientes",
          "after": "// Clave persistente\nHash128(ProductoID, CentroID) AS %ProductoCentro;\n// En una misma carga también puede\n// evaluarse AutoNumberHash128.",
          "validation": "Controlar colisiones lógicas, nulos, normalización de entradas y equivalencia de claves entre modelos.",
          "source": "https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Scripting/CounterFunctions/autonumberhash128.htm"
        }
      ],
      "questions": [
        {
          "q": "Un JOIN duplica el total monetario. ¿Qué revisas primero?",
          "options": [
            "Cambiarlo por INNER JOIN sin medir.",
            "Cardinalidad, llaves de cruce y vigencia del maestro.",
            "Quitar los registros que sobran al azar."
          ],
          "correct": 1,
          "why": "Si hay varias coincidencias por clave, el JOIN puede multiplicar filas. La solución empieza entendiendo la relación real."
        },
        {
          "q": "Necesitas añadir una categoría única por ProductoID a cada venta. ¿Qué técnica podrías considerar?",
          "options": [
            "Mapping Load + ApplyMap, validando unicidad y faltantes.",
            "Una referencia circular intencional.",
            "AutoNumber sin revisar los productos."
          ],
          "correct": 0,
          "why": "ApplyMap es apropiado para búsquedas de un solo valor, siempre que el mapa sea correcto y tenga una política para no encontrados."
        }
      ]
    },
    {
      "id": "rendimiento",
      "number": "04",
      "title": "Rendimiento y optimización",
      "short": "Rendimiento",
      "strap": "Medir el costo real de cada decisión técnica",
      "question": "¿Qué hay que medir para demostrar que una optimización realmente funcionó?",
      "intro": "El rendimiento no se reduce al tamaño de un archivo QVF. Depende de la memoria durante la recarga y el análisis, las estructuras de datos, la cardinalidad, las expresiones y el volumen de objetos. La mejora debe comprobarse midiendo tiempos, memoria y respuesta de los objetos en condiciones comparables.",
      "outcome": "Diagnosticar cuellos de botella y seleccionar cambios medibles sin perder precisión ni alterar la semántica del modelo.",
      "focus": [
        "Memoria en recarga y consumo analítico",
        "Cardinalidad, ancho y campos usados",
        "QVD optimizado vs transformación en LOAD",
        "Expresiones, objetos y evaluación real"
      ],
      "evidence": [
        "Línea base documentada antes del cambio.",
        "Comparación de tiempo, recursos y respuesta con mismo caso de prueba.",
        "Conciliación funcional posterior a la optimización."
      ],
      "labs": [
        {
          "scene": 15,
          "label": "Simulador de cardinalidad",
          "hint": "Cambia volumen, valores distintos y ancho de campo; interpreta el índice pedagógico."
        },
        {
          "scene": 4,
          "label": "Lectura optimizada de QVD",
          "hint": "Evalúa cambios que impiden utilizar el modo optimizado."
        },
        {
          "scene": 16,
          "label": "Plan de diagnóstico",
          "hint": "Prioriza mediciones y controles antes de intervenir."
        }
      ],
      "concepts": [
        {
          "title": "No confundir indicadores de rendimiento",
          "eyebrow": "Medición",
          "what": "Tamaño en disco, huella de memoria del modelo, pico de recarga, tiempo del script y latencia de una visualización son medidas diferentes. Un cambio positivo en una no garantiza mejoras en todas las demás.",
          "risk": "Eliminar campos hasta reducir el archivo sin medir gráficos o memoria; reportar un porcentaje de ahorro como si fuera capacidad productiva real.",
          "decision": "Tomar una línea base por escenario y comparar exactamente los mismos datos, filtros, consultas y contexto de motor antes y después de cualquier cambio.",
          "example": "Una aplicación recarga más rápido tras eliminar una transformación, pero el gráfico de margen sigue lento por expresiones repetidas. Se necesitan diagnósticos distintos.",
          "before": "// Prueba incompleta\n// 'El archivo quedó 30 % más pequeño;\n// por tanto todo rinde 30 % mejor.'",
          "after": "// Evidencia esperada:\n// Tamaño QVF / Memoria app\n// Tiempo de recarga / Pico de memoria\n// Latencia de KPI y gráfico críticos\n// Mismo dataset y filtros\n// Totales de control idénticos.",
          "validation": "Línea base, comparación de recursos y conciliación de resultados en un entorno comparable.",
          "source": "https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Apps/app-performance.htm"
        },
        {
          "title": "Cardinalidad y estructuras",
          "eyebrow": "Complejidad del modelo",
          "what": "El número de valores distintos de un campo, su longitud y su uso en asociaciones contribuyen a la complejidad. Identificadores de texto extensos y timestamps a precisión innecesaria pueden afectar la economía del modelo.",
          "risk": "Conservar timestamp por milisegundo cuando el análisis utiliza solo la fecha, o cargar decenas de campos de observaciones que ninguna vista usa.",
          "decision": "Revisar campos no usados, limpiar columnas, agrupar en preparación cuando no se necesite detalle y evaluar claves compactas dentro de una misma recarga. Evitar pérdida de precisión en valores monetarios.",
          "example": "La hora exacta no es necesaria para la revisión mensual de ventas; se conserva solo cuando respalda una pregunta analítica explícita.",
          "before": "LOAD FechaHora,\n     ObservacionLibre,\n     LlaveTextoDe80Caracteres,\n     Importe\nFROM ...;",
          "after": "LOAD Date(Floor(FechaHora)) AS Fecha,\n     Hash128(ClienteID,ProductoID) AS %ClienteProducto,\n     Importe\nFROM ...;\n// Si se requieren datos granulares, conservarlos.",
          "validation": "Verificar requerimientos funcionales y comparar cardinalidad por campo, memoria y tiempo de respuesta.",
          "source": "https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Apps/app-performance.htm"
        },
        {
          "title": "Optimizar sin mover el problema",
          "eyebrow": "Recarga y consumo",
          "what": "Desplazar trabajo del QVD al dashboard puede reducir tiempo de recarga pero aumentar la latencia de objetos. El diseño debe evaluar el costo de la transformación en cada etapa.",
          "risk": "Conservar una expresión costosa duplicada en 15 gráficos esperando que optimizar el script resuelva todos los tiempos.",
          "decision": "Centralizar reglas estables, reutilizar elementos maestros y medir expresiones críticas. Qlik Cloud dispone de evaluación de rendimiento de apps según edición y disponibilidad.",
          "example": "Un dashboard recalcula el mismo margen por familias y por centros. Puedes revisar reutilización y cálculo previo si la semántica no depende de las selecciones.",
          "before": "// Múltiples gráficos repiten\n// expresiones complejas independientes",
          "after": "// Definir la métrica de negocio y\n// reutilizar elementos maestros.\n// Considerar precálculo solamente\n// si conserva el comportamiento\n// esperado bajo selecciones.",
          "validation": "Comparar resultados de consultas críticas, latencia y recursos antes/después, con mismas selecciones.",
          "source": "https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Apps/app-performance-evaluation.htm"
        }
      ],
      "questions": [
        {
          "q": "Un QVF bajó de tamaño, pero el dashboard sigue lento. ¿Qué haces?",
          "options": [
            "Declarar la optimización exitosa.",
            "Medir objetos, expresiones y memoria con un caso comparable.",
            "Desactivar todas las selecciones."
          ],
          "correct": 1,
          "why": "El tamaño de archivo y la latencia de visualizaciones miden aspectos distintos."
        },
        {
          "q": "Un simulador muestra una caída del índice de complejidad. ¿Qué puedes concluir?",
          "options": [
            "Que el ahorro real de RAM es el mismo porcentaje.",
            "Que es una ilustración que requiere una medición real en Qlik.",
            "Que la app ya está lista para publicar."
          ],
          "correct": 1,
          "why": "Un índice de complejidad no demuestra una mejora real del rendimiento; se necesitan pruebas controladas."
        }
      ]
    },
    {
      "id": "gobierno",
      "number": "05",
      "title": "Estándares, documentación y mantenimiento",
      "short": "Gobierno y calidad",
      "strap": "Que otro desarrollador pueda entender, operar y mantener la solución",
      "question": "¿Qué evidencias necesitas para aprobar un desarrollo y mantenerlo seis meses después?",
      "intro": "Las buenas prácticas son acuerdos observables del equipo, no etiquetas en un documento. La calidad debe poder auditarse con controles de llaves, conciliación, cambios, seguridad, documentación y pruebas para publicación.",
      "outcome": "Aplicar estándares técnicos, definir evidencia de calidad y diferenciar acceso a la app de reducción real de datos, atendiendo a las particularidades de Cloud y Windows.",
      "focus": [
        "Nomenclatura y elementos maestros",
        "Versiones, responsables y trazabilidad",
        "Conciliaciones, nulos y maestros incompletos",
        "Section Access y accesos por edición"
      ],
      "evidence": [
        "Registro de modificaciones y plan de recuperación.",
        "Pruebas funcionales de filtros e indicadores.",
        "Validación de acceso y reducción de datos con perfiles de prueba."
      ],
      "labs": [
        {
          "scene": 17,
          "label": "Estándares reutilizables",
          "hint": "Acordar convención de nombres, variables y evidencias."
        },
        {
          "scene": 18,
          "label": "Paso a producción",
          "hint": "Clasifica los hallazgos y decide si publicar."
        },
        {
          "scene": 19,
          "label": "Seguridad y acceso",
          "hint": "Explora la diferencia entre acceso a app y reducción de datos."
        }
      ],
      "concepts": [
        {
          "title": "Estándares que realmente ayudan",
          "eyebrow": "Reglas de desarrollo compartidas",
          "what": "Convenciones de nombres, variables y elementos maestros facilitan la revisión. Documentar quién define cada indicador, qué campos lo componen y qué excepciones admite ayuda a evitar cifras contradictorias.",
          "risk": "El indicador Margen se define de tres maneras distintas y nadie puede identificar cuál corresponde a la regla de negocio vigente.",
          "decision": "Definir un glosario versionado de métricas; emplear nombres coherentes, reutilización y revisión de cambios. Qlik Deployment Framework puede orientar la estructura, pero no es obligatorio.",
          "example": "El equipo acuerda 'Ventas Netas = Venta - Descuentos' y documenta el cálculo, filtros aplicables, propietario y validación de origen.",
          "before": "LET vVenta = Sum(Venta);\nLET vIngresos = Sum(Venta)-Sum(Descuento);\n// Dos definiciones para un mismo KPI",
          "after": "// Definición de métrica única\n// Nombre: Ventas Netas\n// Expresión maestra aprobada:\nSum(Venta)-Sum(Descuento)\n// Propietario, versión y prueba registrados.",
          "validation": "Confrontar catálogo de métricas con la implementación real y probar casos límite.",
          "source": "https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Apps/app-performance.htm"
        },
        {
          "title": "Calidad y aceptación",
          "eyebrow": "Controles previos",
          "what": "Un pipeline correcto debe verificar conteo de registros, duplicidad de claves, huérfanos, nulos, reglas y conciliación de importes. Las alertas se priorizan según impacto funcional, no solo por su apariencia técnica.",
          "risk": "Publicar una app con recarga exitosa aunque las ventas no concilien con el ERP o existan credenciales en el script.",
          "decision": "Preparar una matriz de controles: dato, resultado esperado, evidencia, responsable, decisión y fecha. Definir hallazgos bloqueantes y qué excepciones tienen justificación.",
          "example": "Dos clientes con la misma clave se cargaron como maestro; la revisión identifica qué procesos pueden duplicar el resultado.",
          "before": "// Criterio insuficiente\n// Recarga = OK → publicar",
          "after": "// Criterio verificable\n// Filas, duplicados, nulos, huérfanos\n// Ventas vs ERP / Presupuesto vs origen\n// Revisión de accesos y expresiones\n// Aprobación del dueño del indicador",
          "validation": "Registrar el resultado de cada control y la evidencia de su ejecución con datos de prueba.",
          "source": "https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/DataModeling/data-model-viewer-overview.htm"
        },
        {
          "title": "Seguridad y mantenibilidad",
          "eyebrow": "Acceso y reducción",
          "what": "Permisos de espacios y aplicaciones no equivalen a limitar las filas que un usuario puede ver. Section Access permite aplicar reducción de datos según las reglas definidas y requiere pruebas cuidadosas; los mecanismos de administración varían entre Qlik Cloud y Qlik Sense Enterprise on Windows.",
          "risk": "Conceder acceso a una app y asumir que cada comercial solo puede ver su región, sin controles de reducción configurados y validados.",
          "decision": "Aplicar mínimo privilegio, revisar credenciales y conexiones, documentar Section Access cuando corresponda y probar perfiles, accesos y excepciones antes de producción.",
          "example": "Un gerente regional debe visualizar únicamente su información autorizada, sin que las asociaciones filtren incorrectamente el presupuesto.",
          "before": "// Suposición insegura\n// 'Pertenece al grupo de usuarios,\n// así que verá solo su región'.",
          "after": "// Probar dos capas separadas:\n// 1. Permiso de espacio y aplicación.\n// 2. Reducción de filas con Section Access,\n// cuando exista necesidad funcional.",
          "validation": "Iniciar sesión con perfiles de prueba representativos y comprobar visibilidad, reducción y coherencia de importes.",
          "source": "https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Apps/app-performance.htm"
        }
      ],
      "questions": [
        {
          "q": "La recarga terminó bien, pero ventas no concilia con la fuente. ¿Se aprueba producción?",
          "options": [
            "Sí, los gráficos se ven coherentes.",
            "No, primero se investiga y documenta la discrepancia.",
            "Sí, si la app está bien diseñada."
          ],
          "correct": 1,
          "why": "La conciliación es un control fundamental de calidad. La ejecución técnica exitosa no valida el indicador."
        },
        {
          "q": "Un usuario puede abrir una app. ¿Qué significa sobre las filas que verá?",
          "options": [
            "Que automáticamente solo verá su región.",
            "Que tiene acceso a la app; la reducción de datos se controla por separado.",
            "Que siempre verá las mismas cifras que el administrador."
          ],
          "correct": 1,
          "why": "La autorización para acceder y el control de datos por fila son capas distintas."
        }
      ]
    },
    {
      "id": "visualizacion",
      "number": "06",
      "title": "Visualización y experiencia de usuario",
      "short": "Visualización",
      "strap": "Hacer que una aplicación correcta también sea útil",
      "question": "¿Puede una visualización técnicamente válida inducir una decisión equivocada?",
      "intro": "Un dashboard debe responder preguntas, no demostrar cuántos objetos caben en una hoja. Evaluaremos jerarquía, escalas, colores, filtros y coherencia de indicadores, manteniendo las mismas cifras al pasar de Dashboard a Analysis y Reporting.",
      "outcome": "Elegir objetos apropiados, corregir sesgos visuales y estructurar la navegación para usuarios con diferentes niveles de detalle.",
      "focus": [
        "Pregunta de negocio antes que tipo de gráfico",
        "Jerarquía, escalas, etiquetas y contexto",
        "Consistencia de filtros y expresiones maestras",
        "Dashboard → Analysis → Reporting como patrón de navegación"
      ],
      "evidence": [
        "Un KPI responde a una pregunta explícita.",
        "Las escalas no distorsionan las diferencias.",
        "Las tres vistas DAR concilian medidas y dimensiones."
      ],
      "labs": [
        {
          "scene": 20,
          "label": "Detecta distorsiones visuales",
          "hint": "Revisa escalas, contexto y su impacto en la interpretación."
        },
        {
          "scene": 21,
          "label": "Rediseña el dashboard",
          "hint": "Cambia cinco decisiones y compara el resultado."
        },
        {
          "scene": 22,
          "label": "Dashboard · Analysis · Reporting",
          "hint": "Navega las tres necesidades con los mismos datos."
        },
        {
          "scene": 23,
          "label": "Definición de indicadores",
          "hint": "Comprueba qué debe responder cada indicador."
        }
      ],
      "concepts": [
        {
          "title": "La pregunta guía la visualización",
          "eyebrow": "Diseño por decisión",
          "what": "Los objetos deben priorizar qué ocurrió, por qué ocurrió y qué acción tomar. El tipo de gráfico depende de la comparación; los títulos deben expresar unidad, contexto y período.",
          "risk": "Un dashboard muestra doce KPI repetidos y el usuario no identifica si cayó el cumplimiento presupuestal ni en qué centro ocurrió.",
          "decision": "Definir preguntas y audiencia; priorizar pocos indicadores y ofrecer detalle progresivo. Mostrar unidades, comparativos y fechas cuando sean importantes.",
          "example": "En lugar de 'Ventas', usar 'Ventas netas del semestre (COP)' y complementarlas con variación frente al presupuesto disponible por centro y mes.",
          "before": "Título: Ventas\nMétrica: 486\nPeríodo: ¿?\nUnidad: ¿?\n12 objetos redundantes",
          "after": "Título: Ventas netas · ene-jun 2026\nUnidad: COP\nComparación: presupuesto centro-mes\nDetalle: centros con mayor desviación",
          "validation": "Probar que un usuario identifique la conclusión principal y los datos que la sustentan.",
          "source": "https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Visualizations/create-viz-best-practices.htm"
        },
        {
          "title": "Escalas, color y comparación",
          "eyebrow": "Evitar sesgos",
          "what": "Un eje truncado puede exagerar diferencias entre barras; demasiados colores impiden seguir categorías y la selección de un filtro puede dejar gráficos sin contexto. La escala, la clasificación y las etiquetas requieren intención.",
          "risk": "Dos centros con ventas muy similares aparentan una diferencia enorme cuando el eje comienza cerca del valor mínimo y no en cero.",
          "decision": "Para gráficos de barras de magnitud, preferir el origen en cero; usar líneas cuando interese la tendencia y priorizar colores consistentes con significado. Proveer contexto a los filtros.",
          "example": "Una barra de 102 y otra de 108 parecen muy separadas si el eje comienza en 100. El gráfico debe presentar la comparación completa.",
          "before": "Centro A ████████ 102\nCentro B ████████████████ 108\nEje visual: inicia en 100",
          "after": "Centro A █████████████████ 102\nCentro B ██████████████████ 108\nEje visual: inicia en 0",
          "validation": "Revisar interpretación de escala y valores, no solo estética. Comprobar que gráficos respondan a selecciones coherentes.",
          "source": "https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Visualizations/when-to-use-visualizations.htm"
        },
        {
          "title": "DAR: navegar según necesidad",
          "eyebrow": "Dashboard · Analysis · Reporting",
          "what": "DAR organiza la experiencia en tres niveles complementarios: Dashboard sintetiza el estado, Analysis permite explorar hipótesis y Reporting presenta detalle para auditoría. Es un patrón de organización, no una imposición del producto.",
          "risk": "La misma pantalla mezcla el KPI ejecutivo con cientos de líneas de transacción, filtros duplicados y descripciones técnicas.",
          "decision": "Presentar un dashboard con prioridades, análisis por centros/familias y reporte transaccional; mantener definiciones de métricas consistentes y permitir navegación libre.",
          "example": "El usuario ve 92 % de cumplimiento, pasa a análisis para descubrir un centro rezagado y abre reporte para revisar facturas.",
          "before": "Una sola hoja con 20 gráficos,\n14 filtros y tabla de 1.570 filas",
          "after": "Dashboard → ¿Qué ocurre?\nAnalysis → ¿Dónde y por qué?\nReporting → ¿Qué registros lo explican?",
          "validation": "Conciliar totales en las tres vistas y completar una tarea guiada de búsqueda de causa.",
          "source": "https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Visualizations/create-viz-best-practices.htm"
        }
      ],
      "questions": [
        {
          "q": "Dos barras comparan 102 y 108 unidades con eje que inicia en 100. ¿Cuál es el riesgo?",
          "options": [
            "Que se exagera visualmente la diferencia.",
            "Que no es posible mostrar barras con números.",
            "Que los valores siempre son incorrectos."
          ],
          "correct": 0,
          "why": "La escala truncada en una barra de magnitud puede distorsionar la proporción percibida."
        },
        {
          "q": "Un gerente detecta baja ejecución y necesita llegar a facturas. ¿Qué recorrido DAR tiene sentido?",
          "options": [
            "Dashboard → Analysis → Reporting.",
            "Reporting → eliminar filtros → Dashboard.",
            "Crear tres aplicaciones sin métricas compartidas."
          ],
          "correct": 0,
          "why": "DAR organiza una vista general, la exploración y el detalle conciliable, manteniendo la definición de los KPI."
        }
      ]
    }
  ],
  "finalMeta": {
    "title": "Caso integrador: auditoría de una aplicación de ventas",
    "steps": [
      "Revisar arquitectura y QVD",
      "Confirmar las relaciones y la granularidad",
      "Evaluar el script y sus integraciones",
      "Comparar rendimiento con línea base",
      "Verificar calidad y accesos",
      "Validar la experiencia analítica"
    ],
    "sourceLinks": [
      "https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Scripting/QVD-files-scripting.htm",
      "https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/DataModeling/view-data-model.htm",
      "https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Apps/app-performance.htm",
      "https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Visualizations/create-viz-best-practices.htm"
    ]
  }
};
