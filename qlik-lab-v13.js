/* Qlik Studio · Colanta · Laboratorios de decisiones y pruebas técnicas v13.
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
 const state=labs.map(()=>({picks:{},checked:false}));
 function key(){return "colanta-lab-v13-"+String(window.ColantaCurrentUser?.username||"usuario").replace(/[^A-Za-z0-9_.-]/g,"");}
 try{const stored=JSON.parse(localStorage.getItem(key())||"null");if(Array.isArray(stored)&&stored.length===6)stored.forEach((x,i)=>{if(x&&x.picks&&typeof x.picks==="object")state[i]={picks:x.picks,checked:!!x.checked};});}catch(e){}
 const save=()=>{try{localStorage.setItem(key(),JSON.stringify(state));}catch(e){}};
 function spec(i){const l=labs[i];return {label:l.label,title:l.title,issue:l.issue,task:l.task,target:l.target,steps:3};}
 function checkResults(i){return labs[i].tests.map(([name,field,expected,good,bad])=>({name,passed:state[i].picks[field]===expected,good,bad}));}
 function passed(i){return !!state[i].checked&&checkResults(i).every(x=>x.passed);}
 function progress(i){return {done:state[i].checked?checkResults(i).filter(x=>x.passed).length:0,total:3};}
 function count(i){return labs[i].fields.filter(x=>state[i].picks[x.id]!==undefined).length;}
 function money(n){return "$"+new Intl.NumberFormat("es-CO",{maximumFractionDigits:0}).format(n);}
 function preview(i){
  const p=state[i].picks;
  const pair=(key,label,value)=>'<div class="q13-lab-metric"><small>'+esc(label)+'</small><strong>'+esc(value)+'</strong></div>';
  if(i===0)return pair("reads","Consultas al ERP / ciclo",p.source==="shared"?"1":"3")+
    pair("rules","Definiciones de Venta Neta",p.rule==="central"?"1 certificada":"3 independientes")+
    pair("ready","Dependencias",p.schedule==="dependent"?"Controladas":"Sin verificar");
  if(i===1){const b=p.relation==="facts"?6500000:10500000;return pair("budget","Presupuesto visible",money(b))+
    pair("ratio","Cumplimiento (ventas $5 M)",(5000000/b*100).toFixed(2).replace(".",",")+" %")+
    pair("grain","Clave empleada",p.key==="grain"?"Producto · mes":"Factura / sin definir");}
  if(i===2){const f001=p.delete==="exclude"?0:220000;
    const f002=p.update==="replace"?125000:245000;
    const f003=p.duplicate==="unique"?90000:180000;
    return pair("current","Total vigente simulado",money(f001+f002+f003))+
     pair("rows","Registros computados",(f001?1:0)+(p.update==="replace"?1:2)+(p.duplicate==="unique"?1:2))+
     pair("repeat","Reprocesar F003",p.duplicate==="unique"?"No duplica":"Duplica $90.000");}
  if(i===3)return pair("fair","Comparabilidad",p.baseline==="fair"?"Controlada":"Inválida")+
    pair("diag","Dimensiones monitoreadas",p.metrics==="separate"?"3 tipos":"1 tamaño")+
    pair("load","Carga QVD",p.qvd==="prepared"?"Sin transformación en línea":"Requiere revisar optimización");
  if(i===4)return pair("master","Ventas Netas",p.metric==="master"?"1 definición":"2 divergentes")+
    pair("release","Publicación",p.govern==="tested"?"Con aprobación":"Sin trazabilidad")+
    pair("rbac","Reducción regional",p.access==="section"?"Por perfil":"Solo presentación");
  return pair("kpis","Indicadores protagonistas",p.priority==="focus"?"3 priorizados":"12 sin orden")+
    pair("region","Menor cumplimiento",p.comparison==="bars"?"Occidente · visible":"Difícil de identificar")+
    pair("selection","Filtrado",p.selection==="respect"?"Se refleja":"No se refleja");
 }
 function render(i){
  i=Math.max(0,Math.min(5,Number(i)||0));
  const l=labs[i],p=state[i].picks,ready=count(i)===3,checked=state[i].checked,valid=passed(i);
  const fields=l.fields.map((field,j)=>{
    const options=field.options.map(opt=>'<button type="button" class="q13-lab-option '+(p[field.id]===opt.id?'is-selected':'')+'" data-lab-action="choose" data-lab-module="'+i+'" data-lab-field="'+esc(field.id)+'" data-lab-option="'+esc(opt.id)+'" aria-pressed="'+(p[field.id]===opt.id)+'"><span class="q13-lab-radio">'+(p[field.id]===opt.id?'✓':'')+'</span><span><strong>'+esc(opt.label)+'</strong><small>'+esc(opt.desc)+'</small>'+(opt.code?'<code>'+esc(opt.code)+'</code>':'')+'</span></button>').join("");
    return '<section class="q13-lab-task"><div class="q13-lab-task-heading"><span>'+String(j+1).padStart(2,"0")+'</span><div><h4>'+esc(field.title)+'</h4><p>'+esc(field.goal)+'</p></div><b>'+(p[field.id]?'CONFIGURADO':'PENDIENTE')+'</b></div><div class="q13-lab-options">'+options+'</div></section>';
  }).join("");
  const checks=checkResults(i);
  const feedback=checked?'<div class="q13-lab-tests" aria-live="polite"><h4>'+(valid?'3/3 pruebas superadas':'Pruebas de aceptación: '+checks.filter(x=>x.passed).length+'/3')+'</h4>'+checks.map(x=>'<div class="'+(x.passed?'is-pass':'is-fail')+'"><span>'+(x.passed?'✓':'!')+'</span><div><strong>'+esc(x.name)+'</strong><p>'+esc(x.passed?x.good:x.bad)+'</p></div></div>').join("")+'</div>':'<p class="q13-lab-await">Las pruebas todavía no se han ejecutado. Configura las tres decisiones para comprobar la solución.</p>';
  return '<div class="q13-lab"><div class="q13-lab-left">'+
  '<div class="q13-lab-bad"><span>INCIDENTE INICIAL · QLIK SCRIPT</span><pre><code>'+esc(l.baseline)+'</code></pre><p>Este fragmento ilustra el defecto de partida; identifica los cambios necesarios en las decisiones siguientes.</p></div>'+
  '<div class="q13-lab-steps">'+fields+'</div></div>'+
  '<aside class="q13-lab-right"><div class="q13-lab-preview"><span>SIMULADOR DE CONSECUENCIAS</span><h3>Así queda tu configuración</h3><p>Los resultados responden a las alternativas seleccionadas sobre datos sintéticos del caso; no son mediciones reales de Qlik Engine.</p><div class="q13-lab-metrics">'+preview(i)+'</div></div>'+
  '<div class="q13-lab-run"><span>PRUEBAS DE ACEPTACIÓN</span><p>Cada prueba comprueba una condición distinta. Solo puedes avanzar si superas las tres.</p><div class="q13-lab-run-progress"><i style="width:'+(count(i)/3*100)+'%"></i></div><small>'+count(i)+' / 3 decisiones configuradas</small><button type="button" data-lab-action="run" data-lab-module="'+i+'" '+(!ready?'disabled':'')+'>'+(checked?'Volver a ejecutar pruebas':'Ejecutar pruebas de aceptación')+'</button>'+feedback+'</div></aside></div>';
 }
 document.addEventListener("click",event=>{
   const hit=event.target.closest?.("[data-lab-action]");if(!hit)return;
   const i=Number(hit.dataset.labModule);
   if(!Number.isInteger(i)||i<0||i>=labs.length)return;
   const action=hit.dataset.labAction;
   if(action==="choose"){
     const field=labs[i].fields.find(x=>x.id===hit.dataset.labField);
     if(!field||!field.options.some(o=>o.id===hit.dataset.labOption))return;
     state[i].picks[field.id]=hit.dataset.labOption;
     state[i].checked=false;save();window.COLANTA_RENDER?.();return;
   }
   if(action==="run"&&count(i)===3){
     state[i].checked=true;save();window.COLANTA_RENDER?.();
   }
 });
 window.ColantaLabV13={spec,render,progress,isVerified:passed};
})();
