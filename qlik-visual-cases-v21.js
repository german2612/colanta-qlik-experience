/* Casos visuales Qlik Studio Colanta v22 · Todos los datos son de práctica. */
window.QLIK_VISUAL_CASES_V21 = {
  "0-0": {
    "kind": "flow",
    "title": "Tres recargas para los mismos datos",
    "description": "Compara el recorrido de las facturas desde el ERP hasta las apps.",
    "before": {
      "headline": "Cada app consulta el ERP",
      "summary": "Tres consultas y tres reglas diferentes.",
      "nodes": [
        "ERP",
        "Comercial · SQL",
        "Gerencia · SQL",
        "Distribución · SQL"
      ],
      "metrics": [
        [
          "Lecturas ERP",
          "3"
        ],
        [
          "Reglas de ventas",
          "3"
        ]
      ],
      "rows": [
        [
          "Comercial",
          "Excluye anuladas"
        ],
        [
          "Gerencia",
          "Incluye anuladas"
        ],
        [
          "Distribución",
          "Filtra por fecha"
        ]
      ]
    },
    "after": {
      "headline": "Extracción y reglas compartidas",
      "summary": "Un proceso prepara las facturas; las apps consumen el mismo conjunto.",
      "nodes": [
        "ERP",
        "Extracción",
        "Transformación",
        "QVD ventas",
        "3 apps"
      ],
      "metrics": [
        [
          "Lecturas ERP",
          "1"
        ],
        [
          "Definición de venta neta",
          "1"
        ]
      ],
      "rows": [
        [
          "Extracción",
          "Se ejecuta una vez"
        ],
        [
          "Transformación",
          "Aplica reglas de negocio"
        ],
        [
          "Consumo",
          "Todas las apps leen QVD"
        ]
      ]
    },
    "teaching": {
      "situation": "Comercial, Gerencia y Distribución necesitan las mismas facturas del ERP.",
      "problem": "Cada app consulta el ERP y calcula las ventas netas a su manera. Por eso sus resultados no coinciden.",
      "solution": "Extraemos las facturas una sola vez, aplicamos una regla comercial común y publicamos el QVD para las tres apps.",
      "check": "Comprueba que las tres apps consultan el mismo QVD y muestran el mismo importe."
    }
  },
  "0-2": {
    "kind": "performance",
    "title": "Leer un QVD sin perder rendimiento",
    "description": "El mismo archivo, dos formas de cargar Fecha.",
    "metrics": [
      {
        "label": "Leer y convertir FechaHora en el mismo LOAD",
        "before": 88,
        "after": 57,
        "unit": "s",
        "context": "La primera opción hace el cálculo al leer el QVD. La segunda separa la lectura y el cálculo."
      },
      {
        "label": "Leer los campos del QVD",
        "before": 88,
        "after": 24,
        "unit": "s",
        "context": "Sin cálculos en esta instrucción, la lectura puede aprovechar el modo optimizado."
      },
      {
        "label": "Calcular Fecha después",
        "before": 0,
        "after": 33,
        "unit": "s",
        "context": "La carga RESIDENT añade 33 segundos. Hay que sumarlos a los 24 de lectura."
      }
    ],
    "teaching": {
      "situation": "Un QVD de ventas trae FechaHora, pero el informe necesita agrupar las ventas por día.",
      "problem": "Convertir FechaHora mientras se lee el QVD puede quitar la carga optimizada y aumentar la lectura.",
      "solution": "Leemos primero los campos tal como vienen y calculamos Fecha en una carga residente; luego comparamos el tiempo completo.",
      "check": "La opción con carga residente solo conviene si lectura más transformación termina antes."
    },
    "variant": "qvd",
    "timeBreakdown": {
      "direct": {
        "load": 88,
        "resident": 0,
        "total": 88
      },
      "separated": {
        "load": 24,
        "resident": 33,
        "total": 57
      }
    }
  },
  "0-3": {
    "kind": "flow",
    "title": "Dependencias de recarga",
    "description": "Observa qué ocurre si se actualizan las ventas sin esperar la validación del catálogo.",
    "before": {
      "headline": "Tareas independientes",
      "summary": "El reporte puede mezclar distintos cortes.",
      "nodes": [
        "ERP",
        "Ventas · 12 dic",
        "Productos · 11 dic",
        "App comercial"
      ],
      "metrics": [
        [
          "Cortes distintos",
          "2"
        ],
        [
          "Publicación",
          "Sin control"
        ]
      ],
      "rows": [
        [
          "Ventas",
          "12 dic · correcto"
        ],
        [
          "Productos",
          "11 dic · atrasado"
        ],
        [
          "App",
          "Se recarga de todos modos"
        ]
      ]
    },
    "after": {
      "headline": "Recarga con dependencias",
      "summary": "La app se actualiza después de validar ventas y productos.",
      "nodes": [
        "Extracción",
        "Controles",
        "QVD ventas + productos",
        "App comercial"
      ],
      "metrics": [
        [
          "Corte utilizado",
          "1"
        ],
        [
          "Publicación",
          "Condicionada"
        ]
      ],
      "rows": [
        [
          "Ventas",
          "12 dic · validado"
        ],
        [
          "Productos",
          "12 dic · validado"
        ],
        [
          "App",
          "Recarga al terminar ambas tareas"
        ]
      ]
    },
    "teaching": {
      "situation": "La tarea de ventas terminó con el corte del 12 de diciembre, pero productos sigue en el corte del día 11.",
      "problem": "Si la app se recarga en ese momento, combina ventas nuevas con un catálogo desactualizado.",
      "solution": "La app espera a que ambas tareas terminen y pasen sus controles. Si una falla, conserva el último corte completo.",
      "check": "Prueba qué cambia cuando productos termina bien y cuando falla."
    },
    "variant": "dependency",
    "outcomes": [
      {
        "label": "Productos termina bien",
        "result": "Se publican las ventas y el catálogo del 12 de diciembre.",
        "status": "publicar",
        "sales": "12 dic",
        "product": "12 dic",
        "app": "12 dic"
      },
      {
        "label": "Falla la recarga de productos",
        "result": "La app mantiene el último corte completo (11 de diciembre). Se informa del fallo.",
        "status": "detener",
        "sales": "12 dic",
        "product": "11 dic",
        "app": "11 dic"
      }
    ]
  },
  "0-5": {
    "kind": "flow",
    "title": "¿A dónde fue a parar la venta?",
    "description": "Una factura tiene un ProductoID que no aparece en el maestro. Revisa el efecto de excluirla.",
    "before": {
      "headline": "Filtro que elimina registros",
      "summary": "El reporte pierde importe sin mostrar una excepción.",
      "nodes": [
        "Ventas: 150 facturas",
        "WHERE Exists(ProductoID)",
        "Reporte: 149 facturas"
      ],
      "metrics": [
        [
          "Registros perdidos",
          "1"
        ],
        [
          "Venta faltante",
          "$280.000"
        ]
      ],
      "rows": [
        [
          "Ventas origen",
          "150 facturas"
        ],
        [
          "FV-901 / Producto 10540",
          "$280.000"
        ],
        [
          "Maestro de productos",
          "No contiene 10540"
        ],
        [
          "Después del filtro",
          "FV-901 desaparece"
        ]
      ]
    },
    "after": {
      "headline": "Conciliación de incidencias",
      "summary": "La factura se conserva y se identifica para revisión.",
      "nodes": [
        "Ventas: 150 facturas",
        "Cruce con maestro",
        "149 conformes + 1 incidencia"
      ],
      "metrics": [
        [
          "Facturas conciliadas",
          "150"
        ],
        [
          "Incidencias visibles",
          "1"
        ]
      ],
      "rows": [
        [
          "Ventas identificadas",
          "149"
        ],
        [
          "Pendiente de revisar",
          "FV-901: $280.000"
        ],
        [
          "Registros conciliados",
          "149 + 1 = 150"
        ]
      ]
    },
    "teaching": {
      "situation": "Tenemos 150 facturas y una de ellas utiliza un código de producto que aún no aparece en el maestro.",
      "problem": "Si filtramos solo las ventas con producto conocido, desaparecen la factura FV-901 y sus $280.000.",
      "solution": "Dejamos 149 ventas clasificadas y enviamos FV-901 a incidencias para revisarla, sin perder el total original.",
      "check": "149 ventas clasificadas + 1 incidencia = 150 facturas revisadas."
    },
    "variant": "quality"
  },
  "1-0": {
    "kind": "model",
    "title": "La asociación depende del nombre del campo",
    "description": "Qlik relaciona tablas por campos con el mismo nombre. Comprueba qué relación es intencional.",
    "before": {
      "headline": "Dos campos llamados Centro",
      "summary": "El nombre coincide, pero las tablas no usan el mismo significado.",
      "nodes": [
        "FactVentas\nCentro = centro de venta",
        "Despachos\nCentro = bodega"
      ],
      "metrics": [
        [
          "Relación",
          "Incorrecta"
        ],
        [
          "Selección",
          "Confusa"
        ]
      ],
      "rows": [
        [
          "FactVentas.Centro",
          "Centro comercial"
        ],
        [
          "Despachos.Centro",
          "Bodega operativa"
        ]
      ]
    },
    "after": {
      "headline": "Relación definida",
      "summary": "Los campos se renombran según su significado y solo se comparten claves de negocio válidas.",
      "nodes": [
        "FactVentas\nCentroVentaID",
        "DimCentro\nCentroVentaID",
        "Despachos\nBodegaID"
      ],
      "metrics": [
        [
          "Relación",
          "Controlada"
        ],
        [
          "Selección",
          "Consistente"
        ]
      ],
      "rows": [
        [
          "CentroVentaID",
          "Une ventas y dimensión"
        ],
        [
          "BodegaID",
          "No se asocia accidentalmente"
        ]
      ]
    },
    "teaching": {
      "situation": "FactVentas y Despachos tienen una columna llamada Centro.",
      "problem": "Una columna significa centro de venta y la otra, bodega de salida. Qlik las puede relacionar por compartir nombre.",
      "solution": "Usamos CentroVentaID y BodegaID para distinguirlas; solo conservamos nombres iguales cuando se quiere asociar.",
      "check": "Mira qué tablas quedan vinculadas después de renombrar los campos."
    }
  },
  "1-1": {
    "kind": "model",
    "title": "Una dimensión con dos filas para P01",
    "description": "Revisa qué ocurre cuando un producto tiene dos categorías en el maestro.",
    "before": {
      "headline": "Producto duplicado",
      "summary": "Una factura puede asociarse a más de una categoría.",
      "nodes": [
        "FactVentas\nP01 · $100",
        "DimProducto\nP01 · Leches\nP01 · Lácteos"
      ],
      "metrics": [
        [
          "Filas maestras P01",
          "2"
        ],
        [
          "Categorías",
          "2"
        ]
      ],
      "rows": [
        [
          "P01",
          "Leches"
        ],
        [
          "P01",
          "Lácteos"
        ],
        [
          "Pregunta",
          "¿Actual o histórica?"
        ]
      ]
    },
    "after": {
      "headline": "Dimensión definida por vigencia",
      "summary": "Una sola categoría válida para la fecha de cada factura.",
      "nodes": [
        "FactVentas\nP01 · 15 jul",
        "Producto vigente\nP01 · Lácteos"
      ],
      "metrics": [
        [
          "Categorías por venta",
          "1"
        ],
        [
          "Criterio",
          "Fecha vigente"
        ]
      ],
      "rows": [
        [
          "Hasta 30 jun",
          "Leches"
        ],
        [
          "Desde 1 jul",
          "Lácteos"
        ],
        [
          "Factura 15 jul",
          "Lácteos"
        ]
      ]
    },
    "teaching": {
      "situation": "Un producto aparece dos veces en el maestro porque cambió de familia en julio.",
      "problem": "Si unimos únicamente por ProductoID, una factura puede encontrar dos categorías y duplicar registros.",
      "solution": "Definimos la fecha de vigencia de cada categoría para asignar una sola a cada venta.",
      "check": "Una factura del 15 de julio debe quedar en la familia vigente ese día."
    }
  },
  "1-2": {
    "kind": "model",
    "title": "Campos compartidos y $Syn",
    "description": "Identifica el campo que está provocando una asociación que el negocio no necesita.",
    "before": {
      "headline": "Tres campos comunes",
      "summary": "Centro, Mes y Categoría se comparten entre ventas y metas.",
      "nodes": [
        "FactVentas\nCentro · Mes · Categoría",
        "$Syn 1\nCentro+Mes+Categoría",
        "FactMeta\nCentro · Mes · Categoría"
      ],
      "metrics": [
        [
          "Claves comunes",
          "3"
        ],
        [
          "Grano de metas",
          "Centro-Mes"
        ]
      ],
      "rows": [
        [
          "Metas",
          "No tienen categoría"
        ],
        [
          "Asociación",
          "Categoría artificial"
        ],
        [
          "Riesgo",
          "Filtrar ventas altera la interpretación de meta"
        ]
      ]
    },
    "after": {
      "headline": "Clave del grano compartido",
      "summary": "Las metas quedan vinculadas por CentroMes, sin inventar presupuestos por categoría.",
      "nodes": [
        "FactVentas\n%CentroMes",
        "DimCentroMes\n%CentroMes",
        "FactMeta\n%CentroMes"
      ],
      "metrics": [
        [
          "Clave común",
          "1"
        ],
        [
          "Grano de metas",
          "Centro-Mes"
        ]
      ],
      "rows": [
        [
          "Filtrar Quesos",
          "Selecciona ventas de Quesos"
        ],
        [
          "Meta",
          "Sigue siendo de Centro-Mes"
        ],
        [
          "Decisión",
          "No desglosar meta sin criterio"
        ]
      ]
    },
    "teaching": {
      "situation": "Las ventas tienen Centro, Mes y Categoría; el presupuesto se aprobó únicamente por Centro y Mes.",
      "problem": "Compartir también Categoría crea una relación que parece válida en el modelo, pero no corresponde al presupuesto.",
      "solution": "Unimos los hechos por CentroMes y dejamos la categoría únicamente en el detalle de ventas.",
      "check": "No debe aparecer una meta de Quesos si nunca se aprobó una meta por familia."
    }
  },
  "1-3": {
    "kind": "model",
    "title": "Dos hechos, distintos niveles",
    "description": "Comparar ventas y metas no exige convertirlas en una tabla de facturas.",
    "before": {
      "headline": "JOIN entre facturas y meta",
      "summary": "La misma meta mensual se copia sobre varias facturas.",
      "nodes": [
        "Facturas\nFV01 · $2 M\nFV02 · $3 M",
        "LEFT JOIN Meta\nCentroMes · $6,5 M"
      ],
      "metrics": [
        [
          "Facturas",
          "2"
        ],
        [
          "Meta sumada",
          "$13 M"
        ]
      ],
      "rows": [
        [
          "FV01",
          "Meta $6,5 M"
        ],
        [
          "FV02",
          "Meta $6,5 M"
        ]
      ]
    },
    "after": {
      "headline": "Tablas separadas",
      "summary": "Ventas y metas conservan sus propios registros, conectados por CentroMes.",
      "nodes": [
        "FactVentas\n2 facturas",
        "DimCentroMes\nCentroMes",
        "FactMeta\n1 meta"
      ],
      "metrics": [
        [
          "Facturas",
          "2"
        ],
        [
          "Meta sumada",
          "$6,5 M"
        ]
      ],
      "rows": [
        [
          "Ventas",
          "$5 M"
        ],
        [
          "Presupuesto",
          "$6,5 M"
        ],
        [
          "Cumplimiento",
          "76,92 %"
        ]
      ]
    },
    "teaching": {
      "situation": "Tenemos dos facturas y una única meta mensual del centro.",
      "problem": "Si anexamos la meta a las facturas, la misma meta queda repetida por cada movimiento.",
      "solution": "Conservamos FactVentas y FactMeta separadas, relacionadas por la dimensión CentroMes.",
      "check": "La suma de metas debe mantenerse en $6,5 millones, aunque haya muchas facturas."
    }
  },
  "1-4": {
    "kind": "model",
    "title": "El presupuesto aparece duplicado",
    "description": "Observa la diferencia entre sumar una meta después de un JOIN y mantener hechos separados.",
    "before": {
      "headline": "JOIN directo",
      "summary": "El presupuesto se copia y el KPI deja de representar la meta aprobada.",
      "nodes": [
        "FactVentas\nP01 · 2 facturas\nP02 · 1 factura",
        "JOIN de metas\nP01 $4 M\nP02 $2,5 M",
        "Meta repetida\nP01 $8 M\nP02 $2,5 M"
      ],
      "metrics": [
        [
          "Ventas",
          "$5 M"
        ],
        [
          "Presupuesto incorrecto",
          "$10,5 M"
        ]
      ],
      "rows": [
        [
          "Meta P01 aprobada",
          "$4 M"
        ],
        [
          "Meta P02 aprobada",
          "$2,5 M"
        ],
        [
          "Meta P01 tras JOIN",
          "$8 M"
        ],
        [
          "Meta total mostrada",
          "$10,5 M"
        ],
        [
          "Cumplimiento equivocado",
          "47,62 %"
        ]
      ]
    },
    "after": {
      "headline": "Modelo por grano",
      "summary": "La meta no se repite en el detalle de facturas.",
      "nodes": [
        "FactVentas\nFactura",
        "DimProductoMes\nProductoMes",
        "FactMeta\nProductoMes"
      ],
      "metrics": [
        [
          "Ventas",
          "$5 M"
        ],
        [
          "Presupuesto correcto",
          "$6,5 M"
        ]
      ],
      "rows": [
        [
          "Venta de P01 y P02",
          "$5 M"
        ],
        [
          "Meta P01",
          "$4 M"
        ],
        [
          "Meta P02",
          "$2,5 M"
        ],
        [
          "Cumplimiento real",
          "76,92 %"
        ]
      ]
    },
    "teaching": {
      "situation": "La compañía vendió $5 millones frente a una meta aprobada de $6,5 millones.",
      "problem": "La unión de hechos con distinto nivel de detalle puede duplicar parte de la meta y mostrar $10,5 millones.",
      "solution": "Dejamos ventas por factura y metas por producto-mes, vinculadas mediante una dimensión compartida.",
      "check": "El cumplimiento correcto es 76,92 %. Comprueba de dónde salen los $4 millones repetidos."
    }
  },
  "1-5": {
    "kind": "model",
    "title": "Valores posibles y excluidos",
    "description": "Cambia la selección para ver cómo se interpreta el estado de los valores.",
    "before": {
      "headline": "Sin contexto de filtros",
      "summary": "Un producto excluido puede confundirse con uno inexistente.",
      "nodes": [
        "Selección actual\nBogotá + Quesos",
        "Qlik\nPosibles: Quesos",
        "Excluidos: Leches"
      ],
      "metrics": [
        [
          "Filtro activo",
          "Oculto"
        ],
        [
          "Interpretación",
          "Incompleta"
        ]
      ],
      "rows": [
        [
          "Quesos",
          "Posible"
        ],
        [
          "Leches",
          "Excluido"
        ],
        [
          "Yogures",
          "Excluido"
        ]
      ]
    },
    "after": {
      "headline": "Selecciones visibles",
      "summary": "El usuario sabe por qué hay valores excluidos.",
      "nodes": [
        "Filtros activos\nBogotá · Quesos",
        "Estados asociativos\nPosibles / Excluidos",
        "Acción\nLimpiar filtros"
      ],
      "metrics": [
        [
          "Filtro activo",
          "Visible"
        ],
        [
          "Interpretación",
          "Clara"
        ]
      ],
      "rows": [
        [
          "Quesos",
          "Seleccionado"
        ],
        [
          "Leches",
          "Excluido por filtros"
        ],
        [
          "Limpiar",
          "Recupera valores posibles"
        ]
      ]
    },
    "teaching": {
      "situation": "Un usuario selecciona Bogotá y Quesos en el tablero.",
      "problem": "Los demás productos pasan a estar excluidos por la selección; sin filtros visibles, puede parecer que no existen.",
      "solution": "Mostramos los filtros activos y una acción clara para limpiarlos.",
      "check": "Al limpiar la selección deben volver a aparecer los valores que antes estaban excluidos."
    }
  },
  "3-0": {
    "kind": "performance",
    "title": "¿Dónde se encuentra la demora?",
    "description": "No combines en una sola cifra la recarga, la memoria y los objetos.",
    "metrics": [
      {
        "label": "Recarga",
        "before": 80,
        "after": 65,
        "unit": "s",
        "context": "Disminuye 15 segundos, pero esa mejora no dice nada sobre la velocidad del gráfico."
      },
      {
        "label": "Memoria usada",
        "before": 2.9,
        "after": 2.9,
        "unit": "GB",
        "context": "La memoria es igual en ambas versiones; no hay mejora medida en esta dimensión."
      },
      {
        "label": "Gráfico de margen",
        "before": 7.1,
        "after": 7,
        "unit": "s",
        "context": "La visualización sigue lenta y requiere otro análisis."
      }
    ],
    "teaching": {
      "situation": "El equipo afirma que la app mejoró porque ahora tarda menos en recargar.",
      "problem": "La recarga baja de 80 a 65 segundos, pero el gráfico de margen sigue tardando unos siete segundos.",
      "solution": "Medimos recarga, memoria y objetos por separado para atacar el problema que sigue afectando al usuario.",
      "check": "Selecciona cada métrica: verás que no todas mejoraron."
    }
  },
  "3-1": {
    "kind": "performance",
    "title": "Objetos que consumen tiempo",
    "description": "Compara el tiempo de respuesta de tres objetos e identifica cuál requiere atención.",
    "metrics": [
      {
        "label": "Tabla de facturas",
        "before": 8.2,
        "after": 2.1,
        "unit": "s",
        "context": "El detalle se calcula después de elegir un centro y se reducen filas."
      },
      {
        "label": "KPI Ventas Netas",
        "before": 0.6,
        "after": 0.6,
        "unit": "s",
        "context": "El KPI no era el problema, por lo que no se interviene."
      },
      {
        "label": "Gráfico por producto",
        "before": 3.5,
        "after": 2.9,
        "unit": "s",
        "context": "Una expresión más simple ayuda, pero debe validarse en el objeto real."
      }
    ],
    "teaching": {
      "situation": "Al abrir una hoja, la tabla de facturas tarda mucho más que los otros objetos.",
      "problem": "El detalle se calcula incluso cuando el usuario todavía no ha elegido un centro.",
      "solution": "Limitamos el detalle con una condición de cálculo y revisamos la expresión del objeto más lento.",
      "check": "Compara la tabla de facturas con el KPI que ya respondía bien."
    }
  },
  "3-2": {
    "kind": "performance",
    "title": "¿Cuánto cuesta cada campo?",
    "description": "Explora el efecto de guardar detalle que nadie utiliza.",
    "metrics": [
      {
        "label": "Cardinalidad de FechaHora",
        "before": 920000,
        "after": 365,
        "unit": "valores",
        "context": "Si solo se analiza por día, Fecha reduce combinaciones; se pierde el detalle horario."
      },
      {
        "label": "Memoria del modelo",
        "before": 3.4,
        "after": 2.2,
        "unit": "GB",
        "context": "Al retirar textos y columnas que no se usan, la memoria pasa de 3,4 a 2,2 GB en estos datos de práctica."
      },
      {
        "label": "Tiempo de recarga",
        "before": 112,
        "after": 103,
        "unit": "s",
        "context": "Una reducción de memoria no garantiza una mejora proporcional de la recarga."
      }
    ],
    "teaching": {
      "situation": "El modelo carga horas exactas y textos extensos, aunque el tablero solo analiza ventas por día.",
      "problem": "Guardar valores distintos innecesarios aumenta la memoria que utiliza la aplicación.",
      "solution": "Revisamos qué campos se usan, conservamos Fecha si basta con el día y retiramos columnas sin uso.",
      "check": "Antes de quitar la hora hay que confirmar que ninguna hoja necesita análisis por hora."
    }
  },
  "3-3": {
    "kind": "performance",
    "title": "Reducir datos sin perder comparaciones",
    "description": "Contrasta el volumen con la necesidad de análisis del negocio.",
    "metrics": [
      {
        "label": "Filas cargadas",
        "before": 2600000,
        "after": 850000,
        "unit": "filas",
        "context": "Cargar menos filas reduce el conjunto disponible, pero requiere acordar el período."
      },
      {
        "label": "Período visible",
        "before": 48,
        "after": 18,
        "unit": "meses",
        "context": "Los reportes diarios usan 18 meses; auditoría mantiene el histórico en otro proceso."
      },
      {
        "label": "Recarga",
        "before": 145,
        "after": 61,
        "unit": "s",
        "context": "El tiempo estimado cae al disminuir el volumen, pero hay que validar fechas y totales."
      }
    ],
    "teaching": {
      "situation": "La app carga cuatro años de historia para un tablero que utiliza los últimos 18 meses.",
      "problem": "Ese volumen puede retrasar la recarga sin aportar información a las consultas habituales.",
      "solution": "Acordamos 18 meses para el tablero y dejamos el histórico completo disponible en otro proceso.",
      "check": "Compara las filas y el período disponible antes de aprobar el recorte."
    }
  },
  "3-4": {
    "kind": "performance",
    "title": "Misma fórmula en doce objetos",
    "description": "Revisa si el costo está en la expresión o en el volumen de datos.",
    "metrics": [
      {
        "label": "Tiempo gráfico de margen",
        "before": 5.9,
        "after": 2.4,
        "unit": "s",
        "context": "La fórmula se simplificó y se probó con las mismas selecciones."
      },
      {
        "label": "Objetos con fórmula copiada",
        "before": 12,
        "after": 0,
        "unit": "objetos",
        "context": "La medida maestra centraliza la definición; por sí sola no elimina el costo del motor."
      },
      {
        "label": "Tiempo de recarga",
        "before": 95,
        "after": 98,
        "unit": "s",
        "context": "Un precálculo puede mover parte del trabajo a la recarga."
      }
    ],
    "teaching": {
      "situation": "Doce objetos calculan el margen con expresiones que se copiaron entre hojas.",
      "problem": "Además del tiempo, cada copia puede terminar usando una versión diferente de la fórmula.",
      "solution": "Unificamos la definición en una medida maestra y medimos si simplificarla o precalcular algo mejora el objeto.",
      "check": "Una medida maestra ayuda al mantenimiento, pero no acelera automáticamente los cálculos."
    }
  },
  "3-5": {
    "kind": "performance",
    "title": "La misma prueba, las mismas condiciones",
    "description": "Un solo resultado menor no demuestra una optimización.",
    "metrics": [
      {
        "label": "Mediana de recarga",
        "before": 120,
        "after": 98,
        "unit": "s",
        "context": "Cinco ejecuciones sobre el mismo QVD: diferencia estable."
      },
      {
        "label": "Variabilidad entre pruebas",
        "before": 21,
        "after": 9,
        "unit": "s",
        "context": "Menor dispersión facilita una conclusión, aunque debe revisarse la carga del servidor."
      },
      {
        "label": "Filas procesadas",
        "before": 2100000,
        "after": 2100000,
        "unit": "filas",
        "context": "Igual volumen en ambas versiones; cambiar volumen invalidaría la comparación."
      }
    ],
    "teaching": {
      "situation": "Dos versiones del script muestran tiempos diferentes.",
      "problem": "Si las pruebas usan archivos o condiciones distintas, no sabemos si el cambio causó la diferencia.",
      "solution": "Ejecutamos varias pruebas con el mismo QVD, recursos y filtros, y comparamos la mediana.",
      "check": "Las dos versiones deben procesar la misma cantidad de filas."
    }
  },
  "4-0": {
    "kind": "governance",
    "title": "Dos fórmulas para un solo KPI",
    "description": "Inspecciona qué debe tener una medida reutilizable.",
    "checks": [
      [
        "Definición",
        "Comercial usa VentaBruta - Descuento",
        "VentaNeta = Bruta - Descuentos - Devoluciones",
        "El indicador debe acordarse con negocio antes de crearse como medida maestra."
      ],
      [
        "Responsable",
        "No hay aprobador",
        "Líder Comercial",
        "Alguien debe autorizar cambios de fórmula."
      ],
      [
        "Uso",
        "Expresiones copiadas en siete hojas",
        "Medida maestra utilizada por todas las hojas",
        "Las hojas no deberían mantener versiones distintas."
      ]
    ],
    "teaching": {
      "situation": "Dos desarrolladores publicaron objetos llamados Ventas Netas.",
      "problem": "Una expresión descuenta devoluciones y la otra no; el usuario recibe dos valores para el mismo indicador.",
      "solution": "Comercial aprueba una fórmula y los desarrolladores la reutilizan mediante una medida maestra.",
      "check": "Revisa definición, responsable y uso de la medida antes de publicarla."
    }
  },
  "4-1": {
    "kind": "governance",
    "title": "Ficha de una medida corporativa",
    "description": "Compara un indicador sin documentación con una ficha que se puede revisar.",
    "checks": [
      [
        "Fórmula",
        "Ventas / Presupuesto, sin versión",
        "Sum(VentaNeta) / Sum(Presupuesto)",
        "Aclarar qué campos intervienen y cómo se trata el presupuesto cero."
      ],
      [
        "Granularidad",
        "No especificada",
        "Centro y mes",
        "Evita comparar importes que pertenecen a niveles diferentes."
      ],
      [
        "Aprobación",
        "No existe registro",
        "Comercial, versión 1.2",
        "Permite identificar quién y cuándo autorizó la definición."
      ]
    ],
    "teaching": {
      "situation": "Hay un KPI de cumplimiento que utiliza Finanzas y Comercial.",
      "problem": "El cálculo no indica grano, tratamiento del presupuesto cero ni responsable de aprobar cambios.",
      "solution": "Creamos una ficha breve con fórmula, granularidad, dueño, validación y versión.",
      "check": "Selecciona cada campo para ver qué le faltaba a la ficha original."
    }
  },
  "4-2": {
    "kind": "governance",
    "title": "¿Se puede publicar este QVD?",
    "description": "Revisa una puerta de calidad con conteos y validaciones.",
    "checks": [
      [
        "Claves de cliente",
        "12.000 filas / 11.998 IDs",
        "12.000 filas / 12.000 IDs",
        "Dos duplicados deben investigarse antes de publicar."
      ],
      [
        "Importes",
        "Conciliación no ejecutada",
        "Conciliación por centro y fecha",
        "La recarga exitosa no equivale a datos correctos."
      ],
      [
        "Publicación",
        "STORE automático",
        "STORE después de aprobar controles",
        "Una falla debe impedir actualizar el QVD de consumo."
      ]
    ],
    "teaching": {
      "situation": "La tabla de clientes tiene 12.000 filas, pero solo 11.998 IDs distintos.",
      "problem": "Guardar el QVD como si todo estuviera bien podría duplicar clientes en los análisis.",
      "solution": "Comprobamos claves, totales e importes y solo publicamos cuando se cumplen los controles.",
      "check": "Una recarga sin errores no demuestra que los datos pasaron los controles."
    }
  },
  "4-3": {
    "kind": "governance",
    "title": "Cambiar una regla de Ventas Netas",
    "description": "Recorre la evidencia necesaria antes de desplegar un cálculo.",
    "checks": [
      [
        "Versión",
        "La fórmula cambia sin registro",
        "Versión 1.3 documentada",
        "Se conserva la versión anterior para comparar resultados."
      ],
      [
        "Prueba",
        "Solo se abre la app",
        "Comparación por centro y mes",
        "Las cifras deben reconciliarse con el origen."
      ],
      [
        "Aprobación",
        "Se publica al terminar desarrollo",
        "Aprobación de Comercial + TI",
        "Se define quién autoriza el cambio."
      ]
    ],
    "teaching": {
      "situation": "Comercial pidió cambiar cómo se calculan las devoluciones.",
      "problem": "Se iba a cambiar la expresión directamente en producción, sin comparar cifras ni guardar la versión anterior.",
      "solution": "Registramos el cambio, probamos los totales y pedimos aprobación antes de publicarlo.",
      "check": "Antes de subir la versión 1.3 debe existir una forma de volver a la 1.2."
    }
  },
  "4-4": {
    "kind": "governance",
    "title": "Acceso a la app no es reducción de datos",
    "description": "Compara permisos generales con un control de visibilidad por región.",
    "checks": [
      [
        "Acceso al espacio",
        "Gerente y analistas autorizados",
        "Roles asignados según función",
        "El permiso sobre la app no determina por sí solo qué filas puede ver."
      ],
      [
        "Región autorizada",
        "Todos ven todas las regiones",
        "Gerente Antioquia → Antioquia",
        "La reducción debe probarse con cada identidad."
      ],
      [
        "Prueba de acceso",
        "Se prueba solo ADMIN",
        "Prueba con cuentas por región",
        "Se comprueba lo visible y lo que debe permanecer excluido."
      ]
    ],
    "teaching": {
      "situation": "Los gerentes regionales comparten una app con ventas de toda la compañía.",
      "problem": "Tener permiso para abrirla no significa que cada gerente vea únicamente su región.",
      "solution": "Configuramos la reducción de datos y probamos con identidades representativas, no solo con ADMIN.",
      "check": "Un gerente de Antioquia no debe poder consultar ventas de otra zona."
    }
  },
  "4-5": {
    "kind": "governance",
    "title": "La app abre, pero sus datos no están al día",
    "description": "Diseña el cuadro de seguimiento para una operación estable.",
    "checks": [
      [
        "Frescura de datos",
        "Última venta hace tres días",
        "Alerta si supera el corte esperado",
        "El éxito de inicio de sesión no confirma frescura."
      ],
      [
        "Recarga",
        "La última tarea terminó",
        "Log, filas, duración y estado del lote",
        "Un proceso puede terminar sin datos completos."
      ],
      [
        "Responsable",
        "No se define quién responde",
        "Soporte TI y líder de negocio",
        "La alerta requiere un destinatario y un procedimiento."
      ]
    ],
    "teaching": {
      "situation": "La app abre normalmente, pero lleva tres días sin recibir nuevas facturas.",
      "problem": "El usuario cree que ve información actual porque la pantalla funciona.",
      "solution": "Monitoreamos la última fecha de datos, las recargas y las alertas, y asignamos un responsable.",
      "check": "La app está disponible, pero el dato no está al día: son controles diferentes."
    }
  },
  "5-0": {
    "kind": "dashboard",
    "title": "¿Dónde está el centro con menor cumplimiento?",
    "description": "Haz que la comparación de centros sea el punto de partida del tablero.",
    "scenario": [
      [
        "Antioquia",
        82,
        610
      ],
      [
        "Bogotá",
        93,
        720
      ],
      [
        "Occidente",
        74,
        530
      ],
      [
        "Costa",
        89,
        655
      ]
    ],
    "teaching": {
      "situation": "La gerencia necesita identificar cuál centro está más lejos de cumplir su presupuesto.",
      "problem": "Una hoja con muchos KPI dificulta comparar los centros y encontrar el peor resultado.",
      "solution": "Mostramos los centros ordenados de menor a mayor cumplimiento en barras horizontales.",
      "check": "Occidente, con 74 %, debe quedar de primero."
    },
    "variant": "ranking"
  },
  "5-1": {
    "kind": "dashboard",
    "title": "¿Qué filtros explican esta cifra?",
    "description": "Selecciona un centro y observa cómo cambia el contexto del KPI.",
    "scenario": [
      [
        "Todos",
        85,
        2515
      ],
      [
        "Antioquia",
        82,
        610
      ],
      [
        "Bogotá",
        93,
        720
      ],
      [
        "Occidente",
        74,
        530
      ],
      [
        "Costa",
        89,
        655
      ]
    ],
    "teaching": {
      "situation": "Comercial selecciona un centro para revisar sus ventas.",
      "problem": "Si el KPI no muestra los filtros activos, se puede interpretar una cifra regional como el total del país.",
      "solution": "Hacemos visible el centro elegido y actualizamos el título, los KPI y la comparación.",
      "check": "Cambia el centro y comprueba que el contexto de la cifra también cambia."
    },
    "variant": "selection"
  },
  "5-2": {
    "kind": "dashboard",
    "title": "Dos ventas, una escala engañosa",
    "description": "Compara la misma información con el eje recortado y con el eje desde cero.",
    "scenario": [
      [
        "Centro A",
        102,
        102
      ],
      [
        "Centro B",
        108,
        108
      ]
    ],
    "teaching": {
      "situation": "Dos centros vendieron 102 y 108 millones.",
      "problem": "Si el eje comienza en 100, las barras hacen que seis millones parezcan una diferencia enorme.",
      "solution": "Usamos una escala desde cero y dejamos visibles los importes para que se puedan comparar.",
      "check": "La diferencia real es de 6 millones, no un cambio de varias veces."
    },
    "variant": "scale"
  },
  "5-3": {
    "kind": "dashboard",
    "title": "La misma hoja en escritorio y móvil",
    "description": "Selecciona el contexto de lectura; la prioridad de los elementos cambia.",
    "scenario": [
      [
        "Escritorio",
        83,
        1960
      ],
      [
        "Portátil",
        83,
        1960
      ],
      [
        "Móvil",
        83,
        1960
      ]
    ],
    "teaching": {
      "situation": "Una hoja funciona en un monitor grande, pero pierde etiquetas y filtros en el celular.",
      "problem": "Reducir todo a la misma proporción vuelve los objetos difíciles de leer.",
      "solution": "Cambiamos la organización: KPI y filtro primero en móvil; comparaciones y detalle después.",
      "check": "Selecciona escritorio, portátil o móvil para comprobar la prioridad de los elementos."
    },
    "variant": "responsive"
  },
  "5-4": {
    "kind": "dashboard",
    "title": "De la cifra al registro",
    "description": "Selecciona una etapa de análisis para recorrer el esquema Dashboard → Analysis → Reporting.",
    "scenario": [
      [
        "Resumen",
        77,
        1890
      ],
      [
        "Análisis",
        77,
        1890
      ],
      [
        "Detalle",
        77,
        1890
      ]
    ],
    "teaching": {
      "situation": "Un centro está por debajo de la meta y el responsable quiere saber qué ocurrió.",
      "problem": "Un tablero ejecutivo muestra la alarma, pero no necesariamente las familias o facturas que la explican.",
      "solution": "Creamos tres vistas conectadas: resumen, análisis por familia y detalle de facturas.",
      "check": "Al avanzar debe conservarse el centro y el período elegidos."
    },
    "variant": "dar",
    "dar": {
      "center": "Occidente",
      "month": "Diciembre 2026",
      "ratio": 77,
      "groups": [
        {
          "name": "Leches",
          "ratio": 69
        },
        {
          "name": "Quesos",
          "ratio": 81
        },
        {
          "name": "Yogures",
          "ratio": 93
        }
      ],
      "invoices": [
        {
          "id": "FV-501",
          "family": "Leches",
          "amount": 42
        },
        {
          "id": "FV-502",
          "family": "Quesos",
          "amount": 28
        },
        {
          "id": "FV-503",
          "family": "Yogures",
          "amount": 16
        }
      ]
    }
  },
  "5-5": {
    "kind": "dashboard",
    "title": "Explicar una brecha comercial",
    "description": "Selecciona el nivel de análisis para llegar desde la meta hasta las facturas.",
    "scenario": [
      [
        "Centro",
        74,
        530
      ],
      [
        "Familia",
        69,
        240
      ],
      [
        "Producto",
        61,
        110
      ],
      [
        "Facturas",
        61,
        110
      ]
    ],
    "teaching": {
      "situation": "Occidente vendió $530 millones frente a una meta de $700 millones.",
      "problem": "El indicador muestra una brecha de $170 millones, pero no dice qué familia o producto la provocó.",
      "solution": "Descomponemos la brecha por familia y producto hasta llegar a los movimientos que requieren revisión.",
      "check": "Identifica qué parte de los $170 millones corresponde a Leches, Quesos y Yogures."
    },
    "variant": "drill",
    "drill": {
      "budget": 700,
      "sales": 530,
      "variance": -170,
      "families": [
        {
          "name": "Leches",
          "gap": -95,
          "products": [
            {
              "name": "Leche entera 1 L",
              "gap": -60
            },
            {
              "name": "Leche deslactosada",
              "gap": -35
            }
          ]
        },
        {
          "name": "Quesos",
          "gap": -50,
          "products": [
            {
              "name": "Queso campesino",
              "gap": -30
            },
            {
              "name": "Queso doble crema",
              "gap": -20
            }
          ]
        },
        {
          "name": "Yogures",
          "gap": -25,
          "products": [
            {
              "name": "Yogur natural",
              "gap": -15
            },
            {
              "name": "Yogur griego",
              "gap": -10
            }
          ]
        }
      ]
    }
  }
};
