// Banco de evaluación integral Qlik Studio · Colanta v13.
// Respuestas correctas y criterios se utilizan ÚNICAMENTE en el servidor.
export const moduleTitles = [
  "Arquitectura y organización de datos",
  "Modelamiento y motor asociativo",
  "Scripts de carga y transformación",
  "Rendimiento y optimización",
  "Estándares, documentación y mantenimiento",
  "Visualización y experiencia de usuario"
];
export const examBank = [
  [
    {
      "topic": "Capas",
      "stem": "Ventas, Margen y Distribución consultan 3 veces las mismas facturas del ERP. ¿Qué arquitectura reduce carga y mantiene reutilización?",
      "options": [
        "Tres SELECT independientes por app",
        "Una extracción controlada, transformación común en QVD y consumidores",
        "Una tabla pegada manualmente en cada hoja",
        "Tres copias del mismo script con cambios locales"
      ],
      "correct": 1,
      "code": "",
      "why": "El QVD compartido reduce extracciones repetidas y permite una regla de transformación auditada.",
      "id": "m1q01"
    },
    {
      "topic": "STORE QVD",
      "stem": "El script generó FactVentas. ¿Qué sentencia persiste un QVD reutilizable?",
      "options": [
        "EXPORT FactVentas TO QVD;",
        "LOAD FactVentas INTO [lib://Datos/FactVentas.qvd];",
        "STORE FactVentas INTO [lib://Datos/FactVentas.qvd] (qvd);",
        "SAVE FactVentas AS CSV (qvd);"
      ],
      "correct": 2,
      "code": "FactVentas:\nLOAD IdFactura, Fecha, VentaNeta\nRESIDENT StagingVentas;",
      "why": "STORE ... (qvd) escribe el conjunto que reutilizarán los consumidores.",
      "id": "m1q02"
    },
    {
      "topic": "Consumo",
      "stem": "¿Cuál carga lee el QVD ya preparado sin consultar otra vez el ERP?",
      "options": [
        "SELECT * FROM [lib://Datos/FactVentas.qvd];",
        "LOAD * FROM [lib://Datos/FactVentas.qvd] (qvd);",
        "STORE FactVentas INTO FactVentas;",
        "JOIN FactVentas WITH ERP;"
      ],
      "correct": 1,
      "code": "// Extracto de un consumidor Qlik Sense",
      "why": "LOAD ... FROM ... (qvd) permite reutilizar datos preparados.",
      "id": "m1q03"
    },
    {
      "topic": "Dependencias",
      "stem": "La extracción diaria falla, pero tres aplicaciones siguen recargando. ¿Qué control protege los datos publicados?",
      "options": [
        "Orquestar la extracción y habilitar consumidores después de validar QVD",
        "Cambiar el título de las apps",
        "Ejecutar los consumidores aunque falle origen",
        "Desactivar auditoría de errores"
      ],
      "correct": 0,
      "code": "",
      "why": "Las dependencias de carga evitan publicar modelos apoyados en versiones incompletas.",
      "id": "m1q04"
    },
    {
      "topic": "Reglas únicas",
      "stem": "Una app resta devoluciones y otra no. ¿Dónde debe normalizarse la definición compartida?",
      "options": [
        "En el color del indicador",
        "En un Excel local de cada analista",
        "En tres KPIs distintos",
        "En una transformación certificada y documentada que comparten las apps"
      ],
      "correct": 3,
      "code": "VentaNeta = VentaBruta - Descuento - Devolucion",
      "why": "Una única definición estable impide interpretaciones inconsistentes entre consumidores.",
      "id": "m1q05"
    },
    {
      "topic": "Validación",
      "stem": "La recarga QVD finalizó sin error. ¿Qué evidencia adicional necesitas antes de publicarla?",
      "options": [
        "Cantidad de hojas de la app",
        "Filas, claves e importes reconciliados con el origen",
        "Número de usuarios conectados",
        "Solo duración del mensaje de éxito"
      ],
      "correct": 1,
      "code": "",
      "why": "La finalización técnica no garantiza integridad ni conciliación del conjunto.",
      "id": "m1q06"
    },
    {
      "topic": "Carga incremental",
      "stem": "¿Cuál es el riesgo de agregar solamente las filas nuevas si el ERP también corrige y anula facturas?",
      "options": [
        "Se mantienen versiones antiguas o registros anulados",
        "El QVD se vuelve tabla SQL",
        "Los filtros se apagan",
        "Qlik borra automáticamente el histórico"
      ],
      "correct": 0,
      "code": "Historico:\nLOAD * FROM [lib://QVD/ventas.qvd] (qvd);\nCONCATENATE LOAD * FROM [lib://ERP/novedades.qvd] (qvd);",
      "why": "Un incremental debe considerar altas, modificaciones y anulaciones.",
      "id": "m1q07"
    },
    {
      "topic": "Trazabilidad",
      "stem": "¿Qué metadatos permiten rastrear una cifra desde la app hasta el origen?",
      "options": [
        "Solo una captura del gráfico",
        "Solo el nombre comercial de la hoja",
        "Fuente, reglas, timestamp de extracción, conteos y versión del QVD",
        "Únicamente colores y tipografía"
      ],
      "correct": 2,
      "code": "",
      "why": "La trazabilidad vincula fuentes, reglas y controles de calidad.",
      "id": "m1q08"
    },
    {
      "topic": "Consumo aislado",
      "stem": "¿Qué ventaja obtiene una cuarta app nueva al consumir el QVD certificado?",
      "options": [
        "Hereda las reglas preparadas sin repetir toda la extracción",
        "Debe reemplazar a las otras tres",
        "Convierte el QVD en un dashboard",
        "Accede sin permisos al ERP"
      ],
      "correct": 0,
      "code": "LOAD IdProducto, VentaNeta\nFROM [lib://Datos/FactVentas.qvd] (qvd);",
      "why": "El patrón desacopla origen y consumidores, y favorece escalabilidad.",
      "id": "m1q09"
    },
    {
      "topic": "Arquitectura de capas",
      "stem": "¿En qué capa conviene aplicar tipificación y estandarización reutilizables?",
      "options": [
        "En la transformación controlada entre extracción y consumo",
        "En un botón de navegación",
        "Nunca, cada app debe interpretarlas",
        "Solo en cada visualización"
      ],
      "correct": 0,
      "code": "",
      "why": "La capa compartida reduce duplicidad de lógica y facilita mantenimiento.",
      "id": "m1q10"
    }
  ],
  [
    {
      "topic": "Grano",
      "stem": "Una tabla tiene facturas y otra metas por producto-mes. ¿Qué acción evita duplicar metas?",
      "options": [
        "Multiplicar las metas por número de facturas",
        "Sumar ambas tablas con CONCATENATE",
        "LEFT JOIN de metas a cada factura",
        "Mantener hechos separados y asociarlos por claves del grano adecuado"
      ],
      "correct": 3,
      "code": "",
      "why": "El JOIN 1:N puede repetir el presupuesto por cada factura.",
      "id": "m2q01"
    },
    {
      "topic": "Cálculo",
      "stem": "Ventas $5.000.000 y presupuesto aprobado $6.500.000. ¿Cuál es el cumplimiento sin duplicación?",
      "options": [
        "47,62 %",
        "130,00 %",
        "76,92 %",
        "65,00 %"
      ],
      "correct": 2,
      "code": "Cumplimiento = 100 * Ventas / Presupuesto",
      "why": "5.000.000 / 6.500.000 = 76,92 %.",
      "id": "m2q02"
    },
    {
      "topic": "Claves",
      "stem": "¿Cuál es un riesgo de tener dos o más campos comunes no intencionales entre dos tablas?",
      "options": [
        "Convierte las fechas automáticamente",
        "Siempre optimiza las asociaciones",
        "Puede crear una clave sintética y relaciones ambiguas",
        "Elimina los nulos"
      ],
      "correct": 2,
      "code": "FactVentas: LOAD IdProducto, Mes, Venta ...;\nFactMeta: LOAD IdProducto, Mes, Presupuesto ...;",
      "why": "Las asociaciones múltiples deben diseñarse conscientemente mediante claves o un modelo apropiado.",
      "id": "m2q03"
    },
    {
      "topic": "Clave compuesta",
      "stem": "¿Qué expresión crea una clave consistente por producto, región y mes en ambas tablas?",
      "options": [
        "Count(IdProducto,Region,Mes)",
        "Sum(IdProducto,Mes)",
        "Rand(IdProducto)",
        "AutoNumberHash128(IdProducto,Region,Mes)"
      ],
      "correct": 3,
      "code": "// FactVentas y FactMeta necesitan un mismo criterio de relación",
      "why": "La misma clave derivada de los mismos valores normalizados evita un JOIN expansivo.",
      "id": "m2q04"
    },
    {
      "topic": "JOIN",
      "stem": "Observa el modelo propuesto. ¿Por qué puede aumentar Sum(Presupuesto)?",
      "options": [
        "Porque QVD siempre duplica datos",
        "Porque el filtro elimina meses",
        "Porque el KPI está verde",
        "Porque una meta por producto se copia a múltiples facturas"
      ],
      "correct": 3,
      "code": "LEFT JOIN (FactVentas)\nLOAD IdProducto, Mes, Presupuesto\nRESIDENT FactMeta;",
      "why": "Al replicarse la meta en filas del detalle, la suma puede inflarse.",
      "id": "m2q05"
    },
    {
      "topic": "Circularidad",
      "stem": "¿Qué práctica ayuda a resolver referencias circulares no intencionales?",
      "options": [
        "Agregar DISTINCT a todas las tablas sin revisar",
        "Ignorar el visor de modelo",
        "Diseñar el camino de asociación, revisar claves y aislar calendarios/puentes",
        "Crear más campos con igual nombre"
      ],
      "correct": 2,
      "code": "",
      "why": "Un modelo asociativo correcto necesita rutas de filtrado intencionales.",
      "id": "m2q06"
    },
    {
      "topic": "Granularidad",
      "stem": "La meta está a nivel producto-mes. ¿Qué campo NO debe formar parte de su grano?",
      "options": [
        "IdFactura",
        "Región cuando la meta se define por región",
        "IdProducto",
        "Mes"
      ],
      "correct": 0,
      "code": "",
      "why": "Una factura pertenece al detalle transaccional, no al nivel de la meta.",
      "id": "m2q07"
    },
    {
      "topic": "Métrica",
      "stem": "¿Cuál expresión es la más segura para una métrica de cumplimiento cuando el presupuesto puede ser cero?",
      "options": [
        "If(Sum(Presupuesto)=0, Null(), Sum(Venta)/Sum(Presupuesto))",
        "Sum(Venta) + Sum(Presupuesto)",
        "Count(Presupuesto)/Count(Venta)",
        "Sum(Venta)/Sum(Presupuesto)"
      ],
      "correct": 0,
      "code": "// Expresión de medida en Qlik Sense",
      "why": "Evitar el denominador cero previene interpretaciones inválidas.",
      "id": "m2q08"
    },
    {
      "topic": "Estados asociativos",
      "stem": "Tras seleccionar un producto en Qlik Sense, ¿qué significa que otro valor quede excluido en el estado asociativo?",
      "options": [
        "Ese valor ha sido borrado físicamente de la base de datos.",
        "La tabla se eliminó y debe recargarse.",
        "El valor se convierte automáticamente en una medida maestra.",
        "No existe combinación posible de ese valor con la selección actual."
      ],
      "correct": 3,
      "code": "// Selección actual: Producto = P01\n// Región = Costa aparece excluida",
      "why": "El motor distingue seleccionados, posibles y excluidos según sus asociaciones; no borra datos.",
      "id": "m2q09"
    },
    {
      "topic": "Pruebas modelo",
      "stem": "¿Qué prueba demuestra que el rediseño asociativo conservó datos correctos?",
      "options": [
        "Comparar filas, claves, ventas y metas agregadas con los totales originales",
        "Cambiar todos los nombres de hojas",
        "Desactivar selecciones",
        "Solo inspeccionar el color de campos"
      ],
      "correct": 0,
      "code": "",
      "why": "La conciliación verifica que el modelo no altere los hechos.",
      "id": "m2q10"
    }
  ],
  [
    {
      "topic": "Anulación",
      "stem": "La factura F001 aparece anulada en novedades. ¿Qué resultado debe quedar en el conjunto vigente?",
      "options": [
        "F001 sigue con su importe previo",
        "F001 excluida del vigente, conservando trazabilidad de la anulación",
        "F001 duplicada con importe negativo sin criterio",
        "Se eliminan todas las facturas"
      ],
      "correct": 1,
      "code": "",
      "why": "Las anulaciones no deben seguir sumándose como ventas vigentes.",
      "id": "m3q01"
    },
    {
      "topic": "Actualización",
      "stem": "F002 cambia de $120.000 a $125.000. ¿Qué estrategia incremental es correcta?",
      "options": [
        "Mantener $120.000 porque ya existe",
        "Multiplicar ambas versiones",
        "Agregar otra fila activa sin invalidar la anterior",
        "Reemplazar versión vigente por la última, con clave y control de cambios"
      ],
      "correct": 3,
      "code": "",
      "why": "Una clave de negocio estable y versionamiento evitan duplicación.",
      "id": "m3q02"
    },
    {
      "topic": "Total",
      "stem": "Tras anular F001, actualizar F002=$125.000 y mantener F003=$90.000, ¿cuál es el total vigente?",
      "options": [
        "$215.000",
        "$335.000",
        "$125.000",
        "$435.000"
      ],
      "correct": 0,
      "code": "",
      "why": "125.000 + 90.000 = 215.000.",
      "id": "m3q03"
    },
    {
      "topic": "Interpretación",
      "stem": "¿Qué devuelve Date#() en una transformación de fecha?",
      "options": [
        "La hora del servidor sin conversión",
        "Una tabla calendario automática",
        "Un valor interpretado desde texto conforme al patrón",
        "Una ruta física de archivo"
      ],
      "correct": 2,
      "code": "LOAD Date#(FechaTexto,'YYYY-MM-DD') as FechaInterpretada ...",
      "why": "Date# interpreta la cadena; Date formatea valores de fecha.",
      "id": "m3q04"
    },
    {
      "topic": "ApplyMap",
      "stem": "¿Qué función conviene usar para sustituir códigos de canal por descripciones con un diccionario simple?",
      "options": [
        "STORE('MapaCanal')",
        "AutoNumber(IdCanal)",
        "NoConcatenate(IdCanal)",
        "ApplyMap('MapaCanal', IdCanal, 'Sin canal')"
      ],
      "correct": 3,
      "code": "MapaCanal: MAPPING LOAD IdCanal, NombreCanal FROM ...;",
      "why": "ApplyMap aplica una correspondencia de forma compacta y explícita.",
      "id": "m3q05"
    },
    {
      "topic": "Duplicados",
      "stem": "Un lote trae F003 repetida. ¿Qué control usarías antes de confirmar la carga?",
      "options": [
        "Eliminar todas las claves",
        "Validar la clave de negocio y contar una única versión vigente",
        "Confiar siempre en CONCATENATE",
        "Duplicar F003 para compensar"
      ],
      "correct": 1,
      "code": "",
      "why": "Las cargas incrementales deben ser idempotentes.",
      "id": "m3q06"
    },
    {
      "topic": "LOAD precedente y residente",
      "stem": "¿Qué caracteriza a una carga precedente (preceding LOAD) en Qlik Sense frente a usar RESIDENT?",
      "options": [
        "Una carga precedente solo se permite dentro de un gráfico.",
        "El LOAD superior transforma el resultado del LOAD inferior sin exigir almacenar una tabla intermedia residente.",
        "La carga RESIDENT consulta siempre el ERP y nunca una tabla cargada.",
        "La carga precedente publica automáticamente un QVD."
      ],
      "correct": 1,
      "code": "LOAD Id, Date(Fec) as Fecha\n;\nLOAD Id, Date#(FechaTexto,'YYYY-MM-DD') as Fec\nFROM [lib://Datos/Fuente.csv] (txt,utf8,embedded labels,delimiter is ',');",
      "why": "La carga precedente encadena operaciones de LOAD; RESIDENT utiliza una tabla ya cargada en memoria.",
      "id": "m3q07"
    },
    {
      "topic": "Tablas temporales",
      "stem": "Después de STORE el resultado final, ¿qué conviene hacer con tablas temporales que ya no se usan?",
      "options": [
        "Mantenerlas siempre residentes",
        "DROP TABLE de las temporales tras validar dependencias",
        "Cambiarles el título",
        "Convertirlas en variables globales"
      ],
      "correct": 1,
      "code": "STORE FactVentas INTO [lib://QVD/FactVentas.qvd] (qvd);",
      "why": "Liberar tablas intermedias reduce riesgos de asociaciones accidentales y uso de recursos.",
      "id": "m3q08"
    },
    {
      "topic": "Control de errores",
      "stem": "¿Qué opción proporciona mejor auditoría de recarga?",
      "options": [
        "Logs de etapas, conteos, validación y manejo explícito de errores",
        "Desactivar todas las trazas",
        "Ignorar códigos de error",
        "Solo TRACE 'Fin' aunque falle"
      ],
      "correct": 0,
      "code": "TRACE 'Inicia transformación';\n// ... proceso ...",
      "why": "Las bitácoras útiles incluyen resultado y evidencia de integridad.",
      "id": "m3q09"
    },
    {
      "topic": "Prueba incremental",
      "stem": "¿Qué escenario debe pasar la carga antes de desplegarla?",
      "options": [
        "Cambiar las fechas manualmente",
        "Omitir pruebas de anulaciones",
        "El mismo archivo se procesa dos veces sin crear duplicados",
        "Solo una carga con cero registros"
      ],
      "correct": 2,
      "code": "",
      "why": "La idempotencia y control de cambios son fundamentales para cargas repetibles.",
      "id": "m3q10"
    }
  ],
  [
    {
      "topic": "Comparabilidad",
      "stem": "A: 1 M de filas en 80 s; B: 600 mil filas en 60 s. ¿Puede afirmarse mejora atribuible al código?",
      "options": [
        "Sí, porque B tiene menos filas",
        "Solo mirando el QVF",
        "Sí, 25 % sin más pruebas",
        "No; comparar mismo volumen, entorno y criterios"
      ],
      "correct": 3,
      "code": "",
      "why": "Volúmenes diferentes invalidan una comparación directa.",
      "id": "m4q01"
    },
    {
      "topic": "Lectura QVD",
      "stem": "¿Qué acción puede deteriorar una carga QVD optimizada?",
      "options": [
        "Leer campos sin transformación",
        "Aplicar expresiones complejas al cargar cada registro",
        "Usar un QVD reutilizable",
        "Registrar la duración"
      ],
      "correct": 1,
      "code": "LOAD Id, Upper(Descripcion) AS Descripcion FROM [lib://QVD/Datos.qvd] (qvd);",
      "why": "Las transformaciones en la lectura pueden evitar la ruta optimizada.",
      "id": "m4q02"
    },
    {
      "topic": "Alta cardinalidad",
      "stem": "Un modelo tiene un texto libre único por cada factura. ¿Qué medida considerarías?",
      "options": [
        "Transformarlo en un gráfico de torta",
        "Crear un JOIN adicional",
        "Revisar necesidad del campo y cardinalidad antes de incorporarlo",
        "Duplicarlo en cada tabla"
      ],
      "correct": 2,
      "code": "",
      "why": "Campos de alta cardinalidad no necesarios pueden incrementar la huella en memoria.",
      "id": "m4q03"
    },
    {
      "topic": "Diagnóstico",
      "stem": "Recarga lenta, memoria alta y objeto lento. ¿Cuál es el mejor diagnóstico inicial?",
      "options": [
        "Borrar hojas al azar",
        "Cambiar el esquema de colores",
        "Una única métrica: tamaño QVF",
        "Medir por separado recarga, memoria del modelo y tiempo de respuesta de objetos"
      ],
      "correct": 3,
      "code": "",
      "why": "Diferentes síntomas necesitan mediciones diferentes.",
      "id": "m4q04"
    },
    {
      "topic": "Expresiones",
      "stem": "¿Qué enfoque es preferible cuando una dimensión calculada compleja se repite en muchas visualizaciones?",
      "options": [
        "Usar animaciones para acelerar",
        "Duplicar el campo como texto libre",
        "Repetir el cálculo sin validar",
        "Evaluar precalcular dimensión estable en el script y medir impacto"
      ],
      "correct": 3,
      "code": "",
      "why": "El precálculo de reglas estables puede reducir trabajo de objetos.",
      "id": "m4q05"
    },
    {
      "topic": "Restricción de cálculo",
      "stem": "¿Cuándo conviene aplicar una condición de cálculo?",
      "options": [
        "Cuando un objeto pesado no debe ejecutarse sin filtros mínimos",
        "Para reemplazar permisos de datos",
        "Para alterar la granularidad",
        "Para ocultar errores de sintaxis"
      ],
      "correct": 0,
      "code": "If(GetSelectedCount(IdCliente)>0, Sum(VentaNeta))",
      "why": "Una condición de cálculo reduce ejecuciones costosas sin el contexto requerido.",
      "id": "m4q06"
    },
    {
      "topic": "Estabilidad",
      "stem": "¿Cómo compararías rendimiento antes y después de un ajuste?",
      "options": [
        "Tomar tiempo solo de inicio de sesión",
        "Una sola medición aislada",
        "Varias corridas con mismo conjunto, caché y filtros controlados",
        "Cambiar simultáneamente datos y hardware"
      ],
      "correct": 2,
      "code": "",
      "why": "La comparación necesita una línea base reproducible.",
      "id": "m4q07"
    },
    {
      "topic": "Asociaciones",
      "stem": "¿Qué hallazgo puede aumentar filas y memoria inesperadamente?",
      "options": [
        "Usar claves de negocio",
        "Documentar los campos",
        "Retirar un texto innecesario",
        "Tablas vinculadas a distintas granularidades mediante JOIN que multiplica registros"
      ],
      "correct": 3,
      "code": "",
      "why": "Un JOIN mal planteado puede generar explosión de filas.",
      "id": "m4q08"
    },
    {
      "topic": "Optimización",
      "stem": "La app tarda 7 s en abrir un gráfico. ¿Qué debe medirse antes de cambiar script?",
      "options": [
        "Número de colores",
        "Tamaño de la captura",
        "Frecuencia de uso del teclado",
        "Tiempo de respuesta de ese objeto bajo filtros controlados"
      ],
      "correct": 3,
      "code": "",
      "why": "La latencia del objeto se mide como fenómeno separado de la recarga.",
      "id": "m4q09"
    },
    {
      "topic": "Conclusiones",
      "stem": "Tras una prueba no comparable, ¿qué afirmación es técnicamente responsable?",
      "options": [
        "Los resultados no prueban mejora; programar prueba controlada",
        "El uso de QVD garantiza 100 % más velocidad",
        "El problema es siempre del servidor",
        "La app mejoró aunque no haya evidencia"
      ],
      "correct": 0,
      "code": "",
      "why": "Nunca conviene atribuir un beneficio no medido.",
      "id": "m4q10"
    }
  ],
  [
    {
      "topic": "Métrica maestra",
      "stem": "Ventas Netas se calcula distinto en dos hojas. ¿Qué práctica previene divergencia?",
      "options": [
        "Unificar la expresión certificada en una medida maestra",
        "Copiar gráficas por apariencia",
        "Ocultar el título de una hoja",
        "Usar dos medidas con el mismo nombre"
      ],
      "correct": 0,
      "code": "",
      "why": "Una medida maestra facilita consistencia y mantenimiento.",
      "id": "m5q01"
    },
    {
      "topic": "Responsabilidad",
      "stem": "¿Qué debe incluir la ficha de un KPI crítico?",
      "options": [
        "Solo captura de pantalla",
        "Nombre de quien creó la hoja",
        "Solo color y ancho",
        "Definición, responsable, fórmula, fuente, nivel de detalle y criterios de aceptación"
      ],
      "correct": 3,
      "code": "",
      "why": "El gobierno de métricas requiere definición y responsabilidad.",
      "id": "m5q02"
    },
    {
      "topic": "Section Access",
      "stem": "¿Qué significa ACCESS y USERID en una tabla de Section Access?",
      "options": [
        "Campos de control de acceso de usuarios y roles",
        "Campos de un calendario",
        "Claves de tablas QVD",
        "Campos para un gráfico"
      ],
      "correct": 0,
      "code": "SECTION ACCESS;\nLOAD ACCESS, USERID, REGION RESIDENT Seguridad;",
      "why": "Section Access define reglas de acceso; la reducción requiere diseño y pruebas específicas.",
      "id": "m5q03"
    },
    {
      "topic": "Seguridad",
      "stem": "¿Por qué ocultar un filtro de región no es suficiente para proteger los datos?",
      "options": [
        "Porque el usuario podría seguir accediendo a registros sin una política de reducción",
        "Porque cambia el color del fondo",
        "Porque deshabilita QVD",
        "Porque incrementa la recarga"
      ],
      "correct": 0,
      "code": "",
      "why": "La UI no sustituye el control de acceso real.",
      "id": "m5q04"
    },
    {
      "topic": "Prueba de roles",
      "stem": "Antes de publicar con reducción de datos, ¿qué prueba es esencial?",
      "options": [
        "Eliminar el catálogo de datos",
        "Probar como cada perfil autorizado y validar los registros visibles",
        "Probar solo como administrador",
        "Cambiar iconos de menú"
      ],
      "correct": 1,
      "code": "",
      "why": "El acceso se verifica desde los perfiles reales.",
      "id": "m5q05"
    },
    {
      "topic": "Gestión del script",
      "stem": "¿Qué beneficio aporta separar variables de configuración y reglas del script?",
      "options": [
        "Permisos ilimitados",
        "Mayor claridad, reutilización y control de cambios",
        "Más SELECT duplicados",
        "Menos necesidad de pruebas"
      ],
      "correct": 1,
      "code": "SET vEntorno='PROD';\n// Inclusión de reglas aprobadas",
      "why": "La parametrización mejora mantenimiento y trazabilidad.",
      "id": "m5q06"
    },
    {
      "topic": "Control de calidad",
      "stem": "Una recarga culmina con 'success', pero ventas no concilian. ¿Qué procede?",
      "options": [
        "Cambiar nombre de columna",
        "Publicar de todos modos",
        "Bloquear publicación, investigar y registrar la desviación",
        "Ocultar el KPI"
      ],
      "correct": 2,
      "code": "",
      "why": "Las pruebas de datos son distintas de la finalización técnica.",
      "id": "m5q07"
    },
    {
      "topic": "Versionamiento",
      "stem": "¿Qué debería acompañar el despliegue de un cambio a la definición de Ventas Netas?",
      "options": [
        "Duplicar todas las apps",
        "Cambio sin historial",
        "Versión, aprobación, pruebas y plan de reversión",
        "Solo captura de pantalla"
      ],
      "correct": 2,
      "code": "",
      "why": "La trazabilidad del cambio reduce el riesgo de métricas inconsistentes.",
      "id": "m5q08"
    },
    {
      "topic": "Secretos",
      "stem": "¿Dónde NO deben quedar credenciales de acceso al ERP?",
      "options": [
        "En gestión de secretos/conexiones autorizadas",
        "En texto plano dentro del repositorio y script compartido",
        "En un almacén de configuración protegido",
        "En un servicio de secretos"
      ],
      "correct": 1,
      "code": "",
      "why": "Las credenciales no deben exponerse en código versionado.",
      "id": "m5q09"
    },
    {
      "topic": "Operación continua",
      "stem": "Tras publicar, ¿qué monitoreo aporta evidencia útil para sostener el servicio Qlik?",
      "options": [
        "Revisar únicamente si el logo aparece en la portada.",
        "Desactivar los logs para reducir avisos.",
        "Alertas de fallos de recarga, tiempos, cambios anómalos y conciliación periódica con responsables.",
        "Esperar a que el usuario reporte cifras incorrectas."
      ],
      "correct": 2,
      "code": "// Ejecuciones programadas y validaciones de datos",
      "why": "Monitorear recargas, calidad y degradación permite actuar antes de comprometer decisiones.",
      "id": "m5q10"
    }
  ],
  [
    {
      "topic": "Comparación",
      "stem": "Deseas comparar cumplimiento de cuatro regiones. ¿Qué visualización permite reconocer la menor rápidamente?",
      "options": [
        "Torta con cuatro segmentos parecidos",
        "Barras ordenadas por cumplimiento",
        "Cuatro tarjetas gigantes sin contexto",
        "Indicador tipo gauge para cada registro"
      ],
      "correct": 1,
      "code": "",
      "why": "Barras ordenadas favorecen comparación directa.",
      "id": "m6q01"
    },
    {
      "topic": "Ratio",
      "stem": "¿Qué expresión calcula el cumplimiento evitando división por cero?",
      "options": [
        "Max(Presupuesto)",
        "Sum(VentaNeta) + Sum(Presupuesto)",
        "If(Sum(Presupuesto)=0,Null(),Sum(VentaNeta)/Sum(Presupuesto))",
        "Count(VentaNeta) / 100"
      ],
      "correct": 2,
      "code": "// Medida Qlik Sense: cumplimiento de presupuesto",
      "why": "El ratio debe proteger su denominador.",
      "id": "m6q02"
    },
    {
      "topic": "Filtros",
      "stem": "¿Qué muestra mejor al usuario el contexto de una vista de ventas?",
      "options": [
        "Solo logo grande",
        "Un título genérico 'Dashboard 1'",
        "Cambiar el color con cada clic",
        "Período, unidad de medida y selecciones activas"
      ],
      "correct": 3,
      "code": "",
      "why": "El contexto es esencial para interpretar indicadores.",
      "id": "m6q03"
    },
    {
      "topic": "Set analysis",
      "stem": "¿Qué diferencia hay entre {$<Año={2026}>} y {1<Año={2026}>}?",
      "options": [
        "Ambos usan todas las selecciones",
        "$ respeta el estado actual (con la modificación); 1 parte del conjunto total",
        "1 siempre excluye 2026",
        "$ borra los filtros"
      ],
      "correct": 1,
      "code": "Sum({$<Año={2026}>} VentaNeta)",
      "why": "La elección del identificador de conjunto determina si respeta selecciones.",
      "id": "m6q04"
    },
    {
      "topic": "Color",
      "stem": "¿Cuál aplicación de color es más interpretable para cumplimiento?",
      "options": [
        "Rojo/verde con umbrales explícitos y etiquetas, sin depender solo del color",
        "Colores aleatorios por actualización",
        "Rojo en todas las barras",
        "Usar únicamente color sin leyenda"
      ],
      "correct": 0,
      "code": "",
      "why": "La semántica consistente y etiquetas apoyan accesibilidad.",
      "id": "m6q05"
    },
    {
      "topic": "Prioridad",
      "stem": "Una hoja tiene 12 KPI repetidos. ¿Qué orden mejora la toma de decisiones?",
      "options": [
        "Esconder presupuesto",
        "Duplicar gráficos para llenar espacio",
        "Primero KPIs clave, luego comparación y detalle bajo demanda",
        "Todas las métricas con igual prioridad"
      ],
      "correct": 2,
      "code": "",
      "why": "La jerarquía debe responder preguntas de negocio.",
      "id": "m6q06"
    },
    {
      "topic": "Selecciones",
      "stem": "¿Por qué una medida con {1} puede ser riesgosa si el usuario espera que cambie con filtros?",
      "options": [
        "Porque oculta todas las fechas",
        "Porque puede ignorar las selecciones actuales",
        "Porque calcula solo valores nulos",
        "Porque siempre suma 1"
      ],
      "correct": 1,
      "code": "Sum({1} VentaNeta)",
      "why": "El conjunto completo ignora las selecciones del usuario.",
      "id": "m6q07"
    },
    {
      "topic": "Ejes",
      "stem": "Dos regiones difieren poco. ¿Qué evita exagerar la diferencia en un gráfico de barras?",
      "options": [
        "Eliminar unidades",
        "Eje que parte de cero cuando corresponde y escala consistente",
        "Recortar el eje a 99 % sin advertencia",
        "Colorear la menor en negro"
      ],
      "correct": 1,
      "code": "",
      "why": "Los ejes deben permitir comparación fiel.",
      "id": "m6q08"
    },
    {
      "topic": "Diseño adaptable",
      "stem": "Una hoja funciona en 1920 px pero se recorta en 390 px. ¿Qué rediseño conserva la utilidad?",
      "options": [
        "Reducir todos los textos hasta 6 px.",
        "Ocultar los indicadores críticos sin alternativa.",
        "Priorizar contenido, adaptar disposición y comprobar legibilidad e interacciones en cada pantalla.",
        "Forzar siempre desplazamiento horizontal de gráficos y controles."
      ],
      "correct": 2,
      "code": "// Hoja de Qlik Sense: KPI, comparación y detalle",
      "why": "La adaptación requiere priorizar tareas, legibilidad y controles, no solo encoger objetos.",
      "id": "m6q09"
    },
    {
      "topic": "DAR y narrativa",
      "stem": "Según el patrón Dashboard–Analysis–Reporting (DAR), ¿cómo debería profundizar el usuario desde una alerta de cumplimiento?",
      "options": [
        "Mostrar todos los registros técnicos desde la primera pantalla.",
        "Repetir el mismo KPI en cada hoja sin enlaces ni contexto.",
        "Presentar solo un gráfico decorativo sin posibilidad de análisis.",
        "Empezar con la visión general, explorar las causas y acceder al detalle verificable para actuar."
      ],
      "correct": 3,
      "code": "// Hallazgo: Occidente tiene menor cumplimiento",
      "why": "DAR organiza el recorrido desde la situación general hacia el análisis y el detalle accionable.",
      "id": "m6q10"
    }
  ]
];
export function publicExam(moduleId){
 const questions=examBank[moduleId];
 if(!questions)return null;
 return {moduleId,title:moduleTitles[moduleId],version:'v13',passingScore:80,questions:questions.map(({id,topic,stem,options,code})=>({id,topic,stem,options,code}))};
}
