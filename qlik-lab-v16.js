/* Qlik Studio · Colanta · Laboratorios de implementación técnica v16.
   Simulaciones educativas: muestran consecuencias calculadas sobre datos sintéticos.
   No ejecutan Qlik Engine ni se conectan a ERP reales. */
(function(){
 "use strict";
 const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const o=(id,label,desc,code)=>({id,label,desc,code});
 const f=(id,title,goal,options,correct)=>({id,title,goal,options,correct});
 const labs=[
  {label:"ARQUITECTURA",title:"Diseña un flujo de datos reutilizable y demuéstralo",issue:"Tres áreas cargan facturas del ERP de forma independiente. Cada proceso cuesta tiempo y aplica reglas distintas.",task:"Elige cómo extraer, transformar y orquestar. Ejecuta pruebas de integración y cambios de origen.",target:"Tres criterios: extracción única, definición compartida y consumidores actualizados.",baseline:"// Situación inicial: tres apps consultan el ERP\nSQL SELECT * FROM ERP.Facturas;\n// Cada app calcula su propia VentaNeta y recarga sola",
   fields:[
    f("source","01 · Estrategia de extracción","Una cuarta app se integrará el próximo mes. Decide cómo obtiene la información.",
      [o("direct","Cada app consulta el ERP","Tres procesos repetidos por ciclo.","SQL SELECT * FROM ERP.Facturas;"),
       o("shared","Extracción y QVD compartido","Una carga controlada publica el conjunto.","FactVentas:\nSQL SELECT * FROM ERP.Facturas;\nSTORE FactVentas INTO [lib://QVD/FactVentas.qvd] (qvd);")],"shared"),
    f("rule","02 · Definición de venta neta","La regla de devoluciones debe ser la misma para todas las áreas.",
      [o("local","Cada app aplica su fórmula","Cambios en un KPI pueden dejar las cifras inconsistentes.","// En cada app: Sum(VentaBruta) - Sum(Descuento)"),
       o("central","Transformación reutilizable","VentaNeta se prepara una sola vez y se valida.","LOAD IdFactura, VentaBruta-Descuento-Devolucion as VentaNeta\nRESIDENT FacturasRaw;")],"central"),
    f("schedule","03 · Secuencia de actualización","Simula que la carga del QVD falla a mitad de proceso.",
      [o("parallel","Las apps recargan de inmediato","Pueden mezclar versiones y resultados incompletos.","// Recarga de consumidores sin dependencia"),
       o("dependent","Validar QVD antes de consumidores","Solo recargar si se verifican las cifras del QVD.","// Dependencia: extraer → conciliar → publicar QVD → consumidores")],"dependent")
   ],
   tests:[["Extracción compartida","source","shared","Tres consumidores reutilizan una extracción del ERP.","Persisten tres consultas separadas, ampliadas con cada nuevo consumidor."],
          ["Regla de negocio consistente","rule","central","El importe neto proviene de una sola transformación.","Cada aplicación puede interpretar devoluciones de manera diferente."],
          ["Publicación segura","schedule","dependent","Los consumidores esperan la validación del QVD.","Una carga fallida puede dejar aplicaciones desalineadas."]]
  },
  {label:"MODELO ASOCIATIVO",title:"Rescata el presupuesto sin perder granularidad",issue:"F001 y F002 comparten P01. El JOIN arrastra dos veces la meta de ese producto y distorsiona el indicador.",task:"Corrige la relación, las claves y la expresión. Comprueba el importe aprobado y su comportamiento ante una factura nueva.",target:"Tres pruebas: presupuesto íntegro, relación al grano apropiado y ratio confiable.",baseline:"FactVentas:\nLOAD IdFactura, Producto, Mes, Venta RESIDENT RawVentas;\nLEFT JOIN (FactVentas)\nLOAD Producto, Mes, Presupuesto RESIDENT Metas;",
   fields:[
    f("relation","01 · Integración de los hechos","El presupuesto de P01 es $4 M y hay dos facturas de P01.",
      [o("join","Copiar presupuesto en cada factura","P01 termina dos veces en el total.","LEFT JOIN (FactVentas)\nLOAD Producto, Mes, Presupuesto RESIDENT Metas;"),
       o("facts","Hechos separados asociados","Se suma cada meta una sola vez.","FactPresupuesto:\nLOAD ProductoMes, Presupuesto RESIDENT Metas;")],"facts"),
    f("key","02 · Clave de relación","Ambos hechos deben compartir exactamente el mismo nivel de período y producto.",
      [o("invoice","Unir por número de factura","El presupuesto no pertenece a cada factura.","// IdFactura ≠ granularidad del presupuesto"),
       o("grain","Clave producto y mes consistente","Facturas y metas comparten el mismo campo derivado.","AutoNumberHash128(Producto,Mes) as ProductoMes")],"grain"),
    f("ratio","03 · Medida de cumplimiento","¿Cómo garantizar que un presupuesto cero no produzca un KPI engañoso?",
      [o("plain","División directa sin control","No atiende el caso de presupuesto nulo o cero.","Sum(Venta)/Sum(Presupuesto)"),
       o("safe","Proteger el denominador","La medida solo divide cuando existe presupuesto.","If(Sum(Presupuesto)=0,Null(),Sum(Venta)/Sum(Presupuesto))")],"safe")
   ],
   tests:[["Integridad del presupuesto","relation","facts","El presupuesto se mantiene en $6.500.000, sin duplicación.","El JOIN infla el presupuesto al nivel de factura."],
          ["Granularidad intencional","key","grain","Producto y mes determinan la asociación sin vincular metas a facturas individuales.","La clave de factura no corresponde al grano presupuestal."],
          ["Indicador defendible","ratio","safe","Cumplimiento 76,92 %; si el denominador es cero, no se inventa un porcentaje.","La expresión no trata correctamente denominadores cero."]]
  },
  {label:"SCRIPTS",title:"Reconstruye un incremental que resista novedades",issue:"F001 fue anulada; F002 cambió a $125.000; F003 llegó dos veces. Una recarga por anexos genera importes erróneos.",task:"Decide cómo tratar anulaciones, correcciones y duplicados; somete tu lógica a una recarga repetida.",target:"Tres pruebas: excluir anulados, conservar última versión y lograr idempotencia.",baseline:"Historico:\nLOAD * FROM [lib://QVD/Facturas.qvd] (qvd);\nCONCATENATE (Historico)\nLOAD * FROM [lib://Novedades/Cambios.qvd] (qvd);",
   fields:[
    f("delete","01 · F001 anulada","¿Debe seguir sumándose la factura F001 de $220.000?",
      [o("keep","Conservar F001 activa","Se mantiene el importe que ya no debería contar.","// Anulación ignorada"),
       o("exclude","Excluir F001 del vigente","Se conserva el evento de anulación para auditoría.","// IdFactura=F001, Estado=ANULADA → no sumar")],"exclude"),
    f("update","02 · F002 corregida","¿Cómo tratar el cambio de $120.000 a $125.000?",
      [o("append","Anexar segunda versión","Ambos importes pueden quedar activos.","CONCATENATE (Facturas)\nLOAD * RESIDENT Novedades;"),
       o("replace","Conservar última versión por clave","La fila vigente representa $125.000.","// Agrupar por IdFactura; conservar mayor FechaCambio")],"replace"),
    f("duplicate","03 · F003 duplicada","El mismo lote llega de nuevo por reintento.",
      [o("double","Aceptar filas duplicadas","F003 puede contarse dos veces.","// Concatenar sin verificar IdFactura"),
       o("unique","Deduplicar por clave y versión","Reprocesar el archivo no cambia el resultado vigente.","// Control: una fila vigente por IdFactura")],"unique")
   ],
   tests:[["Anulación aplicada","delete","exclude","F001 deja de sumar $220.000.","La factura anulada sigue inflando el total."],
          ["Última versión correcta","update","replace","F002 aporta exactamente $125.000.","La corrección no sustituyó correctamente el valor previo."],
          ["Reproceso idempotente","duplicate","unique","Dos recargas del mismo lote conservan F003 una sola vez.","Un reintento puede duplicar F003 y alterar el total."]]
  },
  {label:"RENDIMIENTO",title:"Diseña una prueba de rendimiento verificable",issue:"Se compararon 80 segundos para 1 millón de filas con 60 segundos para 600 mil. La mejora todavía no es demostrable.",task:"Prepara un benchmark comparable, selecciona mediciones y reduce transformaciones en lectura QVD.",target:"Tres pruebas: comparabilidad, mediciones relevantes y lectura eficiente.",baseline:"// A: 1.000.000 filas · 80 s\n// B:   600.000 filas · 60 s\nLOAD Id, Upper(Descripcion) as Descripcion\nFROM [lib://QVD/Datos.qvd] (qvd);",
   fields:[
    f("baseline","01 · Línea base","¿Qué haces antes de atribuir una mejora del script?",
      [o("unfair","Comparar tiempos brutos","Las pruebas tienen volúmenes diferentes.","// 80 s vs 60 s: comparación NO controlada"),
       o("fair","Repetir con condiciones equivalentes","Mismos registros, filtros, máquina y política de caché.","// Igual volumen y entorno; varias corridas registradas")],"fair"),
    f("metrics","02 · Evidencia de diagnóstico","La recarga, el modelo y un gráfico muestran síntomas distintos.",
      [o("size","Revisar solo tamaño del QVF","No permite distinguir dónde ocurre el problema.","// Un único indicador: megabytes"),
       o("separate","Medir recarga, memoria y latencia","Cada síntoma tiene línea base y criterio propio.","// Recarga por etapa | RAM/cardinalidad | objeto con mismos filtros")],"separate"),
    f("qvd","03 · Optimizar extracción","El archivo ya está en QVD. ¿Qué camino evalúas primero?",
      [o("compute","Calcular Upper() durante la lectura","Puede perder la ruta optimizada.","LOAD Id, Upper(Descripcion) as Descripcion\nFROM [lib://QVD/Datos.qvd] (qvd);"),
       o("prepared","Leer QVD ya transformado","Evaluar el log para comprobar si se optimiza.","LOAD Id, Descripcion\nFROM [lib://QVD/Datos.qvd] (qvd);")],"prepared")
   ],
   tests:[["Benchmark comparable","baseline","fair","No se atribuye mejora a volúmenes distintos.","Las comparaciones siguen sesgadas por el volumen."],
          ["Causas medidas por separado","metrics","separate","Recarga, memoria y objeto tienen métricas propias.","Una sola cifra de archivo no explica los tres síntomas."],
          ["Carga QVD eficiente","qvd","prepared","Se minimizan transformaciones y se comprueba el modo de lectura en logs.","La transformación por fila dificulta una lectura optimizada."]]
  },
  {label:"ESTÁNDARES Y GOBIERNO",title:"Prepara una publicación con evidencias",issue:"Dos hojas muestran distinta Venta Neta; los cambios carecen de propietario y un usuario consulta datos de otra región.",task:"Certifica la métrica, organiza la entrega y valida la reducción por perfil antes de publicar.",target:"Tres pruebas: KPI único, versión auditable y permisos comprobados.",baseline:"// Hoja A: Sum(Venta)\n// Hoja B: Sum(Venta)-Sum(Descuento)\n// Filtro visual de Región no equivale a seguridad",
   fields:[
    f("metric","01 · Única definición","Dos hojas muestran conceptos diferentes llamados Venta Neta.",
      [o("copy","Conservar expresiones independientes","La discrepancia persiste entre vistas.","// Hoja A ≠ Hoja B"),
       o("master","Certificar medida maestra","Misma regla aprobada y reutilizada.","// Medida maestra: Sum(Venta)-Sum(Descuento)-Sum(Devolucion)")],"master"),
    f("govern","02 · Control de cambios","Se solicita modificar la regla y publicar al día siguiente.",
      [o("informal","Cambiar script sin pruebas ni versión","La causa de un cambio no se puede auditar.","// Publicación directa sin evidencia"),
       o("tested","Responsable, versión y conciliación","Registrar aprobación, pruebas y reversión.","// Change: owner + PR + QA + conciliación + rollback")],"tested"),
    f("access","03 · Reducción efectiva","El usuario Norte accede a facturas de Costa.",
      [o("hide","Ocultar el filtro Costa","Los datos podrían seguir accesibles por otras rutas.","// Ocultar filtro ≠ seguridad"),
       o("section","Section Access y prueba por perfil","Diseñar reducción autorizada y validar sesión real.","SECTION ACCESS;\nLOAD ACCESS, USERID, REGION RESIDENT Seguridad;\nSECTION APPLICATION;")],"section")
   ],
   tests:[["Definición certificada","metric","master","Todas las hojas reutilizan una fórmula aprobada.","Persisten versiones distintas del indicador."],
          ["Cambios auditables","govern","tested","Existe responsable, registro, prueba y mecanismo de reversión.","No hay evidencia suficiente para aprobar el cambio."],
          ["Seguridad efectiva","access","section","El perfil Norte solo observa los datos autorizados.","Ocultar controles no evita acceso indebido."]]
  },
  {label:"VISUALIZACIÓN Y UX",title:"Convierte el dashboard en una decisión concreta",issue:"Doce indicadores compiten; los filtros no se entienden y el usuario tarda en localizar la región con peor presupuesto.",task:"Prioriza métricas, configura comparación regional y conserva el efecto de las selecciones del usuario.",target:"Tres pruebas: jerarquía, detección rápida y medidas sensibles a filtros.",baseline:"// 12 tarjetas de Ventas, Facturación, Meta...\n// Gráfico sin orden ni fecha de referencia\nSum({1} VentaNeta) // ignora selecciones",
   fields:[
    f("priority","01 · Jerarquía de lectura","El usuario dispone de menos de un minuto para entender el desempeño.",
      [o("clutter","Mantener 12 KPIs con igual peso","No hay pregunta ni prioridad visual.","// 12 medidas sin jerarquía"),
       o("focus","Ventas, presupuesto y cumplimiento","Primero contexto; luego comparar y profundizar.","// KPIs: Ventas | Presupuesto | Cumplimiento")],"focus"),
    f("comparison","02 · Comparación entre regiones","La región peor posicionada debe reconocerse sin instrucciones.",
      [o("pie","Torta y cuatro indicadores aislados","Dificulta identificar diferencias sutiles.","// Torta: porcentajes sin orden"),
       o("bars","Barras ordenadas por cumplimiento","Se destaca claramente el valor más bajo.","// Dimensión Región; medida Ventas/Presupuesto; orden ascendente")],"bars"),
    f("selection","03 · Contexto asociativo","Al filtrar familia de producto, el KPI debe responder al filtro.",
      [o("ignore","Usar siempre el conjunto completo","El KPI no refleja las selecciones del usuario.","Sum({1} VentaNeta)"),
       o("respect","Conservar selecciones actuales","La cifra cambia con la familia y el período.","Sum({$} VentaNeta)")],"respect")
   ],
   tests:[["Pregunta prioritaria visible","priority","focus","El usuario entiende ventas, meta y su cumplimiento en segundos.","La vista sigue saturada de métricas sin jerarquía."],
          ["Desviación comparable","comparison","bars","Se identifica primero la región de menor cumplimiento.","La representación dificulta contrastar regiones."],
          ["Selecciones consistentes","selection","respect","Los KPI responden a los filtros activos.","La expresión ignora filtros que el usuario espera aplicar."]]
  }
 ];
 const CONFIG=[[{"kind":"script","rules":[{"label":"Extracción SQL explícita","pattern":"\\bSQL\\s+SELECT\\s+(?!\\*)FacturaID\\b","negative":false,"count":1},{"label":"Guardado de QVD","pattern":"\\bSTORE\\b[\\s\\S]*?\\bINTO\\b[\\s\\S]*?\\.qvd\\]\\s*\\(\\s*qvd\\s*\\)","negative":false,"count":1},{"label":"Sin SELECT *","pattern":"\\bSELECT\\s+\\*","negative":true,"count":1}]},{"kind":"script","rules":[{"label":"Carga RESIDENT","pattern":"\\bRESIDENT\\s+\\w+","negative":false,"count":1},{"label":"Descuento y devolución incluidos","pattern":"\\bVentaBruta\\s*-\\s*Descuento\\s*-\\s*Devolucion\\s+AS\\s+VentaNeta","negative":false,"count":1},{"label":"Columna VentaNeta","pattern":"\\bAS\\s+VentaNeta","negative":false,"count":1}]},{"kind":"plan","starter":"EXTRAER: ERP -> QVD\nCONSUMIR: aplicaciones en paralelo","hint":"Define la cadena EXTRAER -> VALIDAR -> PUBLICAR QVD -> CONSUMIR. La orquestación se configura fuera del LOAD.","rules":[{"label":"Extracción controlada","pattern":"\\bEXTRAER\\b","negative":false,"count":1},{"label":"Validar antes de publicar","pattern":"\\bVALIDAR\\b[\\s\\S]*?\\bPUBLICAR\\b","negative":false,"count":1},{"label":"Consumo dependiente","pattern":"\\bPUBLICAR\\b[\\s\\S]*?\\bCONSUMIR\\b","negative":false,"count":1}]}],[{"kind":"script","starter":"LEFT JOIN (FactVentas)\nLOAD Producto, Mes, Presupuesto RESIDENT FactPresupuesto;","hint":"Conserva FactVentas y FactPresupuesto como tablas independientes; usa clave de grano común ProductoMes.","rules":[{"label":"Dos tablas de hechos","pattern":"\\bFactVentas\\s*:\\s*LOAD[\\s\\S]*?\\bFactPresupuesto\\s*:\\s*LOAD","negative":false,"count":1},{"label":"Clave compartida","pattern":"\\bProductoMes\\b|\\bKeyCMP\\b","negative":false,"count":1},{"label":"Sin JOIN físico","pattern":"\\bJOIN\\s*\\(","negative":true,"count":1}]},{"kind":"script","hint":"Deriva Hash128(Producto,Mes) AS %ProductoMes tanto en FactVentas como en FactPresupuesto.","rules":[{"label":"Hash128 para clave","pattern":"\\bHash128\\s*\\(\\s*Producto\\s*,\\s*Mes\\s*\\)\\s+AS\\s+%ProductoMes","negative":false,"count":2}]},{"kind":"expression","rules":[{"label":"Control del denominador","pattern":"\\bIf\\s*\\(\\s*Sum\\s*\\(\\s*Presupuesto\\s*\\)\\s*=\\s*0","negative":false,"count":1},{"label":"Sin meta devuelve Null","pattern":"\\bNull\\s*\\(\\s*\\)","negative":false,"count":1},{"label":"División ventas/presupuesto","pattern":"\\bSum\\s*\\(\\s*Venta\\s*\\)\\s*\\/\\s*Sum\\s*\\(\\s*Presupuesto\\s*\\)","negative":false,"count":1}]}],[{"kind":"script","starter":"CONCATENATE (Hist)\nLOAD FacturaID, Version, Importe RESIDENT Novedades;","hint":"Calcula Max(Version) AS Version GROUP BY FacturaID y vuelve a unir con el detalle del delta.","rules":[{"label":"Mayor versión por factura","pattern":"\\bMax\\s*\\(\\s*Version\\s*\\)\\s+AS\\s+Version","negative":false,"count":1},{"label":"Agrupar por clave","pattern":"\\bGROUP\\s+BY\\s+FacturaID","negative":false,"count":1},{"label":"Recuperar registro completo","pattern":"\\bJOIN\\b","negative":false,"count":1}]},{"kind":"script","starter":"VentasVigentes:\nLOAD FacturaID, Importe RESIDENT Hist;","hint":"Crea un MAPPING LOAD de IDs cambiados y filtra Hist con WHERE ApplyMap('MapCambios',FacturaID,0)=0.","rules":[{"label":"Mapa de facturas cambiadas","pattern":"\\bMAPPING\\s+LOAD\\s+FacturaID","negative":false,"count":1},{"label":"Filtrar por ApplyMap","pattern":"\\bWHERE\\s+ApplyMap\\s*\\(","negative":false,"count":1},{"label":"Sin versiones antiguas","pattern":"\\bApplyMap\\s*\\([\\s\\S]*?\\)\\s*=\\s*0","negative":false,"count":1}]},{"kind":"script","starter":"CONCATENATE (VentasVigentes)\nLOAD FacturaID, Importe RESIDENT Novedades;","hint":"Filtra Estado='ACTIVA', aplica control Count(DISTINCT FacturaID) y STORE después de validar.","rules":[{"label":"Excluir anuladas","pattern":"\\bWHERE\\s+Estado\\s*=\\s*['\"]ACTIVA['\"]","negative":false,"count":1},{"label":"Control de claves","pattern":"\\bCount\\s*\\(\\s*DISTINCT\\s+FacturaID\\s*\\)","negative":false,"count":1},{"label":"Publicación QVD","pattern":"\\bSTORE\\s+VentasVigentes\\s+INTO[\\s\\S]*?\\.qvd\\]\\s*\\(\\s*qvd\\s*\\)","negative":false,"count":1}]}],[{"kind":"plan","starter":"Dataset: A=1M, B=600k\nRepeticiones: 1","hint":"Documenta Mismo QVD, Repeticiones: 5, Mediana y mismas selecciones. No compares volúmenes distintos.","rules":[{"label":"Mismo QVD","pattern":"\\bmismo\\s+QVD","negative":false,"count":1},{"label":"Mínimo cinco repeticiones","pattern":"\\bRepeticiones\\s*:\\s*[5-9]\\b","negative":false,"count":1},{"label":"Mediana","pattern":"\\bmediana","negative":false,"count":1}]},{"kind":"plan","starter":"Métricas: tamaño QVF","hint":"Separa recarga, memoria y latencia de objetos. Acompaña cada una de un contexto comparable.","rules":[{"label":"Tiempo de recarga","pattern":"\\brecarga","negative":false,"count":1},{"label":"Memoria","pattern":"\\bmemoria","negative":false,"count":1},{"label":"Latencia de objetos","pattern":"\\blatencia","negative":false,"count":1}]},{"kind":"script","starter":"LOAD Date(Floor(FechaHora)) AS Fecha\nFROM [lib://QVD/Ventas.qvd] (qvd);","hint":"Lee campos QVD sin cálculos y transforma después en un RESIDENT si el resultado total lo justifica.","rules":[{"label":"Lectura simple desde QVD","pattern":"\\bLOAD\\b[\\s\\S]*\\bFROM\\s+\\[[^\\]]+\\.qvd\\]\\s*\\(\\s*qvd\\s*\\)","negative":false,"count":1},{"label":"Sin Date(Floor()) en esta fase","pattern":"\\bDate\\s*\\(\\s*Floor\\s*\\(","negative":true,"count":1}]}],[{"kind":"script","starter":"FactVentas:\nLOAD FacturaID, ImporteBruto AS VentaNeta FROM [lib://QVD/Ventas.qvd] (qvd);","hint":"Centraliza ImporteBruto-Descuento-Devolucion AS VentaNeta y documenta sus supuestos.","rules":[{"label":"Regla completa","pattern":"\\bImporteBruto\\s*-\\s*Descuento\\s*-\\s*Devolucion\\s+AS\\s+VentaNeta","negative":false,"count":1},{"label":"FactVentas","pattern":"\\bFactVentas\\s*:\\s*LOAD","negative":false,"count":1}]},{"kind":"plan","starter":"TRACE Recarga OK -> publicar","hint":"Documenta Responsable, Versión, Conciliación y Aprobación antes de publicar.","rules":[{"label":"Responsable de la regla","pattern":"\\bresponsable","negative":false,"count":1},{"label":"Versión","pattern":"\\bversi[oó]n","negative":false,"count":1},{"label":"Conciliación","pattern":"\\bconciliaci[oó]n","negative":false,"count":1},{"label":"Aprobación","pattern":"\\baprobaci[oó]n","negative":false,"count":1}]},{"kind":"script","starter":"// Ocultar el filtro Región","hint":"Diseña un ejemplo de SECTION ACCESS con ACCESS, USER.EMAIL, REDUCTION y SECTION APPLICATION para Qlik Cloud. Probar por usuario.","rules":[{"label":"Section Access","pattern":"\\bSECTION\\s+ACCESS\\s*;","negative":false,"count":1},{"label":"Usuario cloud","pattern":"\\bUSER\\.EMAIL\\b","negative":false,"count":1},{"label":"Campo de reducción","pattern":"\\bREDUCTION\\b","negative":false,"count":1},{"label":"Section Application","pattern":"\\bSECTION\\s+APPLICATION\\s*;","negative":false,"count":1}]}],[{"kind":"plan","starter":"KPIs: 12 tarjetas con igual prioridad","hint":"Propón tres KPIs: Ventas, Presupuesto y Cumplimiento, con periodo visible y desglose.","rules":[{"label":"Ventas","pattern":"\\bVentas","negative":false,"count":1},{"label":"Presupuesto","pattern":"\\bPresupuesto","negative":false,"count":1},{"label":"Cumplimiento","pattern":"\\bCumplimiento","negative":false,"count":1},{"label":"Periodo","pattern":"\\bperiodo|\\bper[ií]odo","negative":false,"count":1}]},{"kind":"plan","starter":"Gráfico: torta\nDimensión: región","hint":"Usa gráfico de barras, medida Cumplimiento y orden ascendente.","rules":[{"label":"Barras","pattern":"\\bbarras","negative":false,"count":1},{"label":"Cumplimiento","pattern":"\\bCumplimiento","negative":false,"count":1},{"label":"Orden ascendente","pattern":"\\bascendente","negative":false,"count":1}]},{"kind":"expression","starter":"=Sum({1} VentaNeta)","hint":"Usa =Sum({$} VentaNeta) para respetar selecciones actuales; añade título con GetFieldSelections(CentroID).","rules":[{"label":"Respeta estado actual","pattern":"\\bSum\\s*\\(\\s*\\{\\s*\\$\\s*\\}\\s*VentaNeta\\s*\\)","negative":false,"count":1},{"label":"Contexto Centro","pattern":"\\bGetFieldSelections\\s*\\(\\s*CentroID","negative":false,"count":1},{"label":"Evitar conjunto total {1}","pattern":"\\{\\s*1\\s*\\}","negative":true,"count":1}]}]];

 const config=CONFIG;
 const keyV16="colanta-workshop-v16-"+String(window.ColantaCurrentUser?.username||"usuario").toUpperCase().replace(/[^A-Z0-9_.-]/g,"");
 const drafts=labs.map((m,i)=>({texts:Object.fromEntries(m.fields.map((f,j)=>[f.id,config[i][j].starter||f.options.find(o=>o.id!==f.correct)?.code||""])),reviewed:{},hints:{},ran:false}));
 try{const old=JSON.parse(localStorage.getItem(keyV16)||"null");
 if(Array.isArray(old)&&old.length===6)old.forEach((v,i)=>{if(!v||typeof v!=="object")return;
  labs[i].fields.forEach(f=>{if(typeof v.texts?.[f.id]==="string"&&v.texts[f.id].length<14001)drafts[i].texts[f.id]=v.texts[f.id];
   if(v.reviewed?.[f.id]===drafts[i].texts[f.id])drafts[i].reviewed[f.id]=v.reviewed[f.id];
   if(v.hints?.[f.id])drafts[i].hints[f.id]=true;});
  drafts[i].ran=!!v.ran;
 });}catch(_){}
 const persistV16=()=>{try{localStorage.setItem(keyV16,JSON.stringify(drafts))}catch(_){}};
 function inspect(i,j){
  const field=labs[i].fields[j],c=config[i][j];
  const text=String(drafts[i].texts[field.id]||"").split("\n").filter(s=>!/^\s*\/\//.test(s)).join("\n");
  const checks=c.rules.map(q=>{
   const matches=text.match(new RegExp(q.pattern,"gi"))||[];
   return {label:q.label,passed:q.negative?matches.length===0:matches.length>=(q.count||1)};
  });
  return {checks,passed:checks.every(x=>x.passed)&&text.trim().length>15};
 }
 function spec(i){const l=labs[i];return {label:l.label,title:l.title,issue:l.issue,task:"Edita tres fragmentos de Qlik Script, expresiones o configuración, consulta las pistas y ejecuta el diagnóstico técnico. Aquí se construye una solución: no hay preguntas de opción múltiple.",target:"Tres entregables revisados estructuralmente. La calificación individual corresponde al examen posterior.",steps:3};}
 function progress(i){i=Number(i);if(!labs[i])return {done:0,total:3};
  return {done:labs[i].fields.filter((f,j)=>drafts[i].reviewed[f.id]===drafts[i].texts[f.id]&&inspect(i,j).passed).length,total:3};}
 function isVerified(i){return progress(i).done===3;}
 function render(i){
  i=Number(i);if(!labs[i])return "<p>Laboratorio no disponible.</p>";
  const m=labs[i],d=drafts[i],p=progress(i);
  const cards=m.fields.map((f,j)=>{
   const c=config[i][j],tested=d.reviewed[f.id]===d.texts[f.id],result=tested?inspect(i,j):null;
   const diagnostics=result?'<div class="q16-diagnostics"><strong>'+(result.passed?"Comprobaciones estructurales superadas":"Revisa estos criterios")+'</strong><ul>'+result.checks.map(k=>'<li class="'+(k.passed?"ok":"bad")+'"><b>'+(k.passed?"✓":"!")+'</b>'+esc(k.label)+'</li>').join("")+'</ul></div>':"";
   return '<article class="q16-task"><header><span>'+String(j+1).padStart(2,"0")+'</span><div><small>'+(c.kind==="expression"?"EXPRESIÓN DE OBJETO":c.kind==="plan"?"PLAN / CONFIGURACIÓN":"QLIK SCRIPT")+'</small><h3>'+esc(f.title.replace(/^\d+\s*·\s*/,""))+'</h3><p>'+esc(f.goal)+'</p></div><b>'+(result?(result.passed?"REVISADO":"CORREGIR"):"PENDIENTE")+'</b></header>'+
    '<div class="q16-codebar"><span>EDITA TU SOLUCIÓN</span><button type="button" data-q16-hint="'+esc(f.id)+'" data-q16-module="'+i+'">'+(d.hints[f.id]?"Ocultar pista":"Ver pista")+'</button></div>'+
    (d.hints[f.id]?'<p class="q16-hint">'+esc(c.hint||f.options.find(o=>o.id===f.correct)?.code||"Revisa el fundamento.")+'</p>':"")+
    '<textarea class="q16-editor" data-q16-code="'+esc(f.id)+'" data-q16-module="'+i+'" aria-label="Solución: '+esc(f.title)+'" rows="'+(c.kind==="expression"?5:c.kind==="plan"?7:12)+'" maxlength="14000" spellcheck="false">'+esc(d.texts[f.id])+'</textarea>'+diagnostics+'</article>';
  }).join("");
  return '<div class="q16-workbench"><div class="q16-main"><div class="q16-intro"><span>TALLER DE IMPLEMENTACIÓN · NO ES UN EXAMEN</span><h3>Desarrolla y corrige la solución</h3><p>Escribe en el editor los tres fragmentos del caso. Utiliza las pistas cuando sean necesarias y ejecuta el diagnóstico. No hay respuestas A/B ni una nota numérica en esta actividad.</p></div>'+
  '<details class="q16-baseline"><summary>Consultar problema original</summary><pre><code>'+esc(m.baseline)+'</code></pre></details>'+
  cards+'</div><aside class="q16-aside"><div class="q16-summary"><span>OBJETIVO TÉCNICO</span><h3>'+esc(m.title)+'</h3><p>'+esc(m.target)+'</p></div>'+
  '<div class="q16-validation"><span>REVISIÓN DEL TALLER</span><h3>'+p.done+'/3 fragmentos revisados</h3><p>Se analizan patrones de texto del script o configuración. <strong>No se ejecuta el motor Qlik.</strong></p><div class="q16-meter"><i style="width:'+(p.done/3*100)+'%"></i></div><button type="button" data-q16-run="'+i+'">Ejecutar diagnóstico técnico</button><p class="q16-message" role="status">'+(isVerified(i)?"Los tres fragmentos cumplen los criterios estructurales. Puedes continuar al examen.":d.ran?"Consulta los criterios marcados en cada editor y vuelve a probar.":"Modifica los fragmentos y ejecuta el diagnóstico cuando estés listo.")+'</p></div>'+
  '<div class="q16-contrast"><strong>DESPUÉS: VERIFICAR</strong><p>Es un examen independiente de 10 preguntas sobre todo el módulo. Se califica sobre 100 y guarda los intentos en Neon. Aquí implementas, allí demuestras conocimientos.</p></div></aside></div>';
 }
 document.addEventListener("input",ev=>{
  const t=ev.target.closest?.("[data-q16-code]");if(!t)return;
  const i=Number(t.dataset.q16Module),id=t.dataset.q16Code;
  if(!labs[i]?.fields.some(f=>f.id===id))return;
  drafts[i].texts[id]=t.value;delete drafts[i].reviewed[id];persistV16();
  const box=t.closest(".q16-task");box?.querySelector(".q16-diagnostics")?.remove();
  const label=box?.querySelector("header > b");if(label)label.textContent="PENDIENTE";
  const board=t.closest(".q16-workbench"),v=board?.querySelector(".q16-validation h3");
  if(v)v.textContent=progress(i).done+"/3 fragmentos revisados";
  const bar=board?.querySelector(".q16-meter i");if(bar)bar.style.width=progress(i).done/3*100+"%";
  const msg=board?.querySelector(".q16-message");if(msg)msg.textContent="Hay modificaciones sin revisar. Ejecuta de nuevo el diagnóstico.";
 });
 document.addEventListener("click",ev=>{
  const hint=ev.target.closest?.("[data-q16-hint]");
  if(hint){const i=Number(hint.dataset.q16Module),id=hint.dataset.q16Hint;
   if(!labs[i]?.fields.some(f=>f.id===id))return;
   drafts[i].hints[id]=!drafts[i].hints[id];persistV16();window.COLANTA_RENDER?.();return;}
  const run=ev.target.closest?.("[data-q16-run]");
  if(run){const i=Number(run.dataset.q16Run);if(!labs[i])return;
   for(const f of labs[i].fields)drafts[i].reviewed[f.id]=drafts[i].texts[f.id];
   drafts[i].ran=true;persistV16();window.COLANTA_RENDER?.();}
 });
 window.ColantaLabV16={spec,render,progress,isVerified};
})();