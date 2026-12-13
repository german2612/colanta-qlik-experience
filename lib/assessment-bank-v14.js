// Banco de evaluación integral Qlik Studio · Colanta v14.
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
      "stem": "FactVentas ya está preparada en memoria y debe publicarse como QVD para cuatro aplicaciones. El STORE terminó, pero la conciliación detecta un faltante en el importe total. ¿Qué decisión corresponde antes de habilitar ese corte?",
      "options": [
        "Publicar FactVentas.qvd y añadir una advertencia en las cuatro aplicaciones consumidoras.",
        "Permitir que dos aplicaciones consuman el corte nuevo y que las otras mantengan el anterior.",
        "Retener el corte validado anterior, investigar la diferencia y publicar el nuevo QVD solo cuando pase los controles acordados.",
        "Repetir STORE sobre la misma tabla y aprobar el archivo si la operación vuelve a terminar sin errores."
      ],
      "correct": 2,
      "code": "",
      "why": "STORE crea el archivo; la recarga correcta no demuestra calidad o conciliación. El consumo debe depender de controles de publicación.",
      "id": "m1q02"
    },
    {
      "topic": "Consumo",
      "stem": "Dos aplicaciones consumen un QVD certificado de ventas. El archivo disponible corresponde al corte del día 9 y la dirección necesita cifras consolidadas del día 10. ¿Qué debería hacer el consumidor?",
      "options": [
        "Leer el QVD del día 9 y actualizar únicamente el título de la hoja.",
        "Combinar el QVD del día 9 con una consulta directa al ERP del día 10 sin reconciliar los conjuntos.",
        "Comprobar el corte publicado y su validez; si el día 10 aún no está aprobado, informar la falta de actualización y esperar un conjunto coherente.",
        "Forzar una recarga de la aplicación: el LOAD desde QVD actualiza automáticamente el origen ERP."
      ],
      "correct": 2,
      "code": "",
      "why": "Leer un QVD no actualiza automáticamente la fuente; se requiere validar disponibilidad y corte del conjunto reutilizable.",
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
      "topic": "Marca de agua",
      "stem": "Una factura emitida el 2 de diciembre se modificó el día 10, después de la extracción del día 9. El origen registra FechaModificacion y conserva el identificador de factura. ¿Qué estrategia permite reflejar la corrección sin duplicar versiones?",
      "options": [
        "Extraer únicamente facturas cuya FechaEmision sea posterior al día 9.",
        "Consultar las modificaciones posteriores al corte, resolver el último estado por IdFactura y tratar explícitamente las anulaciones.",
        "Anexar el delta al histórico sin revisar claves y usar Sum(DISTINCT VentaNeta).",
        "Conservar las dos versiones en el hecho vigente e identificar la última solo con una etiqueta visual."
      ],
      "correct": 1,
      "code": "// La fuente dispone de IdFactura, FechaEmision y FechaModificacion.",
      "why": "La marca de modificación detecta operaciones antiguas alteradas; consolidar por clave y tratar bajas impide duplicar registros.",
      "id": "m1q09"
    },
    {
      "topic": "Arquitectura de capas",
      "stem": "Una regla compartida de VentaNeta debe cambiar, pero dos aplicaciones consumidoras aún dependen de la versión anterior del QVD. ¿Qué estrategia reduce el riesgo de ruptura durante la transición?",
      "options": [
        "Sobrescribir el QVD existente sin anunciar cambios porque el campo conserva el nombre.",
        "Duplicar la nueva fórmula en el script de cada consumidor y retirar la transformación compartida.",
        "Cambiar solo el nombre visual de la medida para que los usuarios distingan los períodos.",
        "Publicar la nueva versión con contrato documentado, conciliaciones y plan de migración de consumidores, conservando compatibilidad mientras sea necesaria."
      ],
      "correct": 3,
      "code": "",
      "why": "Versionar contratos y coordinar consumidores evita cambios silenciosos en indicadores compartidos.",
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
      "stem": "Las ventas de un producto-mes suman $9.750.000 en dos facturas. La meta del mismo producto-mes es $12.500.000, pero al unirla a cada factura el gráfico suma $25.000.000 de meta. ¿Qué diagnóstico y cumplimiento son correctos?",
      "options": [
        "El JOIN es correcto: el cumplimiento real es 39 % porque hay dos facturas.",
        "La meta se duplicó por diferencias de granularidad: debe conservarse su total de $12.500.000 y calcularse 78 % de cumplimiento.",
        "El cumplimiento debe promediarse por factura, usando 78 % para cada fila del detalle.",
        "La solución consiste en usar Sum(DISTINCT Meta) en cualquier nivel del modelo, sin revisar dimensiones ni relaciones."
      ],
      "correct": 1,
      "code": "// Cumplimiento: ventas / presupuesto, preservando el detalle de cada hecho.",
      "why": "El presupuesto no debe multiplicarse por número de facturas; 9.750.000 / 12.500.000 = 78 %.",
      "id": "m2q02"
    },
    {
      "topic": "Claves",
      "stem": "FactVentas y FactMeta cargan ambos los campos IdProducto y Mes, además de medidas diferentes; no existe un JOIN explícito. Al abrir el visor del modelo aparece una clave $Syn. ¿Cuál es la interpretación más adecuada?",
      "options": [
        "Qlik ha ejecutado un JOIN físico entre ambas tablas; hay que corregirlo en SQL.",
        "La clave $Syn demuestra que las ventas están duplicadas y que debe descartarse una tabla.",
        "Qlik encontró varios campos compartidos y creó una clave sintética; hay que revisar si la asociación y la granularidad son intencionales y conciliar importes.",
        "El modelo no puede analizar Mes hasta que se agregue obligatoriamente una tabla calendario."
      ],
      "correct": 2,
      "code": "// FactVentas y FactMeta contienen IdProducto y Mes como campos compartidos.",
      "why": "Una clave sintética surge ante asociaciones por varios campos; no demuestra automáticamente corrupción ni requiere un JOIN físico.",
      "id": "m2q03"
    },
    {
      "topic": "Clave compuesta",
      "stem": "FactVentas y FactMeta deben asociarse por IdProducto, Region y Mes. Ambas tablas se crean en la misma recarga y no se desea un JOIN físico. ¿Qué enfoque genera correctamente una clave de relación compacta?",
      "options": [
        "Crear AutoNumberHash128(IdProducto, Mes) solo en FactVentas y conservar Region y Mes como campos comunes.",
        "Aplicar AutoNumberHash128(IdProducto, Region, Mes) AS %ProductoRegionMes en ambas tablas durante la misma recarga y controlar que no queden asociaciones comunes no intencionales.",
        "Aplicar AutoNumberHash128(IdProducto, Region, Mes) solo en FactMeta; la otra tabla se asociará por los nombres restantes.",
        "Generar un AutoNumberHash128 distinto para cada tabla, con un orden diferente de argumentos."
      ],
      "correct": 1,
      "code": "// Los campos se denominan IdProducto, Region y Mes en ambas tablas.",
      "why": "AutoNumberHash128 produce identificadores útiles para relacionar tablas generados en la misma carga cuando se usan los mismos campos en el mismo orden.",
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
      "topic": "Tabla de enlace",
      "stem": "FactVentas y FactDevoluciones tienen hechos propios y comparten producto, centro y fecha. ¿Qué patrón reduce caminos asociativos no intencionales?",
      "options": [
        "Conservar los tres campos comunes en hechos y duplicarlos en la tabla de enlace.",
        "Hacer JOIN de ventas y devoluciones por fecha.",
        "Eliminar las dimensiones de producto y centro.",
        "Conservar una clave de enlace en cada hecho y modelar combinaciones únicas en una tabla de enlace."
      ],
      "correct": 3,
      "code": "",
      "why": "La tabla de enlace centraliza las combinaciones compartidas y mantiene ambos hechos separados; se valida su granularidad.",
      "id": "m2q06"
    },
    {
      "topic": "Granularidad",
      "stem": "El maestro Productos contiene dos registros de P01 porque cambió de familia en septiembre. Ventas conserva fechas anteriores y posteriores. Negocio necesita informar la familia histórica correspondiente a cada venta. ¿Qué riesgo y tratamiento son adecuados?",
      "options": [
        "Unir por IdProducto sin considerar vigencia; Qlik elegirá automáticamente la fila correcta según FechaVenta.",
        "Eliminar el registro antiguo del maestro y clasificar todas las ventas con la familia más reciente.",
        "Definir la vigencia temporal de la clasificación y resolver para cada venta la versión de producto válida en su fecha, comprobando unicidad y totales.",
        "Duplicar las ventas en ambos períodos y corregir la visualización mediante Sum(DISTINCT VentaNeta)."
      ],
      "correct": 2,
      "code": "",
      "why": "Un maestro histórico requiere una regla de vigencia coherente con el grano de los hechos; unir solo por producto puede replicar transacciones.",
      "id": "m2q07"
    },
    {
      "topic": "Métrica",
      "stem": "En un centro hay dos ajustes de presupuesto registrados: +$500.000 y −$500.000. La regla establece que si Sum(Presupuesto)=0, el cumplimiento debe quedar sin valor. ¿Qué expresión respeta esa condición?",
      "options": [
        "If(Sum(Presupuesto)=0, Null(), Sum(VentaNeta)/Sum(Presupuesto))",
        "If(Count(Presupuesto)=0, Null(), Sum(VentaNeta)/Sum(Presupuesto))",
        "If(Sum(Presupuesto)=0, 0, Sum(VentaNeta)/Sum(Presupuesto))",
        "Sum(VentaNeta)/Alt(Sum(Presupuesto),1)"
      ],
      "correct": 0,
      "code": "// Expresión de medida en Qlik Sense",
      "why": "Hay dos registros, pero su suma es cero. Contar filas no sustituye comprobar el denominador y la regla exige Null, no 0 %.",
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
      "stem": "El histórico vigente contiene FV-51 por $250.000, FV-52 por $118.000 y FV-53 por $46.000. Un nuevo lote anula FV-51, corrige FV-52 a $134.000 y añade FV-54 por $30.000. El lote podría reintentarse. ¿Qué procedimiento garantiza el total vigente de $210.000 sin duplicarlo?",
      "options": [
        "Anexar siempre todas las novedades y calcular Sum(DISTINCT Importe) para remover duplicados.",
        "Aplicar primero las inserciones y luego conservar las versiones antiguas para trazabilidad dentro del hecho vigente.",
        "Identificar cambios por clave y versión, sustituir el estado vigente, excluir las anuladas del total y comprobar que repetir el lote no altera $210.000.",
        "Eliminar todo el histórico en cada intento y cargar solamente las filas recibidas en el último lote."
      ],
      "correct": 2,
      "code": "// Al reintentar el lote, el total vigente debe seguir siendo $210.000.",
      "why": "Las modificaciones y anulaciones deben consolidarse por clave; un mismo delta procesado dos veces debe producir el mismo estado final.",
      "id": "m3q03"
    },
    {
      "topic": "Interpretación",
      "stem": "El archivo CSV trae FechaTexto='10/12/2026', que negocio define como 10 de diciembre. Un servidor con interpretación regional distinta devuelve fechas equivocadas. ¿Qué tratamiento hace explícitas la interpretación y la presentación final?",
      "options": [
        "Date(Date#(FechaTexto,'DD/MM/YYYY'),'YYYY-MM-DD') AS Fecha.",
        "Date(FechaTexto,'DD/MM/YYYY') AS Fecha, sin realizar interpretación explícita del texto.",
        "Date#(FechaTexto,'MM/DD/YYYY') AS Fecha porque Qlik corrige automáticamente el orden de día y mes.",
        "Text(FechaTexto) AS Fecha y confiar en que las dimensiones de tiempo interpretan el texto al agregarse."
      ],
      "correct": 0,
      "code": "// Archivo CSV: FechaTexto = '10/12/2026' (día/mes/año).",
      "why": "Date# interpreta el texto usando la máscara de entrada; Date formatea el valor de fecha resultante.",
      "id": "m3q04"
    },
    {
      "topic": "ApplyMap",
      "stem": "En una carga, MapaCanal relaciona IdCanal con NombreCanal. Aparecen facturas con IdCanal=99 sin correspondencia y no deben eliminarse sin evidencia. ¿Qué estrategia conserva las ventas e identifica la incidencia?",
      "options": [
        "Hacer INNER JOIN con el maestro y registrar solo las filas que sobrevivan.",
        "Aplicar MapSubstring a IdCanal; al no encontrar coincidencia, sustituir automáticamente el código por Null().",
        "Asignar 'Sin canal' por defecto y excluir esas filas del cálculo de ventas sin conciliación.",
        "Usar ApplyMap('MapaCanal',IdCanal,'Sin canal') y generar un control separado de códigos no mapeados, conciliando el importe total."
      ],
      "correct": 3,
      "code": "MapaCanal:\nMAPPING LOAD IdCanal, NombreCanal\nFROM [lib://QVD/Canales.qvd] (qvd);",
      "why": "ApplyMap admite un valor por defecto cuando la clave no existe. Identificar los faltantes como incidencias evita pérdidas silenciosas.",
      "id": "m3q05"
    },
    {
      "topic": "Archivos QVS",
      "stem": "La conexión de archivos Scripts_Colanta ya está configurada para acceder a 04_Controles.qvs, donde se encuentran los controles obligatorios. Si el QVS no está disponible, continuar la recarga podría publicar datos no validados. ¿Qué política es adecuada?",
      "options": [
        "Cargarlo mediante $(Must_Include=lib://Scripts_Colanta/04_Controles.qvs) y configurar la publicación para que dependa de una recarga/validación satisfactoria.",
        "Usar $(Include=...) y publicar el corte mientras la sección principal haya terminado sin error.",
        "Reemplazar temporalmente las validaciones por TRACE y dar por aprobado el último STORE.",
        "Colocar una alerta en el dashboard; no es necesario bloquear el flujo aunque falten los controles."
      ],
      "correct": 0,
      "code": "",
      "why": "Must_Include detiene la inclusión cuando no encuentra un recurso en una ruta válida; la publicación debe depender del éxito de la recarga y de los controles. La conexión Scripts_Colanta debe existir en el entorno que ejecute el script.",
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
      "stem": "Un script crea StagingVentas, construye FactVentas con RESIDENT StagingVentas y luego debe almacenar FactVentas en QVD. ¿Cuándo corresponde eliminar StagingVentas?",
      "options": [
        "Antes de ejecutar RESIDENT, para reducir el uso de memoria desde el comienzo.",
        "Después de terminar todas las transformaciones que dependen de StagingVentas, comprobando que FactVentas quedó construida; luego liberar la tabla con DROP TABLE.",
        "Después de publicar la app, pero conservarla en el modelo final por si alguien la necesita.",
        "Antes del STORE de FactVentas y del RESIDENT, porque STORE vuelve a consultar la fuente por su cuenta."
      ],
      "correct": 1,
      "code": "STORE FactVentas INTO [lib://QVD/FactVentas.qvd] (qvd);",
      "why": "DROP TABLE no debe anticiparse a sus consumidores Resident; conviene liberar la intermedia cuando ya no se necesita.",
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
      "stem": "ObservacionLibre tiene casi un valor distinto por factura; no participa en métricas ni filtros, pero auditoría exige poder recuperar el texto original por IdFactura. ¿Qué alternativa compararías primero para reducir memoria de la app analítica?",
      "options": [
        "Conservar el texto completo en FactVentas y aplicar AutoNumber al campo, sin comprobar su impacto.",
        "Excluir el texto del modelo de análisis y conservarlo en una fuente/QVD gobernado o vista de detalle consultable cuando se requiera; medir el ahorro y la accesibilidad.",
        "Duplicar ObservacionLibre en una segunda tabla cargada en la misma app para mejorar la compresión.",
        "Convertir el texto a mayúsculas durante el LOAD; eso reduce por sí solo su cardinalidad al mínimo necesario."
      ],
      "correct": 1,
      "code": "",
      "why": "Separar una necesidad de auditoría infrecuente del modelo en memoria puede ahorrar recursos sin perder trazabilidad; debe validarse el acceso alternativo.",
      "id": "m4q03"
    },
    {
      "topic": "Diagnóstico",
      "stem": "Después de un cambio, la recarga baja de 130 a 95 s, pero la RAM del modelo aumenta 35 % y una tabla de detalle sigue tardando 7 s. ¿Qué conclusión está sustentada?",
      "options": [
        "La recarga mejoró, pero memoria y experiencia analítica requieren diagnósticos independientes y comparación controlada de resultados.",
        "El QVD debe ser más pequeño, por lo que una mejora de recarga garantiza menor latencia en la tabla.",
        "No puede evaluarse el cambio hasta retirar la tabla de detalle y volver a medir únicamente la recarga.",
        "La optimización es exitosa porque la recarga es 35 s más rápida; las otras métricas no son relevantes."
      ],
      "correct": 0,
      "code": "",
      "why": "La duración de recarga, la huella de memoria y la latencia de los objetos son métricas diferentes; una mejora parcial no certifica toda la app.",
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
      "stem": "Una tabla transaccional solo debe calcularse cuando el usuario haya seleccionado directamente exactamente un IdCliente; con cero o varios clientes seleccionados debe permanecer suspendida. ¿Qué condición de cálculo cumple esa regla?",
      "options": [
        "GetSelectedCount(IdCliente)>0",
        "GetPossibleCount(IdCliente)>0",
        "GetSelectedCount(IdCliente, True())=1",
        "Count(DISTINCT IdCliente)>0"
      ],
      "correct": 2,
      "code": "// Propiedad del objeto: condición de cálculo.",
      "why": "GetSelectedCount(IdCliente, True())=1 exige exactamente un IdCliente seleccionado, incluso si otras selecciones excluyen ese valor. >0 permitiría varios, y el número de valores posibles no equivale al número de seleccionados.",
      "id": "m4q06"
    },
    {
      "topic": "Estabilidad",
      "stem": "Dos versiones de una expresión se comparan en Qlik Cloud. La versión B es más rápida en una sola corrida, pero los tiempos cambian mucho según la caché y el número de usuarios concurrentes. ¿Qué prueba permitiría decidir responsablemente?",
      "options": [
        "Comparar varias corridas sobre los mismos datos, filtros y recursos, distinguiendo caché fría/caliente y nivel de concurrencia; analizar mediana y dispersión.",
        "Elegir B por la ejecución más rápida registrada, porque la caché forma parte de la plataforma.",
        "Aprobar B si su recarga nocturna es más corta, aunque el cambio se haya hecho solo en una expresión de gráfico.",
        "Comparar A en el entorno de desarrollo y B en producción; usar el promedio sin controlar carga."
      ],
      "correct": 0,
      "code": "",
      "why": "Un experimento reproducible controla variables relevantes y usa varias observaciones para no atribuir falsamente el resultado a la versión del código.",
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
      "stem": "Una tabla de detalle tarda 7 s, mientras los KPI de la misma hoja responden en menos de 1 s. El problema aparece al incluir un campo de texto casi único como dimensión y con idénticos filtros. ¿Cuál sería la primera hipótesis comprobable?",
      "options": [
        "Que la recarga de la app falló, porque la latencia depende directamente del último STORE.",
        "Que cualquier tabla de detalle tiene siempre una latencia de 7 s y no necesita medición.",
        "Que la dimensión de alta cardinalidad y el volumen renderizado del objeto contribuyen al costo; aislar el objeto, medirlo y evaluar limitar detalle o columnas sin perder la tarea analítica.",
        "Que todas las expresiones deben convertirse en medidas maestras; eso elimina cualquier costo de cálculo o renderizado."
      ],
      "correct": 2,
      "code": "",
      "why": "Medir el objeto en condiciones iguales y aislar dimensión/volumen permite distinguir su costo del resto de la hoja.",
      "id": "m4q09"
    },
    {
      "topic": "Precálculo",
      "stem": "La clasificación de clientes depende de los filtros activos. ¿Qué evaluar antes de mover el cálculo al script?",
      "options": [
        "Que el QVD sea pequeño, porque garantiza equivalencia.",
        "Si la clasificación se mantiene semánticamente válida ante selecciones; precalcular un valor fijo puede cambiarla.",
        "Que se cree una medida maestra, porque siempre acelera la consulta.",
        "Que disminuya el tiempo de recarga, aunque cambie la respuesta."
      ],
      "correct": 1,
      "code": "",
      "why": "Precalcular obliga a evaluar la semántica, el consumo de memoria, la recarga y la latencia de objetos.",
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
      "stem": "Una app en Qlik Cloud debe autorizar a personas identificadas por correo y limitar sus filas por REGION. ¿Qué diseño corresponde al mecanismo de Section Access, sin confundirlo con los permisos del espacio?",
      "options": [
        "Conceder permiso Can view en el espacio y ocultar el filtro REGION: eso restringe las filas del modelo.",
        "Incluir ACCESS y USER.EMAIL en Section Access, un campo de reducción con el nombre que corresponda en Section Application, y validar el resultado con identidades de prueba.",
        "Usar únicamente USERID con el nombre corto del usuario de Windows, sin comprobar el identificador del proveedor de identidad del tenant.",
        "Asignar a todos ACCESS='ADMIN' para simplificar la gestión de regiones; Section Access reducirá automáticamente sus filas por el filtro visible."
      ],
      "correct": 1,
      "code": "// En Qlik Cloud, verificar el identificador de usuario del tenant y las reglas de reducción.",
      "why": "Qlik Cloud soporta identificación mediante USER.EMAIL y reducción por campos compartidos; permisos de app/espacio no equivalen a reducción de registros.",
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
      "stem": "Se va a publicar una aplicación con Section Access: gerente Costa, gerente Bogotá y un administrador. ¿Qué matriz de pruebas aporta evidencia suficiente antes de habilitar a los usuarios?",
      "options": [
        "Abrir solo con el administrador y comprobar que la app recarga correctamente.",
        "Verificar que los tres puedan abrir la hoja inicial y que los colores de los KPI sean iguales.",
        "Comprobar que los permisos del espacio sean correctos y usar bookmarks para simular regiones.",
        "Ingresar con cada identidad, comprobar datos permitidos y excluidos, probar una identidad sin autorización y revisar los resultados de agregación de cada perfil."
      ],
      "correct": 3,
      "code": "",
      "why": "La seguridad se prueba con identidades y escenarios positivos y negativos, no con la apariencia del filtro o únicamente con permisos de espacio.",
      "id": "m5q05"
    },
    {
      "topic": "Estructura QVS",
      "stem": "Para mantener DEV, QA y PROD con archivos QVS reutilizables, ¿qué convención es más sostenible?",
      "options": [
        "Copiar las mismas reglas a tres archivos independientes.",
        "Guardar contraseñas del ERP en cada archivo QVS.",
        "Separar la configuración del ambiente de la lógica reutilizable y versionar las reglas.",
        "Reunir todas las reglas en un archivo único sin parámetros."
      ],
      "correct": 2,
      "code": "SET vEntorno='PROD';\n// Inclusión de reglas aprobadas",
      "why": "Separar conexiones y variables por entorno de las transformaciones evita divergencia y exposición de secretos.",
      "id": "m5q06"
    },
    {
      "topic": "Control de calidad",
      "stem": "La política de publicación admite como máximo un 0,5 % de facturas faltantes frente al ERP. La recarga terminó sin error, pero la conciliación detecta 3 % de faltantes. ¿Cómo proceder?",
      "options": [
        "Retener la versión publicada previamente, bloquear el corte no conforme, investigar y registrar la desviación antes de autorizar otra publicación.",
        "Elevar automáticamente la tolerancia del control al 3 % para completar el horario previsto.",
        "Publicar el nuevo QVD y advertir del 3 %, porque el error es de negocio y no del motor.",
        "Publicar si la suma total de dinero coincide, sin revisar el número de facturas."
      ],
      "correct": 0,
      "code": "",
      "why": "El faltante supera expresamente la tolerancia aprobada; una recarga técnicamente correcta no implica conformidad del dato.",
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
      "stem": "Un centro no tiene presupuesto aprobado para el período, pero sí registra ventas. El dashboard presenta su cumplimiento junto al de otros centros. ¿Cómo mostrarías el indicador para no sugerir una comparación inválida?",
      "options": [
        "Mostrar 'Sin presupuesto' o 'No calculable', sin porcentaje de cumplimiento, con explicación accesible y sin incorporarlo indebidamente al promedio de ratios.",
        "Representarlo como 0 % y asignarle el mismo color crítico usado para quien no vende.",
        "Mostrar 100 % porque el centro generó ventas sin presupuesto.",
        "Dividir las ventas por 1 para que el gráfico siempre tenga una cifra y evitar valores nulos."
      ],
      "correct": 0,
      "code": "// Reglas de visualización: denominador sin presupuesto -> estado 'No calculable'.",
      "why": "No debe transformarse un denominador ausente/cero en un porcentaje ficticio. La visualización debe explicar la excepción y mantener la semántica.",
      "id": "m6q02"
    },
    {
      "topic": "Estados alternos",
      "stem": "Una hoja necesita comparar ventas de dos grupos con selecciones independientes. Se crearon los estados Grupo_A y Grupo_B, pero ambos filtros siguen en el estado predeterminado y cambian los mismos KPI. ¿Qué ajuste permite una comparación real?",
      "options": [
        "Duplicar los KPI y cambiar su color, dejando ambos filtros en el estado predeterminado.",
        "Usar Sum({1} VentaNeta) en ambas medidas; las selecciones podrán ser independientes.",
        "Mantener un solo filtro global y reemplazar los nombres de los centros manualmente en los títulos.",
        "Asignar a cada filtro su estado correspondiente y usar medidas que referencien Grupo_A y Grupo_B, verificando que una selección no cambie el otro conjunto."
      ],
      "correct": 3,
      "code": "",
      "why": "Los estados alternos deben configurarse en objetos/filtros y expresiones para aislar las selecciones. Cambiar entre dos KPI preparados no equivale a dos estados independientes.",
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
      "stem": "Un KPI debe mostrar las ventas del año 2026 y, al mismo tiempo, seguir respondiendo a las selecciones activas de Centro y Familia. ¿Qué expresión es apropiada?",
      "options": [
        "Sum({1<Año={2026}>} VentaNeta)",
        "Sum({$<Año={2026}>} VentaNeta)",
        "Sum({1} VentaNeta)",
        "Sum({$} VentaNeta)"
      ],
      "correct": 1,
      "code": "// La medida debe conservar los filtros de Centro y Familia.",
      "why": "El identificador $ parte del conjunto seleccionado y fija Año=2026; 1 ignora las selecciones actuales del resto de campos.",
      "id": "m6q07"
    },
    {
      "topic": "Color por expresión",
      "stem": "En la comparación de centros de este módulo se observan Antioquia 82 %, Bogotá 93 %, Occidente 74 % y Costa 89 %. Una regla de color establece rojo para resultados inferiores a 90 %, ámbar desde 90 % hasta 100 % y verde por encima de 100 %. ¿Qué lectura corresponde?",
      "options": [
        "Antioquia, Occidente y Costa en rojo; Bogotá en ámbar. Los casos sin presupuesto calculable se identifican aparte.",
        "Occidente en rojo, Antioquia y Costa en ámbar y Bogotá en verde porque tiene la cifra mayor.",
        "Todos los centros en verde porque superan el 70 % de cumplimiento.",
        "Bogotá en rojo y los otros centros en ámbar porque las categorías se ordenan por porcentaje."
      ],
      "correct": 0,
      "code": "// Valores contrastados con la comparación por centros del módulo.",
      "why": "Los valores inferiores a 90 % son 82 %, 74 % y 89 %; Bogotá, con 93 %, está en el rango ámbar. Los casos sin presupuesto no deben recibir un porcentaje ni un color de cumplimiento inventados.",
      "id": "m6q08"
    },
    {
      "topic": "Diseño adaptable",
      "stem": "Una hoja con KPI, comparativo por centro y tabla de detalle funciona en un monitor de 1920 px. En 390 px, la tabla ocupa la primera pantalla y oculta filtros y alertas. ¿Qué rediseño mantiene mejor la tarea analítica?",
      "options": [
        "Conservar el orden y reducir a la mitad tipografías y controles para evitar desplazamiento.",
        "Mover los filtros a otra aplicación y exigir que el usuario haga la selección antes de abrir el dashboard.",
        "Eliminar los estados de selección y conservar solo la tabla, porque contiene todos los datos.",
        "Priorizar alertas y KPI al inicio, colocar comparaciones después, ofrecer detalle bajo demanda y probar selección, legibilidad y navegación en cada resolución."
      ],
      "correct": 3,
      "code": "// Hoja de Qlik Sense: KPI, comparación y detalle",
      "why": "La adaptación reordena las tareas según relevancia y comprueba controles; no consiste en comprimir todo ni eliminar el contexto analítico.",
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
 return {moduleId,title:moduleTitles[moduleId],version:'v14',passingScore:80,questions:questions.map(({id,topic,stem,options,code})=>({id,topic,stem,options,code}))};
}
