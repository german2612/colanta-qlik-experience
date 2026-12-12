/* Casos visuales de aprendizaje · Qlik Studio Colanta v21
   Escenarios y cifras sintéticas para la capacitación, no lecturas del ERP. */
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
    "note": "En un entorno real, las conexiones y tareas se programan con permisos y validaciones propios."
  },
  "0-2": {
    "kind": "performance",
    "title": "¿Optimizada o estándar?",
    "description": "Analiza qué se gana y qué cuesta al transformar un campo durante la lectura del QVD.",
    "metrics": [
      {
        "label": "Lectura del QVD",
        "before": 88,
        "after": 24,
        "unit": "s",
        "context": "Ejemplo ilustrativo de lectura con cálculo frente a lectura sin cálculo."
      },
      {
        "label": "Transformación posterior",
        "before": 0,
        "after": 33,
        "unit": "s",
        "context": "La carga residente agrega tiempo; por eso hay que medir el proceso completo."
      },
      {
        "label": "Tiempo total",
        "before": 88,
        "after": 57,
        "unit": "s",
        "context": "El total resulta de ambas etapas; los valores dependen del volumen y del servidor."
      }
    ],
    "note": "Valores hipotéticos para explicar la comparación, no un benchmark ejecutado en Qlik."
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
    "note": "Si falla la actualización de productos, se mantiene el último conjunto completo y se notifica al responsable."
  },
  "0-5": {
    "kind": "flow",
    "title": "¿A dónde fue a parar la venta?",
    "description": "Una factura tiene un ProductoID que no aparece en el maestro. Revisa el efecto de excluirla.",
    "before": {
      "headline": "Filtro que elimina registros",
      "summary": "El reporte pierde importe sin mostrar una excepción.",
      "nodes": [
        "Facturas · 150",
        "INNER JOIN maestro",
        "Facturas · 149"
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
          "Factura FV-901",
          "Producto 10540"
        ],
        [
          "Maestro productos",
          "No contiene 10540"
        ],
        [
          "Resultado",
          "FV-901 desaparece"
        ]
      ]
    },
    "after": {
      "headline": "Conciliación de incidencias",
      "summary": "La factura se conserva y se identifica para revisión.",
      "nodes": [
        "Facturas · 150",
        "Cruce con maestro",
        "Conformes · 149",
        "Incidencias · 1"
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
          "Conformes",
          "149 facturas"
        ],
        [
          "Incidencias",
          "FV-901 · producto 10540"
        ],
        [
          "Total de control",
          "149 + 1 = 150"
        ]
      ]
    },
    "note": "La venta no debe clasificarse como otro producto sin una regla aprobada."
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
    "note": "No todas las columnas con el mismo nombre significan lo mismo."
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
    "note": "La regla de vigencia debe acordarse antes de crear una única dimensión de producto."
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
    "note": "Una clave sintética no siempre es un error, pero hay que revisar si las asociaciones tienen sentido."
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
    "note": "Las métricas se calculan en el grano aprobado, no sobre filas duplicadas."
  },
  "1-4": {
    "kind": "model",
    "title": "El presupuesto aparece duplicado",
    "description": "Observa la diferencia entre sumar una meta después de un JOIN y mantener hechos separados.",
    "before": {
      "headline": "JOIN directo",
      "summary": "El presupuesto se copia y el KPI deja de representar la meta aprobada.",
      "nodes": [
        "FactVentas\nFV01 · FV02",
        "JOIN por producto",
        "Meta repetida"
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
          "Meta aprobada",
          "$6,5 M"
        ],
        [
          "Meta después del JOIN",
          "$10,5 M"
        ],
        [
          "Cumplimiento mostrado",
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
          "Ventas",
          "$5 M"
        ],
        [
          "Meta aprobada",
          "$6,5 M"
        ],
        [
          "Cumplimiento",
          "76,92 %"
        ]
      ]
    },
    "note": "El 76,92 % corresponde a 5 / 6,5. Es un ejemplo de la estructura, no una simulación del motor asociativo."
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
    "note": "El gris indica exclusión bajo la selección, no ausencia en el modelo."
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
    "note": "Resultados ilustrativos con igual volumen de datos. El entorno Qlik real debe medirse aparte."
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
    "note": "Un tiempo de respuesta debe medirse con filtros y caché definidos."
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
        "context": "Estimación ilustrativa al retirar textos y columnas que no participan en las hojas."
      },
      {
        "label": "Tiempo de recarga",
        "before": 112,
        "after": 103,
        "unit": "s",
        "context": "Una reducción de memoria no garantiza una mejora proporcional de la recarga."
      }
    ],
    "note": "Quitar campos implica validar antes si existen casos de uso que necesitan el detalle."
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
    "note": "El alcance temporal se negocia; no debe recortarse solo porque el gráfico tarda."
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
    "note": "Reutilizar medidas evita inconsistencias; el beneficio de rendimiento debe medirse."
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
    "note": "Los valores son demostrativos: el diagnóstico real requiere registrar ambiente, caché y fecha de cada prueba."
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
    "note": "Una medida maestra centraliza una definición; no la valida por sí misma."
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
    "note": "La ficha debe acompañar el desarrollo y revisarse al cambiar reglas de negocio."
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
    "note": "Los números representan un caso didáctico de validación de calidad."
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
    "note": "Un control de versiones permite volver al código anterior; el respaldo de datos se gestiona por separado."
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
    "note": "Qlik Cloud y Qlik Sense on-premise utilizan identificadores que deben adaptarse a su entorno."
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
    "note": "Los límites deben corresponder al calendario y las ventanas de operación del negocio."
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
    "note": "Datos sintéticos de cuatro centros. El gráfico permite identificar el menor cumplimiento."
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
    "note": "El título y el filtro deben mostrar a qué conjunto corresponde cada cifra."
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
    "note": "Las barras utilizan las mismas cifras. Solo cambia la escala, no los datos."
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
    "note": "En móvil se priorizan tres KPI y una visualización antes del detalle."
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
    "note": "El centro y el período deberían mantenerse entre las tres etapas."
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
    "note": "Los valores son de demostración y representan un recorrido de selección, no un Qlik Engine conectado."
  }
};
