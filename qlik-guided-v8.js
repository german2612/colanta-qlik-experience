(function guidedStudio(){
"use strict";
const course=window.QLIK_LEARNING;
if(!course?.modules||course.modules.length!==6){document.body.textContent="No fue posible cargar el contenido de las prácticas.";return;}
const names=["Arquitectura","Modelo asociativo","Scripts de carga","Rendimiento","Estándares","Visualización"];
const icons=["database","network","terminal","gauge","shield","chart"];
const caseInfo=[
{head:"Tres aplicaciones consultan el mismo ERP",short:"La misma información, tres resultados",intro:"Ventas, margen y distribución extraen productos y facturas por separado. Cada equipo transforma los datos con reglas distintas. ¿Cómo evitarlo sin perder trazabilidad?",decision:"Centralizar la extracción y publicar conjuntos QVD reutilizables, con responsables y validaciones.",risk:"Extracciones repetidas, reglas divergentes y dificultad para rastrear el origen de una cifra.",success:"Extracción reutilizable, transformación controlada y aplicaciones desacopladas.",core:0},
{head:"El presupuesto creció sin vender más",short:"Una relación alteró el cumplimiento",intro:"Las ventas suman $5.000.000. El presupuesto aprobado es $6.500.000, pero el dashboard muestra $10.500.000. El problema está en cómo se combinan hechos de distinta granularidad.",decision:"Conservar hechos por su granularidad y construir asociaciones intencionales, sin replicar el presupuesto por factura.",risk:"El JOIN replica importes del presupuesto cuando existen varias facturas del mismo producto.",success:"Ventas $5.000.000, presupuesto $6.500.000 y cumplimiento 76,92 %.",core:4},
{head:"La recarga terminó, pero los datos siguen mal",short:"Una carga incremental incompleta",intro:"Una factura fue anulada, otra corrigió su importe y llegó una nueva. El proceso agregó filas sin reconciliar los cambios: el total dejó de representar los registros vigentes.",decision:"Controlar inserciones, actualizaciones, anulaciones y conciliación; instrumentar el proceso con evidencias.",risk:"Un INSERT sin control conserva registros anulados y versiones anteriores.",success:"Dos facturas vigentes: F002 $125.000 y F003 $90.000. Total $215.000.",core:0},
{head:"La aplicación es lenta. Pero, ¿en dónde?",short:"Tres síntomas, tres mediciones",intro:"La recarga tarda, la memoria sube y un gráfico responde lentamente. Reducir campos sin medir la causa puede mejorar un síntoma y no otro.",decision:"Establecer medidas separadas y una línea base comparable para recarga, memoria y objetos.",risk:"Confundir tamaño de archivo, memoria y latencia genera conclusiones sin evidencia.",success:"Diagnóstico medible y comparable; sin atribuir mejoras que no se han medido.",core:0},
{head:"Dos desarrolladores, dos ventas netas",short:"Falta una definición certificada",intro:"Una hoja usa venta bruta y otra descuenta ajustes. Ambas se llaman «Ventas netas». Nadie sabe cuál cifra representa la regla comercial vigente.",decision:"Certificar las métricas, asignar propietarios, controlar cambios y probar resultados y permisos.",risk:"KPIs inconsistentes y publicaciones imposibles de auditar o mantener.",success:"Métrica maestra, responsable, controles de calidad y evidencias de publicación.",core:1},
{head:"El dashboard muestra todo menos la respuesta",short:"Datos abundantes, decisiones difíciles",intro:"Doce objetos compiten por atención. El usuario no conoce el período, pierde el contexto de los filtros y no identifica qué región incumple su meta.",decision:"Priorizar contexto, comparación y detalle; permitir encontrar una desviación sin instrucciones.",risk:"Gráficos redundantes, escalas confusas y selecciones cuyo contexto no es visible.",success:"Un tablero claro: contexto visible, desviaciones comparables y detalle para actuar.",core:0}
];
const stopLabels=["Detectar","Comprender","Intervenir","Verificar"];
const money=n=>"$"+new Intl.NumberFormat("es-CO",{maximumFractionDigits:0}).format(n);
const shortMoney=n=>"$"+(n/1e6).toFixed(1).replace(".",",")+" M";
const percent=n=>(n*100).toFixed(1).replace(".",",")+" %";
const escapeHtml=v=>String(v??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const btn=(act,text,val="",cl="")=>`<button type="button" data-a="${act}" data-v="${escapeHtml(val)}" class="${cl}">${text}</button>`;
const surfaces=["Norte","Antioquia","Occidente","Costa"];
const groups=["Leches","Quesos","Yogures","Fermentados"];
const products=[["Leche entera",0],["Queso campesino",1],["Yogur natural",2],["Kumis",3],["Leche deslactosada",0],["Queso doble crema",1],["Yogur griego",2],["Bebida fermentada",3]];
const sales=[];
for(let region=0;region<4;region++)for(let month=1;month<=6;month++)for(let p=0;p<8;p++){
 const value=1250000+(region*191000)+(p*71000)+(month*97000)+((region+p+month)%5)*13000;
 const budget=Math.round(value*(region===2?1.25:region===1?1.12:region===3?1.17:1.09));
 sales.push({region,month,product:p,family:products[p][1],value,budget});
}
const defaultState=()=>({
 home:true,unit:0,step:0,completed:[false,false,false,false,false,false],
 edits:{arch:"direct",model:"join",script:{replace:false,delete:false,validate:false},perf:{reload:false,memory:false,object:false},gov:{owner:false,metric:false,test:false,access:false},ux:"clutter",region:"Todos",family:"Todas"},
 library:false,selectedConcept:0,code:"before",error:"",journey:false
});
let state=defaultState();
try{
 const x=JSON.parse(localStorage.getItem("colanta-guided-v8")||"null");
 if(x&&Array.isArray(x.completed)&&x.completed.length===6&&x.edits){
   state={...state,...x,completed:x.completed.map(Boolean),
     edits:{...state.edits,...x.edits,script:{...state.edits.script,...x.edits.script},perf:{...state.edits.perf,...x.edits.perf},gov:{...state.edits.gov,...x.edits.gov}}};
   state.unit=Math.max(0,Math.min(5,+state.unit||0));
   state.step=Math.max(0,Math.min(3,+state.step||0));
 }
}catch(e){}
const store=()=>{try{localStorage.setItem("colanta-guided-v8",JSON.stringify(state));}catch(e){}};
const done=()=>state.completed.filter(Boolean).length;
const current=()=>caseInfo[state.unit];
const unit=()=>course.modules[state.unit];
const correct=()=>{
 switch(state.unit){
 case 0:return state.edits.arch==="qvd";
 case 1:return state.edits.model==="associate";
 case 2:return Object.values(state.edits.script).every(Boolean);
 case 3:return Object.values(state.edits.perf).every(Boolean);
 case 4:return Object.values(state.edits.gov).every(Boolean);
 case 5:return state.edits.ux==="guided"&&state.edits.region==="Occidente";
 default:return false;
 }
};
function icon(key,size=20){
 const p={
 database:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 2 16 2 16 0V5M4 12c0 3 16 3 16 0"/>',
 network:'<rect x="2" y="3" width="8" height="6" rx="1"/><rect x="14" y="15" width="8" height="6" rx="1"/><rect x="2" y="15" width="8" height="6" rx="1"/><path d="M6 9v6M6 12h12v3"/>',
 terminal:'<rect x="2" y="3" width="20" height="18" rx="2"/><path d="m6 8 4 4-4 4M12 16h5"/>',
 gauge:'<path d="M5 17a9 9 0 1 1 14 0M12 13l5-5M8 19h8"/>',
 shield:'<path d="M12 22s8-3.3 8-10V5l-8-3-8 3v7c0 6.7 8 10 8 10Z"/><path d="m9 12 2 2 4-5"/>',
 chart:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 16v-3m5 3V8m5 8v-5"/>',
 arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
 back:'<path d="M19 12H5m6 6-6-6 6-6"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 wrench:'<path d="M14 6a5 5 0 0 0 6 6l-9 9-7-7 9-9a5 5 0 0 0 6 6"/>',
 info:'<circle cx="12" cy="12" r="10"/><path d="M12 11v6M12 7h.01"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
 book:'<path d="M4 3h16v18H4a3 3 0 0 1 0-6h16M4 3v12"/>',
 file:'<path d="M5 3h10l4 4v14H5zM15 3v5h4M8 13h8m-8 4h6"/>',
 link:'<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2"/>',
 close:'<path d="m5 5 14 14M19 5 5 19"/>',
 layers:'<path d="m12 2 10 6-10 6L2 8l10-6Zm-10 11 10 6 10-6m-20 5 10 6 10-6"/>'
 };
 return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p[key]||p.info}</svg>`;
}
const root=`<div class="qs-app">
 <aside class="qs-side" aria-label="Recorrido de aprendizaje">
  <div class="qs-brand"><div class="qs-brand-logo"><img src="assets/colanta-logo.svg" alt="Colanta"></div><div><strong>Qlik Studio</strong><span>BUENAS PRÁCTICAS</span></div></div>
  <div class="qs-side-title">EL RECORRIDO</div>
  <nav class="qs-modules" id="qs-modules"></nav>
  <div class="qs-side-bottom"><div class="qs-side-progress" id="qs-side-progress"></div><div class="qs-side-meter"><i id="qs-side-meter"></i></div><p>Entorno educativo con datos ficticios. No ejecuta Qlik Engine.</p></div>
 </aside>
 <div class="qs-main">
  <header class="qs-top"><div class="qs-breadcrumb"><span>COLANTA</span><b>/</b><strong id="qs-breadcrumb">Visión general</strong></div><div class="qs-top-right"><span class="qs-mock-tag"><i></i> CASO SINTÉTICO</span><button type="button" class="qs-top-home" data-a="home">Vista general</button></div></header>
  <div id="qs-frame" class="qs-frame"></div>
 </div>
 </div>`;
document.body.innerHTML=root;
function sidebar(){
 const nav=document.getElementById("qs-modules");
 nav.innerHTML=names.map((n,i)=>`<button type="button" class="qs-nav ${!state.home&&state.unit===i?"is-active":""}" data-a="jump" data-v="${i}" ${!state.home&&state.unit===i?'aria-current="step"':""}><span class="qs-nav-index">${state.completed[i]?icon("check",16):String(i+1).padStart(2,"0")}</span><span class="qs-nav-label"><b>${n}</b><small>${state.completed[i]?"Mejora aplicada":i===state.unit&&!state.home?"En desarrollo":"Por explorar"}</small></span></button>`).join("");
 document.getElementById("qs-side-progress").innerHTML=`<span>EVOLUCIÓN DEL CASO</span><strong>${done()}/6</strong>`;
 document.getElementById("qs-side-meter").style.width=(done()/6*100)+"%";
 document.getElementById("qs-breadcrumb").textContent=state.home?"Visión general":state.journey?"Resultado":names[state.unit];
}
function metric(label,val,sub="",className=""){return `<div class="qs-metric ${className}"><small>${label}</small><strong>${val}</strong>${sub?`<span>${sub}</span>`:""}</div>`;}
function flow(nodes,variant=""){
return `<div class="qs-flow ${variant}">${nodes.map((node,i)=>`<div class="qs-flow-node"><small>${String(i+1).padStart(2,"0")}</small><strong>${escapeHtml(node[0])}</strong><span>${escapeHtml(node[1])}</span></div>${i<nodes.length-1?`<div class="qs-flow-arrow">${icon("arrow",20)}</div>`:""}`).join("")}</div>`;
}
function salesDataset(){
 return sales.filter(r=>(state.edits.region==="Todos"||surfaces[r.region]===state.edits.region)&&(state.edits.family==="Todas"||groups[r.family]===state.edits.family));
}
function dashboard(guided=false,overview=false){
 const all=salesDataset();
 const sum=all.reduce((t,r)=>({value:t.value+r.value,budget:t.budget+r.budget}),{value:0,budget:0});
 const byRegion=surfaces.map((name,i)=>{
 const rows=all.filter(r=>r.region===i);const revenue=rows.reduce((a,r)=>a+r.value,0);const budget=rows.reduce((a,r)=>a+r.budget,0);
 return {name,revenue,budget,ratio:budget?revenue/budget:0};
 }).filter(r=>r.budget>0).sort((a,b)=>a.ratio-b.ratio);
 const maxBudget=Math.max(1,...byRegion.map(r=>r.budget));
 const selectors=`<div class="qs-chips"><span>REGIÓN</span>${["Todos",...surfaces].map(x=>btn("region",escapeHtml(x),x,x===state.edits.region?"chosen":"")).join("")}</div><div class="qs-chips"><span>FAMILIA</span>${["Todas",...groups].map(x=>btn("family",escapeHtml(x),x,x===state.edits.family?"chosen":"")).join("")}</div>`;
 const kpis=guided?`<div class="qs-dashboard-kpis">${metric("VENTAS · ENE–JUN",shortMoney(sum.value),"COP · datos simulados")}${metric("PRESUPUESTO",shortMoney(sum.budget),"Mismo universo de selección")}${metric("CUMPLIMIENTO",sum.budget?percent(sum.value/sum.budget):"—","Ventas / presupuesto")}</div>`:`<div class="qs-clutter-grid">${["Ventas","Total","Facturación","Meta","Valor","Cumpl.","Importe","Registros","Var.","Vol.","Margen","General"].map((x,i)=>`<div><small>${x}</small><strong>${i%3===0?shortMoney(sum.value):i%3===1?shortMoney(sum.budget):percent(sum.budget?sum.value/sum.budget:0)}</strong></div>`).join("")}</div>`;
 const bars=`<div class="qs-dashboard-bars"><div class="qs-bars-heading"><b>${guided?"¿Dónde se concentra la desviación?":"Comparativo regional"}</b><small>${guided?"Ordenado por cumplimiento ascendente":"Enero–junio · COP"}</small></div>${byRegion.map(r=>`<div class="qs-bar-row"><span>${r.name}</span><div class="qs-bar-track"><i style="width:${Math.max(2,r.revenue/maxBudget*100)}%"></i></div><strong>${guided?percent(r.ratio):shortMoney(r.revenue)}</strong></div>`).join("")}</div>`;
 return `<div class="qs-dashboard ${guided?"qs-dashboard-good":"qs-dashboard-bad"}"><div class="qs-dashboard-title"><div><span class="qs-kicker">EXPLORADOR COMERCIAL · SIMULACIÓN</span><h3>${guided?"Cumplimiento presupuestal por región":"Ventas Dashboard 1"}</h3>${guided?"<p>Enero–junio de 2026 · importes en COP</p>":""}</div><span class="qs-dash-state">${guided?"ANÁLISIS GUIADO":"PANTALLA ACTUAL"}</span></div>
 <div class="qs-dashboard-selector">${selectors}</div>${kpis}${bars}${guided&&byRegion.length?`<div class="qs-answer-row"><span>MENOR CUMPLIMIENTO EN LA SELECCIÓN ACTUAL</span><strong>${byRegion[0].name} · ${percent(byRegion[0].ratio)}</strong></div>`:""}<p class="qs-simulation">Los importes son sintéticos y calculados en el navegador. Los filtros modifican realmente los registros del ejemplo.</p></div>`;
}
function visualFor(unitIndex,good=false){
 if(unitIndex===0)return `<div class="qs-visual"><div class="qs-visual-top"><span>MAPA DE DEPENDENCIAS</span><b>${good?"ARQUITECTURA PROPUESTA":"SITUACIÓN ACTUAL"}</b></div>${flow(good?[["ERP","1 extracción"],["QVD","Datos reutilizables"],["Modelo","Reglas únicas"],["Apps","3 consumidores"]]:[["ERP","3 conexiones"],["Consultas","Duplicadas"],["Reglas","Dispersas"],["Apps","Cifras distintas"]],good?"is-good":"is-bad")}<div class="qs-visual-bottom">${good?"Las reglas compartidas se mantienen fuera de los dashboards; cada capa puede auditarse.":"Tres consultas al ERP, tres definiciones del mismo producto y sincronización difícil."}</div></div>`;
 if(unitIndex===1){
 const wrong=!good;
 return `<div class="qs-visual qs-finance"><div class="qs-visual-top"><span>CONTROL DE TOTALES · NORTE / ENERO</span><b>${wrong?"PRESUPUESTO INFLADO":"RELACIÓN CONCILIADA"}</b></div>
 <div class="qs-budget-grid">${metric("VENTAS",money(5000000),"3 facturas")}${metric("PRESUPUESTO",money(wrong?10500000:6500000),wrong?"P01 duplicado por JOIN":"Grano producto/mes","qs-tinted")}${metric("CUMPLIMIENTO",((5000000/(wrong?10500000:6500000)*100).toFixed(2).replace(".",",")+" %"),wrong?"Indicador incorrecto":"Resultado válido")}</div><div class="qs-budget-evidence"><div><span>FACTURAS</span><code>F001 → P01 · $2 M</code><code>F002 → P01 · $1 M</code><code>F003 → P02 · $2 M</code></div><div><span>PRESUPUESTOS</span><code>P01 → $4 M</code><code>P02 → $2,5 M</code><code>${wrong?"JOIN: P01 se repite 2 veces":"TOTAL: P01 + P02 = $6,5 M"}</code></div></div></div>`;
 }
 if(unitIndex===2){
 return `<div class="qs-visual"><div class="qs-visual-top"><span>LIBRO DE FACTURAS · CAMBIOS PENDIENTES</span><b>${good?"ESTADO VIGENTE":"CARGA SOLO POR ANEXO"}</b></div>
 <table class="qs-transaction"><thead><tr><th>FACTURA</th><th>EVENTO</th><th>ESTADO</th><th>IMPORTE</th></tr></thead><tbody>
 ${[["F001","Anulación",good?"Excluida":"Conservada",good?"—":"$220.000"],["F002","Corrección",good?"Actualizada":"Versión antigua",good?"$125.000":"$120.000"],["F003","Alta","Vigente","$90.000"]].map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join("")}</tbody></table><div class="qs-total"><span>TOTAL DE FACTURAS VIGENTES</span><strong>${good?"$215.000":"$430.000"}</strong></div></div>`;
 }
 if(unitIndex===3)return `<div class="qs-visual"><div class="qs-visual-top"><span>OBSERVACIÓN DEL SISTEMA</span><b>${good?"PROTOCOLO DE MEDICIÓN":"SÍNTOMAS SIN DIAGNÓSTICO"}</b></div>
 ${good?`<div class="qs-perf-measures">${[["Recarga del modelo","Duración por etapa · origen/QVD/modelo"],["Memoria del motor","Huella del modelo y cardinalidad"],["Latencia de objeto","Tiempo de respuesta con selecciones iguales"]].map(([name,label])=>`<div><strong>${name}</strong><span>${label}</span><b>—</b></div>`).join("")}</div>`:`<div class="qs-perf-bars">${[["Recarga del modelo",82,"Carga lenta"],["Memoria del motor",67,"Uso elevado"],["Latencia de objeto",93,"Gráfico lento"]].map(([name,v,label])=>`<div><span>${name}</span><div><i style="width:${v}%"></i></div><small>${label}</small></div>`).join("")}</div>`}
 <div class="qs-visual-bottom">${good?"Aún no hay cifras medidas. Registra las líneas base reales y compara bajo las mismas condiciones.":"Las barras indican síntomas de manera ilustrativa; no representan una medición de Qlik."}</div></div>`;
 if(unitIndex===4)return `<div class="qs-visual"><div class="qs-visual-top"><span>CONTROL DEL INDICADOR</span><b>${good?"DEFINICIÓN CERTIFICADA":"DEFINICIONES INCOMPATIBLES"}</b></div>
 <div class="qs-definition">${(good?[["Ventas netas","Sum(Venta) - Sum(Descuento)","Métrica maestra"],["Responsable","Líder de datos","Aprobado"]]:[["Hoja comercial","Sum(Venta)","Sin ajustes"],["Hoja gerencial","Sum(Venta)-Sum(Descuento)","Otra definición"]]).map(r=>`<div><small>${r[0]}</small><strong>${escapeHtml(r[1])}</strong><span>${r[2]}</span></div>`).join("")}</div></div>`;
 return dashboard(good,true);
}
function home(){
 const allDone=done()===6;
 const next=Math.max(0,state.completed.findIndex(v=>!v));
 return `<div class="qs-scroll qs-home">
 <div class="qs-home-head"><div><span class="qs-kicker">QLIK SENSE / APRENDIZAJE APLICADO</span><h1>Mejoremos una aplicación,<br><em>decisión por decisión.</em></h1><p>Un caso comercial ficticio comienza con seis problemas reales de desarrollo. Descubre qué falla, comprende el criterio técnico y aplica una mejora que permanece en la solución.</p>
 <div class="qs-hero-actions">${btn(allDone?"summary":"start",`${allDone?"Ver la transformación completa":done()?`Continuar con ${names[next]}`:"Comenzar con arquitectura"} ${icon("arrow",18)}`,next,"qs-primary")}<span>6 prácticas · 1 caso integrado</span></div></div>
 <div class="qs-home-figure"><div class="qs-live-dot"><i></i> ESTADO DEL CASO</div><div class="qs-home-figure-title">Una cifra que no cuadra</div>${metric("PRESUPUESTO REPORTADO",money(10500000),"Deberían ser $6.500.000","qs-home-danger")}<div class="qs-home-comparison"><span>Presupuesto real</span><strong>${money(6500000)}</strong></div><div class="qs-home-figure-bottom">El recorrido revela qué decisión provoca la diferencia y cómo prevenirla.</div></div>
 </div>
 <div class="qs-home-lower"><div class="qs-home-lower-title"><span class="qs-kicker">LO QUE VAS A TRANSFORMAR</span><h2>Seis decisiones conectadas</h2></div><div class="qs-home-tiles">${caseInfo.map((p,i)=>`<button type="button" data-a="jump" data-v="${i}"><span class="qs-tile-top"><b>${String(i+1).padStart(2,"0")}</b>${state.completed[i]?'<i>✓ APLICADO</i>':""}</span><strong>${names[i]}</strong><small>${p.short}</small><span class="qs-tile-bottom">Explorar ${icon("arrow",16)}</span></button>`).join("")}</div></div>
 <footer class="qs-disclaimer">Todas las ventas, clientes, fechas y procesos de este entorno son ejemplos sintéticos. Los ejercicios no ejecutan scripts en Qlik Sense.</footer></div>`;
}
function stepHeader(){
 return `<div class="qs-lesson-title"><div class="qs-lesson-overline"><span>PRÁCTICA ${String(state.unit+1).padStart(2,"0")} / 06</span><span class="qs-lesson-category">${names[state.unit]}</span></div><h1>${current().head}</h1><p>${current().short}</p></div>
 <div class="qs-journey-steps" aria-label="Avance de la práctica">${stopLabels.map((label,i)=>`<div class="${i===state.step?"is-current":i<state.step?"is-previous":""}"><span>${i<state.step?icon("check",13):String(i+1)}</span><strong>${label}</strong></div>`).join("")}</div>`;
}
function actionRow(content,back=true){
 return `<div class="qs-lesson-actions">${back?btn("back",`${icon("back",16)} Volver`,"","qs-secondary"):'<span class="qs-action-caption">Un paso a la vez. Lo importante es entender la decisión.</span>'}<div class="qs-action-next">${content}</div></div>`;
}
function detect(){
 return `${stepHeader()}<div class="qs-presentation"><div class="qs-present-copy"><span class="qs-section-n">01 · OBSERVA</span><h2>Primero, identifica<br>qué no está funcionando.</h2><p>${escapeHtml(current().intro)}</p><div class="qs-question"><span>LA PREGUNTA CLAVE</span><strong>${escapeHtml(unit().question)}</strong></div></div><div class="qs-present-visual">${visualFor(state.unit,false)}</div></div>
 ${actionRow(btn("forward",`Entender la causa ${icon("arrow",18)}`,"","qs-primary"),false)}`;
}
function codeTokens(raw){
 const rex=/(\/\/.*$|--.*$|'(?:''|[^'])*'|\$\([^)]+\)|\b(?:LOAD|SQL|SELECT|FROM|WHERE|RESIDENT|NoConcatenate|CONCATENATE|LEFT|JOIN|INNER|OUTER|KEEP|DROP|TABLE|FIELD|STORE|INTO|INLINE|MAPPING|SET|LET|TRACE|IF|THEN|ELSE|END|EXIT|SCRIPT|LIB|CONNECT|TO|AS|ORDER|BY|GROUP|DISTINCT|Count|Sum|Num|Date|Floor|ApplyMap|NoOfRows|Peek|Round|Now|Null|GetSelectedCount|GetFieldSelections|If)\b|\b\d+(?:[.,]\d+)?\b)/gim;
 let html="",last=0,m;
 while((m=rex.exec(raw))){
  html+=escapeHtml(raw.slice(last,m.index));
  const text=m[0];
  const cls=text.startsWith("//")||text.startsWith("--")?"comment":text.startsWith("'")?"string":text.startsWith("$(")?"variable":/^\d/.test(text)?"number":/^(Sum|Count|Num|Date|Floor|ApplyMap|NoOfRows|Peek|Round|Now|Null|GetSelectedCount|GetFieldSelections|If)$/i.test(text)?"function":"keyword";
  html+='<span class="qs-syntax-'+cls+'">'+escapeHtml(text)+'</span>';
  last=rex.lastIndex;
 }
 return html+escapeHtml(raw.slice(last));
}

function technicalData(){
 const core=window.QLIK_TECH_CASES?.[state.unit];
 if(core&&core.concept===state.selectedConcept)return {...core,detailed:true};
 const c=unit().concepts[state.selectedConcept]||unit().concepts[0];
 return {
  id:"concept-"+state.unit+"-"+state.selectedConcept,
  module:state.unit,concept:state.selectedConcept,detailed:false,
  title:c.title,
  context:c.example,
  kind:"Fragmento de referencia · no es un script completo",
  badge:"Concepto técnico",
  references:[["Documentación oficial Qlik","https://help.qlik.com/en-US/cloud-services/"]],
  risk:{files:[{name:"Patron_de_riesgo.txt",code:c.before||"// Ejemplo conceptual"}],findings:[{file:0,line:1,title:"Qué debe revisarse",detail:c.risk}]},
  solution:{files:[{name:"Patron_recomendado.txt",label:"Propuesta",code:c.after||"// Consultar la documentación"}],
   phases:[{file:0,line:1,title:"Decisión técnica",why:c.decision}],
   checks:[c.validation],
   metrics:[],
   conclusion:c.decision}
 };
}

function codeEditor(file,annotated,mode,activeLine,markers=[]){
 const source=String(file?.code||"");
 const lines=source.replace(/\r\n/g,"\n").split("\n");
 return `<div class="qs-code-editor ${mode==="risk"?"is-risk":"is-solution"}">
  <div class="qs-code-editor-head"><span class="qs-code-file-icon">{···}</span><strong>${escapeHtml(file?.name||"Ejemplo.txt")}</strong><span>${lines.length} líneas</span>${btn("techCopy",`${icon("file",13)} Copiar`,mode,"qs-code-copy")}</div>
  <div class="qs-code-scroll" tabindex="0" aria-label="Código ${mode==="risk"?"para revisar":"propuesto"}">
   <div class="qs-code-lines">${lines.map((line,i)=>{const n=i+1;const marked=markers.includes(n);const focused=activeLine===n;return `<div class="qs-code-line ${marked?"qs-has-finding":""} ${focused?"qs-line-active":""}"><span class="qs-line-number">${String(n).padStart(2,"0")}</span><span class="qs-line-source">${codeTokens(line)||" "}</span><span class="qs-line-marker">${marked?"●":""}</span></div>`}).join("")}</div>
  </div><div class="qs-code-editor-bottom"><span>Ejemplo educativo · validar en Qlik Sense</span><span>${mode==="risk"?"Puntos de revisión señalados":"Implementación por etapas"}</span></div>
 </div>`;
}

function codeWorkshop(){
 const data=technicalData();
 const mode=["risk","proposal","compare"].includes(state.techMode)?state.techMode:"risk";
 const rf=Math.max(0,Math.min(data.risk.files.length-1,Number(state.techRiskFile)||0));
 const sf=Math.max(0,Math.min(data.solution.files.length-1,Number(state.techFile)||0));
 const findings=data.risk.findings;
 const steps=data.solution.phases;
 const selectedFinding=Math.max(0,Math.min(findings.length-1,Number(state.techFinding)||0));
 const selectedPhase=Math.max(0,Math.min(steps.length-1,Number(state.techPhase)||0));
 const riskFiles=data.risk.files;
 const files=data.solution.files;
 const riskMarkers=findings.filter(x=>x.file===rf).map(x=>x.line);
 const activeRisk=findings[selectedFinding]?.file===rf?findings[selectedFinding].line:0;
 const activePhase=steps[selectedPhase]?.file===sf?steps[selectedPhase].line:0;
 const fileTabs=(which,arr,active)=>`<div class="qs-tech-file-tabs">${arr.map((file,i)=>btn(which,escapeHtml(file.label||file.name),i,i===active?"selected":"")).join("")}</div>`;
 const riskInfo=`<div class="qs-tech-inspect-head"><span>REVISIÓN DE CÓDIGO</span><h4>${data.detailed?"Encuentra los puntos críticos":"Qué problema representa"}</h4><p>Selecciona un hallazgo para señalar la línea en el ejemplo.</p></div>
 <div class="qs-tech-findings">${findings.map((finding,i)=>btn("techFinding",`<span class="qs-find-index">${String(i+1).padStart(2,"0")}</span><span><strong>${escapeHtml(finding.title)}</strong><small>${escapeHtml(data.risk.files[finding.file]?.name||"Fragmento")} · L${finding.line}</small></span>`,i,i===selectedFinding?"selected":"")).join("")}</div>
 <div class="qs-tech-explanation"><b>¿POR QUÉ ES UN RIESGO?</b><p>${escapeHtml(findings[selectedFinding]?.detail||"Revisa el fragmento.")}</p></div>`;
 const stepInfo=`<div class="qs-tech-inspect-head"><span>REFACTORIZACIÓN GUIADA</span><h4>${data.detailed?"Las decisiones detrás del script":"Cómo aplicar el criterio"}</h4><p>Recorre las etapas para entender qué cambia y por qué.</p></div>
 <div class="qs-tech-steps">${steps.map((st,i)=>btn("techPhase",`<span class="qs-step-index">${String(i+1).padStart(2,"0")}</span><span><strong>${escapeHtml(st.title)}</strong><small>${escapeHtml(data.solution.files[st.file]?.label||"Propuesta")}</small></span>`,i,i===selectedPhase?"selected":"")).join("")}</div>
 <div class="qs-tech-explanation is-good"><b>¿POR QUÉ ESTA DECISIÓN?</b><p>${escapeHtml(steps[selectedPhase]?.why||"Validar el resultado.")}</p></div>`;
 const riskEditor=`${fileTabs("techRiskFile",riskFiles,rf)}${codeEditor(riskFiles[rf],true,"risk",activeRisk,riskMarkers)}`;
 const solutionEditor=`${fileTabs("techFile",files,sf)}${codeEditor(files[sf],true,"proposal",activePhase,steps.filter(x=>x.file===sf).map(x=>x.line))}`;
 let body="";
 if(mode==="risk")body=`<div class="qs-tech-review-grid"><div class="qs-tech-code-col">${riskEditor}</div><aside class="qs-tech-inspector">${riskInfo}</aside></div>`;
 if(mode==="proposal")body=`<div class="qs-tech-review-grid"><div class="qs-tech-code-col">${solutionEditor}</div><aside class="qs-tech-inspector">${stepInfo}</aside></div>`;
 if(mode==="compare")body=`<div class="qs-tech-comparison"><div><div class="qs-tech-side-label is-risk">ANTES · PATRÓN CON RIESGO</div>${riskEditor}</div><div><div class="qs-tech-side-label is-good">DESPUÉS · PROPUESTA</div>${solutionEditor}</div></div><div class="qs-tech-compare-notes"><span>El cambio importante no es escribir más líneas, sino proteger la granularidad, la integridad y la trazabilidad del caso.</span></div>`;
 return `<section class="qs-technical-workbench" aria-label="Laboratorio técnico Qlik">
 <div class="qs-tech-top"><div class="qs-tech-top-left"><span class="qs-kicker">LABORATORIO DE CÓDIGO / ${escapeHtml(data.badge)}</span><h3>${escapeHtml(data.title)}</h3><p>${escapeHtml(data.context)}</p></div><span class="qs-tech-kind">${escapeHtml(data.kind)}</span></div>
 <div class="qs-tech-workspace">
 <div class="qs-tech-toolbar"><div class="qs-tech-modebar" role="group" aria-label="Modo de revisión técnica">${btn("techMode","01 · Identificar riesgos","risk",mode==="risk"?"selected":"")}${btn("techMode","02 · Analizar propuesta","proposal",mode==="proposal"?"selected":"")}${btn("techMode","03 · Comparar","compare",mode==="compare"?"selected":"")}</div><div class="qs-tech-toolbar-helper">${mode==="risk"?"Revisa el código antes de corregirlo":mode==="proposal"?"Explora los archivos y las decisiones de implementación":"Contrasta ambas estrategias"}</div></div>
 ${body}
 <div class="qs-tech-control"><div class="qs-tech-result-head"><span>CONTROLES DE SALIDA</span><strong>¿Cómo sabemos que la mejora es válida?</strong></div>
 ${data.solution.metrics?.length?`<div class="qs-tech-metrics"><div class="qs-tech-metrics-head"><span>VARIABLE</span><span>ANTES</span><span>PROPUESTA</span></div>${data.solution.metrics.map(r=>`<div><b>${escapeHtml(r[0])}</b><span>${escapeHtml(r[1])}</span><strong>${escapeHtml(r[2])}</strong></div>`).join("")}</div>`:""}
 <div class="qs-tech-test-list">${data.solution.checks.map((test,i)=>`<div><span>${icon("check",15)}</span><p>${escapeHtml(test)}</p></div>`).join("")}</div>
 <div class="qs-tech-conclusion"><b>CRITERIO APLICADO</b><p>${escapeHtml(data.solution.conclusion)}</p></div>
 <div class="qs-tech-source"><span>Documentación de respaldo</span>${(data.references||[]).map(r=>`<a href="${escapeHtml(r[1])}" target="_blank" rel="noopener noreferrer">${escapeHtml(r[0])} ↗</a>`).join("")}</div>
 <div class="qs-tech-disclaimer">${icon("info",15)} ${data.detailed?"Los scripts son ejemplos didácticos. Ajusta lib://, origen, permisos y controles antes de ejecutarlos; la app no ejecuta Qlik Engine.":"Este ejemplo representa una idea técnica, no un script listo para ejecutar. Consulta el fundamento y la documentación antes de implementarlo."}</div>
 </div>
 </div>
 </section>`;
}

function conceptLibrary(){return updatedConceptLibrary();}

function updatedConceptLibrary(){
 const c=unit().concepts[state.selectedConcept]||unit().concepts[0];
 return `<div class="qs-deep"><div class="qs-deep-header"><div><span class="qs-kicker">FUNDAMENTOS DEL TEMA</span><strong>Seis conceptos de ${escapeHtml(names[state.unit])}</strong><small>El laboratorio técnico del caso principal aparece justo debajo.</small></div>${btn("library",`${state.library?"Cerrar":"Explorar los seis conceptos"} ${icon(state.library?"close":"book",17)}`,"","qs-soft")}</div>
 ${state.library?`<div class="qs-library-body"><div class="qs-library-list">${unit().concepts.map((topic,i)=>btn("concept",`<span>${String(i+1).padStart(2,"0")}</span>${escapeHtml(topic.title)}`,i,`qs-library-button ${state.selectedConcept===i?"active":""}`)).join("")}</div>
 <div class="qs-library-text"><span class="qs-kicker">${escapeHtml(c.eyebrow)}</span><h3>${escapeHtml(c.title)}</h3><p>${escapeHtml(c.what)}</p><div class="qs-library-callouts"><div><small>RIESGO</small><p>${escapeHtml(c.risk)}</p></div><div><small>DECISIÓN RECOMENDADA</small><p>${escapeHtml(c.decision)}</p></div></div><div class="qs-library-example"><small>CASO APLICADO</small><p>${escapeHtml(c.example)}</p></div><p class="qs-library-validation"><b>Criterio de validación:</b> ${escapeHtml(c.validation)}</p></div></div>`:""}</div>`;
}

function understand(){
 const idx=current().core;
 const c=unit().concepts[idx]||unit().concepts[0];
 return `${stepHeader()}<div class="qs-learning"><div class="qs-learning-main"><span class="qs-section-n">02 · ENTIENDE LA CAUSA</span><h2>La práctica correcta<br>tiene un porqué.</h2><p>${escapeHtml(c.what)}</p><div class="qs-learning-cards"><article><span>QUÉ FALLA</span><p>${escapeHtml(current().risk)}</p></article><article><span>QUÉ DEBEMOS HACER</span><p>${escapeHtml(current().decision)}</p></article></div><div class="qs-key-idea"><span>REGLA PARA RECORDAR</span><strong>${escapeHtml(c.decision)}</strong></div></div><aside class="qs-learning-side"><span>DEL PROBLEMA AL CRITERIO</span>${visualFor(state.unit,true)}<p>${escapeHtml(c.validation)}</p></aside></div><div class="qs-concept-zone">${conceptLibrary()}${codeWorkshop()}</div>
 ${actionRow(btn("forward",`Aplicarlo en el caso ${icon("arrow",18)}`,"","qs-primary"))}`;
}
function optionCard(act,value,title,body,selected){
 return `<button type="button" data-a="${act}" data-v="${escapeHtml(value)}" aria-pressed="${selected?"true":"false"}" class="qs-option ${selected?"picked":""}"><span class="qs-radio">${selected?'<i></i>':""}</span><span><strong>${title}</strong><small>${body}</small></span>${selected?`<span class="qs-option-check">${icon("check",16)}</span>`:""}</button>`;
}
function experimentBody(){
 const e=state.edits;
 if(state.unit===0)return `<div class="qs-lab-intro"><h3>Decide cómo se conectan los consumidores.</h3><p>Selecciona una arquitectura y observa cómo cambian los puntos de extracción.</p></div><div class="qs-options">${optionCard("arch","direct","Cada aplicación consulta directamente","Tres extracciones independientes y reglas locales.",e.arch==="direct")}${optionCard("arch","qvd","Extracción reutilizable a QVD","Una capa compartida, controles y consumidores independientes.",e.arch==="qvd")}</div>${visualFor(0,e.arch==="qvd")}<div class="qs-lab-finding">${e.arch==="qvd"?"✓ La extracción queda desacoplada del dashboard. Faltan pruebas reales y gestión de dependencias.":"Se mantiene el riesgo de lógica duplicada y dependencia del ERP en cada aplicación."}</div>`;
 if(state.unit===1)return `<div class="qs-lab-intro"><h3>Modifica la integración entre dos tablas de hechos.</h3><p>El presupuesto tiene una fila por producto, región y mes; las ventas tienen detalle de factura. Cambia el tratamiento y verifica el total.</p></div><div class="qs-options">${optionCard("model","join","Aplicar JOIN a las facturas","El valor de P01 se replica por cada factura asociada.",e.model==="join")}${optionCard("model","associate","Conservar los hechos separados","No materializa el presupuesto en cada factura; requiere revisar claves y asociaciones.",e.model==="associate")}</div>${visualFor(1,e.model==="associate")}<div class="qs-lab-finding">${e.model==="associate"?"✓ El presupuesto total concilia. Siguiente control: comprobar asociaciones y dimensiones comunes.":"El JOIN aumenta el presupuesto a $10.500.000; todavía no se puede publicar el KPI."}</div>`;
 if(state.unit===2){
 const changes=[["replace","Aplicar correcciones","F002 se reemplaza por la versión vigente de $125.000."],["delete","Procesar anulaciones","F001 debe quedar fuera del hecho vigente."],["validate","Registrar conciliaciones","Verificar llaves, conteos y total con las fuentes."]];
 const good=Object.values(e.script).every(Boolean);
 const total=(e.script.delete?0:220000)+(e.script.replace?125000:120000)+90000;
 return `<div class="qs-lab-intro"><h3>Completa el proceso incremental.</h3><p>No basta con agregar F003. Elige las operaciones que una recarga consistente debe manejar; comprueba cómo cambia el total vigente.</p></div><div class="qs-lab-checks">${changes.map(([key,title,detail])=>`<button type="button" data-a="script" data-v="${key}" aria-pressed="${e.script[key]?"true":"false"}" class="${e.script[key]?"checked":""}"><span class="qs-checkmark">${e.script[key]?icon("check",15):""}</span><span><strong>${title}</strong><small>${detail}</small></span></button>`).join("")}</div><div class="qs-live-summary"><div><small>FACTURAS VIGENTES</small><strong>${e.script.delete?"2":"3"}</strong></div><div><small>TOTAL RESULTANTE</small><strong>${money(total)}</strong></div><div><small>CONCILIACIÓN</small><strong class="${good?"qs-ok":"qs-pending"}">${good?"Validada":"Incompleta"}</strong></div></div><div class="qs-code-paper"><span>ESTRUCTURA DE CARGA PROPUESTA</span><pre>// Ejemplo conceptual de control incremental
${e.script.replace?"// 1. Sustituir filas con la misma llave":"// PENDIENTE: manejar versiones corregidas"}
${e.script.delete?"// 2. Excluir IDs anulados":"// PENDIENTE: procesar anulaciones"}
${e.script.validate?"// 3. Verificar conteos e importes; TRACE":"// PENDIENTE: conciliación y trazabilidad"}</pre></div>`;
 }
 if(state.unit===3){
 const items=[["reload","Recarga lenta","Medir tiempo de extracción, transformación y persistencia."],["memory","Memoria elevada","Medir memoria del modelo, cardinalidades y recursos del motor."],["object","Gráfico lento","Medir tiempo de respuesta, expresiones y filtros del objeto."]];
 return `<div class="qs-lab-intro"><h3>Construye un diagnóstico completo.</h3><p>Revisa los tres síntomas por separado. Añade un control específico a la línea base. No te mostraremos falsos porcentajes de mejora.</p></div><div class="qs-measure-rows">${items.map(([key,title,detail])=>`<button type="button" data-a="perf" data-v="${key}" class="${e.perf[key]?"measured":""}"><span class="qs-measure-icon">${icon(key==="reload"?"database":key==="memory"?"layers":"chart",19)}</span><span><strong>${title}</strong><small>${detail}</small></span><span class="qs-measure-tag">${e.perf[key]?"En protocolo":"Agregar medida"}</span></button>`).join("")}</div><div class="qs-warning-note">${icon("info",18)} Los valores reales deben recopilarse en Qlik con el mismo dataset, entorno y condiciones. Este laboratorio construye el protocolo, no una medición de rendimiento.</div>`;
 }
 if(state.unit===4){
 const controls=[["owner","Definición y propietario","Documentar el indicador de negocio y su responsable."],["metric","Expresión maestra única","Centralizar la fórmula aprobada de Ventas Netas."],["test","Pruebas y conciliación","Validar filas, importes, filtros y cambios antes de publicar."],["access","Permisos y operación","Verificar perfiles, reducción de datos y procedimiento de soporte."]];
 const ok=Object.values(e.gov).filter(Boolean).length;
 return `<div class="qs-lab-intro"><h3>¿Autorizarías esta aplicación para producción?</h3><p>Activa las evidencias exigibles. Una recarga exitosa no demuestra que el desarrollo sea mantenible ni seguro.</p></div><div class="qs-audit-banner"><div><small>CONTROL DE PUBLICACIÓN</small><strong>${ok} de 4 controles</strong></div><span class="${ok===4?"qs-tag-good":"qs-tag-wait"}">${ok===4?"Revisión completa":"Pendiente de revisión"}</span></div><div class="qs-lab-checks">${controls.map(([key,title,detail])=>`<button type="button" data-a="gov" data-v="${key}" aria-pressed="${e.gov[key]?"true":"false"}" class="${e.gov[key]?"checked":""}"><span class="qs-checkmark">${e.gov[key]?icon("check",15):""}</span><span><strong>${title}</strong><small>${detail}</small></span></button>`).join("")}</div>`;
 }
 const isGood=e.ux==="guided";
 return `<div class="qs-lab-intro"><h3>Convierte el tablero en una herramienta de decisión.</h3><p>Primero organiza la vista. Después identifica y selecciona la región de menor cumplimiento presupuestal.</p></div><div class="qs-dual-switch">${btn("ux","Vista saturada","clutter",!isGood?"active":"")}${btn("ux","Vista orientada a decisiones","guided",isGood?"active":"")}</div>${dashboard(isGood)}<div class="qs-lab-finding">${isGood?e.region==="Occidente"?"✓ Correcto: Occidente presenta el menor cumplimiento del conjunto." :e.region!=="Todos"?"Compara las barras: hay otra región con un cumplimiento menor." : "La vista es más legible. Ahora identifica qué región tiene el menor cumplimiento y selecciónala.":"La vista presenta demasiados KPI repetidos y no identifica claramente el período."}</div>`;
}
function intervene(){
 const can=correct();
 return `${stepHeader()}<div class="qs-experiment"><div class="qs-experiment-header"><div><span class="qs-section-n">03 · TOMA UNA DECISIÓN</span><h2>Ahora trabaja sobre<br>la solución.</h2><p>Modifica la propuesta y observa las consecuencias en el mismo caso.</p></div><div class="qs-lab-index">${icon("wrench",24)}<span>LABORATORIO<br><strong>${names[state.unit]}</strong></span></div></div><div class="qs-experiment-surface">${experimentBody()}</div></div>
 <div class="qs-inline-error" role="status" ${state.error?"":"hidden"}>${state.error?`${icon("info",18)} ${escapeHtml(state.error)}`:""}</div>
 ${actionRow(btn("validate",`Comprobar mi solución ${icon("arrow",18)}`,"",`qs-primary ${can?"":"qs-primary-ready"}`))}`;
}
function verificationEvidence(){
 const info=current();
 const detail=[
 [["EXTRACCIONES DIRECTAS","3","1 capa reutilizable"],["REGLAS DISCONEXAS","3","1 conjunto compartido"],["CONTROL","No documentado","Conciliación por capa"]],
 [["PRESUPUESTO","$10.500.000","$6.500.000"],["CUMPLIMIENTO","47,62 %","76,92 %"],["GRANULARIDAD","Factura · producto","Producto · región · mes"]],
 [["FACTURAS VIGENTES","3 (con anulada)","2"],["TOTAL","$430.000","$215.000"],["CONTROL","Solo anexar","Corrección y anulación"]],
 [["OBJETIVO","Reducir archivo","Diagnosticar causa"],["PRUEBAS","No comparables","Mismo dataset y filtros"],["RESULTADO","Sin evidencia","Protocolo documentado"]],
 [["VENTAS NETAS","Dos definiciones","Expresión maestra"],["RESPONSABLE","No asignado","Definido"],["PUBLICACIÓN","Sin evidencia","Pruebas y controles"]],
 [["NAVEGACIÓN","12 KPI repetidos","Resumen → causa → detalle"],["SELECCIONES","Poco claras","Contexto visible"],["ANÁLISIS","Sin conclusión","Región identificable"]]
 ][state.unit];
 return `<div class="qs-verification-panel"><span class="qs-kicker">EVIDENCIA DE LA CORRECCIÓN</span><div class="qs-verification-table"><div class="qs-verification-head"><span>CRITERIO</span><span>ANTES</span><span>DESPUÉS</span></div>${detail.map(r=>`<div class="qs-verification-row"><b>${r[0]}</b><span>${r[1]}</span><strong>${r[2]}</strong></div>`).join("")}</div><div class="qs-confirm-summary">${icon("check",20)}<span>${escapeHtml(info.success)}</span></div></div>`;
}
function verify(){
 return `${stepHeader()}<div class="qs-confirmed"><div class="qs-confirmed-icon">${icon("check",28)}</div><span class="qs-section-n">04 · COMPROBACIÓN DEL CASO</span><h2>Esta decisión ahora<br>tiene un resultado.</h2><p>${escapeHtml(current().success)}</p></div>${verificationEvidence()}
 ${actionRow(btn("advance",`${state.unit===5?"Ver la transformación completa":`Continuar con ${names[state.unit+1]}`} ${icon("arrow",18)}`,"","qs-primary"))}`;
}
function lesson(){
 const screens=[detect,understand,intervene,verify];
 return `<div class="qs-scroll qs-lesson">${screens[state.step]() }
 <footer class="qs-lesson-footer"><div>${icon("info",15)} Simulación educativa. Las decisiones y scripts deben probarse en un entorno Qlik real.</div><button type="button" data-a="reset">Reiniciar recorrido</button></footer></div>`;
}
function resultScreen(){
 return `<div class="qs-scroll qs-result"><span class="qs-kicker">RESULTADO / EVOLUCIÓN DE LA APLICACIÓN</span><div class="qs-result-hero"><div><h1>De seis problemas<br>a seis criterios comprobables.</h1><p>Esta versión sintetiza las decisiones aplicadas al caso ficticio. Las mejoras técnicas siguen requiriendo validación en Qlik Sense para un proyecto real.</p><div class="qs-result-actions">${btn("jump","Volver a una práctica",0,"qs-secondary")}${btn("home","Ir a la vista general",0,"qs-soft")}</div></div><div class="qs-result-score"><strong>${done()}/6</strong><span>PRÁCTICAS CONCLUIDAS</span></div></div>
 <div class="qs-result-grid">${caseInfo.map((v,i)=>`<button type="button" data-a="jump" data-v="${i}" class="${state.completed[i]?"complete":""}"><span>${icon(icons[i],24)}</span><strong>${names[i]}</strong><p>${escapeHtml(v.success)}</p><small>${state.completed[i]?"✓ Mejora aplicada":"Revisar esta práctica"} ${icon("arrow",15)}</small></button>`).join("")}</div>
 <div class="qs-result-dashboard"><span class="qs-kicker">LA VISTA COMERCIAL DESPUÉS DE MEJORARLA</span>${dashboard(true,true)}</div>
 <footer class="qs-disclaimer">Este reporte es un ejercicio de formación. No implica pruebas sobre aplicaciones, repositorios ni datos productivos de Colanta.</footer></div>`;
}
const frame=document.getElementById("qs-frame");
// Keep navigation in a separate dock outside the scrolling lesson content.
function dockLessonActions(){
 const scroller=frame.querySelector(".qs-scroll");
 const rail=scroller?.querySelector(".qs-lesson-actions");
 if(!rail)return;
 rail.classList.add("qs-action-dock");
 frame.appendChild(rail);
}
function render(newView=false){
 const focused=document.activeElement;
 const focusedAction=focused?.dataset?.a;
 const focusedValue=focused?.dataset?.v;
 function restoreFocus(){
   if(!focusedAction)return;
   const candidate=Array.from(frame.querySelectorAll("[data-a]")).find(el=>el.dataset.a===focusedAction&&el.dataset.v===focusedValue);
   if(candidate)try{candidate.focus({preventScroll:true})}catch(e){}
 }
 if(!newView){
   if(!state.home&&!state.journey&&state.step===2){
     const lab=frame.querySelector(".qs-experiment-surface");
     const inline=frame.querySelector(".qs-inline-error");
     if(lab&&inline){
       // Update only the experiment, never the scroll container or its parent.
       lab.innerHTML=experimentBody();
       inline.hidden=!state.error;
       inline.innerHTML=state.error?icon("info",18)+" "+escapeHtml(state.error):"";
       restoreFocus();store();return;
     }
   }
   if(!state.home&&!state.journey&&state.step===1){
     const zone=frame.querySelector(".qs-concept-zone");
     if(zone){
       const reading=frame.querySelector(".qs-scroll")?.scrollTop||0;
       const activeScroll=frame.querySelector(".qs-code-scroll")?.scrollTop||0;
       zone.innerHTML=conceptLibrary()+codeWorkshop();
       const sc=frame.querySelector(".qs-scroll");
       if(sc)sc.scrollTop=reading;
       const newCode=zone.querySelector(".qs-code-scroll");
       if(newCode){
         if(state.techJump){
           const d=technicalData();
           const pos=state.techMode==="risk"?(d.risk.findings[state.techFinding]?.line||1):(d.solution.phases[state.techPhase]?.line||1);
           newCode.scrollTop=Math.max(0,(pos-4)*26);
         }else{newCode.scrollTop=activeScroll;}
       }
       state.techJump=false;restoreFocus();store();return;
     }
   }
   if(state.journey){
     const report=frame.querySelector(".qs-result-dashboard");
     if(report){report.innerHTML='<span class="qs-kicker">LA VISTA COMERCIAL DESPUÉS DE MEJORARLA</span>'+dashboard(true,true);restoreFocus();store();return;}
   }
 }
 sidebar();
 const priorPos=frame.querySelector(".qs-scroll")?.scrollTop||0;
 const next=state.home?home():state.journey?resultScreen():lesson();
 // Fixed app layout and header stay mounted; no View Transitions or scroll animations.
 frame.innerHTML=next;
 dockLessonActions();
 if(!newView){const view=frame.querySelector(".qs-scroll");if(view)view.scrollTop=priorPos;}
 restoreFocus();
 store();
}
function navigate(index){
 state.unit=Math.max(0,Math.min(5,Number(index)||0));
 state.home=false;state.journey=false;state.step=0;state.error="";state.library=false;
 state.selectedConcept=([0,4,0,0,1,0][state.unit]||0);state.techMode="risk";state.techRiskFile=0;state.techFile=0;state.techFinding=0;state.techPhase=0;state.code="before";
 render(true);
}
function setStep(next){state.step=Math.max(0,Math.min(3,next));state.error="";state.library=false;render(true);}
document.addEventListener("click",event=>{
 const hit=event.target.closest("[data-a]");
 if(!hit||!document.body.contains(hit))return;
 const act=hit.dataset.a,v=hit.dataset.v;
 switch(act){
 case "start":case "jump":navigate(v);return;
 case "summary":state.home=false;state.journey=true;render(true);return;
 case "home":state.home=true;state.journey=false;state.error="";render(true);return;
 case "back":setStep(state.step-1);return;
 case "forward":setStep(state.step+1);return;
 case "arch":state.edits.arch=v;state.error="";break;
 case "model":state.edits.model=v;state.error="";break;
 case "script":state.edits.script[v]=!state.edits.script[v];state.error="";break;
 case "perf":state.edits.perf[v]=!state.edits.perf[v];state.error="";break;
 case "gov":state.edits.gov[v]=!state.edits.gov[v];state.error="";break;
 case "ux":state.edits.ux=v;state.error="";break;
 case "region":state.edits.region=v;state.error="";break;
 case "family":state.edits.family=v;state.error="";break;
 case "library":state.library=!state.library;break;
 case "concept":state.selectedConcept=Math.max(0,Math.min(5,Number(v)||0));state.techMode="risk";state.techRiskFile=0;state.techFile=0;state.techFinding=0;state.techPhase=0;state.code="before";break;
 case "code":state.code=v;break;
 case "techMode":state.techMode=v;state.techRiskFile=0;state.techFile=0;state.techFinding=0;state.techPhase=0;break;
 case "techRiskFile":{const t=technicalData();state.techRiskFile=Number(v)||0;const i=t.risk.findings.findIndex(x=>x.file===state.techRiskFile);state.techFinding=i>=0?i:0;break;}
 case "techFile":{const t=technicalData();state.techFile=Number(v)||0;const i=t.solution.phases.findIndex(x=>x.file===state.techFile);state.techPhase=i>=0?i:0;break;}
 case "techFinding":{const t=technicalData();state.techFinding=Number(v)||0;state.techRiskFile=t.risk.findings[state.techFinding]?.file||0;state.techJump=true;break;}
 case "techPhase":{const t=technicalData();state.techPhase=Number(v)||0;state.techFile=t.solution.phases[state.techPhase]?.file||0;state.techJump=true;break;}
 case "techCopy":{
   const t=technicalData();
   const file=v==="risk"?t.risk.files[state.techRiskFile||0]:t.solution.files[state.techFile||0];
   const write=window.navigator?.clipboard?.writeText;
   if(!file||!write){hit.textContent="Copia no disponible";return;}
   window.navigator.clipboard.writeText(file.code).then(()=>{hit.textContent="Copiado ✓";})
     .catch(()=>{hit.textContent="No se pudo copiar";});
   return;
 }
 case "validate":
   if(!correct()){
     state.error=["Selecciona una extracción compartida y comprueba las dependencias.","Conserva las tablas de hechos sin replicar el presupuesto por factura.","Procesa también las correcciones, anulaciones y controles de integridad.","Añade medidas para los tres síntomas: recarga, memoria y latencia.","Completa los cuatro controles de gobierno para aprobar la publicación.","Usa la vista guiada y selecciona la región con menor cumplimiento entre las cuatro."][state.unit];
     break;
   }
   setStep(3);return;
 case "advance":
   if(state.step!==3)return;
   state.completed[state.unit]=true;
   if(state.unit===5){state.journey=true;state.home=false;render(true);}
   else navigate(state.unit+1);
   return;
 case "reset":
   if(!window.confirm("¿Reiniciar las seis prácticas? Se perderán las decisiones guardadas en este navegador."))return;
   state=defaultState();render(true);return;
 default:return;
 }
 render(false);
});
document.addEventListener("keydown",event=>{
 if(event.key==="Escape"&&state.library){state.library=false;render(false);}
});
render(true);
})();