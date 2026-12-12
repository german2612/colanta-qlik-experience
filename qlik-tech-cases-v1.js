window.QLIK_TECH_CASES = [
  {
    "id": "arquitectura",
    "module": 0,
    "concept": 0,
    "title": "Separar extracción, transformación y consumo",
    "context": "Tres aplicaciones consultan el mismo ERP y muestran cifras diferentes de ventas netas. El problema no es solo repetir consultas: también aplican filtros y cálculos distintos.",
    "kind": "Script de carga",
    "badge": "Arquitectura / QVD",
    "references": [
      [
        "STORE (QVD)",
        "https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Scripting/ScriptRegularStatements/Store.htm"
      ],
      [
        "Trabajo con QVD",
        "https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Scripting/work-with-QVD-files.htm"
      ]
    ],
    "risk": {
      "files": [
        {
          "name": "App_Comercial.qvs",
          "code": "// APLICACIÓN COMERCIAL · extracción directa\nLIB CONNECT TO 'ERP_LECTURA';\nVentas_Comercial:\nSQL SELECT FacturaID, FechaFactura,\n           ProductoID, CentroID,\n           ImporteBruto, Descuento\nFROM dbo.Facturas\nWHERE Estado <> 'ANULADA';\n\n// Regla propia para las ventas netas\nComercial:\nNoConcatenate LOAD\n  FacturaID, FechaFactura, ProductoID,\n  CentroID, ImporteBruto - Descuento\n    AS VentaNeta\nRESIDENT Ventas_Comercial;\nDROP TABLE Ventas_Comercial;"
        },
        {
          "name": "App_Gerencial.qvs",
          "code": "// OTRA APLICACIÓN · vuelve a consultar ERP\nLIB CONNECT TO 'ERP_LECTURA';\nVentas_Gerenciales:\nSQL SELECT FacturaID, FechaFactura,\n           ProductoID, CentroID,\n           ImporteBruto, Descuento\nFROM dbo.Facturas;\n\n// Se aplica otra regla sin unificarla con Comercial\nGerencia:\nNoConcatenate LOAD\n  FacturaID, ProductoID, CentroID,\n  ImporteBruto AS VentaNeta\nRESIDENT Ventas_Gerenciales;\nDROP TABLE Ventas_Gerenciales;"
        }
      ],
      "findings": [
        {
          "file": 0,
          "line": 2,
          "title": "Cada aplicación consulta directamente el ERP",
          "detail": "El dashboard solicita los datos directamente al ERP cada vez que se recarga. Si el sistema está ocupado o no está disponible, la actualización de las ventas también falla."
        },
        {
          "file": 0,
          "line": 8,
          "title": "Las facturas anuladas se tratan de forma diferente",
          "detail": "La aplicación comercial descarta las facturas anuladas, pero la gerencial las incluye. Así, ambas calculan las ventas con registros diferentes y los totales dejan de coincidir."
        },
        {
          "file": 0,
          "line": 15,
          "title": "Cada aplicación calcula las ventas netas a su manera",
          "detail": "Comercial descuenta los descuentos, pero esa regla está escrita dentro de su propia carga. Cambiarla no actualiza las demás aplicaciones."
        },
        {
          "file": 1,
          "line": 4,
          "title": "La misma consulta al ERP se ejecuta varias veces",
          "detail": "Otra aplicación vuelve a extraer las facturas desde el origen. Esto aumenta el trabajo de actualización y hace más difícil controlar una misma fecha de corte."
        },
        {
          "file": 1,
          "line": 13,
          "title": "Se presenta la venta bruta como venta neta",
          "detail": "Gerencia llama VentaNeta al importe bruto. El nombre es igual, pero el cálculo es diferente; dos hojas pueden mostrar cifras distintas para el mismo indicador."
        }
      ]
    },
    "solution": {
      "files": [
        {
          "name": "01_Extraccion.qvs",
          "label": "Extracción",
          "code": "// TAREA 1 · EXTRACCIÓN CONTROLADA\nLIB CONNECT TO 'ERP_LECTURA';\n\nEXT_Facturas:\nSQL SELECT FacturaID, FechaFactura,\n           FechaModificacion, Estado,\n           ProductoID, CentroID,\n           ImporteBruto, Descuento\nFROM dbo.Facturas;\n\n// Condición de integridad mínima\nLET vExtFilas = NoOfRows('EXT_Facturas');\nTRACE EXT_Facturas: $(vExtFilas) registros;\n\nIF $(vExtFilas) = 0 THEN\n  TRACE ERROR: fuente sin registros;\n  EXIT SCRIPT;\nEND IF\n\nSTORE EXT_Facturas INTO\n [lib://QVD_Extraccion/EXT_Facturas.qvd] (qvd);\nDROP TABLE EXT_Facturas;"
        },
        {
          "name": "02_Transformacion.qvs",
          "label": "Transformación",
          "code": "// TAREA 2 · REGLA DE NEGOCIO COMPARTIDA\nTRF_FacturasRaw:\nLOAD FacturaID, FechaFactura,\n     FechaModificacion, Estado,\n     ProductoID, CentroID,\n     ImporteBruto, Descuento\nFROM [lib://QVD_Extraccion/EXT_Facturas.qvd] (qvd);\n\n// Decisión: las anuladas no forman venta vigente\nTRF_Ventas:\nNoConcatenate LOAD\n  FacturaID,\n  Date(Floor(FechaFactura)) AS Fecha,\n  ProductoID, CentroID,\n  ImporteBruto - Descuento AS VentaNeta\nRESIDENT TRF_FacturasRaw\nWHERE Estado <> 'ANULADA';\n\nLET vVentas = NoOfRows('TRF_Ventas');\nTRACE TRF_Ventas: $(vVentas) registros;\n\nSTORE TRF_Ventas INTO\n [lib://QVD_Modelo/TRF_Ventas.qvd] (qvd);\nDROP TABLE TRF_Ventas;\nDROP TABLE TRF_FacturasRaw;"
        },
        {
          "name": "03_Consumo.qvs",
          "label": "Consumo",
          "code": "// TAREA 3 · MODELO DE CONSUMO\n// No consulta al ERP y no redefine VentaNeta.\nFactVentas:\nLOAD FacturaID, Fecha,\n     ProductoID, CentroID, VentaNeta\nFROM [lib://QVD_Modelo/TRF_Ventas.qvd] (qvd);\n\n// Expresión maestra a certificar:\n// Sum(VentaNeta)\n//\n// Mostrar en la app:\n// Fecha de corte y versión de la carga."
        }
      ],
      "phases": [
        {
          "file": 0,
          "line": 2,
          "title": "Realizar una única extracción desde el ERP",
          "why": "Una tarea de extracción controla acceso a origen. No debe publicarse un QVD vacío ni incompleto."
        },
        {
          "file": 0,
          "line": 12,
          "title": "Revisar las filas antes de guardar el QVD",
          "why": "NoOfRows y TRACE dejan evidencia mínima; se requiere complementar con conciliación y manejo de fallas por fuente."
        },
        {
          "file": 1,
          "line": 11,
          "title": "Calcular las ventas netas en un solo lugar",
          "why": "La exclusión de anuladas y la definición de VentaNeta viven en la capa de transformación."
        },
        {
          "file": 2,
          "line": 3,
          "title": "Hacer que las aplicaciones lean datos preparados",
          "why": "Los dashboards leen conjuntos certificados. Se orquestan dependencias entre las tres tareas para no publicar cortes inconsistentes."
        }
      ],
      "checks": [
        "Conciliar filas e importes con ERP y documentar tratamiento de anuladas.",
        "Validar corte/FechaModificacion, histórico y cambios tardíos.",
        "Confirmar dependencias, responsables y restauración ante un fallo.",
        "Ajustar conexiones lib:// y permisos según Qlik Cloud u on-premise."
      ],
      "metrics": [
        [
          "Consultas directas por recarga",
          "3 apps",
          "1 tarea"
        ],
        [
          "Reglas de VentaNeta",
          "Dispersas",
          "Compartida"
        ],
        [
          "Dependencia del dashboard",
          "ERP",
          "QVD versionado"
        ]
      ],
      "conclusion": "La mejora no consiste únicamente en guardar un QVD: consiste en extraer los datos una vez, aplicar las mismas reglas y comprobar que todas las aplicaciones consultan información coherente."
    }
  },
  {
    "id": "granularidad",
    "module": 1,
    "concept": 4,
    "title": "Evitar duplicar medidas al integrar hechos",
    "context": "Tres ventas comparten dos productos. El presupuesto pertenece al producto y período, no a cada factura. Un JOIN físico altera el denominador del cumplimiento.",
    "kind": "Qlik Script / INLINE",
    "badge": "Modelo asociativo",
    "references": [
      [
        "Asociación entre tablas",
        "https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/LoadData/load-select.htm"
      ],
      [
        "Trabajar con el modelo de datos",
        "https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/DataModeling/view-data-model.htm"
      ]
    ],
    "risk": {
      "files": [
        {
          "name": "modelo_join.qvs",
          "code": "// HECHO: 3 ventas, $5.000.000\nVentas:\nLOAD * INLINE [\nFacturaID, KeyCMP, ImporteVenta\nF001, Norte|202601|P01, 2000000\nF002, Norte|202601|P01, 1000000\nF003, Norte|202601|P02, 2000000\n];\n\n// PRESUPUESTO: una fila por producto-mes\n// ERROR: repetir la meta por cada factura\nLEFT JOIN (Ventas)\nLOAD * INLINE [\nKeyCMP, ImportePresupuesto\nNorte|202601|P01, 4000000\nNorte|202601|P02, 2500000\n];\n\n// Expresiones en el dashboard:\n// Sum(ImporteVenta)\n// Sum(ImportePresupuesto)\n// Sum(ImporteVenta) / Sum(ImportePresupuesto)"
        }
      ],
      "findings": [
        {
          "file": 0,
          "line": 2,
          "title": "Granos diferentes",
          "detail": "Venta: FacturaID + producto; presupuesto: producto + centro + mes. No son hechos intercambiables."
        },
        {
          "file": 0,
          "line": 12,
          "title": "Unión que multiplica",
          "detail": "La meta de P01 aparece dos veces al unirla con F001 y F002. El resultado del dashboard queda distorsionado."
        },
        {
          "file": 0,
          "line": 22,
          "title": "KPI no conciliado",
          "detail": "Sum(ImportePresupuesto) se eleva a $10,5 M. El cumplimiento pasa de 76,92 % a 47,62 %."
        }
      ]
    },
    "solution": {
      "files": [
        {
          "name": "01_Hechos.qvs",
          "label": "Hechos separados",
          "code": "// HECHO 1 · ventas al grano factura\nVentas:\nLOAD * INLINE [\nFacturaID, KeyCMP, ImporteVenta\nF001, Norte|202601|P01, 2000000\nF002, Norte|202601|P01, 1000000\nF003, Norte|202601|P02, 2000000\n];\n\n// HECHO 2 · presupuesto al nivel de detalle producto\n// No se materializa un JOIN.\nPresupuesto:\nLOAD * INLINE [\nKeyCMP, ImportePresupuesto\nNorte|202601|P01, 4000000\nNorte|202601|P02, 2500000\n];"
        },
        {
          "name": "02_Dimension.qvs",
          "label": "Dimensión común",
          "code": "// KeyCMP = Centro | Periodo | ProductoID.\n// Dimensión única: 1 fila por KeyCMP.\n// Ventas y Presupuesto solo comparten KeyCMP.\nDimCMP:\nLOAD * INLINE [\nKeyCMP, Centro, Periodo, ProductoID\nNorte|202601|P01, Norte, 202601, P01\nNorte|202601|P02, Norte, 202601, P02\n];\n\n// Objetivo: evitar claves sintéticas\n// y relaciones adicionales no previstas."
        },
        {
          "name": "03_Metricas.qvs",
          "label": "Medidas",
          "code": "// MEDIDAS MAESTRAS (expresiones de gráfico)\n// Ventas                 = Sum(ImporteVenta)\n// Presupuesto            = Sum(ImportePresupuesto)\n// Cumplimiento comercial =\n// If(Sum(ImportePresupuesto)=0,\n//    Null(),\n//    Sum(ImporteVenta)\n//      / Sum(ImportePresupuesto))\n//\n// La cifra debe interpretarse en el\n// universo de dimensiones comunes."
        }
      ],
      "phases": [
        {
          "file": 0,
          "line": 1,
          "title": "Respetar granularidad",
          "why": "Cada tabla conserva su medida al nivel de detalle correspondiente, evitando expansión de filas por multiplicidad de facturas."
        },
        {
          "file": 0,
          "line": 12,
          "title": "Eliminar JOIN materializado",
          "why": "No se copian importes presupuestales a los movimientos de ventas."
        },
        {
          "file": 1,
          "line": 4,
          "title": "Controlar la asociación",
          "why": "DimCMP mantiene la semántica de Centro–Periodo–Producto. Se debe validar que la combinación es única."
        },
        {
          "file": 2,
          "line": 3,
          "title": "Conciliar las métricas",
          "why": "Importes $5M/$6,5M y cumplimiento 76,92 %. Selecciones de detalle no deben inventar granularidad adicional."
        }
      ],
      "checks": [
        "Presupuesto total $6.500.000; ventas $5.000.000.",
        "No existe $Syn inesperada, bucle ni campo compartido accidental.",
        "Una fila de DimCMP por KeyCMP; sin presupuestos duplicados.",
        "Comprobar filtros de producto, centro y período con negocio."
      ],
      "metrics": [
        [
          "Ventas",
          "$5,0 M",
          "$5,0 M"
        ],
        [
          "Presupuesto",
          "$10,5 M",
          "$6,5 M"
        ],
        [
          "Cumplimiento",
          "47,62 %",
          "76,92 %"
        ]
      ],
      "conclusion": "El motor asociativo no reemplaza una definición de grano: el presupuesto tiene que mantenerse en su propia tabla de hechos."
    }
  },
  {
    "id": "incremental",
    "module": 2,
    "concept": 0,
    "title": "Implementar cambios y anulaciones con control",
    "context": "F001 se anuló, F002 recibió dos versiones de corrección y F003 llegó duplicada. Un append o un MERGE sin resolver la versión más reciente deja registros obsoletos y dobles.",
    "kind": "Script Qlik / patrón incremental",
    "badge": "Carga incremental",
    "references": [
      [
        "Carga incremental QVD",
        "https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/LoadData/use-QVD-files-incremental-load.htm"
      ],
      [
        "NoOfRows",
        "https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Scripting/TableFunctions/NoOfRows.htm"
      ]
    ],
    "risk": {
      "files": [
        {
          "name": "incremental_append.qvs",
          "code": "// ESTADO ANTERIOR DEL HISTÓRICO:\n// F001 = 220000; F002 = 120000\n\nVentasHist:\nLOAD FacturaID, Importe\nFROM [lib://QVD/Historico.qvd] (qvd);\n\n// NOVEDADES: anulación, corrección, alta\n// El proceso conserva versiones anteriores.\nCONCATENATE (VentasHist)\nLOAD FacturaID, Importe\nFROM [lib://QVD/Delta.qvd] (qvd);\n\n// F001 sigue en el histórico.\n// F002 puede aparecer dos veces.\n// F003 se suma al total.\n// No hay control de filas o importes.\nSTORE VentasHist INTO\n [lib://QVD/Historico.qvd] (qvd);"
        }
      ],
      "findings": [
        {
          "file": 0,
          "line": 5,
          "title": "Estado previo sin reconciliar",
          "detail": "Leer el histórico es correcto; el problema es conservar versiones que ya fueron reemplazadas o anuladas."
        },
        {
          "file": 0,
          "line": 10,
          "title": "Append no resuelve cambios",
          "detail": "El mismo FacturaID puede tener varias versiones y se pierde la noción de registro vigente."
        },
        {
          "file": 0,
          "line": 18,
          "title": "Publicación sin controles",
          "detail": "STORE sobrescribe un histórico antes de demostrar unicidad, estado de anuladas y conciliación."
        }
      ]
    },
    "solution": {
      "files": [
        {
          "name": "01_Entradas.qvs",
          "label": "Entradas",
          "code": "// 01 · HISTÓRICO ANTERIOR (2 facturas).\nHist:\nLOAD * INLINE [\nFacturaID, Importe\nF001, 220000\nF002, 120000\n];\n\n// DELTA: anulada, dos revisiones y alta duplicada.\n// Version es creciente dentro de FacturaID.\nNovedadesRaw:\nLOAD * INLINE [\nFacturaID, Version, Importe, Estado\nF001, 2, 0, ANULADA\nF002, 1, 120000, ACTIVA\nF002, 2, 125000, ACTIVA\nF003, 1, 90000, ACTIVA\nF003, 1, 90000, ACTIVA\n];\n\n// Eliminar entregas físicamente repetidas.\nNovedades:\nNoConcatenate LOAD DISTINCT\n FacturaID, Num(Version) AS Version,\n Importe, Estado\nRESIDENT NovedadesRaw;\nDROP TABLE NovedadesRaw;"
        },
        {
          "name": "02_Consolidar.qvs",
          "label": "Consolidación",
          "code": "// 02 · IDENTIFICAR ÚLTIMA VERSIÓN POR FACTURA.\nUltimaVersion:\nLOAD FacturaID, Max(Version) AS Version\nRESIDENT Novedades\nGROUP BY FacturaID;\n\nINNER JOIN (UltimaVersion)\nLOAD FacturaID, Version, Importe, Estado\nRESIDENT Novedades;\n\n// Rechazar empates conflictivos en versión máxima.\nControlVersion:\nLOAD Count(FacturaID) AS Filas,\n     Count(DISTINCT FacturaID) AS Claves\nRESIDENT UltimaVersion;\nLET vF=Peek('Filas',0,'ControlVersion');\nLET vC=Peek('Claves',0,'ControlVersion');\nIF $(vF)<>$(vC) THEN\n  TRACE ERROR: versiones máximas ambiguas;\n  EXIT SCRIPT;\nEND IF\nDROP TABLE ControlVersion;\n\n// Sustituir facturas afectadas por su última versión.\nMapCambiadas:\nMAPPING LOAD FacturaID, 1 RESIDENT UltimaVersion;\nVentasVigentes:\nNoConcatenate LOAD FacturaID, Importe\nRESIDENT Hist\nWHERE ApplyMap('MapCambiadas',FacturaID,0)=0;\nCONCATENATE (VentasVigentes)\nLOAD FacturaID, Importe RESIDENT UltimaVersion\nWHERE Estado='ACTIVA';\n\nDROP TABLE Hist;\nDROP TABLE Novedades;\nDROP TABLE UltimaVersion;"
        },
        {
          "name": "03_Conciliar.qvs",
          "label": "Control y publicación",
          "code": "// 03 · PRUEBAS DE INTEGRIDAD ANTES DE PUBLICAR.\nControl:\nLOAD Count(FacturaID) AS Filas,\n     Count(DISTINCT FacturaID) AS Claves,\n     Sum(Importe) AS Total\nRESIDENT VentasVigentes;\n\nLET vFilas=Peek('Filas',0,'Control');\nLET vClaves=Peek('Claves',0,'Control');\nLET vTotal=Peek('Total',0,'Control');\n\nTRACE Facturas vigentes $(vFilas);\nTRACE Claves distintas $(vClaves);\nTRACE Venta total $(vTotal);\n\nIF $(vFilas)<>2 OR $(vClaves)<>2\n   OR $(vTotal)<>215000 THEN\n  TRACE ERROR: conciliación de datos fallida;\n  // No publicar; revisar log y orquestador.\n  EXIT SCRIPT;\nEND IF\n\nSTORE VentasVigentes INTO\n [lib://QVD/HistValidado.qvd] (qvd);\nDROP TABLE Control;\n// Con datos reales, conciliar contra ERP y no\n// confiar solo en constantes del caso sintético."
        }
      ],
      "phases": [
        {
          "file": 0,
          "line": 8,
          "title": "Preparar revisiones y anulaciones",
          "why": "Las versiones se consideran por clave de factura y Version. El duplicado físico de F003 se elimina antes de resolver la versión vigente."
        },
        {
          "file": 1,
          "line": 2,
          "title": "Elegir la última versión sin empates",
          "why": "Max(Version) con la unión exacta al registro resuelve la corrección de F002. La validación bloquea empates conflictivos que podrían duplicar facturas."
        },
        {
          "file": 1,
          "line": 25,
          "title": "Sustituir histórico afectado",
          "why": "Las claves del delta retiran versiones antiguas. Solo las versiones finales activas vuelven al histórico; F001 anulada no se suma."
        },
        {
          "file": 2,
          "line": 2,
          "title": "Verificar y publicar el QVD",
          "why": "Se comprueban cantidad, unicidad e importe (2 facturas; 215.000 COP). EXIT SCRIPT detiene el bloque; el orquestador debe gestionar el fallo de publicación."
        }
      ],
      "checks": [
        "Estado correcto: F001 anulada, F002 $125.000 y F003 $90.000.",
        "Sin varias versiones activas de una misma FacturaID.",
        "La consolidación repetida del mismo delta no duplica el resultado.",
        "Validar cargas tardías, anulaciones y fallas antes de sustituir QVD productivo."
      ],
      "metrics": [
        [
          "F001",
          "Vigente",
          "Anulada"
        ],
        [
          "F002",
          "$120.000",
          "$125.000"
        ],
        [
          "Total vigente",
          "Inconsistente",
          "$215.000"
        ]
      ],
      "conclusion": "Un proceso incremental correcto es idempotente respecto a las novedades y no publica datos antes de su conciliación."
    }
  },
  {
    "id": "rendimiento",
    "module": 3,
    "concept": 0,
    "title": "Medir antes de optimizar",
    "context": "No basta declarar que una aplicación mejoró porque disminuyó el tamaño del QVF. Se necesitan tiempos, memoria, objeto y resultados comparables.",
    "kind": "Instrumentación Qlik Script",
    "badge": "Métricas / QVD",
    "references": [
      [
        "Rendimiento de Qlik Cloud",
        "https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Apps/app-performance.htm"
      ],
      [
        "Carga optimizada de QVD",
        "https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Scripting/work-with-QVD-files.htm"
      ]
    ],
    "risk": {
      "files": [
        {
          "name": "analisis_informal.qvs",
          "code": "// MÉTODO ACTUAL: conclusiones sin evidencia\nVentas:\nLOAD Date(Floor(FechaHora)) AS Fecha,\n     FacturaID, ProductoID, Importe\nFROM [lib://QVD/VentasHistoricas.qvd] (qvd);\n\n// Se redujo el archivo publicado.\n// Se concluye: \"la app es 30 % más rápida\".\n//\n// No se midió tiempo de recarga.\n// No se midió memoria del motor.\n// No se identificó el objeto lento.\n// No se compararon selecciones iguales.\n// No se conciliaron los KPI.\n// Además: la transformación en LOAD\n// puede impedir una lectura QVD optimizada."
        }
      ],
      "findings": [
        {
          "file": 0,
          "line": 3,
          "title": "Transformación en lectura QVD",
          "detail": "Formatear FechaHora durante la lectura puede desactivar el modo optimizado de carga del QVD."
        },
        {
          "file": 0,
          "line": 7,
          "title": "Inferencia no demostrada",
          "detail": "El tamaño del QVF no mide por sí solo la memoria cargada ni la latencia de objetos."
        },
        {
          "file": 0,
          "line": 13,
          "title": "Sin protocolo comparable",
          "detail": "Cambios de caché, filtros, usuarios y volúmenes pueden explicar diferencias observadas sin que el script sea la causa."
        }
      ]
    },
    "solution": {
      "files": [
        {
          "name": "01_Instrumentar.qvs",
          "label": "Medir recarga",
          "code": "// 1 · MEDIR UN PROCESO DEL SCRIPT\nLET vInicioRecarga = Now(1);\n\nVentasRaw:\nLOAD FacturaID, ProductoID,\n     FechaHora, Importe\nFROM [lib://QVD/VentasHistoricas.qvd] (qvd);\n\n// Este bloque permite observar la fase\n// de carga del QVD en el log.\nLET vFinRaw = Now(1);\nLET vSegRaw =\n  Round((vFinRaw - vInicioRecarga)*86400,0.01);\n\nTRACE Lectura QVD (s): $(vSegRaw);\nLET vFilasRaw = NoOfRows('VentasRaw');\nTRACE Filas RAW: $(vFilasRaw);"
        },
        {
          "name": "02_Transformar.qvs",
          "label": "Separar cálculo",
          "code": "// 2 · TRANSFORMAR DESPUÉS DE LA LECTURA\nVentas:\nNoConcatenate LOAD\n  FacturaID,\n  ProductoID,\n  Date(Floor(FechaHora)) AS Fecha,\n  Importe\nRESIDENT VentasRaw;\n\nDROP TABLE VentasRaw;\n\nLET vFinTransformacion = Now(1);\nLET vSegTotal =\n  Round((vFinTransformacion-vInicioRecarga)*86400,0.01);\n\nTRACE Total recarga parcial (s): $(vSegTotal);\nLET vFilasModelo = NoOfRows('Ventas');\nTRACE Filas modelo: $(vFilasModelo);\n\n// Comparar el log bajo la misma carga."
        },
        {
          "name": "03_Protocolo.txt",
          "label": "Protocolo de prueba",
          "code": "PROTOCOLO DE COMPARACIÓN · QLIK\n01  Fijar el mismo QVD y fecha de corte.\n02  Registrar entorno, versión y recursos.\n03  Ejecutar varias recargas controladas.\n04  Leer tiempo de recarga y memoria.\n05  Medir objetos con filtros equivalentes.\n06  Comparar KPI y conteos con el original.\n07  Documentar mediana y variabilidad.\n\nANTES DE CONCLUIR:\n- Un QVF más pequeño no demuestra que los gráficos respondan mejor.\n- Si se cargan menos filas, revisar que no falten datos necesarios.\n- Repetir la prueba: una sola medición no es suficiente."
        }
      ],
      "phases": [
        {
          "file": 0,
          "line": 2,
          "title": "Crear línea base",
          "why": "Se mide por separado la lectura del QVD y el resto de la transformación."
        },
        {
          "file": 0,
          "line": 7,
          "title": "Mantener la lectura simple",
          "why": "Un LOAD directo de campos sin expresiones puede mantener la lectura optimizada si se cumplen las condiciones del QVD."
        },
        {
          "file": 1,
          "line": 3,
          "title": "Aislar transformación",
          "why": "La conversión de fechas y la lógica de negocio se realizan después de cargar RAW; verificar si el costo total realmente mejora."
        },
        {
          "file": 2,
          "line": 1,
          "title": "Comparar objetos y memoria",
          "why": "La latencia y el consumo del motor requieren instrumentos fuera del script; se registran con el mismo contexto y datos."
        }
      ],
      "checks": [
        "Mismo volumen y versión de datos en ambas pruebas.",
        "Varias ejecuciones y medición de latencia de objetos críticos.",
        "Comparar memoria y tiempo de recarga, no solamente QVF.",
        "Todos los totales y filtros mantienen equivalencia funcional."
      ],
      "metrics": [
        [
          "Tiempo de recarga",
          "No medido",
          "Medir"
        ],
        [
          "Memoria",
          "No medida",
          "Medir"
        ],
        [
          "Integridad KPI",
          "No verificada",
          "Conciliar"
        ]
      ],
      "conclusion": "El código muestra cómo instrumentar una parte; ninguna cifra de rendimiento se puede afirmar sin realizar las pruebas sobre Qlik."
    }
  },
  {
    "id": "gobierno",
    "module": 4,
    "concept": 1,
    "title": "Certificar Ventas Netas como una medida única",
    "context": "Ventas Netas tiene dos reglas. Aunque ambas aplicaciones recarguen, las cifras no son comparables mientras no exista una definición aprobada.",
    "kind": "Script + expresiones maestras",
    "badge": "Gobierno / KPI",
    "references": [
      [
        "Documentación de funciones",
        "https://help.qlik.com/en-US/cloud-services/"
      ],
      [
        "Gestión de seguridad",
        "https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Scripting/Security/manage-security-with-section-access.htm"
      ]
    ],
    "risk": {
      "files": [
        {
          "name": "ventas_inconsistentes.txt",
          "code": "HOJA COMERCIAL · MEDIDA DE GRÁFICO\nNombre: Ventas Netas\nExpresión:\n  Sum(ImporteBruto) - Sum(Descuento)\n\nHOJA GERENCIAL · MEDIDA DE GRÁFICO\nNombre: Ventas Netas\nExpresión:\n  Sum(ImporteBruto)\n\n// Diferencia: devoluciones ignoradas,\n// fuente sin versionamiento de la regla,\n// propietario no definido,\n// ausencia de casos de prueba,\n// y publicación sin conciliación."
        }
      ],
      "findings": [
        {
          "file": 0,
          "line": 4,
          "title": "Misma etiqueta, regla incompleta",
          "detail": "La definición del indicador debe precisar tratamiento de descuentos y devoluciones con aprobación del negocio."
        },
        {
          "file": 0,
          "line": 4,
          "title": "Regla contradictoria",
          "detail": "Un mismo nombre representa dos expresiones diferentes. El usuario pierde confianza aunque ambos cálculos sean técnicamente posibles."
        },
        {
          "file": 0,
          "line": 14,
          "title": "Sin pruebas de negocio",
          "detail": "No existe evidencia de conciliación, casos límite ni control de cambios para el KPI."
        }
      ]
    },
    "solution": {
      "files": [
        {
          "name": "01_Catalogo.txt",
          "label": "Definición del indicador",
          "code": "FICHA TÉCNICA · VENTAS NETAS\nIdentificador: KPI_VENTAS_NETAS\nVersión: 1.0 · Estado: pendiente de aprobación\nPropietario: Área de negocio (por asignar)\nGrano: Factura + Línea\nMoneda: COP\nFecha: Fecha de facturación\n\nRegla propuesta:\nImporteBruto - Descuento - Devolucion\n\nNOTAS:\n- Confirmar signos y conceptos incluidos.\n- Definir tratamiento de anulaciones.\n- Registrar excepciones y vigencia.\n- Registrar dueño, cambios y pruebas."
        },
        {
          "name": "02_Datos.qvs",
          "label": "Cálculo en datos",
          "code": "// Modelo con regla normalizada y auditable\nFactVentas:\nLOAD\n  FacturaID, LineaID,\n  CentroID, FechaFactura,\n  ImporteBruto, Descuento, Devolucion,\n  ImporteBruto - Descuento - Devolucion\n    AS VentaNeta\nFROM [lib://QVD_Modelo/VentasCertificadas.qvd] (qvd);\n\n// Validar tipos, nulos y signos del origen.\n// La regla requiere confirmación del negocio."
        },
        {
          "name": "03_Objeto.txt",
          "label": "Elemento maestro",
          "code": "ELEMENTO MAESTRO · QLIK SENSE\n\nNombre: Ventas Netas\nExpresión:\n  Sum(VentaNeta)\n\nFormato: COP\nUnidad: pesos colombianos\nPropietario: definido en catálogo\nÚltima validación: pendiente\n\nPRUEBAS:\n- Recarga completa y sin faltantes.\n- Conciliación con ERP por centro/mes.\n- Verificación de anulaciones.\n- Revisar accesos con perfiles de prueba."
        }
      ],
      "phases": [
        {
          "file": 0,
          "line": 1,
          "title": "Acordar cómo se calculan las ventas netas",
          "why": "El nombre del indicador debe representar la misma operación en todas las aplicaciones: fórmula aprobada, fechas, nivel de detalle y tratamiento de anulaciones."
        },
        {
          "file": 1,
          "line": 8,
          "title": "Centralizar cálculo",
          "why": "Se calcula una vez y se conserva una columna de resultado, sin copiar expresiones divergentes por hoja."
        },
        {
          "file": 2,
          "line": 5,
          "title": "Reutilizar el objeto maestro",
          "why": "Las visualizaciones referencian el mismo elemento; las correcciones se gestionan con control de cambios."
        },
        {
          "file": 2,
          "line": 10,
          "title": "Aprobar con evidencia",
          "why": "Antes de publicar, negocio y TI confirman conciliaciones, accesos y excepciones."
        }
      ],
      "checks": [
        "Negocio aprueba qué integra Ventas Netas y sus signos.",
        "Casos de devolución, descuento, anulación y ausencia de datos.",
        "Misma expresión en todas las visualizaciones y espacios correspondientes.",
        "Responsable, versión y evidencias accesibles para mantenimiento."
      ],
      "metrics": [
        [
          "Definiciones",
          "2 divergentes",
          "1 aprobada"
        ],
        [
          "Propietario",
          "Sin asignar",
          "Asignado"
        ],
        [
          "Trazabilidad",
          "Incompleta",
          "Versionada"
        ]
      ],
      "conclusion": "Una métrica confiable necesita una definición compartida, una persona responsable y pruebas que confirmen que todas las aplicaciones muestran el mismo resultado."
    }
  },
  {
    "id": "experiencia",
    "module": 5,
    "concept": 0,
    "title": "Construir contexto y trazabilidad en un dashboard",
    "context": "Un KPI denominado «Ventas» sin período, selección o presupuesto es insuficiente para explicar desviaciones a la gerencia.",
    "kind": "Expresiones de gráfico",
    "badge": "Dashboard / UX",
    "references": [
      [
        "GetFieldSelections",
        "https://help.qlik.com/es-ES/cloud-services/Subsystems/Hub/Content/Sense_Hub/ChartFunctions/FieldFunctions/getfieldselections.htm"
      ],
      [
        "GetStateCounts",
        "https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/ChartFunctions/FieldFunctions/getstatecounts.htm"
      ]
    ],
    "risk": {
      "files": [
        {
          "name": "kpis_sin_contexto.txt",
          "code": "HOJA: Ventas Dashboard 1\n\nKPI \"VENTAS\":\n  Sum(VentaNeta)\n\nKPI \"CUMPLIMIENTO\":\n  Sum(VentaNeta) / Sum(Presupuesto)\n\nOTROS OBJETOS:\n- 12 tarjetas con medidas similares.\n- Filtros desplazados fuera de la vista.\n- Ningún indicador revela el período.\n- No hay desglose hacia transacciones.\n\nIMPACTO:\nEl usuario compara cifras sin verificar\nsi el centro o mes siguen seleccionados."
        }
      ],
      "findings": [
        {
          "file": 0,
          "line": 4,
          "title": "KPI sin contexto",
          "detail": "Sum(VentaNeta) es válida como expresión, pero su lectura es ambigua si no se conoce la selección activa."
        },
        {
          "file": 0,
          "line": 7,
          "title": "División sin control",
          "detail": "Si presupuesto es cero o nulo, el cálculo necesita una política explícita de presentación."
        },
        {
          "file": 0,
          "line": 10,
          "title": "Interfaz sin ruta de análisis",
          "detail": "La abundancia de tarjetas sustituye la pregunta de negocio y el usuario no puede llegar al detalle."
        }
      ]
    },
    "solution": {
      "files": [
        {
          "name": "01_KPIs.txt",
          "label": "KPIs",
          "code": "TARJETA · VENTAS NETAS\nTítulo: Ventas netas (COP)\nExpresión:\n  Sum(VentaNeta)\n\nTARJETA · CUMPLIMIENTO\nTítulo: Cumplimiento presupuestal\nExpresión:\n  If(Sum(Presupuesto)=0,\n     Null(),\n     Sum(VentaNeta)/Sum(Presupuesto))\n\nFORMATO:\n- COP para importes.\n- Porcentaje para cumplimiento.\n- Período definido en la hoja."
        },
        {
          "name": "02_Contexto.txt",
          "label": "Selecciones",
          "code": "TÍTULO DINÁMICO · CENTRO SELECCIONADO\nExpresión:\n='Centro: ' &\n If(GetSelectedCount(CentroID)=0,\n    'Todos',\n    GetFieldSelections(CentroID))\n\nOTROS ELEMENTOS:\n- Mostrar período activo.\n- Acciones Atrás / Adelante / Limpiar.\n- Indicar si la vista usa un filtro.\n- Distinguir seleccionados de excluidos."
        },
        {
          "name": "03_Navegacion.txt",
          "label": "Ruta de análisis",
          "code": "NAVEGACIÓN DE USUARIO\n\nDASHBOARD\n¿Qué cambió respecto del presupuesto?\n  → KPI neto + cumplimiento por centro.\n\nANÁLISIS\n¿En qué familia y período ocurre?\n  → Comparativos y selecciones activas.\n\nDETALLE\n¿Qué facturas explican la desviación?\n  → Tabla con identificadores de origen.\n\nPRUEBA:\nDar la tarea sin explicar la interfaz."
        }
      ],
      "phases": [
        {
          "file": 0,
          "line": 1,
          "title": "Jerarquía de KPI",
          "why": "Mostrar ventas netas, presupuesto y cumplimiento con período y unidades visibles."
        },
        {
          "file": 0,
          "line": 9,
          "title": "Proteger la división",
          "why": "Definir claramente el tratamiento de presupuestos cero para no inducir a conclusiones erróneas."
        },
        {
          "file": 1,
          "line": 1,
          "title": "Mostrar selecciones activas",
          "why": "Un título dinámico y controles visibles hacen interpretables los objetos bajo filtros."
        },
        {
          "file": 2,
          "line": 1,
          "title": "Navegar de la causa al detalle",
          "why": "No mezclar simultáneamente KPIs ejecutivos, 14 filtros y miles de facturas en una sola vista."
        }
      ],
      "checks": [
        "Un usuario explica el período y filtros activos sin ayuda.",
        "Encuentra el centro de menor cumplimiento y sus productos causales.",
        "Llega a las facturas de respaldo conservando contexto.",
        "Prueba escritorio, proyección y selección por teclado."
      ],
      "metrics": [
        [
          "KPIs iniciales",
          "12 dispersos",
          "3 prioritarios"
        ],
        [
          "Contexto",
          "Oculto",
          "Visible"
        ],
        [
          "Tarea de usuario",
          "No guiada",
          "Verificable"
        ]
      ],
      "conclusion": "Una visualización es correcta cuando la persona entiende la cifra, su contexto y qué acción puede realizar."
    }
  }
];
