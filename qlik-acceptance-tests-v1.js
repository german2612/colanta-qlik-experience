window.QLIK_ACCEPTANCE_TESTS = [
  {
    "title": "¿La arquitectura sigue siendo consistente cuando crece?",
    "event": "El área comercial solicita una cuarta aplicación: Canal Digital. Necesita consultar las mismas ventas netas que las otras tres.",
    "question": "¿Cómo incorporarías la nueva aplicación sin volver a duplicar extracciones y cálculos?",
    "facts": [
      [
        "APLICACIONES ACTUALES",
        "3"
      ],
      [
        "NUEVA SOLICITUD",
        "Canal Digital"
      ],
      [
        "REGLA A CONSERVAR",
        "Ventas netas"
      ]
    ],
    "choices": [
      {
        "id": "new-erp",
        "title": "Crear una conexión ERP desde Canal Digital",
        "desc": "La nueva aplicación realiza su propia consulta y transforma los registros.",
        "outcome": "La cuarta aplicación vuelve a consultar el ERP y puede calcular otra cifra.",
        "rows": [
          [
            "Consultas directas al ERP",
            "2",
            "fail"
          ],
          [
            "Regla de ventas netas",
            "Se redefine",
            "fail"
          ],
          [
            "Actualización compartida",
            "No",
            "fail"
          ]
        ],
        "reason": "Una cuarta aplicación no debería introducir otra extracción ni una regla independiente."
      },
      {
        "id": "copy",
        "title": "Copiar el script de la aplicación comercial",
        "desc": "Se reutiliza el código copiándolo dentro de la nueva aplicación.",
        "outcome": "La copia comienza igual, pero la lógica queda en dos sitios y puede divergir.",
        "rows": [
          [
            "Consultas al ERP",
            "2 si ambas scripts consultan origen",
            "fail"
          ],
          [
            "Regla de ventas netas",
            "Duplicada",
            "fail"
          ],
          [
            "Mantenimiento",
            "Cambios en múltiples sitios",
            "fail"
          ]
        ],
        "reason": "Copiar código no equivale a reutilizar una capa de datos gobernada."
      },
      {
        "id": "shared",
        "title": "Consumir el QVD común y la medida certificada",
        "desc": "Canal Digital se incorpora como consumidor del mismo conjunto preparado.",
        "outcome": "La cuarta aplicación se incorpora sin una nueva extracción directa al ERP.",
        "rows": [
          [
            "Extracciones al ERP",
            "1 proceso compartido",
            "pass"
          ],
          [
            "Aplicaciones consumidoras",
            "4",
            "pass"
          ],
          [
            "Regla de ventas netas",
            "Una definición compartida",
            "pass"
          ]
        ],
        "reason": "La prueba pasa si se mantiene el QVD actualizado, conciliado y accesible para los nuevos consumidores."
      }
    ],
    "good": "shared",
    "takeaway": "Una arquitectura reutilizable debe soportar nuevos consumidores sin multiplicar el trabajo sobre las fuentes ni redefinir los indicadores.",
    "cta": "Incorporar una nueva aplicación"
  },
  {
    "title": "¿Qué ocurre cuando llegan más facturas del mismo producto?",
    "event": "Se incorpora F004: venta adicional de $800.000 para P01. La meta mensual de P01 no cambió.",
    "question": "¿Qué integración conserva el presupuesto aprobado al llegar F004?",
    "facts": [
      [
        "VENTAS ACTUALES",
        "$5.000.000"
      ],
      [
        "NUEVA FACTURA",
        "F004 · $800.000"
      ],
      [
        "PRESUPUESTO APROBADO",
        "$6.500.000"
      ]
    ],
    "choices": [
      {
        "id": "join",
        "title": "Agregar presupuesto a cada factura con JOIN",
        "desc": "Cada registro de P01 recibe los $4.000.000 de meta.",
        "outcome": "F004 vuelve a repetir el presupuesto del producto P01.",
        "rows": [
          [
            "Ventas con F004",
            "$5.800.000",
            "pass"
          ],
          [
            "Presupuesto calculado",
            "$14.500.000",
            "fail"
          ],
          [
            "Cumplimiento",
            "40,00 %",
            "fail"
          ]
        ],
        "reason": "P01 tiene ahora tres facturas. El JOIN triplica su presupuesto ($12 M) y añade los $2,5 M de P02."
      },
      {
        "id": "raise",
        "title": "Incrementar la meta de P01 por la nueva venta",
        "desc": "La meta se ajusta a pesar de que negocio no aprobó cambios.",
        "outcome": "Se modifica incorrectamente la meta aprobada.",
        "rows": [
          [
            "Ventas con F004",
            "$5.800.000",
            "pass"
          ],
          [
            "Presupuesto resultante",
            "$10.500.000",
            "fail"
          ],
          [
            "Cumplimiento",
            "55,24 %",
            "fail"
          ]
        ],
        "reason": "Las ventas nuevas no autorizan incrementar el presupuesto. La meta sigue siendo $6,5 M."
      },
      {
        "id": "separate",
        "title": "Mantener ventas y presupuesto en sus niveles de detalle",
        "desc": "F004 se suma a ventas; el presupuesto permanece por producto y período.",
        "outcome": "Las ventas aumentan, pero el presupuesto no se altera.",
        "rows": [
          [
            "Ventas con F004",
            "$5.800.000",
            "pass"
          ],
          [
            "Presupuesto aprobado",
            "$6.500.000",
            "pass"
          ],
          [
            "Cumplimiento",
            "89,23 %",
            "pass"
          ]
        ],
        "reason": "La asociación permite analizar ambos hechos sin materializar una meta en cada factura."
      }
    ],
    "good": "separate",
    "takeaway": "Una nueva transacción puede cambiar las ventas, pero no debe multiplicar ni modificar un presupuesto definido a otra granularidad.",
    "cta": "Probar con una factura adicional"
  },
  {
    "title": "¿La carga sigue correcta cuando llega otro archivo?",
    "event": "El histórico vigente contiene F002 ($125.000) y F003 ($90.000). Llega un archivo con F002 corregida a $130.000 y F003 repetida sin cambios.",
    "question": "¿Cómo procesas ese archivo sin duplicar F003 ni conservar la versión anterior de F002?",
    "facts": [
      [
        "HISTÓRICO VIGENTE",
        "$215.000"
      ],
      [
        "CORRECCIÓN F002",
        "$130.000"
      ],
      [
        "F003 REPETIDA",
        "$90.000"
      ]
    ],
    "choices": [
      {
        "id": "append",
        "title": "Agregar ambas filas al histórico",
        "desc": "Se anexan F002 y F003 sin revisar las llaves.",
        "outcome": "El histórico acumula versiones duplicadas.",
        "rows": [
          [
            "Facturas almacenadas",
            "4",
            "fail"
          ],
          [
            "Importe total",
            "$435.000",
            "fail"
          ],
          [
            "Unicidad por factura",
            "Incumplida",
            "fail"
          ]
        ],
        "reason": "Se suman $125k + $90k + $130k + $90k. La carga conserva dos F002 y dos F003."
      },
      {
        "id": "ignore",
        "title": "Descartar el archivo porque ya existen esas facturas",
        "desc": "Se omiten las novedades del archivo completo.",
        "outcome": "F003 no se duplica, pero la corrección de F002 se pierde.",
        "rows": [
          [
            "Facturas vigentes",
            "2",
            "pass"
          ],
          [
            "Importe total",
            "$215.000",
            "fail"
          ],
          [
            "Corrección F002",
            "No aplicada",
            "fail"
          ]
        ],
        "reason": "Ignorar todo el archivo evita duplicados, pero no actualiza F002 de $125k a $130k."
      },
      {
        "id": "merge",
        "title": "Reemplazar registros afectados por su última versión",
        "desc": "Se conservan las facturas no modificadas y se actualizan las afectadas por llave.",
        "outcome": "El histórico conserva dos facturas vigentes y aplica la corrección.",
        "rows": [
          [
            "Facturas vigentes",
            "2",
            "pass"
          ],
          [
            "Importe total",
            "$220.000",
            "pass"
          ],
          [
            "Última versión F002",
            "$130.000",
            "pass"
          ]
        ],
        "reason": "Se sustituye F002 y F003 sigue una sola vez. El mismo archivo puede reprocesarse sin sumar duplicados."
      }
    ],
    "good": "merge",
    "takeaway": "Una carga incremental robusta debe manejar correcciones y eventos repetidos sin perder cambios ni duplicar registros.",
    "cta": "Probar un archivo con cambios repetidos"
  },
  {
    "title": "¿La supuesta mejora de rendimiento es demostrable?",
    "event": "Una comparación preliminar muestra 80 segundos para una recarga con 1.000.000 de filas y 60 segundos con 600.000 filas.",
    "question": "Antes de afirmar que el nuevo script es más rápido, ¿cuál es el siguiente paso válido?",
    "facts": [
      [
        "PRUEBA A",
        "1.000.000 filas · 80 s"
      ],
      [
        "PRUEBA B",
        "600.000 filas · 60 s"
      ],
      [
        "CONDICIÓN",
        "Volúmenes distintos"
      ]
    ],
    "choices": [
      {
        "id": "publish",
        "title": "Informar que se mejoró el tiempo de recarga en un 25 %",
        "desc": "Se calcula la diferencia de tiempos sin revisar el volumen.",
        "outcome": "La comparación no permite atribuir la diferencia al script.",
        "rows": [
          [
            "Volumen comparable",
            "No",
            "fail"
          ],
          [
            "Condiciones equivalentes",
            "No demostradas",
            "fail"
          ],
          [
            "Mejora atribuible al cambio",
            "No demostrada",
            "fail"
          ]
        ],
        "reason": "La segunda prueba contiene 40 % menos filas. La reducción de tiempo puede deberse a menos información procesada."
      },
      {
        "id": "smaller",
        "title": "Reducir aún más los campos y asumir que será mejor",
        "desc": "Se propone otro ajuste sin probar el cambio anterior.",
        "outcome": "No se obtiene evidencia adicional sobre la causa de la lentitud.",
        "rows": [
          [
            "Línea base comparable",
            "No",
            "fail"
          ],
          [
            "Calidad de KPI conciliada",
            "No demostrada",
            "fail"
          ],
          [
            "Resultado verificable",
            "No",
            "fail"
          ]
        ],
        "reason": "Optimizar sin medir ni conciliar puede trasladar el problema al modelo o a los indicadores."
      },
      {
        "id": "comparable",
        "title": "Repetir con los mismos datos y condiciones",
        "desc": "Se iguala el volumen, el entorno y la forma de medir recarga, memoria y objetos.",
        "outcome": "Se establece una prueba controlada antes de concluir si existe una mejora.",
        "rows": [
          [
            "Mismo volumen y entorno",
            "Exigido",
            "pass"
          ],
          [
            "Métricas separadas",
            "Recarga, memoria y latencia",
            "pass"
          ],
          [
            "Conclusión publicada",
            "Solo tras medir y conciliar",
            "pass"
          ]
        ],
        "reason": "La decisión correcta es exigir evidencia comparable; estos datos por sí solos no prueban un aumento de rendimiento."
      }
    ],
    "good": "comparable",
    "takeaway": "Un cambio solo demuestra mejor rendimiento cuando se compara bajo condiciones equivalentes y se preserva la exactitud del resultado.",
    "cta": "Evaluar una comparación de recargas"
  },
  {
    "title": "¿El acceso a los datos resiste una prueba de seguridad?",
    "event": "Durante una revisión, un usuario asignado exclusivamente a la región Norte puede consultar una factura de Costa.",
    "question": "¿Qué corrección impide la exposición indebida y permite comprobarlo por perfil?",
    "facts": [
      [
        "PERFIL DE PRUEBA",
        "Solo Norte"
      ],
      [
        "REGISTRO EXPUESTO",
        "Factura de Costa"
      ],
      [
        "RESULTADO ESPERADO",
        "Costa no visible"
      ]
    ],
    "choices": [
      {
        "id": "hide",
        "title": "Ocultar el filtro de la región Costa",
        "desc": "El campo deja de mostrarse entre los filtros de la hoja.",
        "outcome": "La interfaz oculta un control, pero no protege los registros del modelo.",
        "rows": [
          [
            "Factura de Costa protegida",
            "No",
            "fail"
          ],
          [
            "Reducción de datos",
            "No aplicada",
            "fail"
          ],
          [
            "Prueba por identidad",
            "No",
            "fail"
          ]
        ],
        "reason": "Ocultar un objeto de la hoja no evita que los datos estén disponibles en otros análisis."
      },
      {
        "id": "metric",
        "title": "Crear otra medida maestra de ventas",
        "desc": "Se cambia la expresión del indicador sin ajustar los accesos.",
        "outcome": "La fórmula no resuelve qué registros puede ver cada usuario.",
        "rows": [
          [
            "Exposición de Costa",
            "Sin resolver",
            "fail"
          ],
          [
            "Regla de acceso",
            "No definida",
            "fail"
          ],
          [
            "Verificación de usuarios",
            "No",
            "fail"
          ]
        ],
        "reason": "La consistencia de la métrica y la autorización a nivel de fila son controles diferentes."
      },
      {
        "id": "access",
        "title": "Aplicar reducción de datos y probar con usuarios reales de cada perfil",
        "desc": "Se define Section Access cuando corresponde y se verifican accesos y exclusiones.",
        "outcome": "El criterio de aprobación exige que Norte vea únicamente los registros autorizados.",
        "rows": [
          [
            "Perfil Norte",
            "Solo sus datos autorizados",
            "pass"
          ],
          [
            "Factura de Costa",
            "Excluida de la consulta",
            "pass"
          ],
          [
            "Prueba con otro perfil",
            "Incluida en el plan",
            "pass"
          ]
        ],
        "reason": "La prueba debe realizarse con las identidades y reglas efectivas, no solo con un filtro en la hoja."
      }
    ],
    "good": "access",
    "takeaway": "La seguridad debe validarse como restricción de acceso a los datos, no como una decisión estética de la interfaz.",
    "cta": "Evaluar un acceso indebido"
  },
  {
    "title": "¿Un usuario puede encontrar una desviación con nuevos datos?",
    "event": "El nuevo corte de la familia Fermentados tiene otros valores y otra distribución regional. La región crítica ya no es necesariamente la del ejercicio anterior.",
    "question": "¿Qué región tiene el menor cumplimiento y cuánto le falta para alcanzar su presupuesto?",
    "facts": [
      [
        "FAMILIA",
        "Fermentados"
      ],
      [
        "PERÍODO",
        "Nuevo corte"
      ],
      [
        "UNIDADES",
        "Millones de COP"
      ]
    ],
    "chart": [
      [
        "Norte",
        92,
        100
      ],
      [
        "Antioquia",
        76,
        80
      ],
      [
        "Occidente",
        86,
        100
      ],
      [
        "Costa",
        71,
        100
      ]
    ],
    "choices": [
      {
        "id": "Norte",
        "title": "Norte",
        "desc": "Ventas $92 M · meta $100 M",
        "outcome": "Norte cumple 92 %. Hay una región con menor porcentaje.",
        "rows": [
          [
            "Cumplimiento elegido",
            "92 %",
            "fail"
          ],
          [
            "Menor cumplimiento",
            "No identificado",
            "fail"
          ],
          [
            "Brecha seleccionada",
            "$8 M",
            "fail"
          ]
        ],
        "reason": "Revisa los porcentajes de todas las regiones, no solo el importe de ventas."
      },
      {
        "id": "Antioquia",
        "title": "Antioquia",
        "desc": "Ventas $76 M · meta $80 M",
        "outcome": "Antioquia cumple 95 %. Su menor volumen no significa peor cumplimiento.",
        "rows": [
          [
            "Cumplimiento elegido",
            "95 %",
            "fail"
          ],
          [
            "Menor cumplimiento",
            "No identificado",
            "fail"
          ],
          [
            "Brecha seleccionada",
            "$4 M",
            "fail"
          ]
        ],
        "reason": "El cumplimiento se calcula comparando ventas contra presupuesto: $76M/$80M."
      },
      {
        "id": "Occidente",
        "title": "Occidente",
        "desc": "Ventas $86 M · meta $100 M",
        "outcome": "Occidente cumple 86 %. En este corte no es la región con mayor desviación.",
        "rows": [
          [
            "Cumplimiento elegido",
            "86 %",
            "fail"
          ],
          [
            "Menor cumplimiento",
            "No identificado",
            "fail"
          ],
          [
            "Brecha seleccionada",
            "$14 M",
            "fail"
          ]
        ],
        "reason": "No reutilices la respuesta de la práctica anterior: analiza siempre los datos y filtros actuales."
      },
      {
        "id": "Costa",
        "title": "Costa",
        "desc": "Ventas $71 M · meta $100 M",
        "outcome": "Costa registra el menor cumplimiento y la mayor desviación respecto de la meta.",
        "rows": [
          [
            "Cumplimiento",
            "71 %",
            "pass"
          ],
          [
            "Brecha contra presupuesto",
            "$29 M",
            "pass"
          ],
          [
            "Región crítica",
            "Costa",
            "pass"
          ]
        ],
        "reason": "El diseño permite interpretar un nuevo corte y llegar a una decisión sin memorizar la respuesta anterior."
      }
    ],
    "good": "Costa",
    "takeaway": "Una visualización útil permite repetir el análisis con nuevos filtros y detectar la desviación correcta sin instrucciones adicionales.",
    "cta": "Analizar un nuevo corte de ventas"
  }
];
