(function guidedStudio(){
"use strict";
const course=window.QLIK_LEARNING;
if(!course?.modules||course.modules.length!==6){document.body.textContent="No fue posible cargar el contenido de las prácticas.";return;}
const names=["Arquitectura","Modelo asociativo","Scripts de carga","Rendimiento","Estándares","Visualización"];
const icons=["database","network","terminal","gauge","shield","chart"];
const caseInfo=[
{head:"Tres aplicaciones consultan el mismo ERP",short:"La misma información, tres resultados",intro:"Ventas, margen y distribución extraen productos y facturas por separado. Cada equipo transforma los datos con reglas distintas. ¿Cómo evitarlo sin perder trazabilidad?",decision:"Centralizar la extracción y publicar conjuntos QVD reutilizables, con responsables y validaciones.",risk:"Extracciones repetidas, reglas divergentes y dificultad para rastrear el origen de una cifra.",success:"Una sola extracción, una regla compartida de ventas netas y aplicaciones que leen los mismos datos preparados.",core:0},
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
 quality:Array.from({length:6},()=>({choice:"",ran:false})),
 library:false,selectedConcept:0,code:"before",error:"",journey:false
});
const storageUser=String(window.ColantaCurrentUser?.username||"invitado").toUpperCase().replace(/[^A-Z0-9_.-]/g,"");
const storageKey="colanta-guided-v9-"+storageUser;
let state=defaultState();
try{
 const x=JSON.parse(localStorage.getItem(storageKey)||"null");
 if(x&&Array.isArray(x.completed)&&x.completed.length===6&&x.edits){
   state={...state,...x,completed:x.completed.map(Boolean),
     edits:{...state.edits,...x.edits,script:{...state.edits.script,...x.edits.script},perf:{...state.edits.perf,...x.edits.perf},gov:{...state.edits.gov,...x.edits.gov}},
     quality:Array.from({length:6},(_,i)=>({choice:typeof x.quality?.[i]?.choice==="string"?x.quality[i].choice:"",ran:!!x.quality?.[i]?.ran}))};
   state.unit=Math.max(0,Math.min(5,+state.unit||0));
   state.step=Math.max(0,Math.min(3,+state.step||0));
 }
}catch(e){}
const store=()=>{try{localStorage.setItem(storageKey,JSON.stringify(state));}catch(e){}};
const done=()=>state.completed.filter(Boolean).length;
const current=()=>caseInfo[state.unit];
const unit=()=>course.modules[state.unit];
const correct=()=>{
 if(window.ColantaLabV16)return window.ColantaLabV16.isVerified(state.unit);
 switch(state.unit){
 case 0:return state.edits.arch==="qvd";
 case 1:return state.edits.model==="associate";
 case 2:return Object.values(state.edits.script).every(Boolean);
 case 3:return state.edits.perf.reload==="reload_time"&&state.edits.perf.memory==="ram_used"&&state.edits.perf.object==="object_response";
 case 4:return state.edits.gov.owner==="define_owner"&&state.edits.gov.metric==="master_measure"&&state.edits.gov.test==="reconcile"&&state.edits.gov.access==="test_reduction";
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
  <div class="qs-side-bottom"><div class="qs-side-progress" id="qs-side-progress"></div><div class="qs-side-meter"><i id="qs-side-meter"></i></div><div class="qs-side-powered" aria-label="Powered by GPStrategy by Mercanza"><span>Powered by</span><img src="assets/gpstrategy-logo.svg" width="140" height="33" alt="GPStrategy by Mercanza"></div></div>
 </aside>
 <div class="qs-main">
  <header class="qs-top"><div class="qs-breadcrumb"><span>COLANTA</span><b>/</b><strong id="qs-breadcrumb">Visión general</strong></div><div class="qs-top-right"><span class="qs-mock-tag"><i></i> ANÁLISIS COMERCIAL</span><button type="button" class="qs-top-home" data-a="home">Vista general</button></div></header>
  <div id="qs-frame" class="qs-frame"></div>
 </div>
 </div>`;
// Preserve the animated preparation screen until authentication and curriculum initialization finish.
const preparationScreen=document.querySelector('.ce-preload');
if(preparationScreen){
 document.body.insertAdjacentHTML('beforeend',root);
 const stagedApp=document.body.querySelector('.qs-app');
 if(stagedApp)stagedApp.style.display='none';
}else document.body.innerHTML=root;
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
 const kpis=guided?`<div class="qs-dashboard-kpis">${metric("VENTAS · ENE–JUN",shortMoney(sum.value),"COP · enero–junio")}${metric("PRESUPUESTO",shortMoney(sum.budget),"Mismo universo de selección")}${metric("CUMPLIMIENTO",sum.budget?percent(sum.value/sum.budget):"—","Ventas / presupuesto")}</div>`:`<div class="qs-clutter-grid">${["Ventas","Total","Facturación","Meta","Valor","Cumpl.","Importe","Registros","Var.","Vol.","Margen","General"].map((x,i)=>`<div><small>${x}</small><strong>${i%3===0?shortMoney(sum.value):i%3===1?shortMoney(sum.budget):percent(sum.budget?sum.value/sum.budget:0)}</strong></div>`).join("")}</div>`;
 const bars=`<div class="qs-dashboard-bars"><div class="qs-bars-heading"><b>${guided?"¿Dónde se concentra la desviación?":"Comparativo regional"}</b><small>${guided?"Ordenado por cumplimiento ascendente":"Enero–junio · COP"}</small></div>${byRegion.map(r=>`<div class="qs-bar-row"><span>${r.name}</span><div class="qs-bar-track"><i style="width:${Math.max(2,r.revenue/maxBudget*100)}%"></i></div><strong>${guided?percent(r.ratio):shortMoney(r.revenue)}</strong></div>`).join("")}</div>`;
 return `<div class="qs-dashboard ${guided?"qs-dashboard-good":"qs-dashboard-bad"}"><div class="qs-dashboard-title"><div><span class="qs-kicker">EXPLORADOR COMERCIAL · VENTAS</span><h3>${guided?"Cumplimiento presupuestal por región":"Ventas Dashboard 1"}</h3>${guided?"<p>Enero–junio de 2026 · importes en COP</p>":""}</div><span class="qs-dash-state">${guided?"ANÁLISIS GUIADO":"PANTALLA ACTUAL"}</span></div>
 <div class="qs-dashboard-selector">${selectors}</div>${kpis}${bars}${guided&&byRegion.length?`<div class="qs-answer-row"><span>MENOR CUMPLIMIENTO EN LA SELECCIÓN ACTUAL</span><strong>${byRegion[0].name} · ${percent(byRegion[0].ratio)}</strong></div>`:""}</div>`;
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
 <div class="qs-home-head"><div><span class="qs-kicker">QLIK SENSE / APRENDIZAJE APLICADO</span><h1>Mejoremos una aplicación,<br><em>decisión por decisión.</em></h1><p>Una aplicación comercial presenta seis problemas habituales de desarrollo. Descubre qué falla, comprende el criterio técnico y aplica una mejora que permanece en la solución.</p>
 <div class="qs-hero-actions">${btn(allDone?"summary":"start",`${allDone?"Ver la transformación completa":done()?`Continuar con ${names[next]}`:"Comenzar con arquitectura"} ${icon("arrow",18)}`,next,"qs-primary")}<span>6 prácticas · 1 caso integrado</span></div></div>
 <div class="qs-home-figure"><div class="qs-live-dot"><i></i> ESTADO DEL CASO</div><div class="qs-home-figure-title">Una cifra que no cuadra</div>${metric("PRESUPUESTO REPORTADO",money(10500000),"Deberían ser $6.500.000","qs-home-danger")}<div class="qs-home-comparison"><span>Presupuesto real</span><strong>${money(6500000)}</strong></div><div class="qs-home-figure-bottom">El recorrido revela qué decisión provoca la diferencia y cómo prevenirla.</div></div>
 </div>
 <div class="qs-home-lower"><div class="qs-home-lower-title"><span class="qs-kicker">LO QUE VAS A TRANSFORMAR</span><h2>Seis decisiones conectadas</h2></div><div class="qs-home-tiles">${caseInfo.map((p,i)=>`<button type="button" data-a="jump" data-v="${i}"><span class="qs-tile-top"><b>${String(i+1).padStart(2,"0")}</b>${state.completed[i]?'<i>✓ APLICADO</i>':""}</span><strong>${names[i]}</strong><small>${p.short}</small><span class="qs-tile-bottom">Explorar ${icon("arrow",16)}</span></button>`).join("")}</div></div>
 </div>`;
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
 const kind=c.audit?.kind==="expression"?"Expresión de objeto":c.audit?.kind==="ux"?"Diseño UX":"Script de carga";
 const fileType=c.audit?.kind==="expression"?"Expresion_de_objeto.txt":c.audit?.kind==="ux"?"Configuracion_de_hoja.txt":"Patron_Qlik.qvs";
 return {
  id:"concept-"+state.unit+"-"+state.selectedConcept,
  module:state.unit,concept:state.selectedConcept,detailed:false,
  title:c.title,
  context:c.example,
  kind,
  badge:c.audit?.status==="conservado"?"Ejemplo auditado":"Caso técnico revisado",
  assumption:c.audit?.assumption||"",
  references:[["Documentación oficial Qlik","https://help.qlik.com/en-US/cloud-services/"]],
  risk:{files:[{name:"Riesgo_"+fileType,code:c.before||"// Patrón a revisar"}],findings:[{file:0,line:1,title:"Identifica el riesgo",detail:c.risk}]},
  solution:{files:[{name:"Propuesta_"+fileType,label:"Propuesta",code:c.after||"// Consultar la documentación"}],
   phases:[{file:0,line:1,title:"Decisión y justificación",why:c.decision}],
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
  </div><div class="qs-code-editor-bottom"><span>REVISIÓN TÉCNICA DEL EJEMPLO</span><span>${mode==="risk"?"Puntos de revisión señalados":"Implementación por etapas"}</span></div>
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
 const riskInfo=`<div class="qs-tech-inspect-head"><span>${data.kind==="Diseño UX"?"REVISIÓN DE CONFIGURACIÓN":"REVISIÓN TÉCNICA"}</span><h4>${data.detailed?"Encuentra los puntos críticos":"Qué debe corregirse"}</h4><p>Selecciona un problema para identificar la línea del código donde ocurre.</p></div>
 <div class="qs-tech-findings">${findings.map((finding,i)=>btn("techFinding",`<span class="qs-find-index">${String(i+1).padStart(2,"0")}</span><span><strong>${escapeHtml(finding.title)}</strong><small>${escapeHtml(data.risk.files[finding.file]?.name||"Fragmento")} · L${finding.line}</small></span>`,i,i===selectedFinding?"selected":"")).join("")}</div>
 <div class="qs-tech-explanation"><b>¿POR QUÉ ES UN RIESGO?</b><p>${escapeHtml(findings[selectedFinding]?.detail||"Revisa el fragmento.")}</p></div>`;
 const stepInfo=`<div class="qs-tech-inspect-head"><span>REFACTORIZACIÓN GUIADA</span><h4>${data.detailed?"Las decisiones detrás del script":"Cómo implementar la mejora"}</h4><p>Recorre las etapas para entender qué cambia y por qué.</p></div>
 <div class="qs-tech-steps">${steps.map((st,i)=>btn("techPhase",`<span class="qs-step-index">${String(i+1).padStart(2,"0")}</span><span><strong>${escapeHtml(st.title)}</strong><small>${escapeHtml(data.solution.files[st.file]?.label||"Propuesta")}</small></span>`,i,i===selectedPhase?"selected":"")).join("")}</div>
 <div class="qs-tech-explanation is-good"><b>¿POR QUÉ ESTA DECISIÓN?</b><p>${escapeHtml(steps[selectedPhase]?.why||"Validar el resultado.")}</p></div>`;
 const riskEditor=`${fileTabs("techRiskFile",riskFiles,rf)}${codeEditor(riskFiles[rf],true,"risk",activeRisk,riskMarkers)}`;
 const solutionEditor=`${fileTabs("techFile",files,sf)}${codeEditor(files[sf],true,"proposal",activePhase,steps.filter(x=>x.file===sf).map(x=>x.line))}`;
 let body="";
 if(mode==="risk")body=`<div class="qs-tech-review-grid"><div class="qs-tech-code-col">${riskEditor}</div><aside class="qs-tech-inspector">${riskInfo}</aside></div>`;
 if(mode==="proposal")body=`<div class="qs-tech-review-grid"><div class="qs-tech-code-col">${solutionEditor}</div><aside class="qs-tech-inspector">${stepInfo}</aside></div>`;
 if(mode==="compare")body=`<div class="qs-tech-comparison"><div><div class="qs-tech-side-label is-risk">ANTES · PATRÓN CON RIESGO</div>${riskEditor}</div><div><div class="qs-tech-side-label is-good">DESPUÉS · PROPUESTA</div>${solutionEditor}</div></div><div class="qs-tech-compare-notes"><span>El cambio importante no es escribir más líneas, sino proteger la granularidad, la integridad y la trazabilidad del caso.</span></div>`;
 return `<section class="qs-technical-workbench" aria-label="Laboratorio técnico Qlik">
 <div class="qs-tech-top"><div class="qs-tech-top-left"><span class="qs-kicker">${data.kind==="Diseño UX"?"DISEÑO DEL FUNDAMENTO":data.kind==="Expresión de objeto"?"EXPRESIÓN DEL FUNDAMENTO":"CÓDIGO DEL FUNDAMENTO"} · ${escapeHtml(data.badge)}</span><h3>${data.detailed?"Analicemos la implementación":data.kind==="Diseño UX"?"Audita el diseño en Qlik Sense":data.kind==="Expresión de objeto"?"Analiza la expresión en Qlik Sense":"Revisa el ejemplo en Qlik Script"}</h3><p>${escapeHtml(data.context)}</p></div><span class="qs-tech-kind">${escapeHtml(data.kind)}</span></div>
 ${data.assumption?`<div class="qs-tech-assumption"><strong>SUPUESTOS Y ALCANCE DEL EJEMPLO</strong><p>${escapeHtml(data.assumption)}</p></div>`:""}
 <div class="qs-tech-workspace">
 <div class="qs-tech-toolbar"><div class="qs-tech-modebar" role="group" aria-label="Modo de revisión técnica">${btn("techMode","01 · Identificar riesgos","risk",mode==="risk"?"selected":"")}${btn("techMode","02 · Analizar propuesta","proposal",mode==="proposal"?"selected":"")}${btn("techMode","03 · Comparar","compare",mode==="compare"?"selected":"")}</div><div class="qs-tech-toolbar-helper">${mode==="risk"?"Revisa el código antes de corregirlo":mode==="proposal"?"Explora los archivos y las decisiones de implementación":"Contrasta ambas estrategias"}</div></div>
 ${body}
 </div>
 </section>`;
}

function officialDocs(){
 const docs=window.QLIK_OFFICIAL_RESOURCES?.modules?.[state.unit]||[];
 if(!docs.length)return "";
 const selected=docs.filter(item=>Array.isArray(item.focus)&&item.focus.includes(state.selectedConcept)).slice(0,3);
 const primary=selected.length?selected:docs.slice(0,3);
 const primaryUrls=new Set(primary.map(item=>item.url));
 const additional=docs.filter(item=>!primaryUrls.has(item.url));
 const c=unit().concepts[state.selectedConcept];
 const card=item=>`<a class="qs-topic-doc-card" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" aria-label="Abrir documentación oficial de Qlik: ${escapeHtml(item.title)}">
 <span class="qs-topic-doc-icon">${icon("book",17)}</span>
 <span class="qs-topic-doc-title"><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.description)}</small></span>
 <span class="qs-topic-doc-arrow">↗</span>
 </a>`;
 return `<details class="qs-topic-sources" data-module="${state.unit}" data-concept="${state.selectedConcept}">
 <summary class="qs-topic-sources-toggle">
   <span class="qs-topic-toggle-title">${icon("book",18)}<strong>DOCUMENTACIÓN OFICIAL QLIK</strong></span>
   <span class="qs-topic-toggle-actions"><span class="qs-topic-toggle-count">${docs.length} recursos</span><span class="qs-topic-toggle-caption">Consultar enlaces</span><span class="qs-topic-toggle-chevron" aria-hidden="true">${icon("arrow",17)}</span></span>
 </summary>
 <div class="qs-topic-sources-content">
 <div class="qs-topic-sources-head"><div><h3>Profundiza en ${escapeHtml(c.title.toLowerCase())}</h3><p>Documentación relacionada con el fundamento y su implementación en Qlik Sense.</p></div></div>
 <div class="qs-topic-featured"><div class="qs-topic-source-label">RECOMENDADOS PARA ESTE FUNDAMENTO</div><div class="qs-topic-featured-grid">${primary.map(card).join("")}</div></div>
 <div class="qs-topic-more-sources"><div class="qs-topic-source-label">MÁS DOCUMENTACIÓN DEL MÓDULO</div><div class="qs-topic-doc-compact">${additional.map(d=>`<a href="${escapeHtml(d.url)}" target="_blank" rel="noopener noreferrer"><span>${escapeHtml(d.title)}</span><small>${escapeHtml(d.group)}</small><b>↗</b></a>`).join("")}</div></div>
 </div>
 </details>`;
}

function conceptLibrary(){return updatedConceptLibrary();}

function updatedConceptLibrary(){
 const concepts=unit().concepts;
 const c=concepts[state.selectedConcept]||concepts[0];
 return `<div class="qs-fundamentals">
 <div class="qs-fundamentals-top"><div><span class="qs-kicker">LOS FUNDAMENTOS DE ${escapeHtml(names[state.unit].toUpperCase())}</span><h2>Comprende cada decisión y aplícala en el código.</h2><p>Selecciona un fundamento para revisar su explicación, la situación de negocio y su implementación en Qlik Sense.</p></div><span class="qs-fundamentals-count">06 FUNDAMENTOS</span></div>
 <div class="qs-fundamentals-nav" role="tablist" aria-label="Fundamentos de ${escapeHtml(names[state.unit])}">
 ${concepts.map((x,i)=>btn("concept",`<span class="qs-fundamental-num">${String(i+1).padStart(2,"0")}</span><span class="qs-fundamental-name">${escapeHtml(x.title)}</span><span class="qs-fundamental-indicator">${i===state.selectedConcept?"●":"↗"}</span>`,i,`qs-fundamental-button ${i===state.selectedConcept?"selected":""}`)).join("")}
 </div>
 <article class="qs-concept-unified">
 <div class="qs-concept-lesson"><div class="qs-concept-path"><span>FUNDAMENTO ${String(state.selectedConcept+1).padStart(2,"0")} / 06</span><span>${escapeHtml(c.eyebrow)}</span></div>
 <h2>${escapeHtml(c.title)}</h2><p class="qs-concept-explanation">${escapeHtml(c.what)}</p>
 <div class="qs-concept-principles"><section><div class="qs-principle-label risk">${icon("info",16)} QUÉ DEBEMOS EVITAR</div><p>${escapeHtml(c.risk)}</p></section><section><div class="qs-principle-label positive">${icon("check",16)} BUENA PRÁCTICA</div><p>${escapeHtml(c.decision)}</p></section></div>
 <div class="qs-concept-application"><div><span>ASÍ SE VE EN EL CASO COMERCIAL</span><p>${escapeHtml(c.example)}</p></div><div class="qs-concept-application-icon">${icon("arrow",23)}</div></div>
 </div>
 ${codeWorkshop()}
 ${officialDocs()}
 </article>
 </div>`;
}

function understand(){
 return `${stepHeader()}
 <div class="qs-concept-zone">${conceptLibrary()}</div>
 ${actionRow(btn("forward",`Aplicarlo en el caso ${icon("arrow",18)}`,"","qs-primary"))}`;
}
function optionCard(act,value,title,body,selected){
 return `<button type="button" data-a="${act}" data-v="${escapeHtml(value)}" aria-pressed="${selected?"true":"false"}" class="qs-option ${selected?"picked":""}"><span class="qs-radio">${selected?'<i></i>':""}</span><span><strong>${title}</strong><small>${body}</small></span>${selected?`<span class="qs-option-check">${icon("check",16)}</span>`:""}</button>`;
}
function interventionSpec(){
 if(window.ColantaLabV16)return window.ColantaLabV16.spec(state.unit);
 return [
 {label:"ARQUITECTURA",title:"Evita que tres aplicaciones procesen los mismos datos por separado",issue:"Ventas, margen y distribución consultan el ERP y calculan la información con reglas distintas.",task:"Cambia el recorrido de los datos para que las tres aplicaciones compartan la extracción y las reglas.",target:"Una extracción al ERP, un conjunto de QVD preparado y tres aplicaciones que lo reutilizan.",steps:1},
 {label:"MODELO ASOCIATIVO",title:"Corrige un presupuesto que aparece duplicado",issue:"El dashboard muestra $10.500.000 de presupuesto, aunque la meta aprobada es $6.500.000.",task:"Cambia la relación entre facturas y presupuesto sin modificar los importes de origen.",target:"Presupuesto de $6.500.000 y cumplimiento de 76,92 %.",steps:1},
 {label:"SCRIPTS DE CARGA",title:"Reconstruye el total correcto de las facturas",issue:"Una factura fue anulada, otra fue corregida y hay una nueva. La carga sigue contando registros antiguos.",task:"Aplica los cambios a las facturas y comprueba el resultado antes de registrar la carga como validada.",target:"Solo F002 y F003 vigentes, con un total de $215.000.",steps:3},
 {label:"RENDIMIENTO",title:"Identifica qué medir antes de optimizar",issue:"La recarga es lenta, la memoria está alta y un gráfico tarda en responder. Son tres causas potencialmente distintas.",task:"Para cada síntoma, selecciona el indicador que permitiría comprobar una mejora real.",target:"Tres mediciones correctas: recarga, memoria y respuesta del objeto.",steps:3},
 {label:"ESTÁNDARES Y MANTENIMIENTO",title:"Resuelve cuatro problemas antes de publicar",issue:"Dos hojas muestran Ventas Netas con fórmulas distintas y no existen pruebas ni responsables claros.",task:"Elige la acción que resuelve cada hallazgo de la revisión técnica.",target:"Definición única, responsable, pruebas y permisos revisados.",steps:4},
 {label:"VISUALIZACIÓN",title:"Encuentra la región con menor cumplimiento",issue:"El dashboard tiene demasiadas tarjetas y no es evidente dónde está el problema.",task:"Organiza la vista y usa la comparación regional para identificar la región con menor cumplimiento.",target:"Vista enfocada y región Occidente identificada.",steps:2}
 ];
}

function interventionProgress(){
 if(window.ColantaLabV16)return window.ColantaLabV16.progress(state.unit);
 const e=state.edits;
 const progress=[
  Number(e.arch==="qvd"),
  Number(e.model==="associate"),
  ["replace","delete","validate"].filter(k=>e.script[k]===true).length,
  ["reload","memory","object"].filter(k=>e.perf[k]===({"reload":"reload_time","memory":"ram_used","object":"object_response"}[k])).length,
  ["owner","metric","test","access"].filter(k=>e.gov[k]===({"owner":"define_owner","metric":"master_measure","test":"reconcile","access":"test_reduction"}[k])).length,
  Number(e.ux==="guided")+Number(e.ux==="guided"&&e.region==="Occidente")
 ];
 return {done:progress[state.unit],total:interventionSpec()[state.unit].steps};
}

function interventionChoice(action,value,headline,detail,selected=false){
 const initial=(action==="arch"&&value==="direct")||(action==="model"&&value==="join")||(action==="ux"&&value==="clutter");
 return `<button type="button" class="qs-intervention-choice ${selected?"chosen":""} ${selected&&initial?"is-risk-choice":""}" data-a="${action}" data-v="${escapeHtml(value)}" aria-pressed="${selected?"true":"false"}"><span class="qs-intervention-choice-marker">${selected?(initial?"!":icon("check",15)):""}</span><span class="qs-intervention-choice-text"><strong>${escapeHtml(headline)}</strong><small>${escapeHtml(detail)}</small></span>${selected?`<span class="qs-intervention-selected">${initial?"ESTADO INICIAL":"CAMBIO APLICADO"}</span>`:""}</button>`;
}

function interventionFeedback(done,message,detail=""){
 return `<div class="qs-intervention-feedback ${done?"is-resolved":"is-pending"}"><span class="qs-intervention-feedback-icon">${icon(done?"check":"info",19)}</span><div><strong>${done?"Cambio aplicado":"Resultado actual"}</strong><p>${escapeHtml(message)}</p>${detail?`<small>${escapeHtml(detail)}</small>`:""}</div></div>`;
}

function interventionView(){
 if(window.ColantaLabV16)return window.ColantaLabV16.render(state.unit);
 const e=state.edits;
 if(state.unit===0){
  const right=e.arch==="qvd";
  return `<div class="qs-intervention-work">
   <div class="qs-intervention-action"><span class="qs-intervention-eyebrow">TU DECISIÓN · FLUJO DE DATOS</span><h3>¿De dónde obtendrán los datos las aplicaciones?</h3><p>Elige una estrategia. Observa qué cambia en el recorrido de los datos.</p><div class="qs-intervention-choice-list">
   ${interventionChoice("arch","direct","Cada aplicación lee directamente el ERP","Ventas, margen y distribución repiten extracciones y transformaciones.",!right)}
   ${interventionChoice("arch","qvd","Una carga prepara los datos para las tres","El ERP se consulta en una tarea común; los modelos se reutilizan en QVD.",right)}
   </div></div>
   <div class="qs-intervention-effect"><div class="qs-intervention-preview-top"><span>ESTO ES LO QUE CAMBIA</span><b>${right?"EXTRACCIÓN COMPARTIDA":"EXTRACCIONES INDEPENDIENTES"}</b></div>
    <div class="qs-architecture-map"><div class="qs-architecture-origin"><span>ORIGEN</span><strong>ERP</strong></div>
     <div class="qs-architecture-path ${right?"is-single":"is-multiple"}">${right?`<span class="qs-architecture-line"></span><div class="qs-architecture-qvd"><small>UNA EXTRACCIÓN</small><strong>QVD de ventas</strong><small>Reglas compartidas</small></div><span class="qs-architecture-line"></span>`:`<div class="qs-architecture-arrows">↗<br>→<br>↘</div>`}</div>
     <div class="qs-architecture-apps">${["Ventas","Margen","Distribución"].map(x=>`<div><small>APP</small><strong>${x}</strong></div>`).join("")}</div></div>
    <div class="qs-intervention-kpis"><div><small>LECTURAS DIRECTAS AL ERP</small><strong>${right?"1":"3"}</strong></div><div><small>DEFINICIÓN DE VENTA NETA</small><strong>${right?"1 compartida":"3 independientes"}</strong></div></div>
    ${interventionFeedback(right,right?"Las tres aplicaciones pueden trabajar sobre los mismos datos preparados.":"Las tres aplicaciones siguen extrayendo y transformando los datos por separado.",right?"La recarga común debe actualizarse antes de que las aplicaciones consuman los QVD.":"Prueba la extracción compartida y compara cuántas lecturas se hacen al ERP.")}
   </div></div>`;
 }
 if(state.unit===1){
  const right=e.model==="associate";
  return `<div class="qs-intervention-work"><div class="qs-intervention-action"><span class="qs-intervention-eyebrow">TU DECISIÓN · RELACIÓN ENTRE TABLAS</span><h3>¿Cómo integrarías ventas y presupuesto?</h3><p>El presupuesto tiene una fila por producto y mes; las ventas tienen varias facturas por producto.</p><div class="qs-intervention-choice-list">
   ${interventionChoice("model","join","Agregar el presupuesto a cada factura (JOIN)","La meta de P01 se copia en F001 y F002.",!right)}
   ${interventionChoice("model","associate","Mantener los dos hechos y asociarlos por claves","Se conserva una única meta para P01 y otra para P02.",right)}
   </div></div>
   <div class="qs-intervention-effect"><div class="qs-intervention-preview-top"><span>TOTALES CALCULADOS CON LA ESTRATEGIA ELEGIDA</span><b>${right?"CONCILIADOS":"PRESUPUESTO DUPLICADO"}</b></div>
    <div class="qs-intervention-budget"><div><small>VENTAS</small><strong>$5.000.000</strong></div><div class="${right?"is-good":"is-risk"}"><small>PRESUPUESTO</small><strong>${right?"$6.500.000":"$10.500.000"}</strong></div><div><small>CUMPLIMIENTO</small><strong>${right?"76,92 %":"47,62 %"}</strong></div></div>
    <div class="qs-intervention-table-wrap"><table class="qs-intervention-table"><thead><tr><th>FACTURA</th><th>PRODUCTO</th><th>VENTA</th><th>${right?"PRESUPUESTO DEL PRODUCTO":"PRESUPUESTO DESPUÉS DEL JOIN"}</th></tr></thead><tbody>
    ${[["F001","P01","$2.000.000",right?"P01 → $4.000.000":"$4.000.000"],["F002","P01","$1.000.000",right?"Se utiliza la misma meta P01":"$4.000.000"],["F003","P02","$2.000.000",right?"P02 → $2.500.000":"$2.500.000"]].map(row=>`<tr>${row.map(cell=>`<td>${escapeHtml(cell)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
    ${interventionFeedback(right,right?"El presupuesto vuelve a $6.500.000 porque se conserva una meta por producto.":"El JOIN reproduce la misma meta P01 en F001 y F002, por lo que el presupuesto aparece inflado.","Compara las dos facturas de P01 y revisa cómo cambia el denominador del cumplimiento.")}
   </div></div>`;
 }
 if(state.unit===2){
  const changes=[
   {id:"delete",n:"F001",event:"FACTURA ANULADA",before:"$220.000",after:"Se excluye del total",button:"Excluir factura anulada",note:"Debe dejar de contar"},
   {id:"replace",n:"F002",event:"IMPORTE CORREGIDO",before:"$120.000",after:"$125.000",button:"Actualizar importe",note:"Sustituir, no duplicar"},
   {id:"validate",n:"CONTROL FINAL",event:"VERIFICAR LA CARGA",before:"Sin revisión",after:"2 facturas · $215.000",button:"Conciliar total y filas",note:"Comprobar después de corregir"}
  ];
  const rows=[{id:"F001",value:220000,active:!e.script.delete},{id:"F002",value:e.script.replace?125000:120000,active:true},{id:"F003",value:90000,active:true}];
  const total=rows.filter(r=>r.active).reduce((sum,r)=>sum+r.value,0);
  const numbersOK=e.script.delete&&e.script.replace;
  const allOK=numbersOK&&e.script.validate;
  return `<div class="qs-intervention-work"><div class="qs-intervention-action"><span class="qs-intervention-eyebrow">TU DECISIÓN · ACTUALIZACIONES DE FACTURAS</span><h3>Reconstruye el histórico vigente</h3><p>Se registraron tres novedades. Aplica cada operación y observa cómo cambia el total.</p>
    <div class="qs-intervention-tasklist">${changes.map((c,i)=>`<div class="qs-intervention-task ${e.script[c.id]?"is-complete":""}">
    <div class="qs-intervention-task-heading"><span>${String(i+1).padStart(2,"0")}</span><div><b>${c.n} · ${c.event}</b><small>${c.note}</small></div></div>
    <div class="qs-intervention-task-body"><span>${e.script[c.id]?c.after:c.before}</span><button type="button" data-a="script" data-v="${c.id}" ${c.id==="validate"&&!numbersOK?"disabled":""}>${e.script[c.id]?"✓ "+(c.id==="validate"?"Total conciliado":"Cambio aplicado"):c.button}</button></div>
    </div>`).join("")}</div>
    </div><div class="qs-intervention-effect"><div class="qs-intervention-preview-top"><span>FACTURAS QUE ENTRAN AL TOTAL</span><b>${allOK?"CONCILIADO":"ACTUALIZACIÓN EN CURSO"}</b></div>
    <div class="qs-intervention-records">${rows.map(r=>`<div class="${r.active?"is-active":"is-excluded"}"><span>${r.id}</span><strong>${money(r.value)}</strong><small>${r.active?"Cuenta en el total":"ANULADA"}</small></div>`).join("")}</div>
    <div class="qs-intervention-big-total"><small>IMPORTE DE FACTURAS VIGENTES</small><strong>${money(total)}</strong><span>${rows.filter(r=>r.active).length} facturas vigentes</span></div>
    ${interventionFeedback(allOK,allOK?"F001 queda excluida, F002 se actualiza y F003 permanece vigente.":numbersOK?"Las facturas ya suman $215.000. Falta registrar la conciliación del total y las filas.":"El total aún incluye una factura anulada o un importe que todavía debe corregirse.",allOK?"El conjunto final tiene 2 facturas y $215.000.":"Aplica primero la anulación de F001 y la corrección de F002. La conciliación se habilitará después.")}
    </div></div>`;
 }
 if(state.unit===3){
  const items=[
   {id:"reload",title:"La recarga tarda demasiado",question:"¿Qué dato necesitas para identificar qué etapa es lenta?",options:[["reload_time","Duración de extracción, transformación y guardado"],["app_size","Tamaño del archivo de aplicación"],["sheet_count","Número de hojas publicadas"]],right:"reload_time",consequence:"Permite comparar las etapas de recarga en las mismas condiciones."},
   {id:"memory",title:"El modelo consume mucha memoria",question:"¿Qué conviene revisar para explicar el consumo?",options:[["ram_used","Memoria consumida, campos y cardinalidades"],["chart_colors","Cantidad de colores de los gráficos"],["reload_schedule","Hora de inicio de recarga"]],right:"ram_used",consequence:"Permite relacionar memoria con la estructura del modelo."},
   {id:"object",title:"Un gráfico tarda en responder",question:"¿Qué medirías para determinar si mejora?",options:[["object_response","Tiempo del objeto con los mismos filtros"],["qvf_bytes","Peso del archivo QVF"],["sheet_title","Longitud del título de la hoja"]],right:"object_response",consequence:"Permite comparar la respuesta del objeto antes y después."}
  ];
  const checked=items.filter(item=>e.perf[item.id]===item.right).length;
  return `<div class="qs-intervention-work"><div class="qs-intervention-action"><span class="qs-intervention-eyebrow">TU DECISIÓN · DIAGNÓSTICO DE RENDIMIENTO</span><h3>Tres síntomas; tres preguntas diferentes</h3><p>Elige una medición por síntoma. No necesitas inventar tiempos ni porcentajes de mejora.</p>
    <div class="qs-intervention-question-list">${items.map((item,i)=>`<div class="qs-intervention-question"><div class="qs-intervention-question-head"><span>${String(i+1).padStart(2,"0")}</span><div><strong>${item.title}</strong><small>${item.question}</small></div></div>
    <div class="qs-intervention-answer-choices">${item.options.map(([value,label])=>`<button type="button" class="${e.perf[item.id]===value?(value===item.right?"selected":"selected is-risk-choice"):""}" data-a="perfPick" data-v="${item.id+"|"+value}">${e.perf[item.id]===value?"●":"○"} ${escapeHtml(label)}</button>`).join("")}</div></div>`).join("")}</div>
   </div><div class="qs-intervention-effect"><div class="qs-intervention-preview-top"><span>PROTOCOLO DE MEDICIÓN</span><b>${checked} DE 3 INDICADORES CORRECTOS</b></div>
    <div class="qs-intervention-result-list">${items.map(item=>`<div class="${e.perf[item.id]===item.right?"correct":e.perf[item.id]?"incorrect":""}"><span>${e.perf[item.id]===item.right?"✓":e.perf[item.id]?"!":"—"}</span><div><strong>${item.title}</strong><small>${e.perf[item.id]===item.right?item.consequence:e.perf[item.id]?"Ese dato no permite aislar el problema; elige otra medición.":"Pendiente de seleccionar la medición."}</small></div></div>`).join("")}</div>
    ${interventionFeedback(checked===3,checked===3?"Elegiste una medición adecuada para cada síntoma.":"Falta identificar una o más mediciones adecuadas. Revisa las tarjetas señaladas.",checked===3?"El siguiente paso técnico es medir en condiciones equivalentes.":"El tamaño del archivo o el número de hojas no permiten demostrar por sí solos una mejora.")}
   </div></div>`;
 }
 if(state.unit===4){
  const questions=[
   {id:"owner",problem:"No está claro quién aprueba Ventas Netas",options:[["define_owner","Asignar responsable y aprobar la definición"],["rename_app","Cambiar el nombre de la aplicación"]],good:"define_owner",resolution:"Existe una persona responsable de aprobar el cálculo."},
   {id:"metric",problem:"Dos hojas usan fórmulas distintas",options:[["master_measure","Unificar el cálculo en una medida maestra"],["copy_kpi","Copiar visualmente las dos tarjetas"]],good:"master_measure",resolution:"Ambas hojas reutilizan la misma fórmula."},
   {id:"test",problem:"Nadie comprobó los resultados de la recarga",options:[["reconcile","Conciliar importes y filas con el origen"],["success_only","Confiar únicamente en el mensaje de recarga exitosa"]],good:"reconcile",resolution:"Los resultados se contrastan con su fuente."},
   {id:"access",problem:"No se han probado los permisos de los usuarios",options:[["test_reduction","Probar acceso y reducción de datos por perfil"],["app_access","Asumir que tener acceso a la app es suficiente"]],good:"test_reduction",resolution:"Los permisos se verifican usando los perfiles previstos."}
  ];
  const ready=questions.filter(q=>e.gov[q.id]===q.good).length;
  return `<div class="qs-intervention-work"><div class="qs-intervention-action"><span class="qs-intervention-eyebrow">TU DECISIÓN · REVISIÓN ANTES DE PUBLICAR</span><h3>Resuelve los cuatro hallazgos</h3><p>Para cada situación selecciona una corrección. No todas las acciones garantizan la calidad del desarrollo.</p>
    <div class="qs-intervention-question-list">${questions.map((q,i)=>`<div class="qs-intervention-question"><div class="qs-intervention-question-head"><span>${String(i+1).padStart(2,"0")}</span><div><strong>${q.problem}</strong><small>¿Qué acción aplicarías?</small></div></div><div class="qs-intervention-answer-choices">${q.options.map(([value,label])=>`<button type="button" class="${e.gov[q.id]===value?(value===q.good?"selected":"selected is-risk-choice"):""}" data-a="govPick" data-v="${q.id+"|"+value}">${e.gov[q.id]===value?"●":"○"} ${escapeHtml(label)}</button>`).join("")}</div></div>`).join("")}</div>
    </div><div class="qs-intervention-effect"><div class="qs-intervention-preview-top"><span>ESTADO DE LA REVISIÓN</span><b>${ready} DE 4 HALLAZGOS RESUELTOS</b></div>
    <div class="qs-intervention-approval"><div><strong>${ready}/4</strong><span>Controles correctos</span></div><span class="${ready===4?"approved":"pending"}">${ready===4?"LISTO PARA REVISIÓN FINAL":"AÚN REQUIERE CORRECCIONES"}</span></div>
    <div class="qs-intervention-result-list">${questions.map(q=>`<div class="${e.gov[q.id]===q.good?"correct":e.gov[q.id]?"incorrect":""}"><span>${e.gov[q.id]===q.good?"✓":e.gov[q.id]?"!":"—"}</span><div><strong>${q.problem}</strong><small>${e.gov[q.id]===q.good?q.resolution:e.gov[q.id]?"Esa acción no resuelve el hallazgo. Revisa las opciones.":"Pendiente de resolver."}</small></div></div>`).join("")}</div>
    ${interventionFeedback(ready===4,ready===4?"Se resolvieron los cuatro hallazgos: responsable, definición común, conciliación y permisos.":"La revisión todavía tiene hallazgos pendientes o acciones que no corrigen el problema.",ready===4?"Documenta los resultados de las pruebas antes de publicar.":"Revisa las tarjetas con advertencia y elige una corrección aplicable.")}
   </div></div>`;
 }
 const guided=e.ux==="guided";
 const selected=e.region==="Occidente";
 return `<div class="qs-intervention-ux">
 <div class="qs-intervention-action"><span class="qs-intervention-eyebrow">TU DECISIÓN · EXPERIENCIA DE USUARIO</span><h3>Haz que el dashboard responda una pregunta</h3><p>¿Cuál es la región con menor cumplimiento presupuestal?</p>
 <div class="qs-intervention-ux-task"><span>01</span><div><strong>Ordena la información</strong><p>Elige una vista que permita comparar ventas y presupuestos.</p>
 ${interventionChoice("ux","clutter","Mantener las 12 tarjetas","Los indicadores compiten por la atención.",!guided)}
 ${interventionChoice("ux","guided","Mostrar cumplimiento por región","Prioriza KPI, contexto y comparación regional.",guided)}</div></div>
 <div class="qs-intervention-ux-task"><span>02</span><div><strong>Identifica la región</strong><p>${guided?"Observa las barras del panel y selecciona la región con menor cumplimiento.":"Primero reorganiza la vista para comparar el cumplimiento."}</p></div></div>
 </div>
 <div class="qs-intervention-ux-preview"><div class="qs-intervention-preview-top"><span>EL DASHBOARD CAMBIA CON TUS DECISIONES</span><b>${guided?"COMPARACIÓN REGIONAL":"VISTA SATURADA"}</b></div>
 ${dashboard(guided)}
 ${interventionFeedback(guided&&selected,guided&&selected?"Identificaste Occidente como la región de menor cumplimiento.":guided?"La vista ya permite comparar regiones. Selecciona la de menor porcentaje en el gráfico.":"La vista todavía tiene demasiados KPI y no destaca claramente las diferencias regionales.",guided&&selected?"El período y los filtros permanecen visibles.":"Primero reorganiza la vista; después utiliza el gráfico para encontrar la región.")}
 </div></div>`;
}

function intervene(){
 // v15.1: modern labs return one spec object; legacy mode returns a list.
 const mission=window.ColantaLabV16?interventionSpec():interventionSpec()[state.unit];
 const p=interventionProgress();
 const completed=correct();
 const tip=window.ColantaLabV16?(completed?"Los tres fragmentos superaron la revisión estructural. Continúa al examen integral.":`${p.done} de ${p.total} fragmentos revisados. Escribe código o configuración y ejecuta el diagnóstico del taller.`):(completed?"La intervención cumple el objetivo. Puedes revisar el resultado.":`Llevas ${p.done} de ${p.total} ${p.total===1?"decisión correcta":"decisiones correctas"}. Observa la consecuencia de cada cambio antes de verificar.`);
 return `${stepHeader()}
 <section class="qs-intervention" aria-label="Intervención práctica">
 <div class="qs-intervention-head"><div><span class="qs-section-n">03 · INTERVENIR / TALLER DE CONSTRUCCIÓN · ${mission.label}</span><h2>${escapeHtml(mission.title)}</h2><p>${escapeHtml(mission.issue)}</p></div><div class="qs-intervention-head-status"><span>OBJETIVO DE LA ACTIVIDAD</span><strong>${escapeHtml(mission.target)}</strong></div></div>
 <div class="qs-intervention-instruction"><span class="qs-intervention-instruction-icon">${icon("wrench",22)}</span><div><small>QUÉ DEBES HACER</small><p>${escapeHtml(mission.task)}</p></div></div>
 <div class="qs-experiment-surface">${interventionView()}</div>
 </section>
 <div class="qs-inline-error" role="status" ${state.error?"":"hidden"}>${state.error?`${icon("info",18)} ${escapeHtml(state.error)}`:""}</div>
 <div class="qs-intervention-completion"><div class="qs-intervention-progress"><span>${completed?"INTERVENCIÓN COMPLETADA":"PROGRESO DE LA INTERVENCIÓN"}</span><strong>${p.done} / ${p.total}</strong><div class="qs-intervention-progress-track"><i style="width:${p.done/p.total*100}%"></i></div><small>${tip}</small></div></div>
 ${actionRow(btn("validate",`${completed?"Continuar al examen integral":"Finalizar taller y continuar"} ${icon("arrow",18)}`,"",`qs-primary ${completed?"":"qs-primary-ready"}`))}`;
}
function qualitySpec(){return window.QLIK_ACCEPTANCE_TESTS?.[state.unit]||null}

function qualityState(){return state.quality?.[state.unit]||{choice:"",ran:false}}

function qualityPassed(){return Boolean(window.ColantaEvaluation?.isPassed(state.unit));}

function qualityChoice(id){
 const t=qualitySpec();
 return t?.choices?.find(x=>x.id===id)||null;
}

function verificationChart(spec){
 if(!spec.chart)return "";
 const rows=spec.chart.map(([name,value,budget])=>({name,value,budget,ratio:value/budget*100}));
 return `<div class="qs-qa-chart">
  <div class="qs-qa-chart-legend"><span>REGIÓN</span><span>VENTAS / PRESUPUESTO</span><span>CUMPLIMIENTO</span></div>
  ${rows.map(r=>`<div class="qs-qa-chart-row"><strong>${escapeHtml(r.name)}</strong><div class="qs-qa-chart-track"><i style="width:${r.ratio.toFixed(2)}%"></i></div><span>${r.ratio.toFixed(0)} %</span></div>`).join("")}
  <p>Lee el porcentaje de cumplimiento, no solo el total vendido.</p>
 </div>`;
}

function verificationResult(spec){
 const q=qualityState(),chosen=qualityChoice(q.choice),passed=qualityPassed();
 if(!q.ran||!chosen)return `<div class="qs-qa-result qs-qa-result-empty" aria-live="polite"><div class="qs-qa-result-pictogram">${icon("search",25)}</div><div><span>PRUEBA PENDIENTE</span><strong>El resultado todavía no se ha comprobado.</strong><p>Selecciona una decisión y pulsa «Ejecutar prueba» para revisar sus consecuencias.</p></div></div>`;
 return `<div class="qs-qa-result ${passed?"qs-qa-result-pass":"qs-qa-result-fail"}" aria-live="polite">
 <div class="qs-qa-result-hero"><div class="qs-qa-result-mark">${icon(passed?"check":"info",27)}</div><div><span>${passed?"PRUEBA SUPERADA":"PRUEBA NO SUPERADA"}</span><h3>${escapeHtml(chosen.outcome)}</h3><p>${escapeHtml(chosen.reason)}</p></div></div>
 <div class="qs-qa-assertions"><div class="qs-qa-assertions-title"><span>RESULTADOS DEL NUEVO ESCENARIO</span><span>${chosen.rows.filter(x=>x[2]==="pass").length} / ${chosen.rows.length} criterios cumplidos</span></div>
 ${chosen.rows.map(r=>`<div class="qs-qa-assertion"><span class="${r[2]==="pass"?"ok":"bad"}">${r[2]==="pass"?icon("check",15):"!"}</span><b>${escapeHtml(r[0])}</b><strong>${escapeHtml(r[1])}</strong></div>`).join("")}</div>
 ${passed?`<div class="qs-qa-learning"><span>LO QUE ACABAS DE DEMOSTRAR</span><p>${escapeHtml(spec.takeaway)}</p></div>`:`<div class="qs-qa-retry-help">Revisa la causa y prueba otra decisión. El criterio se valida cuando también funciona ante este cambio.</div>`}
 </div>`;
}

function verificationBody(){
 const spec=qualitySpec();
 if(!spec)return "";
 const q=qualityState(),passed=qualityPassed();
 return `<div class="qs-qa-workspace">
 <div class="qs-qa-event">
  <div class="qs-qa-event-top"><span class="qs-qa-label">SITUACIÓN IMPREVISTA</span><span class="qs-qa-event-flag">${icon("info",16)} Nuevo escenario</span></div>
  <h3>${escapeHtml(spec.title)}</h3><p>${escapeHtml(spec.event)}</p>
  <div class="qs-qa-facts">${spec.facts.map(([key,value])=>`<div><small>${escapeHtml(key)}</small><strong>${escapeHtml(value)}</strong></div>`).join("")}</div>
  ${verificationChart(spec)}
 </div>
 <div class="qs-qa-decision">
  <div class="qs-qa-decision-intro"><span class="qs-qa-label">TU DECISIÓN</span><h3>${escapeHtml(spec.question)}</h3><p>Elige una respuesta y ejecuta la prueba para conocer sus consecuencias.</p></div>
  <div class="qs-qa-choices">${spec.choices.map((option,i)=>`<button type="button" class="qs-qa-choice ${q.choice===option.id?"chosen":""}" data-a="qaPick" data-v="${escapeHtml(option.id)}" aria-pressed="${q.choice===option.id?"true":"false"}"><span class="qs-qa-choice-id">${String.fromCharCode(65+i)}</span><span><strong>${escapeHtml(option.title)}</strong><small>${escapeHtml(option.desc)}</small></span><span class="qs-qa-radio">${q.choice===option.id?"●":"○"}</span></button>`).join("")}</div>
  <div class="qs-qa-actions"><button type="button" class="qs-qa-run" data-a="qaRun" ${!q.choice?"disabled":""}>${icon("check",17)} ${q.ran?"Volver a ejecutar la prueba":"Ejecutar prueba"}</button>${q.ran?btn("qaRetry","Probar otra decisión","", "qs-qa-reset"):""}<span>${q.ran?(passed?"Validación completada":"Ajusta tu decisión y repite la prueba"):"Selecciona una decisión para comenzar"}</span></div>
  ${verificationResult(spec)}
 </div>
 </div>`;
}

function verify(){
 const passed=qualityPassed();
 return `${stepHeader()}
 <div class="ce-stage">${window.ColantaEvaluation?.render(state.unit)||"<p>La evaluación no está disponible.</p>"}</div>
 ${actionRow(`<button type="button" data-a="advance" class="qs-primary qs-qa-advance" ${passed?"":"disabled"}>${passed?"Evaluación aprobada · continuar":"Aprueba la evaluación para continuar"} ${icon("arrow",18)}</button>`)}`;
}
function lesson(){
 const screens=[detect,understand,intervene,verify];
 return `<div class="qs-scroll qs-lesson">${screens[state.step]() }
 <footer class="qs-lesson-footer"><button type="button" data-a="reset">Reiniciar recorrido</button></footer></div>`;
}
function resultScreen(){
 return `<div class="qs-scroll qs-result"><span class="qs-kicker">RESULTADO / EVOLUCIÓN DE LA APLICACIÓN</span><div class="qs-result-hero"><div><h1>De seis problemas<br>a seis criterios comprobables.</h1><p>El recorrido reúne las decisiones aplicadas sobre arquitectura, modelo, scripts, rendimiento, gobierno y experiencia de análisis.</p><div class="qs-result-actions">${btn("jump","Volver a una práctica",0,"qs-secondary")}${btn("home","Ir a la vista general",0,"qs-soft")}</div></div><div class="qs-result-score"><strong>${done()}/6</strong><span>PRÁCTICAS CONCLUIDAS</span></div></div>
 <div class="qs-result-grid">${caseInfo.map((v,i)=>`<button type="button" data-a="jump" data-v="${i}" class="${state.completed[i]?"complete":""}"><span>${icon(icons[i],24)}</span><strong>${names[i]}</strong><p>${escapeHtml(v.success)}</p><small>${state.completed[i]?"✓ Mejora aplicada":"Revisar esta práctica"} ${icon("arrow",15)}</small></button>`).join("")}</div>
 <div class="qs-result-dashboard"><span class="qs-kicker">LA VISTA COMERCIAL DESPUÉS DE MEJORARLA</span>${dashboard(true,true)}</div>
 </div>`;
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
       lab.innerHTML=interventionView();
       const progress=frame.querySelector(".qs-intervention-completion");
       if(progress){
         const fresh=interventionProgress();
         const all=correct();
         progress.innerHTML=`<div class="qs-intervention-progress"><span>${all?"ENTREGABLES REVISADOS":"PROGRESO DEL TALLER"}</span><strong>${fresh.done} / ${fresh.total}</strong><div class="qs-intervention-progress-track"><i style="width:${fresh.done/fresh.total*100}%"></i></div><small>${all?"Los tres fragmentos cumplen la revisión estructural. Continúa al examen integral.":"Edita el código o configuración, revisa los criterios y ejecuta el diagnóstico del taller."}</small></div>`;
       }
       const nextButton=frame.querySelector('[data-a="validate"]');
       if(nextButton)nextButton.innerHTML=(correct()?"Continuar al examen integral":"Finalizar taller y continuar")+" "+icon("arrow",18);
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
       const expandedDocs=zone.querySelector(".qs-topic-sources[open]");
       const keepDocsOpen=!!expandedDocs&&expandedDocs.dataset.module===String(state.unit)&&expandedDocs.dataset.concept===String(state.selectedConcept);
       zone.innerHTML=conceptLibrary();
       if(keepDocsOpen){const nextDocs=zone.querySelector(".qs-topic-sources");if(nextDocs)nextDocs.open=true;}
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
   if(!state.home&&!state.journey&&state.step===3){
     const workspace=frame.querySelector(".ce-stage");
     if(workspace){
       workspace.innerHTML=window.ColantaEvaluation?.render(state.unit)||"";
       const advance=frame.querySelector('[data-a="advance"]');
       if(advance){
         advance.disabled=!qualityPassed();
         advance.innerHTML=(qualityPassed()?"Evaluación aprobada · continuar":"Aprueba la evaluación para continuar")+" "+icon("arrow",18);
       }
       restoreFocus();store();return;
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
 case "arch":state.edits.arch=v;state.quality[state.unit]={choice:"",ran:false};state.completed[state.unit]=false;state.error="";break;
 case "model":state.edits.model=v;state.quality[state.unit]={choice:"",ran:false};state.completed[state.unit]=false;state.error="";break;
 case "script":{
   if(!["replace","delete","validate"].includes(v))return;
   if(v==="validate"&&!(state.edits.script.delete&&state.edits.script.replace))return;
   if(v!=="validate")state.edits.script.validate=false;
   state.edits.script[v]=!state.edits.script[v];
   state.quality[state.unit]={choice:"",ran:false};state.completed[state.unit]=false;
   state.error="";
   break;
 }
 case "perfPick":{state.quality[state.unit]={choice:"",ran:false};state.completed[state.unit]=false;const [field,choice]=v.split("|");if(!["reload","memory","object"].includes(field))return;state.edits.perf[field]=choice;state.error="";break;}
 case "govPick":{state.quality[state.unit]={choice:"",ran:false};state.completed[state.unit]=false;const [field,choice]=v.split("|");if(!["owner","metric","test","access"].includes(field))return;state.edits.gov[field]=choice;state.error="";break;}
 case "ux":state.edits.ux=v;state.quality[state.unit]={choice:"",ran:false};state.completed[state.unit]=false;state.error="";break;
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
 case "qaPick":{
   const spec=qualitySpec();
   if(!spec?.choices.some(item=>item.id===v))return;
   state.quality[state.unit]={choice:v,ran:false};
   break;
 }
 case "qaRun":{
   if(!qualityChoice(qualityState().choice))return;
   state.quality[state.unit].ran=true;
   break;
 }
 case "qaRetry":
   state.quality[state.unit]={choice:"",ran:false};
   break;
 case "validate":
   if(!correct()){
     if(window.ColantaLabV16){state.error="Para continuar, edita los tres fragmentos del taller y ejecuta el diagnóstico técnico. Los criterios estructurales deben aprobarse antes del examen.";break;}
     state.error=["Selecciona la estrategia que prepara datos comunes para las tres aplicaciones.","Evita copiar el presupuesto en cada factura. Mantén ambos hechos en su nivel de detalle.","Excluye F001, actualiza F002 y concilia el total con dos facturas vigentes.","Selecciona una medición apropiada para cada síntoma. Revisa los resultados del panel derecho.","Resuelve los cuatro hallazgos con acciones concretas. Revisa la explicación junto a cada uno.","Cambia a la vista por cumplimiento y selecciona la región con menor porcentaje."][state.unit];
     break;
   }
   setStep(3);return;
 case "advance":
   if(state.step!==3||!qualityPassed())return;
   state.completed[state.unit]=true;
   if(state.unit===5){state.journey=true;state.home=false;render(true);}
   else navigate(state.unit+1);
   return;
 case "reset":
   if(!window.confirm("¿Reiniciar el recorrido local? Las evaluaciones guardadas en tu cuenta se conservarán."))return;
   state=defaultState();render(true);return;
 default:return;
 }
 render(false);
});
document.addEventListener("keydown",event=>{
 if(event.key==="Escape"&&state.library){state.library=false;render(false);}
});
window.COLANTA_RENDER=()=>render(false);
window.COLANTA_SYNC_ASSESSMENTS=(summary)=>{
 if(!Array.isArray(summary)||summary.length!==6)return;
 // A legacy single-case assessment cannot certify the new 10-question examination.
 state.completed=state.completed.map((wasComplete,i)=>Boolean(wasComplete&&summary[i]?.passed));
 store();
 render(false);
};
render(true);
})();