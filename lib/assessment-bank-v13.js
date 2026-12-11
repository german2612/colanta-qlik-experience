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
      "stem": "La regla de negocio establece que el cumplimiento no es aplicable cuando la suma de presupuesto es cero (debe quedar Null, no 0 %). ¿Qué expresión cumple esa definición?",
      "options": [
        "If(Sum(Presupuesto)=0, Null(), Sum(Venta)/Sum(Presupuesto))",
        "If(Count(Presupuesto)=0, Null(), Sum(Venta)/Sum(Presupuesto))",
        "If(Sum(Presupuesto)=0, 0, Sum(Venta)/Sum(Presupuesto))",
        "Sum(Venta)/Alt(Sum(Presupuesto),1)"
      ],
      "correct": 0,
      "code": "// Expresión de medida en Qlik Sense",
      "why": "Null representa ausencia de un cumplimiento válido cuando la suma presupuestal es cero. Contar registros o devolver cero no equivale a aplicar esta regla.",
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
      "stem": "Una tabla MAPPING contiene IdCanal y NombreCanal. Se necesita buscar por coincidencia exacta de IdCanal, con texto predeterminado para códigos inexistentes y sin JOIN. ¿Qué expresión corresponde?",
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
      "stem": "El Margen Bruto incorpora devoluciones en una hoja y no lo hace en otra. ¿Qué control de gobierno evita que la diferencia reaparezca en nuevos desarrollos?",
      "options": [
        "Aprobar una definición de negocio única, documentarla y reutilizar la medida maestra certificada.",
        "Centralizar las dos fórmulas como medidas maestras diferentes y permitir que cada equipo escoja una.",
        "Homologar solamente el nombre de la medida en ambas hojas y comparar los totales al finalizar cada mes.",
        "Versionar cada expresión en su propia app y mantenerlas sincronizadas mediante una revisión manual trimestral."
      ],
      "correct": 0,
      "code": "",
      "why": "Las medidas maestras apoyan la coherencia una vez que negocio acuerda y documenta la definición.",
      "id": "m5q01"
    },
    {
      "topic": "Responsabilidad",
      "stem": "Una métrica de cumplimiento será usada en reportes gerenciales y por auditoría. ¿Qué información mínima permite gobernar su interpretación y validación?",
      "options": [
        "Definición y fórmula, estilo visual, responsable de la hoja, colores del KPI y fecha de publicación.",
        "Fuente y grano, historial de recargas y captura de pantalla, sin propietario ni reglas de aceptación.",
        "Nombre comercial, expresión maestra y lista de apps consumidoras, sin documentación del cálculo ni su fuente.",
        "Definición y fórmula, fuente, grano, responsable, criterios de aceptación y frecuencia de actualización."
      ],
      "correct": 3,
      "code": "",
      "why": "El gobierno de métricas requiere definición y responsabilidad.",
      "id": "m5q02"
    },
    {
      "topic": "Section Access",
      "stem": "En Qlik Sense Enterprise on Windows, una tabla de Section Access contiene ACCESS, USERID y REGION. ¿Qué función cumplen los dos primeros campos?",
      "options": [
        "ACCESS determina el nivel de acceso y USERID identifica al usuario al que se aplican esas reglas.",
        "ACCESS determina el grupo de reducción regional y USERID almacena la versión del script autorizado.",
        "ACCESS identifica al usuario y USERID especifica si puede modificar o solo visualizar la aplicación.",
        "ACCESS indica qué fuente ERP consultar y USERID define la granularidad del dato permitido."
      ],
      "correct": 0,
      "code": "SECTION ACCESS;\nSeguridad:\nLOAD ACCESS, USERID, REGION\nRESIDENT Permisos;\nSECTION APPLICATION;",
      "why": "En Section Access, ACCESS establece el nivel de acceso y USERID la identidad en entornos donde se usa ese campo. En Qlik Cloud debe evaluarse USER.EMAIL u otro identificador compatible con el tenant.",
      "id": "m5q03"
    },
    {
      "topic": "Seguridad",
      "stem": "La app contiene datos de varias regiones. ¿Por qué ocultar el filtro Región no garantiza que cada usuario vea solo sus registros?",
      "options": [
        "Porque ocultar el control visual no aplica reducción de filas; se necesita una política de acceso a datos.",
        "Porque las security rules de acceso a la app sustituyen la reducción de registros solo cuando se habilita el panel de filtros.",
        "Porque un bookmark con región predeterminada restringe el dato solo si el usuario cambia a otra hoja.",
        "Porque ocultar el campo de la interfaz equivale a excluirlo del motor, pero la reducción tarda hasta la próxima recarga."
      ],
      "correct": 0,
      "code": "",
      "why": "La visibilidad de objetos no es control de seguridad. La reducción de datos debe aplicarse y probarse mediante Section Access u otros controles efectivos.",
      "id": "m5q04"
    },
    {
      "topic": "Prueba de roles",
      "stem": "Antes de publicar con reducción de datos, ¿qué prueba es esencial?",
      "options": [
        "Probar únicamente con ADMIN, asegurando que puede ver toda la información y recargar.",
        "Abrir la app con identidades de prueba de cada perfil y verificar los registros visibles y no visibles.",
        "Revisar que los permisos de espacio correspondan al grupo, sin probar el conjunto de filas retornadas.",
        "Simular el filtro Región con bookmarks por perfil y confirmar que las cifras coincidan en una hoja."
      ],
      "correct": 1,
      "code": "",
      "why": "El acceso se verifica desde los perfiles reales.",
      "id": "m5q05"
    },
    {
      "topic": "Gestión del script",
      "stem": "El mismo desarrollo se despliega en DEV, QA y PROD y varias reglas se reutilizan. ¿Qué ventaja ofrece separar configuración y lógica de transformación?",
      "options": [
        "Permitir que cada entorno adapte la fórmula del KPI sin control de versión, manteniendo un único archivo base.",
        "Cambiar conexiones y parámetros por entorno sin duplicar reglas, facilitando revisión y trazabilidad.",
        "Evitar que la carga requiera validaciones cuando solo cambian variables de conexión.",
        "Convertir las variables SET/LET en permisos de usuario para que el script se ajuste automáticamente a su perfil."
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
        "Publicar el nuevo QVD con una etiqueta de advertencia, porque el motor completó la recarga sin excepción.",
        "Ajustar el umbral de aceptación al 3 % detectado y corregir la desviación durante el próximo ciclo.",
        "Retener el corte anterior, bloquear el nuevo publicado e investigar el faltante con evidencia de conciliación.",
        "Reconciliar solo la suma de ventas y publicar si el importe coincide, aunque falten facturas individuales."
      ],
      "correct": 2,
      "code": "",
      "why": "Un faltante de facturas no se compensa por un total coincidente. Se debe aplicar el umbral aprobado, investigar el origen y evitar publicar cortes no conformes.",
      "id": "m5q07"
    },
    {
      "topic": "Versionamiento",
      "stem": "La fórmula aprobada de Ventas Netas va a cambiar en producción. ¿Qué elementos hacen controlable el despliegue?",
      "options": [
        "Nueva fórmula en una medida maestra, aviso al usuario y verificación posterior al primer cierre mensual.",
        "Copiar el QVF antes del cambio y probar que todas las hojas abran, sin reconciliar los importes.",
        "Versión de la regla, aprobación del responsable, conciliación, pruebas de regresión y plan de reversión.",
        "Cambiar la versión del nombre de la app y revisar el rendimiento de recarga, sin documentar la decisión de negocio."
      ],
      "correct": 2,
      "code": "",
      "why": "La trazabilidad del cambio reduce el riesgo de métricas inconsistentes.",
      "id": "m5q08"
    },
    {
      "topic": "Secretos",
      "stem": "Un equipo versiona el script de carga en Git y necesita conectarse al ERP. ¿Qué diseño protege mejor las credenciales sin perder la trazabilidad del código?",
      "options": [
        "Guardar el usuario y la contraseña en una variable del script, pero marcar el repositorio como privado.",
        "Versionar el script sin secretos y usar conexiones/gestión de credenciales autorizadas con permisos controlados.",
        "Separar las credenciales en un archivo QVS dentro del mismo repositorio, protegido con una convención de nombres.",
        "Guardar el token en una variable de la aplicación y ocultar el editor de carga para los usuarios finales."
      ],
      "correct": 1,
      "code": "",
      "why": "La trazabilidad del código y la protección de secretos se separan: el repositorio no debe contener credenciales aunque sea privado, ni basta con ocultarlas en variables.",
      "id": "m5q09"
    },
    {
      "topic": "Operación continua",
      "stem": "La app funciona al publicarse, pero depende de recargas nocturnas y fuentes que cambian. ¿Qué operación continua detectaría degradaciones antes de afectar las decisiones?",
      "options": [
        "Concentrar el monitoreo en la disponibilidad de la app y su última fecha de apertura por parte de usuarios.",
        "Registrar éxitos y fallos de tareas, sin contrastar frescura ni calidad de los datos entregados.",
        "Monitorear ejecuciones, frescura, conciliación, duración y alertas con responsable y umbrales definidos.",
        "Comparar únicamente el tamaño y duración de cada QVD, considerando estable el dato cuando ambas cifras varían poco."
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
      "stem": "El responsable de operaciones necesita identificar cuál de cinco centros registra el menor cumplimiento mensual y comparar diferencias pequeñas. ¿Qué visualización priorizarías?",
      "options": [
        "Un mapa coloreado por centro, usando tonos graduados para representar la proporción de ventas.",
        "Barras por centro, ordenadas por cumplimiento y con escala comparable y etiquetas.",
        "Una tabla con ventas y metas por centro, ordenada alfabéticamente y sin indicador de cumplimiento.",
        "Cinco medidores separados con rangos automáticos por centro, sin una escala compartida."
      ],
      "correct": 1,
      "code": "",
      "why": "La tarea es comparar valores relativos entre categorías y detectar el mínimo; barras ordenadas y escala común facilitan la lectura.",
      "id": "m6q01"
    },
    {
      "topic": "Ratio",
      "stem": "El cumplimiento debe quedar sin valor cuando la suma del presupuesto es cero; no debe presentar 0 % como resultado válido. ¿Qué expresión cumple esa regla?",
      "options": [
        "If(Count(Presupuesto)=0, Null(), Sum(VentaNeta)/Sum(Presupuesto))",
        "If(Sum(Presupuesto)=0, 0, Sum(VentaNeta)/Sum(Presupuesto))",
        "If(Sum(Presupuesto)=0, Null(), Sum(VentaNeta)/Sum(Presupuesto))",
        "Sum(VentaNeta)/Alt(Sum(Presupuesto),1)"
      ],
      "correct": 2,
      "code": "// Medida Qlik Sense: cumplimiento de presupuesto",
      "why": "Se compara la suma de presupuesto con cero y se devuelve Null. Count puede ser positivo cuando la suma vale cero, devolver 0 % distorsiona la regla y Alt no sustituye necesariamente un cero.",
      "id": "m6q02"
    },
    {
      "topic": "Filtros",
      "stem": "Dos analistas observan valores diferentes de Ventas Netas porque usan períodos y selecciones distintas. ¿Qué información debería mostrarse en la vista para interpretar el KPI?",
      "options": [
        "Última hora de recarga, nombre del objeto, propietario de la app y cantidad de hojas.",
        "Período de comparación predeterminado y valor del KPI, ocultando selecciones para simplificar la vista.",
        "Fuente ERP, nombre del QVD y fecha del último despliegue, sin mostrar filtros activos.",
        "Período activo, unidad de medida, selecciones aplicadas y definición de la métrica."
      ],
      "correct": 3,
      "code": "",
      "why": "El contexto es esencial para interpretar indicadores.",
      "id": "m6q03"
    },
    {
      "topic": "Set analysis",
      "stem": "En una medida de Qlik Sense, ¿cómo cambian las selecciones al comparar {$<Año={2026}>} con {1<Año={2026}>}?",
      "options": [
        "Ambas expresiones mantienen todas las selecciones activas y solo agregan una condición de Año.",
        "$ parte de las selecciones actuales y modifica Año; 1 parte del conjunto completo, ignorando otros filtros.",
        "$ ignora todas las selecciones y 1 conserva los filtros activos salvo los aplicados a Año.",
        "Ambas expresiones reinician solo el campo Año, pero 1 limita el resultado a los valores posibles actuales."
      ],
      "correct": 1,
      "code": "Sum({$<Año={2026}>} VentaNeta)",
      "why": "$ representa el estado actual con la modificación especificada; 1 representa el conjunto total antes de aplicar Año=2026.",
      "id": "m6q04"
    },
    {
      "topic": "Color",
      "stem": "El cumplimiento por centro usa umbrales de alerta. ¿Qué solución mantiene el significado del color y permite interpretar el estado sin depender únicamente de él?",
      "options": [
        "Umbrales documentados y colores consistentes, acompañados de etiquetas o iconos de estado.",
        "Un gradiente continuo desde rojo a verde, sin indicar los límites que representan desempeño crítico.",
        "Un color diferente para cada centro, manteniéndolo igual en todas las páginas aunque el nivel cambie.",
        "El mismo color de alerta en todos los indicadores y el porcentaje numérico como única explicación del estado."
      ],
      "correct": 0,
      "code": "",
      "why": "La semántica consistente y etiquetas apoyan accesibilidad.",
      "id": "m6q05"
    },
    {
      "topic": "Prioridad",
      "stem": "Una hoja ejecutiva presenta 18 KPI y el usuario tarda en explicar por qué un centro incumple la meta. ¿Qué organización facilita llegar del síntoma a la causa?",
      "options": [
        "Mostrar los 18 KPI agrupados por origen de datos, evitando que el usuario cambie de vista.",
        "Crear una segunda hoja con los mismos KPI y añadir un gráfico detallado solo al final de la página.",
        "Mostrar KPI prioritarios, comparación por centro y detalle bajo demanda vinculado a las selecciones.",
        "Priorizar una tabla transaccional completa y ubicar los KPI generales en un panel lateral plegado."
      ],
      "correct": 2,
      "code": "",
      "why": "La jerarquía ejecutiva guía desde un hallazgo hacia el análisis y los registros que lo explican.",
      "id": "m6q06"
    },
    {
      "topic": "Selecciones",
      "stem": "El usuario filtra una familia de productos, pero el indicador sigue mostrando la venta total. ¿Por qué Sum({1} VentaNeta) podría explicar ese comportamiento?",
      "options": [
        "El identificador 1 aplica únicamente el primer valor posible de Familia dentro de cada selección.",
        "El identificador 1 parte del conjunto total e ignora las selecciones activas.",
        "La expresión conserva los filtros de la hoja, pero omite los filtros que provienen de campos maestros.",
        "La expresión borra el campo Familia de la tabla de hechos durante la recarga y por eso no responde."
      ],
      "correct": 1,
      "code": "Sum({1} VentaNeta)",
      "why": "El conjunto completo ignora las selecciones del usuario.",
      "id": "m6q07"
    },
    {
      "topic": "Ejes",
      "stem": "Dos centros tienen ventas ligeramente diferentes. En un gráfico de barras se recortó el eje a un mínimo cercano a los valores. ¿Qué decisión reduce la distorsión visual?",
      "options": [
        "Mantener el eje recortado y agregar etiquetas numéricas, sin advertir que las barras no arrancan en cero.",
        "Usar una escala común que parta de cero cuando corresponda y mostrar unidades comparables.",
        "Usar un eje independiente por barra para que cada centro aproveche todo el espacio disponible.",
        "Normalizar cada barra respecto a su propio máximo y conservar el mismo título de Ventas Netas."
      ],
      "correct": 1,
      "code": "",
      "why": "Los ejes deben permitir comparación fiel.",
      "id": "m6q08"
    },
    {
      "topic": "Diseño adaptable",
      "stem": "Una hoja es legible en una pantalla grande, pero pierde etiquetas y controles en el móvil. ¿Cómo validarías el rediseño antes de publicarla?",
      "options": [
        "Conservar todos los objetos y reducir proporcionalmente su tamaño sin cambiar la jerarquía de información.",
        "Sustituir los gráficos de escritorio por capturas estáticas para mantener exactamente su composición.",
        "Priorizar tareas, adaptar la disposición y probar lectura, filtros y navegación en varias resoluciones.",
        "Ocultar el análisis detallado en móvil y asumir que un usuario siempre puede regresar al escritorio."
      ],
      "correct": 2,
      "code": "// Hoja de Qlik Sense: KPI, comparación y detalle",
      "why": "La adaptación requiere priorizar tareas, legibilidad y controles, no solo encoger objetos.",
      "id": "m6q09"
    },
    {
      "topic": "DAR y narrativa",
      "stem": "Un usuario detecta que Occidente tiene menor cumplimiento. Aplicando Dashboard–Analysis–Reporting (DAR), ¿cuál secuencia lo lleva de la alerta a una decisión verificable?",
      "options": [
        "Abrir primero todas las facturas, calcular el promedio del detalle y diseñar al final el resumen ejecutivo.",
        "Comparar métricas generales en varias hojas sin conservar selecciones y descargar registros por separado.",
        "Consultar el KPI, cambiar manualmente de app para evaluar una causa y volver sin trazabilidad de selección.",
        "Identificar la brecha en el resumen, analizar causas por dimensiones y consultar facturas de soporte."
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
