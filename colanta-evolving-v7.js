(function runColantaV7(){
"use strict";
const curriculum=window.QLIK_LEARNING;
if(!curriculum||curriculum.modules.length!==6){document.body.innerHTML='<p>No se pudo cargar el contenido técnico.</p>';return;}
const modules=curriculum.modules;
const logo="assets/colanta-logo.svg";
const centers=["Norte","Antioquia","Occidente","Costa"];
const families=["Leches","Quesos","Yogures","Fermentados"];
const prods=[["P01","Leche entera","Leches"],["P02","Queso campesino","Quesos"],["P03","Yogur natural","Yogures"],["P04","Kumis","Fermentados"],["P05","Leche deslactosada","Leches"],["P06","Queso doble crema","Quesos"],["P07","Yogur griego","Yogures"],["P08","Bebida fermentada","Fermentados"]];
const months=["Ene","Feb","Mar","Abr","May","Jun"];
const sales=[];let k=0;
for(let m=0;m<6;m++)for(let c=0;c<4;c++)for(let p=0;p<8;p++)for(let order=0;order<8;order++){
const qty=11+((order*13+p*7+c*3+m*5)%37);
const price=2600+p*580+((m+c)%3)*90;
sales.push({id:"FV-"+String(++k).padStart(5,"0"),month:m,center:c,product:p,client:(p*13+c*7+order*11)%128,qty,amount:qty*price,returns:(order===3&&p%3===0)?2*price:0,cost:Math.round(qty*price*(.60+(p%4)*.04))});
}
const budgets=[];for(let m=0;m<6;m++)for(let c=0;c<4;c++)for(let p=0;p<8;p++){
const total=sales.filter(s=>s.month===m&&s.center===c&&s.product===p).reduce((a,r)=>a+r.amount,0);
budgets.push({month:m,center:c,product:p,amount:Math.round(total*(1.07+((m+p+c)%5)*.03))});
}
const bench={invoices:[{id:"F001",product:"P01",client:"C01",amount:2000000},{id:"F002",product:"P01",client:"C02",amount:1000000},{id:"F003",product:"P02",client:"C03",amount:2000000}],budgets:[{product:"P01",amount:4000000},{product:"P02",amount:2500000}]};
const keys=["arquitectura","modelamiento","scripts","rendimiento","estandares","visualizacion"];
const tasks=[
[
{title:"El arquitecto de datos",goal:"Evitar extracciones y cálculos duplicados en cinco aplicaciones.",controls:["Varias aplicaciones consultan el ERP directamente","Crear extracción reutilizable y QVD común"],correct:1,detail:"Tres aplicaciones consultan la misma tabla de facturas. Dos implementan diferente el ingreso neto. El ERP acepta conexiones solo en una ventana de 30 minutos.",explain:"La segunda estrategia permite versionar reglas compartidas y planificar la ventana de extracción. Requiere dependencias, conciliaciones y manejo de fallos."},
{title:"¿Dónde se rompió el dato?",goal:"Identificar el primer punto donde los datos dejaron de actualizarse.",controls:["Investigar primero la visualización","Verificar QVD y su recarga, después el modelo","Ejecutar otra vez toda la cadena sin evidencias"],correct:1,detail:"Fuente: información hasta el día 10. QVD: hasta el día 9. Dashboard: hasta el día 8.",explain:"La trazabilidad de fecha de corte evidencia un problema previo en el QVD; el dashboard también debe explicar por qué quedó otro día atrás."}
],
[
{title:"El presupuesto multiplicado",goal:"Recuperar exactamente $5.000.000 en ventas y $6.500.000 de presupuesto.",controls:["JOIN por región-mes-producto sobre facturas","Mantener hechos y relacionar dimensiones sin repetir presupuesto"],correct:1,detail:"En Norte, enero 2026: dos ventas de P01 y una de P02; presupuesto P01 = $4M, P02 = $2,5M. Al unirlo en cada factura, P01 se repite.",explain:"El JOIN incorrecto produce $10,5M de presupuesto y 47,62 % de cumplimiento. Con el hecho presupuestal sin duplicaciones: $6,5M y 76,92 %."},
{title:"Exploración de lo excluido",goal:"Distinguir seleccionado, posible y excluido.",controls:["Los productos sin venta deben eliminarse del catálogo","Mantener el maestro y diferenciar ausencia de ventas","Interpretar excluido como dato corrupto"],correct:1,detail:"P03 aparece en el catálogo, pero no tiene ventas en el período. ¿Qué debe pasar al seleccionar un cliente?",explain:"Un producto puede existir en el maestro sin estar asociado a una venta. El estado excluido no significa que sea inválido."},
{title:"El desafío de las fechas",goal:"Comparar pedidos, fechas comprometidas y entregas sin confundir roles.",controls:["Una sola fecha indiferenciada para todo","Fechas por rol o calendario canónico justificado"],correct:1,detail:"Un pedido se crea el día 4, se compromete el día 6 y se entrega el día 9.",explain:"Fecha de creación y fecha prometida responden preguntas distintas. Una asociación temporal debe preservar el rol de la fecha."}
],
[
{title:"Duelo de scripts",goal:"Mejorar mantenibilidad conservando los mismos resultados.",controls:["Acortar líneas y eliminar validaciones","Separar extracción, preparación, controles y limpieza"],correct:1,detail:"El script consulta dos veces el ERP, tiene JOIN para un solo atributo, temporales persistentes y reglas repetidas.",explain:"El criterio es integridad, trazabilidad y mediciones, no menor número de líneas."},
{title:"Incremental bajo presión",goal:"Conservar un estado consistente después de inserción, corrección y anulación.",controls:["Anexar solo registros nuevos","Aplicar inserciones, reemplazos y eliminaciones comprobadas"],correct:1,detail:"F001 se elimina, F002 pasa de 120.000 a 125.000 y F003 llega con 90.000.",explain:"Solo anexar no actualiza ni borra. Resultado correcto: dos facturas, F002 y F003, con total $215.000."},
{title:"El script que falla silenciosamente",goal:"Definir cuándo detener una recarga y cuándo registrar incidencias.",controls:["Ignorar archivos faltantes","Validar disponibilidad, maestro y homologaciones"],correct:1,detail:"No llega el presupuesto, el maestro está vacío y aparece una nueva categoría.",explain:"Se necesitan verificaciones explícitas y políticas de error; que una carga termine no certifica consistencia."}
],
[
{title:"Consultorio de rendimiento",goal:"Identificar la causa antes de cambiar la aplicación.",controls:["Optimizar todo de una vez","Separar recarga, memoria y latencia de objetos"],correct:1,detail:"A: recarga lenta. B: memoria elevada. C: gráficos lentos bajo selección.",explain:"Cada síntoma demanda una medición distinta. Reducir el archivo no demuestra que el gráfico haya mejorado."},
{title:"Optimización medible",goal:"Comparar antes y después sin perder el resultado de negocio.",controls:["Aceptar una cifra simulada como rendimiento real","Definir línea base y medir el mismo caso en Qlik"],correct:1,detail:"Se propone cambiar cálculo de expresiones y simplificar campos. ¿Cómo saber si funcionó?",explain:"Mismo dataset, versión, filtros y escenario; registrar tiempo, memoria, latencia y conciliación del indicador."}
],
[
{title:"Auditoría cruzada de código",goal:"Detectar riesgos que impiden mantener la aplicación.",controls:["Aprobar porque recarga correctamente","Revisar llaves, KPI, errores, fuentes, cambios y evidencias"],correct:1,detail:"Un script carece de responsable, tiene claves sin documentar y dos cálculos diferentes de ventas netas.",explain:"Publicar requiere criterios de aceptación y responsable, además de ejecución técnica."},
{title:"Construyamos nuestro estándar",goal:"Dejar convenciones útiles para futuros desarrollos.",controls:["Cada desarrollador usa su nomenclatura","Acordar métricas maestras, QVD, scripts, versiones y pruebas"],correct:1,detail:"Un proyecto tiene QVD EXT y TRF, modelo comercial, métricas maestras y varios autores.",explain:"El estándar debe incluir ejemplos aplicables, responsables, manejo de excepciones y evidencia de cumplimiento."}
],
[
{title:"Rescata el dashboard",goal:"Detectar desviaciones y llegar al detalle sin confusión.",controls:["Mostrar doce KPI y todos los filtros","Jerarquía: indicadores, análisis por centro y facturas"],correct:1,detail:"La hoja mezcla gráficos repetidos, colores arbitrarios, KPI sin período y una tabla inmensa.",explain:"La vista debe responder una pregunta, mostrar el contexto de selección y permitir navegación progresiva."},
{title:"Prueba de usuario sin instrucciones",goal:"Verificar que una persona encuentre y explique la desviación.",controls:["Explicar cada gráfico verbalmente","Pedir tareas y observar si el usuario encuentra las respuestas"],correct:1,detail:"Encontrar región con menor cumplimiento, productos causales y registros de respaldo.",explain:"La calidad UX se comprueba con tareas concretas y sin depender de que un desarrollador explique la interfaz."}
]
];
const summaries=[
"Un ERP alimenta varias aplicaciones con reglas duplicadas y recargas sin coordinación.",
"Un presupuesto por producto se repite por factura y cambia el cumplimiento comercial.",
"El script mezcla transformaciones, carece de controles y no soporta correcciones tardías.",
"El equipo no distingue recarga, memoria y latencia: optimiza sin mediciones.",
"Las reglas no están certificadas, faltan evidencias y es difícil transferir mantenimiento.",
"Los objetos están saturados y el usuario no puede seguir una pregunta hasta el detalle."
];
const defaults={module:0,tab:"overview",mode:"lab",progress:[false,false,false,false,false,false],answers:{},challenge:{},filters:{month:"Todos",center:"Todos",family:"Todas"},concept:{},showCode:"compare",compare:false,notices:{},moduleVisit:0};
const json=(obj)=>JSON.parse(JSON.stringify(obj));
let state=json(defaults);
try{const saved=sessionStorage.getItem("colanta-evolving-v7");if(saved){const parsed=JSON.parse(saved);state={...state,...parsed,filters:{...state.filters,...parsed.filters},progress:Array.isArray(parsed.progress)&&parsed.progress.length===6?parsed.progress:state.progress};}}catch(e){}
const save=()=>{try{sessionStorage.setItem("colanta-evolving-v7",JSON.stringify(state))}catch(e){}};
const $=(id)=>document.getElementById(id);
const escapeText=(v)=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=(n)=>new Intl.NumberFormat("es-CO",{maximumFractionDigits:0}).format(n);
const money=(n)=>"$"+fmt(n);
const million=(n)=>"$"+(n/1000000).toFixed(1).replace(".",",")+" M";
const pct=(n)=>((n*100).toFixed(2).replace(".",",")+" %");
const complete=()=>state.progress.filter(Boolean).length;
const title=()=>modules[state.module].title;
const button=(action,label,value,css="")=>`<button class="${css}" data-action="${action}" ${value===undefined?"":`data-value="${escapeText(value)}"`}>${label}</button>`;
const testData=()=>sales.filter(r=>(state.filters.month==="Todos"||months[r.month]===state.filters.month)&&(state.filters.center==="Todos"||centers[r.center]===state.filters.center)&&(state.filters.family==="Todas"||prods[r.product][2]===state.filters.family));
const budgetData=()=>budgets.filter(r=>(state.filters.month==="Todos"||months[r.month]===state.filters.month)&&(state.filters.center==="Todos"||centers[r.center]===state.filters.center)&&(state.filters.family==="Todas"||prods[r.product][2]===state.filters.family));
const numSales=(list)=>list.reduce((a,r)=>a+r.amount,0);
const sel=(action,values,current)=>`<div class="v7-selector">${values.map(x=>button(action,escapeText(x),x,x===current?"selected":"")).join("")}</div>`;
function badBudget(){
const testingGood=state.mode==="lab"&&state.module===1&&state.tab==="experiment"&&state.moduleVisit===0&&state.challenge["1:0"]===1;
const report=state.mode==="diagnosis"||(state.mode==="lab"&&!state.progress[1]&&!testingGood);
return report?10500000:6500000;
}
const stage=()=>state.mode==="diagnosis"?0:state.mode==="reference"?6:complete();
const htm=`<div id="v7-app" class="v7">
<aside class="v7-side"><div class="v7-brand"><img src="${logo}" alt="Colanta"><div><strong>QLIK STUDIO</strong><span>BUENAS PRÁCTICAS</span></div></div>
<div class="v7-side-caption">PROYECTO / COMERCIAL</div>
<button class="v7-side-home" data-action="home"><span>◫</span> Vista general</button>
<div class="v7-side-caption">CICLO DE CONSTRUCCIÓN</div>
<div id="v7-modules"></div>
<div class="v7-side-bottom"><div><b>APLICACIÓN EVOLUTIVA</b><span id="v7-side-status">0 de 6 mejoras</span></div><div class="v7-progress"><i id="v7-side-progress"></i></div></div>
</aside>
<div class="v7-right"><header class="v7-top"><div class="v7-crumb">COLANTA <span> / </span><strong id="v7-crumb-title">Arquitectura</strong></div><div class="v7-top-controls"><span class="v7-synthetic">● DATOS SINTÉTICOS</span>${button("reset","↺ Reiniciar","", "v7-top-reset")}</div></header>
<div class="v7-mode-bar"><div><span>VERSIÓN DE LA APLICACIÓN</span><div class="v7-mode-tabs">${button("mode","Diagnóstico","diagnosis")}${button("mode","Laboratorio","lab")}${button("mode","Referencia","reference")}</div></div><div class="v7-phase-summary" id="v7-phase-summary"></div></div>
<main id="v7-workspace" class="v7-workspace"><div id="v7-content"></div></main>
</div></div>`;
document.body.innerHTML=htm;
function updateChrome(){
const area=$("v7-modules");area.innerHTML=modules.map((m,i)=>`<button data-action="module" data-value="${i}" class="${i===state.module?"active":""}"><span>${String(i+1).padStart(2,"0")}</span><strong>${escapeText(m.short)}</strong>${state.progress[i]?"<em>✓</em>":""}</button>`).join("");
$("v7-side-status").textContent=complete()+" de 6 mejoras";
$("v7-side-progress").style.width=(complete()/6*100)+"%";
$("v7-crumb-title").textContent=modules[state.module].short;
document.querySelectorAll(".v7-mode-tabs button").forEach(b=>{b.classList.toggle("selected",b.dataset.value===state.mode);b.setAttribute("aria-pressed",String(b.dataset.value===state.mode))});
$("v7-phase-summary").textContent=state.mode==="diagnosis"?"Versión inicial: errores intencionales":state.mode==="reference"?"Modelo de referencia: seis mejoras aplicadas":`Versión editable · ${complete()} de 6 mejoras aprobadas`;
}
function datasetPanel(){
const rows=testData(),revenue=numSales(rows),cost=rows.reduce((a,r)=>a+r.cost,0),budget=numSales(budgetData());
const sorted=centers.map((c,i)=>({name:c,v:numSales(rows.filter(r=>r.center===i))})).sort((a,b)=>b.v-a.v);
const high=Math.max(1,...sorted.map(x=>x.v));
return `<div class="v7-dataset"><div class="v7-data-head"><div><span class="v7-eyebrow">ANALÍTICA DE NEGOCIO / ENTORNO SIMULADO</span><h3>Ventas y distribución de productos lácteos</h3><p>Filtros calculados sobre ${fmt(sales.length)} movimientos ficticios, con metas por producto, región y mes.</p></div><span class="v7-state-chip">DATOS EN MEMORIA</span></div>
<div class="v7-filter-rows"><div><b>Región</b>${sel("center",["Todos",...centers],state.filters.center)}</div><div><b>Familia</b>${sel("family",["Todas",...families],state.filters.family)}</div><div><b>Período</b>${sel("month",["Todos",...months],state.filters.month)}</div></div>
<div class="v7-indicators"><article><small>VENTAS NETAS</small><strong>${million(revenue)}</strong><span>${fmt(rows.length)} transacciones</span></article><article><small>PRESUPUESTO</small><strong>${million(budget)}</strong><span>Producto · región · mes</span></article><article><small>CUMPLIMIENTO</small><strong>${budget?pct(revenue/budget):"—"}</strong><span>Detalle coincidente</span></article><article><small>MARGEN BRUTO</small><strong>${revenue?pct((revenue-cost)/revenue):"—"}</strong><span>Ventas menos costos</span></article></div>
<div class="v7-bars"><div class="v7-chart-title"><b>Distribución de ventas por región</b><span>Importes en COP · selección activa</span></div>${sorted.map(x=>`<div class="v7-bar"><span>${x.name}</span><div><i style="width:${x.v/high*100}%"></i></div><b>${million(x.v)}</b></div>`).join("")}</div><div class="v7-data-note">El indicador del caso de prueba de presupuesto se valida por separado a continuación. Los controles de esta vista no consultan Qlik Engine ni datos reales de Colanta.</div></div>`;
}
function businessTimeline(){
const stageNo=stage();return `<div class="v7-evolution"><div class="v7-section-head"><span class="v7-eyebrow">CÓMO EVOLUCIONA ESTA MISMA APLICACIÓN</span><h2>Un problema se corrige y el siguiente se hace visible.</h2></div><div class="v7-stages">${modules.map((m,i)=>`<div class="v7-stage ${i<stageNo?"fixed":i===stageNo?"current":"pending"}"><span>${String(i+1).padStart(2,"0")}</span><strong>${escapeText(m.short)}</strong><small>${i<stageNo?"Mejora aplicada":i===stageNo?"En revisión":"Pendiente"}</small></div>`).join("")}</div></div>`;
}
function budgetCase(){
const original=6500000,raw=badBudget(),ratio=5000000/raw;return `<div class="v7-case"><div class="v7-case-top"><span>CASO DE CONTROL · ENERO 2026 · REGIÓN NORTE</span><b>¿Por qué cambia el cumplimiento?</b></div>
<div class="v7-case-kpis"><div><small>VENTAS CORRECTAS</small><strong>${money(5000000)}</strong></div><div class="${raw!==original?"danger":"good"}"><small>PRESUPUESTO REPORTADO</small><strong>${money(raw)}</strong></div><div class="${raw!==original?"danger":"good"}"><small>CUMPLIMIENTO</small><strong>${pct(ratio)}</strong></div></div>
<div class="v7-case-tables"><div><h4>Ventas · Grano factura-producto</h4><table><thead><tr><th>Factura</th><th>Producto</th><th>Venta</th></tr></thead><tbody>${bench.invoices.map(r=>`<tr><td>${r.id}</td><td>${r.product}</td><td>${money(r.amount)}</td></tr>`).join("")}</tbody></table></div><div><h4>Presupuesto · Grano producto-región-mes</h4><table><thead><tr><th>Producto</th><th>Presupuesto</th></tr></thead><tbody>${bench.budgets.map(r=>`<tr><td>${r.product}</td><td>${money(r.amount)}</td></tr>`).join("")}</tbody></table></div></div>
<div class="v7-case-expl"><strong>${raw!==original?"ALERTA: presupuestos replicados por JOIN":"RELACIÓN VALIDADA: no hay duplicación"}</strong><p>${raw!==original?"P01 tiene dos facturas. Un JOIN materializa dos veces sus $4.000.000; el total pasa a $10.500.000 aunque las ventas siguen siendo $5.000.000.":"El presupuesto conserva $6.500.000 al grano de producto-región-mes; el cumplimiento recupera 76,92 %."}</p></div></div>`;
}
function overview(){
return `<div class="v7-pagetop"><span class="v7-eyebrow">CENTRO DE DESARROLLO / ANÁLISIS COMERCIAL</span><h1>Una aplicación.<br><em>Seis decisiones para mejorarla.</em></h1><p>Comienza con relaciones y reglas intencionalmente defectuosas. Recorre seis disciplinas: diagnostica, experimenta, valida y observa cómo cambia la misma solución.</p></div>
${businessTimeline()}
<section class="v7-section"><div class="v7-section-head"><span class="v7-eyebrow">ESTADO DE LA APLICACIÓN</span><h2>El problema actual está dentro del modelo.</h2></div>${budgetCase()}</section>
<section class="v7-section"><div class="v7-section-head"><span class="v7-eyebrow">EXPLORADOR VIVO DE DATOS</span><h2>Los filtros modifican el análisis, no una imagen.</h2></div>${datasetPanel()}</section>
<section class="v7-start"><div><strong>Construye la solución paso a paso</strong><p>En cada módulo encontrarás seis fundamentos y retos relacionados con la aplicación que estás mejorando.</p></div>${button("open","Comenzar en arquitectura ↗",0,"v7-primary")}</section>`;
}
function diagram(c){
const rows=[
["ERP · Excel · API","QVD extracción","Modelo de datos","App comercial"],
["Ventas","Producto","Presupuesto","Motor asociativo"],
["Extracción","LOAD / SELECT","Validaciones","STORE / QVD"],
["Recarga","Memoria","Expresiones","Interacción"],
["Fuentes","Definiciones","Pruebas","Publicación"],
["KPI","Análisis","Detalle","Acción"]
][state.module];
return `<div class="v7-diagram"><div class="v7-diagram-heading"><span>MAPA DEL PROCESO</span><b>${escapeText(c.eyebrow)}</b></div><div class="v7-node-row">${rows.map((r,i)=>`<div class="v7-node"><small>0${i+1}</small><strong>${escapeText(r)}</strong></div>${i===3?"":'<span class="v7-arrow">→</span>'}`).join("")}</div><div class="v7-diagram-footer">Selecciona un taller para poner a prueba estas decisiones sobre el caso comercial.</div></div>`;
}
function understanding(){
const course=modules[state.module],index=Math.max(0,Math.min(course.concepts.length-1,state.concept[state.module]||0)),c=course.concepts[index];
return `<div class="v7-study"><aside class="v7-study-index"><div class="v7-eyebrow">CONCEPTOS DEL MÓDULO</div>${course.concepts.map((x,i)=>button("concept",`<span>${String(i+1).padStart(2,"0")}</span><strong>${escapeText(x.title)}</strong>`,i,i===index?"selected":"")).join("")}</aside>
<div class="v7-study-body"><div class="v7-study-article"><div class="v7-eyebrow">FUNDAMENTO ${index+1} DE ${course.concepts.length} · ${escapeText(c.eyebrow)}</div><h2>${escapeText(c.title)}</h2><p>${escapeText(c.what)}</p></div>${diagram(c)}
<div class="v7-study-situation"><span>CASO EN LA APLICACIÓN</span><h3>¿Dónde aparece el problema?</h3><p>${escapeText(c.example)}</p></div>
<div class="v7-code"><div class="v7-codehead"><div><span>QLIK SCRIPT · ANÁLISIS COMPARADO</span><strong>Una decisión cambia el resultado</strong></div>${button("code",state.showCode==="compare"?"Ver propuesta":"Comparar enfoques","", "v7-small-button")}</div><div class="v7-codepanels ${state.showCode==="compare"?"double":""}">${state.showCode==="compare"?`<div><label>RIESGO DE IMPLEMENTACIÓN</label><pre>${escapeText(c.before)}</pre></div>`:""}<div><label>PROPUESTA TÉCNICA</label><pre>${escapeText(c.after)}</pre></div></div></div>
<div class="v7-proof"><div><span>RIESGO</span><p>${escapeText(c.risk)}</p></div><div><span>MEJOR DECISIÓN</span><p>${escapeText(c.decision)}</p></div><div><span>EVIDENCIA</span><p>${escapeText(c.validation)}</p></div></div>
<div class="v7-study-footer">${button("conceptPrev","← Anterior", "", "v7-ghost")}${button("conceptNext",index===course.concepts.length-1?"Pasar al laboratorio →":"Siguiente concepto →","", "v7-primary")}</div></div></div>`;
}
function activityChoices(t,idx){
const choice=state.challenge[state.module+":"+idx]??0;
return `<div class="v7-choice-list">${t.controls.map((option,j)=>button("choose",`<span class="v7-choice-radio">${choice===j?"●":"○"}</span>${escapeText(option)}`,j,choice===j?"selected":"")).join("")}</div>`;
}
function labPreview(t,i){
if(state.module===1&&i===0)return budgetCase();
if(state.module===0&&i===0){
const chosen=state.challenge["0:0"]??0;
return `<div class="v7-lab-model"><div><strong>FUENTE ERP</strong><small>Ventana limitada</small></div><b>→</b><div class="${chosen===0?"bad":"good"}"><strong>${chosen===0?"5 extracciones directas":"QVD y reglas compartidas"}</strong><small>${chosen===0?"Procesos duplicados":"Extracción centralizada"}</small></div><b>→</b><div><strong>APLICACIONES</strong><small>Ventas · Margen · Clientes</small></div></div>`;
}
if(state.module===2&&i===1){
const choice=state.challenge["2:1"]??0;
return `<div class="v7-mini-kpis"><div><small>FACTURAS EN ORIGEN</small><strong>2</strong></div><div><small>FACTURAS RESULTANTES</small><strong>${choice?2:4}</strong></div><div><small>TOTAL ACTUAL</small><strong>${choice?"$215.000":"$435.000"}</strong></div></div>`;
}
if(state.module===3){
const choice=state.challenge[state.module+":"+i]??0;
return `<div class="v7-perf-cases">${["Recarga","Memoria","Objetos"].map((x,n)=>`<div><span>${x}</span><div><i style="width:${choice?[44,55,36][n]:[86,75,92][n]}%"></i></div><small>${choice?"Hipótesis a medir":"Síntoma observado"}</small></div>`).join("")}</div>`;
}
if(state.module===4){
const choice=state.challenge[state.module+":"+i]??0;
const labels=choice?["Fórmula maestra","Script versionado","Pruebas trazables","Accesos verificados"]:["KPI distintos","Script sin dueño","Recarga sin controles","Permisos supuestos"];
return `<div class="v7-evidence-preview"><span>REVISIÓN DE MANTENIBILIDAD · ${choice?"CON PROPUESTA":"ESTADO INICIAL"}</span><div class="v7-gov-demo">${labels.map(x=>`<div class="${choice?"good":"bad"}"><b>${escapeText(x)}</b><small>${choice?"Control definido":"Riesgo sin resolver"}</small></div>`).join("")}</div></div>`;
}
if(state.module===5){
const choice=state.challenge[state.module+":"+i]??0;
return `<div class="v7-mini-dash"><div><b>${choice?"Ventas netas · enero–junio":"Ventas"}</b><small>${choice?"Centro seleccionado: Todos":"Período no especificado"}</small></div><div class="${choice?"refined":"cluttered"}">${(choice?["Ventas netas","Cumplimiento","Margen"]:["Ventas","Pedidos","Unidades","Volumen","Margen","Ventas II","Ingresos","Suma"]).map(x=>`<span>${x}</span>`).join("")}</div></div>`;
}
return `<div class="v7-evidence-preview"><span>DATOS DISPONIBLES</span><div>${escapeText(t.detail)}</div></div>`;
}
function experiment(){
const list=tasks[state.module],index=Math.max(0,Math.min(list.length-1,state.moduleVisit||0)),t=list[index],k=state.module+":"+index,selected=state.challenge[k]??0;
const checked=state.notices[k];
return `<div class="v7-lab"><aside class="v7-lab-tasks"><div class="v7-eyebrow">RETOS DE ESTE MÓDULO</div>${list.map((x,i)=>button("task",`<span>${String(i+1).padStart(2,"0")}</span><strong>${escapeText(x.title)}</strong>${state.answers[state.module+":"+i]?"<b>✓</b>":""}`,i,index===i?"selected":"")).join("")}</aside>
<div class="v7-lab-main"><div class="v7-mission"><span>RETO ${index+1} / ${list.length}</span><h2>${escapeText(t.title)}</h2><p>${escapeText(t.detail)}</p></div>
<div class="v7-lab-table"><div class="v7-lab-heading"><strong>01 · Selecciona una decisión</strong><span>Modifica la propuesta para observar su efecto.</span></div>${activityChoices(t,index)}</div>
<div class="v7-lab-table"><div class="v7-lab-heading"><strong>02 · Inspecciona el resultado</strong><span>Compara con la condición inicial.</span></div>${labPreview(t,index)}</div>
<div class="v7-lab-actions">${button("validate","Comprobar decisión ↗","", "v7-primary")}${button("nextTask",index===list.length-1?"Finalizar práctica →":"Siguiente reto →","", "v7-ghost")}</div></div>
<aside class="v7-inspector"><div class="v7-eyebrow">INSPECTOR DE CRITERIOS</div><h3>¿Qué debe conservarse?</h3><p>${escapeText(t.goal)}</p><div class="v7-inspector-check"><span>OBJETIVO</span><b>${escapeText(modules[state.module].evidence[0])}</b></div><div class="v7-inspector-check"><span>ESTADO</span><b>${state.answers[k]?"Validado ✓":checked?"Revisar decisión":"Pendiente de comprobar"}</b></div>${checked?`<div class="${state.answers[k]?"v7-good":"v7-warn"}"><strong>${state.answers[k]?"Criterio aplicado":"Falta corregir"}</strong><p>${escapeText(t.explain)}</p></div>`:""}<small>La validación comprueba este simulador. No ejecuta Qlik Script real.</small></aside></div>`;
}
function compare(){
const unit=state.module;
const before=["Fuentes dispersas","Presupuesto $10,5M","Incremental solo anexa","Sin medición","Sin estándares","Dashboard saturado"];
const after=["QVD compartido","Presupuesto $6,5M","Inserción + cambios + bajas","Protocolo de medida","Pruebas y responsables","Visualización contextual"];
return `<section class="v7-comparison"><div class="v7-section-head"><span class="v7-eyebrow">COMPARACIÓN DEL CASO</span><h2>La misma aplicación, antes y después.</h2></div><div class="v7-compare-two"><article class="v7-before"><span>DIAGNÓSTICO</span><h3>Versión inicial</h3><p>${escapeText(before[unit])}</p><strong>${unit===1?"47,62 %":"Requiere revisión"}</strong></article><article class="v7-after"><span>REFERENCIA</span><h3>Versión validada</h3><p>${escapeText(after[unit])}</p><strong>${unit===1?"76,92 %":"Criterio aplicado"}</strong></article></div>${unit===1?budgetCase():""}</section>`;
}
function check(){
const u=modules[state.module],list=tasks[state.module],correct=list.filter((t,i)=>state.answers[state.module+":"+i]).length,done=state.progress[state.module];
return `<div class="v7-check"><div class="v7-check-title"><span class="v7-eyebrow">PUERTA DE CALIDAD · MÓDULO ${state.module+1}</span><h2>¿Podrías defender esta decisión en una revisión técnica?</h2><p>Para completar la mejora, comprueba los criterios de todos los retos. La versión corregida se conservará al avanzar al siguiente módulo.</p></div>
<div class="v7-check-grid"><div><strong>${correct} de ${list.length}</strong><span>RETOS COMPROBADOS</span></div><div><strong>${done?"Aplicada":"Por aplicar"}</strong><span>MEJORA EN LA APP</span></div><div><strong>${complete()} de 6</strong><span>MEJORAS ACUMULADAS</span></div></div>
<div class="v7-checklist">${list.map((t,i)=>`<div><span>${state.answers[state.module+":"+i]?"✓":"○"}</span><b>${escapeText(t.title)}</b><small>${state.answers[state.module+":"+i]?"Criterio comprobado":"Pendiente"}</small></div>`).join("")}</div>
<div class="v7-check-actions">${button("tab","Volver al laboratorio ↗","experiment","v7-ghost")}${button("apply",done?"Mejora aplicada ✓":correct===list.length?"Aplicar mejora a la app →":"Completa primero los retos","",correct===list.length?"v7-primary":"v7-disabled")}</div></div>`;
}
function section(){
let content="";
if(state.tab==="home")return overview();
if(state.tab==="overview")content=`<div class="v7-module-intro"><span class="v7-eyebrow">MÓDULO ${String(state.module+1).padStart(2,"0")} / 06</span><h1>${escapeText(title())}</h1><p>${escapeText(modules[state.module].intro)}</p><div class="v7-issue"><span>PROBLEMA DE PARTIDA</span><strong>${escapeText(summaries[state.module])}</strong></div></div>${compare()}<div class="v7-start">${button("tab","Explorar fundamentos →","understand","v7-primary")}${button("tab","Abrir laboratorio →","experiment","v7-ghost")}</div>`;
if(state.tab==="understand")content=`<div class="v7-module-lead"><span>COMPRENDER / ${escapeText(modules[state.module].short)}</span><h1>El criterio detrás del desarrollo</h1><p>Seis fundamentos con explicaciones aplicadas, riesgos, scripts y evidencias verificables.</p></div>${understanding()}`;
if(state.tab==="experiment")content=`<div class="v7-module-lead"><span>EXPERIMENTAR / ${escapeText(modules[state.module].short)}</span><h1>Resuelve el problema dentro de la app</h1><p>Elige una estrategia y comprueba sus consecuencias antes de aprobar una mejora.</p></div>${experiment()}`;
if(state.tab==="check")content=`<div class="v7-module-lead"><span>COMPROBAR / ${escapeText(modules[state.module].short)}</span><h1>Decide qué está listo para publicarse</h1></div>${check()}`;
return `<div class="v7-viewtop"><div><span class="v7-eyebrow">DESARROLLO DE LA SOLUCIÓN / ${escapeText(modules[state.module].short)}</span><h3>${escapeText(title())}</h3></div><div class="v7-viewtabs">${[["overview","Caso"],["understand","Comprender"],["experiment","Experimentar"],["check","Comprobar"]].map(([v,l])=>button("tab",l,v,state.tab===v?"selected":"")).join("")}</div></div>${content}`;
}
function render(resetScroll=false){
updateChrome();
const workspace=$("v7-workspace"),y=workspace.scrollTop;
$("v7-content").innerHTML=section();
workspace.scrollTop=resetScroll?0:y;
save();
}
document.body.addEventListener("click",event=>{
const el=event.target.closest("[data-action]");
if(!el||!$("v7-app")?.contains(el))return;
const a=el.dataset.action,v=el.dataset.value;
let nav=false;
switch(a){
case "home":state.tab="home";nav=true;break;
case "open":state.module=Number(v)||0;state.tab="overview";nav=true;break;
case "module":state.module=Number(v);state.tab="overview";state.moduleVisit=0;nav=true;break;
case "mode":state.mode=v;break;
case "tab":state.tab=v;nav=true;break;
case "concept":state.concept[state.module]=Number(v);nav=true;break;
case "conceptPrev":state.concept[state.module]=Math.max(0,(state.concept[state.module]||0)-1);nav=true;break;
case "conceptNext":if((state.concept[state.module]||0)>=modules[state.module].concepts.length-1){state.tab="experiment";nav=true}else{state.concept[state.module]=(state.concept[state.module]||0)+1;nav=true;}break;
case "code":state.showCode=state.showCode==="compare"?"proposal":"compare";break;
case "task":state.moduleVisit=Number(v);nav=true;break;
case "choose":state.challenge[state.module+":"+state.moduleVisit]=Number(v);delete state.notices[state.module+":"+state.moduleVisit];break;
case "validate":{const key=state.module+":"+state.moduleVisit,t=tasks[state.module][state.moduleVisit];state.answers[key]=(state.challenge[key]??0)===t.correct;state.notices[key]=true;break;}
case "nextTask":if(state.moduleVisit<tasks[state.module].length-1){state.moduleVisit++;}else{state.tab="check";}nav=true;break;
case "apply":if(tasks[state.module].every((t,i)=>state.answers[state.module+":"+i])){state.progress[state.module]=true;if(state.module<5){state.module++;state.tab="overview";state.moduleVisit=0}else{state.tab="home"}nav=true;}break;
case "center":state.filters.center=v;break;
case "family":state.filters.family=v;break;
case "month":state.filters.month=v;break;
case "reset":if(window.confirm("¿Restablecer esta aplicación de práctica y las mejoras aplicadas?")){state=json(defaults);nav=true;}break;
default:return;
}
render(nav);
});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){const btn=document.activeElement;if(btn&&btn.blur)btn.blur()}});
state.tab=state.tab||"home";
render(true);
})();