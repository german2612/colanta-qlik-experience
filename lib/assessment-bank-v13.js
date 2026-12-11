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
      "stem": "Una factura anulada aparece en el lote incremental, pero debe conservarse su evidencia histórica. ¿Cuál debe ser el resultado en la tabla de ventas vigentes?",
      "options": [
        "Conservar la factura y marcarla como anulada, pero seguir sumando su importe en VentaNeta.",
        "Excluir su versión activa del hecho vigente y conservar el evento de anulación en la trazabilidad.",
        "Agregar una segunda fila con importe negativo sin reconciliar la clave ni el estado de la factura.",
        "Eliminar la factura del conjunto vigente y borrar también el registro del evento que produjo la anulación."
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
        "Conservar ambas versiones y usar Sum(DISTINCT Importe) para evitar un posible doble conteo.",
        "Tomar la versión con la fecha de carga más antigua, suponiendo que ya fue conciliada.",
        "Mantener la primera versión y registrar la corrección solo como una observación en el QVD.",
        "Resolver el último estado por clave de negocio y versión, sustituyendo la fila vigente sin perder historial."
      ],
      "correct": 3,
      "code": "",
      "why": "Las actualizaciones deben reemplazar el estado vigente del identificador y dejar trazabilidad de versiones.",
      "id": "m3q02"
    },
    {
      "topic": "Total",
      "stem": "La factura FV-51 por $250.000 queda anulada. FV-52 se actualiza a $134.000 (antes $118.000), FV-53 permanece en $46.000 y FV-54 entra por $30.000. ¿Cuál es el total vigente, sin duplicar versiones?",
      "options": [
        "$210.000",
        "$328.000",
        "$460.000",
        "$194.000"
      ],
      "correct": 0,
      "code": "// FV-51 anulada no aporta importe",
      "why": "134.000 + 46.000 + 30.000 = 210.000. No se incluye la anulada ni la versión previa de la factura corregida.",
      "id": "m3q03"
    },
    {
      "topic": "Interpretación",
      "stem": "En una carga desde texto, ¿qué aporta Date#(FechaTexto, 'YYYY-MM-DD') antes de formatear la fecha en el modelo?",
      "options": [
        "Formatea la apariencia del texto sin transformarlo en un valor de fecha interpretable.",
        "Interpreta automáticamente cualquier formato regional sin necesitar una máscara explícita.",
        "Interpreta el texto de acuerdo con la máscara y devuelve un valor de fecha utilizable en cálculos.",
        "Convierte un valor numérico de fecha en una cadena visible conservando siempre el valor original."
      ],
      "correct": 2,
      "code": "Facturas:\nLOAD IdFactura,\n     Date#(FechaTexto, 'YYYY-MM-DD') AS FechaInterpretada\nRESIDENT RawFacturas;",
      "why": "Date# interpreta cadenas de texto según el patrón especificado. Date sirve para dar formato a una fecha ya interpretada.",
      "id": "m3q04"
    },
    {
      "topic": "ApplyMap",
      "stem": "Una tabla MAPPING contiene IdCanal y NombreCanal. ¿Qué expresión asigna la descripción y maneja claves sin correspondencia sin hacer un JOIN?",
      "options": [
        "ApplyMap('MapaCanal', NombreCanal, 'Sin canal')",
        "MapSubstring('MapaCanal', IdCanal)",
        "Lookup('NombreCanal', 'IdCanal', IdCanal, 'MapaCanal')",
        "ApplyMap('MapaCanal', IdCanal, 'Sin canal')"
      ],
      "correct": 3,
      "code": "MapaCanal:\nMAPPING LOAD IdCanal, NombreCanal\nFROM [lib://QVD/Canales.qvd] (qvd);",
      "why": "ApplyMap evalúa el campo clave de la tabla MAPPING y permite un valor por defecto. MapSubstring aplica sustituciones de texto, no búsqueda por clave.",
      "id": "m3q05"
    },
    {
      "topic": "Duplicados",
      "stem": "Un proveedor reenvía el mismo lote y la factura F003 aparece otra vez. ¿Qué criterio demostraría idempotencia de la recarga?",
      "options": [
        "Que el número de filas procesadas crezca en la segunda ejecución, pero el log registre ambas cargas.",
        "Que dos ejecuciones del mismo delta dejen una única versión vigente de F003 y el mismo total.",
        "Que se aplique DISTINCT al QVD completo sin revisar versiones de la clave de factura.",
        "Que el mismo archivo se guarde con otro nombre para separar físicamente cada reenvío."
      ],
      "correct": 1,
      "code": "",
      "why": "Una carga idempotente produce el mismo conjunto vigente ante reintentos idénticos; debe controlar clave, versión y estado.",
      "id": "m3q06"
    },
    {
      "topic": "LOAD precedente y residente",
      "stem": "En el fragmento, ¿qué distingue al preceding LOAD superior de una transformación mediante RESIDENT?",
      "options": [
        "Lee directamente el CSV una segunda vez y luego combina ambas cargas por Id.",
        "Toma como entrada el resultado del LOAD inferior sin crear una tabla intermedia nombrada.",
        "Trabaja sobre una tabla previamente materializada mediante RESIDENT para aplicar Date(Fec).",
        "Aplica Date() después de almacenar automáticamente el resultado inferior en un QVD temporal."
      ],
      "correct": 1,
      "code": "Facturas:\nLOAD Id, Date(Fec) AS Fecha;\nLOAD Id, Date#(FechaTexto,'YYYY-MM-DD') AS Fec\nFROM [lib://Datos/Fuente.csv]\n(txt, utf8, embedded labels, delimiter is ',');",
      "why": "El LOAD precedente transforma el resultado de una sentencia inferior. RESIDENT requiere una tabla que ya exista en el modelo.",
      "id": "m3q07"
    },
    {
      "topic": "Tablas temporales",
      "stem": "Después de STORE el resultado final, ¿qué conviene hacer con tablas temporales que ya no se usan?",
      "options": [
        "Mantener las tablas temporales hasta el fin del script para disponer de ellas ante cualquier auditoría.",
        "Eliminar las tablas temporales con DROP TABLE tras validar que ningún proceso posterior las necesita.",
        "Aplicar QUALIFY a los campos temporales y conservar las tablas como respaldo de la transformación.",
        "Cambiar el nombre de las temporales con RENAME TABLE para evitar asociaciones con el modelo final."
      ],
      "correct": 1,
      "code": "STORE FactVentas INTO [lib://QVD/FactVentas.qvd] (qvd);",
      "why": "Liberar tablas intermedias reduce riesgos de asociaciones accidentales y uso de recursos.",
      "id": "m3q08"
    },
    {
      "topic": "Control de errores",
      "stem": "Una recarga puede concluir sin error, pero publicar un QVD incompleto. ¿Qué diseño de registro y control facilita detectar el problema y actuar?",
      "options": [
        "Trazar etapas y conteos, validar contra umbrales y gestionar explícitamente el resultado antes del STORE.",
        "Registrar únicamente tiempos por etapa y considerar válida cualquier carga que termine sin excepción.",
        "Guardar siempre el QVD y analizar los conteos después, cuando las aplicaciones consumidoras hayan recargado.",
        "Concentrar los controles en una alerta visual de la app, porque el log no identifica errores de calidad."
      ],
      "correct": 0,
      "code": "TRACE 'Inicia transformación';\n// ... proceso ...",
      "why": "Las bitácoras útiles incluyen resultado y evidencia de integridad.",
      "id": "m3q09"
    },
    {
      "topic": "Prueba incremental",
      "stem": "Antes de desplegar un incremental que recibe altas, modificaciones y anulaciones, ¿qué prueba valida mejor su resistencia a reintentos?",
      "options": [
        "Ejecutar un lote nuevo tras el histórico y comparar solo el número final de registros.",
        "Ejecutar dos lotes diferentes y verificar que la duración de la segunda recarga no aumente.",
        "Ejecutar dos veces el mismo lote y comprobar igualdad del estado vigente, claves y totales.",
        "Ejecutar el mismo lote tras vaciar el QVD histórico y comprobar que la carga no reporte errores."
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
        "Sí: el cambio representa 40 segundos menos, suficiente si ambos ensayos se ejecutaron en el mismo servidor.",
        "Sí: la segunda recarga procesó menos filas y su tiempo relativo por fila no aumentó.",
        "No: solo podría demostrarse comparando el tamaño final de los QVD, sin medir tiempos de carga.",
        "No: se requiere el mismo volumen, datos y condiciones para atribuir la diferencia al ajuste."
      ],
      "correct": 3,
      "code": "",
      "why": "No se pueden atribuir mejoras a cambios del código cuando el volumen y las condiciones son distintos.",
      "id": "m4q01"
    },
    {
      "topic": "Lectura QVD",
      "stem": "Una lectura directa de QVD es candidata al modo optimizado. ¿Qué cambio puede obligar a una carga estándar?",
      "options": [
        "Seleccionar solo Id y Descripcion desde el QVD, sin expresiones calculadas.",
        "Aplicar Upper(Descripcion) directamente en el LOAD que lee el QVD.",
        "Renombrar Descripcion mediante AS al leer el QVD, sin transformar el valor.",
        "Registrar con TRACE el tiempo empleado después de completar el LOAD."
      ],
      "correct": 1,
      "code": "LOAD Id, Upper(Descripcion) AS Descripcion FROM [lib://QVD/Datos.qvd] (qvd);",
      "why": "Las transformaciones calculadas durante la lectura pueden desactivar el modo optimizado. Seleccionar campos, renombrarlos o registrar tiempos no equivalen a transformar sus valores.",
      "id": "m4q02"
    },
    {
      "topic": "Alta cardinalidad",
      "stem": "El modelo almacena una observación libre casi única por factura y el campo no se usa en las hojas. ¿Qué harías primero para optimizar memoria?",
      "options": [
        "Codificar la observación con AutoNumber para reducir su tamaño y mantenerla en cada hecho.",
        "Separar la observación en una tabla vinculada por FacturaID, sin evaluar si el campo debe cargarse.",
        "Evaluar su utilidad, cardinalidad y huella; retirarlo del modelo analítico si no es necesario.",
        "Duplicar la observación en un QVD de consulta y dejarla igualmente cargada en la aplicación."
      ],
      "correct": 2,
      "code": "",
      "why": "La primera decisión es si la columna de alta cardinalidad es necesaria en el modelo en memoria. Otras transformaciones podrían conservar un costo evitable.",
      "id": "m4q03"
    },
    {
      "topic": "Diagnóstico",
      "stem": "La recarga diaria es estable, pero el modelo consume mucha memoria y una tabla de detalle demora al seleccionar clientes. ¿Cuál diagnóstico distingue mejor las causas?",
      "options": [
        "Medir la duración de la recarga y extrapolarla a la experiencia de todos los objetos de la hoja.",
        "Analizar el QVF final y asumir que un menor tamaño implica una latencia menor en cada visualización.",
        "Optimizar primero la tabla de detalle y comprobar al final si cambió el consumo de memoria del modelo.",
        "Instrumentar recarga, huella de memoria/cardinalidad y latencia del objeto por separado con filtros controlados."
      ],
      "correct": 3,
      "code": "",
      "why": "Los síntomas de recarga, modelo en memoria y cálculo del objeto requieren indicadores diferentes.",
      "id": "m4q04"
    },
    {
      "topic": "Expresiones",
      "stem": "La misma clasificación de cliente se calcula con varias condiciones en 12 objetos. Es estable durante el corte de datos. ¿Qué alternativa evaluarías?",
      "options": [
        "Convertir las condiciones repetidas en una dimensión maestra y dar por resuelto el costo de cálculo.",
        "Mantener el cálculo en los 12 objetos e incrementar la frecuencia de recarga de la aplicación.",
        "Trasladar las condiciones a una expresión set analysis distinta en cada objeto, conservando los mismos filtros.",
        "Precalcular la clasificación en el script y comparar memoria, recarga y latencia de los objetos."
      ],
      "correct": 3,
      "code": "",
      "why": "Precalcular puede evitar trabajo repetitivo, aunque se debe comparar el costo total y no solo el tiempo de respuesta.",
      "id": "m4q05"
    },
    {
      "topic": "Restricción de cálculo",
      "stem": "Una tabla de detalle tarda demasiado al abrirse sin filtros, pero es útil cuando hay un cliente seleccionado. ¿Qué medida corresponde a ese requisito?",
      "options": [
        "Configurar una condición de cálculo para exigir una selección de IdCliente antes de ejecutar el objeto.",
        "Aplicar una reducción permanente del conjunto con WHERE IdCliente IS NOT NULL durante la recarga.",
        "Reemplazar la medida por Sum({1} VentaNeta) para evitar que se recalcule al cambiar selecciones.",
        "Crear una dimensión maestra IdCliente y mantener el cálculo del objeto activo sin condición."
      ],
      "correct": 0,
      "code": "// Propiedad del objeto: condición de cálculo\nGetSelectedCount(IdCliente)>0",
      "why": "Una condición de cálculo reduce ejecuciones costosas sin el contexto requerido.",
      "id": "m4q06"
    },
    {
      "topic": "Estabilidad",
      "stem": "¿Cómo compararías rendimiento antes y después de un ajuste?",
      "options": [
        "Comparar la mejor ejecución de cada versión, manteniendo el dataset pero sin controlar la caché.",
        "Medir antes en ambiente de pruebas y después en producción, usando el mismo número de filas.",
        "Comparar varias ejecuciones con los mismos datos, filtros, recursos y caché controlada; resumir mediana y variabilidad.",
        "Comparar solo los tiempos de recarga y asumir que la experiencia de los objetos mejorará de igual modo."
      ],
      "correct": 2,
      "code": "",
      "why": "La comparación necesita una línea base reproducible.",
      "id": "m4q07"
    },
    {
      "topic": "Asociaciones",
      "stem": "Tras un cambio de modelo, aumenta inesperadamente la cantidad de filas y la RAM usada. ¿Qué hallazgo investigarías primero?",
      "options": [
        "La creación de una clave Hash128 que reemplazó tres textos compartidos por una clave numérica.",
        "Un DROP TABLE posterior al STORE que liberó una tabla de transformación sin uso analítico.",
        "La eliminación de campos descriptivos que no participaban en filtros ni cálculos.",
        "Un JOIN entre tablas de diferente grano que multiplicó registros y propagó atributos repetidos."
      ],
      "correct": 3,
      "code": "",
      "why": "Un JOIN mal planteado puede generar explosión de filas.",
      "id": "m4q08"
    },
    {
      "topic": "Optimización",
      "stem": "Un gráfico tarda siete segundos bajo una selección concreta. ¿Qué dato necesitas para decidir si el problema está en ese objeto?",
      "options": [
        "El tiempo total de recarga de la app, sin distinguir los cálculos ejecutados por el gráfico.",
        "La memoria ocupada por todos los QVD de origen, sin revisar el objeto ni su contexto.",
        "El número de hojas y objetos publicados en el espacio, sin medir la respuesta de la visualización.",
        "Su latencia reproducible con las mismas selecciones y el costo de su expresión/dimensiones."
      ],
      "correct": 3,
      "code": "",
      "why": "La latencia del objeto se mide como fenómeno separado de la recarga.",
      "id": "m4q09"
    },
    {
      "topic": "Conclusiones",
      "stem": "Dos mediciones usan datos y condiciones diferentes. Un patrocinador pregunta si la optimización ya está demostrada. ¿Qué respondes?",
      "options": [
        "No se puede atribuir aún la mejora al ajuste; hace falta una comparación controlada y repetible.",
        "Sí, pero solo como mejora orientativa: el menor tiempo absoluto demuestra al menos una ganancia parcial.",
        "Sí, si el QVD optimizado aparece en el log, sin necesidad de comprobar el tiempo total del modelo.",
        "No hace falta repetir la medición si la nueva versión consume menos memoria en una sola ejecución."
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
