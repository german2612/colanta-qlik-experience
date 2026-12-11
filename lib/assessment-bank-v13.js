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
      "stem": "Una nueva aplicación de cartera debe analizar clientes de una fuente que ya consumen Comercial, Logística y Planeación. ¿Qué diseño permite incorporarla sin duplicar reglas ni consultas?",
      "options": [
        "Crear una extracción incremental propia para cartera, reutilizando únicamente los nombres de campos.",
        "Añadir la app como consumidor del QVD de transformación certificado y sujeto a controles de publicación.",
        "Compartir la conexión ERP entre las cuatro apps, pero mantener sus transformaciones de negocio locales.",
        "Distribuir un QVD de extracción sin reglas y aplicar la normalización en cada aplicación consumidora."
      ],
      "correct": 1,
      "code": "",
      "why": "Separar extracción, transformación y consumo permite añadir aplicaciones sin duplicar acceso y reglas.",
      "id": "m1q01"
    },
    {
      "topic": "STORE QVD",
      "stem": "Una tabla FactVentas ya está preparada en memoria. ¿Qué instrucción genera el QVD reutilizable sin transformar sus filas?",
      "options": [
        "BUFFER (stale after 1 day) LOAD * RESIDENT FactVentas;",
        "STORE FactVentas INTO [lib://Datos/FactVentas.csv] (txt);",
        "STORE FactVentas INTO [lib://Datos/FactVentas.qvd] (qvd);",
        "LOAD * FROM [lib://Datos/FactVentas.qvd] (qvd);"
      ],
      "correct": 2,
      "code": "FactVentas:\nLOAD IdFactura, Fecha, VentaNeta\nRESIDENT StagingVentas;",
      "why": "STORE ... (qvd) escribe el conjunto que reutilizarán los consumidores.",
      "id": "m1q02"
    },
    {
      "topic": "Consumo",
      "stem": "Una aplicación nueva necesita leer un QVD de ventas ya preparado, sin consultar ni recalcular datos desde el ERP. ¿Qué instrucción usa?",
      "options": [
        "LOAD * RESIDENT FactVentas;",
        "LOAD * FROM [lib://Datos/FactVentas.qvd] (qvd);",
        "SQL SELECT * FROM dbo.FactVentas;",
        "LOAD * FROM [lib://Datos/FactVentas.qvd] (txt);"
      ],
      "correct": 1,
      "code": "// Extracto de un consumidor Qlik Sense",
      "why": "LOAD ... FROM ... (qvd) permite reutilizar datos preparados.",
      "id": "m1q03"
    },
    {
      "topic": "Dependencias",
      "stem": "El QVD de clientes se validó, pero el QVD de productos quedó incompleto. Una app que cruza ambos se encuentra programada. ¿Cuál es la decisión operativa correcta?",
      "options": [
        "Detener esa recarga y permitirla cuando los QVD del corte estén validados y publicados conjuntamente.",
        "Continuar con productos del corte anterior y clientes del corte nuevo, documentando la mezcla como actualización parcial.",
        "Ejecutar la app con la carga incompleta y activar una alerta visual para que negocio interprete los faltantes.",
        "Reintentar el consumidor con los QVD actuales y conciliar después de publicar, para evitar retrasar el horario."
      ],
      "correct": 0,
      "code": "",
      "why": "Cuando una app necesita conjuntos coherentes del mismo corte, la dependencia exige validar y publicar ambos antes de recargar.",
      "id": "m1q04"
    },
    {
      "topic": "Reglas únicas",
      "stem": "Una app resta devoluciones y otra no. ¿Dónde debe normalizarse la definición compartida?",
      "options": [
        "En una expresión maestra independiente por aplicación, validando que hoy tengan la misma fórmula.",
        "En una vista propia del ERP para cada equipo, manteniendo la versión de su definición de venta neta.",
        "En la capa de visualización, usando una variable con la fórmula copiada en cada aplicación.",
        "En una transformación compartida, versionada y reconciliada que entregue VentaNeta de forma uniforme."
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
        "Comparar solo la cantidad de registros con el QVD del día anterior y aprobar si la variación es pequeña.",
        "Reconciliar conteos, claves de negocio, importes y fecha de corte contra la fuente esperada.",
        "Confirmar que el STORE terminó correctamente y que el archivo QVD nuevo tiene un tamaño razonable.",
        "Verificar la duración de la recarga y que no existan advertencias críticas en el log del motor."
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
        "Mantener facturas anuladas o versiones anteriores junto con sus correcciones, distorsionando el estado vigente.",
        "Excluir facturas sin cambios del histórico cuando su clave no aparezca en el último delta.",
        "Perder la relación con el maestro de clientes si el delta incluye facturas de centros nuevos.",
        "Reprocesar todo el histórico en cada ciclo, incluso cuando el lote contenga solo altas nuevas."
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
        "Nombre de la conexión, propietario de la app, fecha de creación y lista de hojas que consumen el modelo.",
        "Identificador de la tarea, duración, tamaño del QVD y número de conexiones disponibles en el espacio.",
        "Fuente y corte, versión de las reglas, claves, conciliaciones y versión del QVD publicado.",
        "Catálogo de campos, última fecha de apertura de la app, usuarios activos y descripción del dashboard."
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
        "Reutilizar los datos y reglas ya preparados, sin programar una cuarta extracción al ERP.",
        "Reutilizar el QVD pero volver a aplicar en la cuarta app las reglas de descuentos y devoluciones.",
        "Usar el QVD como caché temporal y mantener una extracción completa al ERP por cada nuevo consumidor.",
        "Leer el QVD sin un contrato de versión y ajustar localmente los campos cuando cambie la transformación."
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
        "En una transformación compartida y controlada entre la extracción y las aplicaciones consumidoras.",
        "En la extracción de cada fuente, duplicando reglas de tipificación para los consumidores de esa fuente.",
        "En medidas maestras de las aplicaciones, aplicando tipificación en las expresiones de cada objeto.",
        "En scripts propios de cada consumidor, usando una plantilla común copiada al iniciar el desarrollo."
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
        "Hacer LEFT JOIN de metas a ventas por producto-mes y calcular el presupuesto con Sum(DISTINCT Presupuesto).",
        "Concatenar las metas con ventas y usar el mismo indicador sin distinguir el tipo de fila.",
        "Preagregar ventas por producto-mes y unir las metas, aunque se pierda el detalle requerido por factura.",
        "Mantener las dos tablas de hechos y definir una asociación coherente con producto-mes."
      ],
      "correct": 3,
      "code": "",
      "why": "Si se necesita detalle por factura y metas por producto-mes, mantener ambos granos evita duplicar metas sin sacrificar el detalle.",
      "id": "m2q01"
    },
    {
      "topic": "Cálculo",
      "stem": "Un centro vendió $9.750.000 y tiene una meta aprobada de $12.500.000. ¿Cuál es el cumplimiento al conservar el presupuesto sin duplicarlo?",
      "options": [
        "128,21 %, calculando la meta respecto a las ventas realizadas.",
        "22,00 %, reportando la brecha como si fuese el cumplimiento.",
        "78,00 %, calculado como ventas divididas por la meta original del centro.",
        "80,00 %, redondeando ventas y presupuesto a decenas de millones antes de dividir."
      ],
      "correct": 2,
      "code": "Cumplimiento = 100 * Ventas / Presupuesto",
      "why": "9.750.000 / 12.500.000 = 78 %. No se debe promediar el cumplimiento por factura ni ajustar la meta al número de filas.",
      "id": "m2q02"
    },
    {
      "topic": "Claves",
      "stem": "FactVentas y FactMeta comparten IdProducto y Mes, aunque su relación debería usar una clave definida. ¿Qué puede ocurrir si ambos campos se asocian de manera no intencional?",
      "options": [
        "Qlik puede convertir ambos campos en una clave simple de forma automática, sin necesidad de revisar el grano.",
        "Qlik puede realizar un LEFT JOIN físico entre ambos hechos, repitiendo las metas por cada factura.",
        "Qlik puede crear una clave sintética y generar un modelo cuya asociación requiera revisión.",
        "Qlik puede bloquear todas las selecciones de Mes hasta que se defina una tabla calendario maestra."
      ],
      "correct": 2,
      "code": "FactVentas: LOAD IdProducto, Mes, Venta ...;\nFactMeta: LOAD IdProducto, Mes, Presupuesto ...;",
      "why": "Las asociaciones múltiples deben diseñarse conscientemente mediante claves o un modelo apropiado.",
      "id": "m2q03"
    },
    {
      "topic": "Clave compuesta",
      "stem": "Dentro de una misma recarga, FactVentas y FactMeta deben asociarse por IdProducto, Región y Mes, sin usar un JOIN físico. ¿Qué derivación produce una clave común para los tres campos?",
      "options": [
        "AutoNumberHash128(IdProducto, Mes)",
        "AutoNumberHash128(IdProducto, Región)",
        "AutoNumberHash128(Region, IdProducto, Mes) aplicado solo en FactVentas",
        "AutoNumberHash128(IdProducto, Region, Mes)"
      ],
      "correct": 3,
      "code": "// FactVentas y FactMeta necesitan un mismo criterio de relación",
      "why": "AutoNumberHash128 puede generar una clave compacta en la misma recarga cuando se usan los mismos campos y el mismo orden en ambos hechos. Entre recargas independientes conviene una clave persistente, como Hash128.",
      "id": "m2q04"
    },
    {
      "topic": "JOIN",
      "stem": "Al unir las metas por centro-mes a 42 filas de facturas, ¿por qué aumenta Sum(Presupuesto)?",
      "options": [
        "El LEFT JOIN cambia el grano de Ventas para consolidarlo a centro-mes, por lo que la meta se recalcula.",
        "El motor suma la meta por cada valor distinto de CentroMes, pero conserva la misma cardinalidad de filas.",
        "La asociación duplica únicamente las claves de producto y deja intacto el importe de la meta en agregaciones.",
        "La meta a nivel centro-mes se materializa en cada fila de factura coincidente y luego se suma repetida."
      ],
      "correct": 3,
      "code": "LEFT JOIN (FactVentas)\nLOAD CentroMes, Presupuesto\nRESIDENT MetasCentroMes;",
      "why": "Un JOIN entre hechos de distinto grano multiplica el importe por cada detalle coincidente.",
      "id": "m2q05"
    },
    {
      "topic": "Circularidad",
      "stem": "¿Qué práctica ayuda a resolver referencias circulares no intencionales?",
      "options": [
        "Mantener todos los vínculos y sustituir las medidas del dashboard por expresiones con set analysis.",
        "Agregar un campo común de período a todas las tablas para que el motor encuentre más rutas de asociación.",
        "Revisar las claves comunes, eliminar asociaciones no previstas y definir un camino de filtrado coherente.",
        "Introducir DISTINCT en las cargas de hechos hasta que desaparezca la advertencia del visor del modelo."
      ],
      "correct": 2,
      "code": "",
      "why": "Un modelo asociativo correcto necesita rutas de filtrado intencionales.",
      "id": "m2q06"
    },
    {
      "topic": "Granularidad",
      "stem": "Las metas están definidas por producto y mes, sin detalle transaccional. ¿Qué campo no corresponde al grano de esa tabla?",
      "options": [
        "IdFactura, porque representa una transacción y no una combinación de producto y mes.",
        "IdProducto, porque identifica el producto al que pertenece la meta.",
        "Mes, porque determina el período para el cual se definió la meta.",
        "%ProductoMes, porque puede identificar la combinación usada en la asociación."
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
        "If(Count(Presupuesto)=0, Null(), Sum(Venta)/Sum(Presupuesto))",
        "If(Sum(Presupuesto)=0, 0, Sum(Venta)/Sum(Presupuesto))",
        "Sum(Venta)/Alt(Sum(Presupuesto),1)"
      ],
      "correct": 0,
      "code": "// Expresión de medida en Qlik Sense",
      "why": "La expresión reconoce explícitamente presupuesto cero y retorna Null en vez de fabricar un cumplimiento. Contar registros no equivale a verificar que la suma sea distinta de cero.",
      "id": "m2q08"
    },
    {
      "topic": "Estados asociativos",
      "stem": "Tras seleccionar un producto en Qlik Sense, ¿qué significa que otro valor quede excluido en el estado asociativo?",
      "options": [
        "El valor queda fuera solo de la visualización actual, aunque permanece como posible para las demás hojas.",
        "El valor pertenece a una dimensión sin llave y debe asignarse a un calendario maestro antes de usarlo.",
        "El motor detectó un valor nulo en alguna tabla asociada y lo ocultó automáticamente del estado posible.",
        "El valor existe en el modelo, pero no tiene combinaciones compatibles con las selecciones activas."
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
        "Conciliar cardinalidad, claves y agregados de ventas y metas por los granos originales y bajo selecciones.",
        "Comparar únicamente el número total de registros antes y después de crear la clave de asociación.",
        "Recalcular solo los KPI generales sin selecciones, porque las cifras por dimensión dependen de los filtros.",
        "Validar el esquema de campos y las claves sintéticas, sin contrastar los importes con los hechos de origen."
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
      "stem": "Una nota de ajuste modifica la factura FV-721 de $118.000 a $134.000, pero la carga incremental conserva ambos registros. ¿Cómo debe resolverse?",
      "options": [
        "Sumar ambas versiones y mantener el histórico como vigente",
        "Conservar la primera factura y descartar el ajuste",
        "Renombrar FacturaID para que las dos versiones no se asocien",
        "Reemplazar la versión vigente por la más reciente, usando clave y control de cambios"
      ],
      "correct": 3,
      "code": "",
      "why": "Las actualizaciones deben reemplazar el estado vigente del identificador y dejar trazabilidad de versiones.",
      "id": "m3q02"
    },
    {
      "topic": "Total",
      "stem": "En otro lote se anula FV-51, se corrige FV-52 a $134.000, se conserva FV-53 por $46.000 y se agrega FV-54 por $30.000. ¿Cuál es el total vigente?",
      "options": [
        "$210.000",
        "$180.000",
        "$260.000",
        "$460.000"
      ],
      "correct": 0,
      "code": "// FV-51 anulada no aporta importe",
      "why": "134.000 + 46.000 + 30.000 = 210.000; la anulada se excluye.",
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
      "stem": "Un ensayo A procesa 2,5 millones de filas en 130 segundos; otro B procesa 1,1 millones en 90 segundos. ¿Demuestra B una optimización del script?",
      "options": [
        "Sí, porque el tiempo absoluto cayó 40 segundos",
        "Sí, cualquier disminución prueba la mejora",
        "Sí, porque procesar menos filas siempre implica un script mejor",
        "No; se requieren datos, entorno y condiciones equivalentes"
      ],
      "correct": 3,
      "code": "",
      "why": "No se pueden atribuir mejoras a cambios del código cuando el volumen y las condiciones son distintos.",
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
      "stem": "La recarga diaria es estable, pero el modelo consume mucha memoria y una tabla de detalle demora al seleccionar clientes. ¿Cuál diagnóstico distingue mejor las causas?",
      "options": [
        "Reducir la cantidad de colores de la tabla",
        "Eliminar todos los campos fecha sin medir impacto",
        "Usar únicamente el tamaño del archivo QVF",
        "Medir por separado recarga, memoria y tiempo de respuesta del objeto"
      ],
      "correct": 3,
      "code": "",
      "why": "Los síntomas de recarga, modelo en memoria y cálculo del objeto requieren indicadores diferentes.",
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
      "stem": "El Margen Bruto usa el costo de devoluciones en una hoja y lo omite en otra. ¿Qué práctica evitaría publicar cifras contradictorias?",
      "options": [
        "Certificar una definición única y reutilizar una medida maestra",
        "Copiar las dos expresiones y cambiar solo sus nombres",
        "Ocultar una de las hojas a los usuarios de negocio",
        "Promediar los resultados para equilibrar las diferencias"
      ],
      "correct": 0,
      "code": "",
      "why": "Las medidas maestras apoyan la coherencia una vez que negocio acuerda y documenta la definición.",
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
      "stem": "Una tarea Qlik terminó correctamente, pero el control contra el ERP detecta un faltante del 3 % de las facturas. ¿Cómo proceder?",
      "options": [
        "Aprobar si la app abre y las hojas cargan",
        "Registrar éxito definitivo con la última recarga",
        "Bloquear la publicación, investigar y registrar la desviación",
        "Publicar el QVD para que negocio descubra las diferencias"
      ],
      "correct": 2,
      "code": "",
      "why": "El éxito técnico de la recarga no equivale a calidad ni conciliación de datos.",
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
      "stem": "El jefe de operaciones necesita reconocer de inmediato cuál de cinco centros tiene el menor cumplimiento de su meta mensual. ¿Qué gráfico facilita la tarea?",
      "options": [
        "Torta de participación de ventas de cada centro",
        "Barras ordenadas por cumplimiento",
        "Cinco indicadores aislados sin escala común",
        "Un velocímetro por factura"
      ],
      "correct": 1,
      "code": "",
      "why": "Barras comparables y ordenadas facilitan identificar extremos de desempeño.",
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
      "stem": "Una vista ejecutiva exhibe 18 métricas simultáneas y el usuario no logra identificar la causa de un incumplimiento. ¿Qué organización responde mejor a la tarea?",
      "options": [
        "Mantener las 18 métricas con el mismo tamaño",
        "Eliminar toda referencia al presupuesto",
        "Mostrar primero KPIs críticos, después comparación y detalle bajo demanda",
        "Duplicar las métricas principales en tres hojas iguales"
      ],
      "correct": 2,
      "code": "",
      "why": "La jerarquía ejecutiva guía desde un hallazgo hacia el análisis y los registros que lo explican.",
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
