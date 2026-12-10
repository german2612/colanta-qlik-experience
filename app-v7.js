/* Colanta | Qlik Sense Development Studio v7. Aplicación autónoma con simulaciones sintéticas. */
(function(){
'use strict';
const D=window.STUDIO_DATA;
if(!D)throw Error('Faltan datos del laboratorio');
const $=q=>document.querySelector(q);
const money=n=>new Intl.NumberFormat('es-CO',{style:'currency',currency:'COP',maximumFractionDigits:0}).format(n||0);
const amount=n=>new Intl.NumberFormat('es-CO').format(Math.round(n||0));
const percent=n=>(100*(n||0)).toFixed(2).replace('.',',')+' %';
const esc=D.escape;
const moduleCodes=['01','02','03','04','05','06'];
const ID='colanta-qlik-studio-v7';
const defaultScript=`// Script heredado · diagnóstico
Ventas:
LOAD * FROM [lib://QVD/Ventas.qvd] (qvd);
LEFT JOIN (Ventas)
LOAD ProductoID, Costo
FROM [lib://QVD/CostosHistoricos.qvd] (qvd);
// Se desconoce la vigencia del costo.
// No hay conteo de registros ni pruebas.
`;
const fixedScript=`// 01 · Lectura de fuente preparada
Ventas_QVD:
LOAD FacturaID, ProductoID, Fecha, Cantidad, PrecioUnitario
FROM [lib://QVD/Ventas.qvd] (qvd);

// 02 · Reglas de transformación
Ventas:
NoConcatenate LOAD
 FacturaID, ProductoID, Date(Floor(Fecha)) AS Fecha,
 Cantidad, PrecioUnitario,
 Cantidad*PrecioUnitario AS VentaBruta
Resident Ventas_QVD;

// 03 · Control y limpieza
LET vFilas=NoOfRows('Ventas');
IF $(vFilas)=0 THEN
 EXIT SCRIPT; // Revisar política de error del proceso
END IF;
TRACE Ventas cargadas: $(vFilas);
DROP TABLE Ventas_QVD;
// Nota: aplicar costo vigente en proceso separado,
// con cardinalidad verificada; este fragmento es didáctico.`;
const init=()=>({
 page:'overview',stage:'diagnosis',module:0,activity:0,topic:0,tab:'case',
 selections:{region:'Norte',month:'2026-01',product:'Todos',client:'Todos'},
 choice:{arch:'direct',window:'normal',lineage:'dashboard',model:'bad',sets:'current',date:'single',incremental:'append',scriptChecks:{},patient:'A',performance:{A:'model',B:'visual',C:'reload'},opt:{},severity:{},conventions:{fact:'FactVentas',qvd:'EXT_Ventas_202612.qvd',measure:'m_Venta_Neta'},ux:{simplify:false,labels:false,filters:false,colors:false,detail:false},usability:{},measure:{load:12.6,size:78,object:1.5,kpi:5000000}},
 script:defaultScript,scriptResult:null,answers:{},done:{},visited:{},showHelp:false,drawer:false,
 context: {explain:false},showGlossary:false, compareOpen:false
});
function load(){try{const d=JSON.parse(localStorage.getItem(ID)||'null');if(d){const v=init();return {...v,...d,choice:{...v.choice,...d.choice,performance:{...v.choice.performance,...(d.choice?.performance||{})},ux:{...v.choice.ux,...(d.choice?.ux||{})}}}}}catch(_){}return init()}
let st=load();
const persist=()=>{try{localStorage.setItem(ID,JSON.stringify(st))}catch(_){}};
const nameFor=x=>D.products.find(p=>p.id===x)?.name||x;
const filtered=(sel=st.selections)=>D.sales.filter(r=>(sel.region==='Todos'||r.region===sel.region)&&(sel.month==='Todos'||r.month===sel.month)&&(sel.product==='Todos'||r.product===sel.product)&&(sel.client==='Todos'||r.client===sel.client));
const total=(arr,key='amount')=>arr.reduce((s,x)=>s+(x[key]||0),0);
const budget=(sel=st.selections)=>D.budgets.filter(r=>(sel.region==='Todos'||r.region===sel.region)&&(sel.month==='Todos'||r.month===sel.month)&&(sel.product==='Todos'||r.product===sel.product));
const sampleSales=D.sales.filter(r=>r.region==='Norte'&&r.month==='2026-01');
const sampleBudget=D.budgets.filter(r=>r.region==='Norte'&&r.month==='2026-01');
const sampleNet=total(sampleSales),sampleTarget=total(sampleBudget);
const badTarget=sampleBudget.reduce((s,b)=>s+b.amount*Math.max(1,sampleSales.filter(r=>r.product===b.product).length),0);
const fixes=()=>D.modules.map(m=>m.activities.every(a=>st.done[a.id]));
const progress=()=>fixes().filter(Boolean).length;
const effective=(i)=>st.stage==='reference'||(st.stage==='work'&&fixes()[i]);
const modeLabels={diagnosis:'Diagnóstico',work:'Laboratorio',reference:'Referencia'};
const bar=(v,max)=>Math.max(2,Math.min(100,v/Math.max(1,max)*100));
const btn=(action,text,value,cls='')=>`<button type="button" data-action="${action}"${value===undefined?'':` data-value="${esc(value)}"`} class="${cls}">${text}</button>`;
const icons={overview:'⊞',app:'▤',compare:'⧉',library:'◇',architecture:'▱',model:'⌘',script:'⌥',performance:'◴',standards:'☷',ux:'▥'};
const testsFor=id=>{
 switch(id){
 case 'architect':return st.choice.arch==='shared'&&st.choice.window==='restricted';
 case 'lineage':return st.choice.lineage==='both';
 case 'budget':return st.choice.model==='separate';
 case 'associations':return st.selections.product==='P07'&&st.choice.sets==='all';
 case 'dates':return st.choice.date==='roles'||st.choice.date==='canonical';
 case 'refactor':return Boolean(st.scriptResult?.ok);
 case 'incremental':return st.choice.incremental==='reconcile';
 case 'silent':return st.choice.scriptChecks.file==='stop'&&st.choice.scriptChecks.master==='stop'&&st.choice.scriptChecks.p99==='quarantine';
 case 'patients':return ['A','B','C'].every(x=>st.choice.performance[x]==={A:'reload',B:'model',C:'visual'}[x]);
 case 'measure':return Math.abs(Number(st.choice.measure.kpi)-sampleNet)<.01&&Number(st.choice.measure.load)>0&&Number(st.choice.measure.size)>0&&Number(st.choice.measure.object)>0;
 case 'optdecide':return ['a','b','c','d'].every((x,i)=>st.choice.opt[x]===['analyze','analyze','fixModel','validate'][i]);
 case 'audit':return ['kpi','password','syn','source','access'].every((x,i)=>st.choice.severity[x]==='blocked,blocked,review,review,blocked'.split(',')[i]);
 case 'conventions':return ['fact','qvd','measure'].every(k=>st.choice.conventions[k]?.trim())&&st.choice.conventions.fact.startsWith('Fact')&&st.choice.conventions.measure.startsWith('m_');
 case 'redesign':return Object.values(st.choice.ux).every(Boolean);
 case 'usability':{const expect=usabilityAnswer();return st.choice.usability.region===expect.region&&st.choice.usability.product===expect.product&&st.choice.usability.invoice===expect.invoice;}
 }
 return false;
};
function usabilityAnswer(){
 const rs=D.regions.map(region=>{
  const a=D.sales.filter(x=>x.region===region),b=D.budgets.filter(x=>x.region===region);
  return {region,attain:total(a)/total(b)};
 }).sort((a,b)=>a.attain-b.attain);
 const region=rs[0].region;
 const product=D.products.slice(0,6).map(p=>{
   const a=total(D.sales.filter(x=>x.region===region&&x.product===p.id));
   const b=total(D.budgets.filter(x=>x.region===region&&x.product===p.id));
   return {id:p.id,gap:b-a}
 }).sort((a,b)=>b.gap-a.gap)[0].id;
 const invoice=D.sales.filter(x=>x.region===region&&x.product===product).sort((a,b)=>b.amount-a.amount)[0]?.id||'';
 return {region,product,invoice};
}
function resetModule(){
 const m=D.modules[st.module];
 m.activities.forEach(a=>delete st.done[a.id]);
 persist();
}
function icon(name){return icons[name]||'•'}
function renderShell(){
 const root=$('#app');
 root.innerHTML=`<div class="dev-app">
 <aside class="dev-sidebar" id="dev-sidebar"></aside>
 <section class="dev-right">
   <header class="dev-header" id="dev-header"></header>
   <section class="dev-workspace" id="dev-workspace"><div id="dev-main"></div></section>
 </section>
 <div id="dev-modal"></div>
 </div>`;
 render();
}
function nav(){
 const pc=progress();
 $('#dev-sidebar').innerHTML=`<div class="dev-brand"><img src="assets/colanta-logo.svg" alt="Colanta"/><div><strong>QLIK STUDIO</strong><small>Buenas prácticas · Colanta</small></div></div>
 <div class="dev-side-title">ESPACIO DE DESARROLLO</div>
 <div class="dev-nav-top">
 ${[['overview','Centro de trabajo'],['app','Aplicación comercial'],['compare','Evolución del desarrollo']].map(([key,l])=>btn('page',`<span class="dev-nav-icon">${icon(key)}</span><span>${l}</span>${key==='compare'?'<small>ANTES / DESPUÉS</small>':''}`,key,`dev-nav-link ${st.page===key?'active':''}`)).join('')}
 </div><div class="dev-side-title">PRÁCTICAS DE QLIK SENSE</div>
 <div class="dev-nav-modules">
 ${D.modules.map((m,i)=>btn('module',`<span class="dev-nav-number">${String(i+1).padStart(2,'0')}</span><span class="dev-nav-module-text">${esc(m.short)}</span><span class="dev-module-status">${fixes()[i]?'✓':'↗'}</span>`,i,`dev-nav-link ${st.page==='module'&&st.module===i?'active':''}`)).join('')}
 </div><div class="dev-side-foot"><div><span>PROGRESO DE LA APLICACIÓN</span><strong>${pc}/6</strong></div><div class="dev-meter"><i style="width:${pc/6*100}%"></i></div><small>Correcciones verificadas mediante los laboratorios</small></div>`;
}
function header(){
 $('#dev-header').innerHTML=`<div class="dev-head-left"><button class="dev-menu-btn" data-action="drawer">☰</button><span class="dev-head-product">QLIK SENSE / DEVELOPMENT STUDIO</span><span class="dev-head-sep">/</span><strong>${st.page==='module'?esc(D.modules[st.module].short):{overview:'Centro de trabajo',app:'Aplicación comercial',compare:'Evolución del desarrollo'}[st.page]||'Studio'}</strong></div>
 <div class="dev-head-right"><span class="dev-data-label"><span>●</span> DATOS SINTÉTICOS</span>
 <div class="dev-stage-switch" role="group" aria-label="Versión de la aplicación">
 ${[['diagnosis','Diagnóstico'],['work','Laboratorio'],['reference','Referencia']].map(([k,v])=>btn('stage',v,k,`dev-stage-btn ${st.stage===k?'active':''}`)).join('')}
 </div>
 ${btn('resetAll','↺',undefined,'dev-reset-circle')}</div>`;
}
function render(opts={}){
 persist(); nav();header();
 const workspace=$('#dev-workspace');
 const prevTop=workspace.scrollTop;
 $('#dev-main').innerHTML=({overview:overview,app:appPage,compare:comparePage,module:modulePage})[st.page]?.()||overview();
 if(opts.resetScroll)workspace.scrollTop=0;else workspace.scrollTop=prevTop;
 $('#dev-sidebar').classList.toggle('open',st.drawer);
}
function heading(eyebrow,title,lead){return `<div class="dev-page-intro"><div class="dev-kicker">${eyebrow}</div><h1>${title}</h1><p>${lead}</p></div>`}
function chip(label,kind='neutral'){return `<span class="dev-chip ${kind}">${label}</span>`}
function stateCard(i){
 const m=D.modules[i],ok=fixes()[i];
 return btn('module',`<div class="dev-card-head"><span>${moduleCodes[i]} · ${icon(m.id)}</span>${chip(ok?'VALIDADO':'POR CORREGIR',ok?'good':'bad')}</div><h3>${esc(m.short)}</h3><p>${esc(m.problem)}</p><div class="dev-card-foot"><span>${m.activities.length} retos vinculados</span><strong>Trabajar →</strong></div>`,i,'dev-module-card');
}
function overview(){
 return `${heading('CENTRO DE TRABAJO / APLICACIÓN EVOLUTIVA','De una aplicación que carga… a una aplicación confiable.','El caso comienza con errores deliberados. Cada práctica corrige una parte del mismo desarrollo y conserva su evidencia. Al terminar, compara Diagnóstico, Laboratorio y Referencia.')}
 <div class="dev-hero-board"><div class="dev-hero-main"><div class="dev-hero-brow">CASO TRANSVERSAL · COMERCIAL Y DISTRIBUCIÓN</div><h2>Una sola aplicación.<br><em>Seis decisiones que la transforman.</em></h2><p>Ventas, productos, clientes, presupuesto, devoluciones e inventario sintéticos. Descubre cómo las decisiones de arquitectura, modelamiento y desarrollo alteran la confiabilidad de los indicadores.</p>
 <div class="dev-hero-buttons">${btn('page','Abrir aplicación comercial →','app','dev-primary')}${btn('page','Comparar las versiones','compare','dev-outline-on-dark')}</div></div>
 <div class="dev-hero-metrics"><div><span>VENTAS · NORTE / ENE</span><strong>${money(sampleNet)}</strong></div><div><span>PRESUPUESTO CORRECTO</span><strong>${money(sampleTarget)}</strong></div><div><span>PRESUPUESTO CON JOIN ERRÓNEO</span><strong class="dev-error-color">${money(badTarget)}</strong></div><p>Un KPI técnicamente cargado puede ser incorrecto.</p></div></div>
 <div class="dev-section-bar"><div><span class="dev-kicker">RUTA DE RECONSTRUCCIÓN</span><h2>Las seis prácticas transforman la misma solución</h2></div><span>${progress()} de 6 validadas</span></div>
 <div class="dev-module-grid">${D.modules.map((_,i)=>stateCard(i)).join('')}</div>
 <div class="dev-note-strip">Estos valores son ficticios y se usan únicamente para aprender. Los laboratorios reproducen comportamientos con JavaScript y no sustituyen las validaciones en Qlik Engine.</div>`;
}
function stageEffective(moduleIndex=1){return effective(moduleIndex)}
function caseCalc(sel=st.selections){
 const arr=filtered(sel),b=budget(sel),correct=total(b),v=total(arr);
 const broken=b.reduce((s,x)=>s+x.amount*Math.max(1,arr.filter(y=>y.region===x.region&&y.month===x.month&&y.product===x.product).length),0);
 return {rows:arr,vals:v,correct,broken,shown:stageEffective(1)?correct:broken};
}
function filters(){
 return `<div class="dev-filterbar"><div class="dev-filter-caption"><span>SELECCIONES</span>${btn('clearFilters','Limpiar ×',undefined,'dev-text-button')}</div>
 ${[['region','Región',['Todos',...D.regions]],['month','Mes',['Todos',...D.months]],['product','Producto',['Todos',...D.products.map(p=>p.id)]],['client','Cliente',['Todos',...D.clients.map(p=>p.id)]]].map(([key,label,list])=>`<label>${label}<select data-select="${key}">${list.map(v=>`<option value="${v}" ${st.selections[key]===v?'selected':''}>${key==='product'&&v!=='Todos'?nameFor(v):v}</option>`).join('')}</select></label>`).join('')}</div>`;
}
function reportGraph(rows){
 const monthly=D.months.map(m=>({m,v:total(rows.filter(r=>r.month===m))}));
 const max=Math.max(...monthly.map(x=>x.v),1);
 return `<div class="dev-plot">${monthly.map((x,i)=>`<div class="dev-plot-col" title="${esc(x.m)}: ${money(x.v)}"><span>${money(x.v)}</span><div class="dev-plot-track"><i style="height:${bar(x.v,max)}%"></i></div><small>${['ENE','FEB','MAR'][i]}</small></div>`).join('')}</div>`;
}
function appPage(){
 const sel=st.selections,calc=caseCalc(sel),isBudgetValid=sel.client==='Todos',ratio=isBudgetValid&&calc.shown>0?calc.vals/calc.shown:null;
 const totalReturns=total(D.returns.filter(r=>(sel.region==='Todos'||r.region===sel.region)&&(sel.month==='Todos'||r.month===sel.month)) );
 const issueCount=6-progress();
 return `${heading('APLICACIÓN COMERCIAL / MODELO COMPARTIDO','Explorador comercial y operativo','Esta es la misma aplicación que se irá corrigiendo. Alterna las tres versiones y los filtros. El cumplimiento solo es interpretable cuando la selección coincide con la granularidad del presupuesto.')}
 <div class="dev-app-status"><div><span>${chip(modeLabels[st.stage],st.stage==='reference'?'good':st.stage==='diagnosis'?'bad':'neutral')} <strong>${st.stage==='diagnosis'?'Desarrollo con errores intencionales':st.stage==='reference'?'Modelo de referencia':'Avance construido durante los talleres'}</strong></span><small>${st.stage==='diagnosis'?'Hay relaciones y definiciones inconsistentes.':st.stage==='reference'?'Se aplican las decisiones correctivas del caso.':`${progress()} módulos validados; cada mejora modifica esta vista.`}</small></div>${btn('page','Ver cambios ↗','compare','dev-ghost')}</div>
 ${filters()}
 <div class="dev-metrics-four"><div><span>VENTAS NETAS</span><strong>${money(calc.vals)}</strong><small>${amount(calc.rows.length)} líneas de factura</small></div><div><span>PRESUPUESTO ${stageEffective(1)?'CONCILIADO':'CON JOIN'}</span><strong class="${stageEffective(1)?'':'dev-alert-text'}">${isBudgetValid?money(calc.shown):'No asignado'}</strong><small>${!isBudgetValid?'El presupuesto no existe por cliente':stageEffective(1)?'Por producto, región y mes':'Existe multiplicación en el JOIN'}</small></div><div><span>CUMPLIMIENTO COMERCIAL</span><strong class="${!stageEffective(1)?'dev-alert-text':''}">${ratio===null?'—':percent(ratio)}</strong><small>${ratio===null?'Incompatible con cliente seleccionado':'Ventas / presupuesto comparable'}</small></div><div><span>CALIDAD DEL DESARROLLO</span><strong>${st.stage==='diagnosis'?'0 / 6':st.stage==='reference'?'6 / 6':progress()+' / 6'}</strong><small>Prácticas verificadas / aplicadas</small></div></div>
 <div class="dev-dashboard-layout"><div class="dev-card dev-chart-panel"><div class="dev-panel-title"><h3>Evolución de ventas</h3><span>DATOS SIMULADOS · COP</span></div>${reportGraph(calc.rows)}</div>
 <div class="dev-card dev-insight-panel"><div class="dev-panel-title"><h3>Inspector de integridad</h3><span>${stageEffective(1)?'✓ CONCILIADO':'! REVISAR'}</span></div><div class="dev-insight-rows"><div><span>Presupuesto esperado</span><strong>${money(calc.correct)}</strong></div><div><span>Presupuesto mostrado</span><strong>${isBudgetValid?money(calc.shown):'N/A'}</strong></div><div><span>Diferencia</span><strong>${isBudgetValid?money(calc.shown-calc.correct):'No comparable'}</strong></div></div><p>${!isBudgetValid?'Un presupuesto por producto-región-mes no puede asignarse directamente a un cliente sin una regla de reparto.':stageEffective(1)?'La medida mantiene el presupuesto por su grano natural.':'Un JOIN a detalle de facturas replica presupuestos si hay más de una venta por la misma clave.'}</p>${btn('module','Investigar el modelo ↗',1,'dev-quiet-btn')}</div></div>
 <div class="dev-section-bar"><div><span class="dev-kicker">DETALLE TRANSACCIONAL</span><h2>Registros que respaldan el resultado</h2></div><span>${amount(calc.rows.length)} registros</span></div>
 ${table(['Factura','Fecha','Región','Cliente','Producto','Venta COP'],calc.rows.slice(0,16).map(r=>[r.id,r.date,r.region,r.client,nameFor(r.product),money(r.amount)]))}
 <div class="dev-note-strip">La aplicación no ejecuta Qlik Sense: ilustra con datos y cálculos locales cómo las decisiones cambian la validez del mismo dashboard.</div>`;
}
function table(headers,rows){return `<div class="dev-table-wrap"><table><thead><tr>${headers.map(x=>`<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}
function comparePage(){
 const count=progress();
 return `${heading('EVOLUCIÓN / COMPARADOR','La misma aplicación, tres estados.','Cada decisión de los talleres queda vinculada a una de las seis prácticas. El diagnóstico siempre conserva los errores intencionales; la referencia muestra el resultado esperado.')}
 <div class="dev-compare-grid">${[['diagnosis','01 · Diagnóstico','Modelo incorrecto',badTarget],['work','02 · Laboratorio',count+'/6 prácticas',effective(1)?sampleTarget:badTarget],['reference','03 · Referencia','Modelo conciliado',sampleTarget]].map(([mode,title,subtitle,value])=>`<article class="dev-compare-card ${mode===st.stage?'selected':''}"><div>${chip(title,mode==='reference'?'good':mode==='diagnosis'?'bad':'neutral')}${btn('stage','Ver →',mode,'dev-ghost')}</div><h3>${subtitle}</h3><span>PRESUPUESTO · NORTE, ENERO 2026</span><strong>${money(value)}</strong><small>Cumplimiento: ${percent(sampleNet/value)}</small></article>`).join('')}</div>
 <div class="dev-section-bar"><div><span class="dev-kicker">MAPA DE MEJORAS</span><h2>Qué cambió al intervenir cada disciplina</h2></div><span>${count}/6 completadas</span></div>
 <div class="dev-evolution-list">${D.modules.map((m,i)=>`<div class="dev-evolution-row"><span>${moduleCodes[i]}</span><div><b>${esc(m.short)}</b><p>${esc(m.problem)}</p></div>${chip(fixes()[i]?'Corregido':'Pendiente',fixes()[i]?'good':'bad')}${btn('module','Abrir ↗',i,'dev-quiet-btn')}</div>`).join('')}</div>
 <div class="dev-note-strip">No se simulan tiempos ni memoria reales del motor. El contraste financiero sí se calcula sobre las facturas y presupuestos sintéticos del caso.</div>`;
}
function modulePage(){
 const m=D.modules[st.module],activity=m.activities[st.activity]||m.activities[0],done=m.activities.filter(a=>st.done[a.id]).length;
 const tab=st.tab,mode=st.stage;
 return `<div class="dev-module-intro"><div class="dev-module-overline">PRÁCTICA ${moduleCodes[st.module]} / 06 &nbsp;·&nbsp; ${m.activities.length} RETOS INTERACTIVOS</div><div class="dev-module-mainrow"><div><h1>${esc(m.name)}</h1><p>${esc(m.promise)}</p></div><div class="dev-module-progress"><strong>${done}/${m.activities.length}</strong><small>Retos validados</small><div class="dev-meter"><i style="width:${done/m.activities.length*100}%"></i></div></div></div></div>
 <div class="dev-module-subnav"><div class="dev-subnav-label">LABORATORIO</div>
 <div class="dev-exercise-tabs">${m.activities.map((a,i)=>btn('activity',`<span>${String(i+1).padStart(2,'0')}</span>${esc(a.title)}${st.done[a.id]?' ✓':''}`,i,`dev-exercise-tab ${i===st.activity?'active':''}`)).join('')}</div></div>
 <div class="dev-module-tabs">${[['case','Comprender','Conceptos y evidencias'],['exercise','Experimentar','Resolver el desafío'],['proof','Validar','Comprobar el resultado']].map(([k,label,sub],i)=>btn('tab',`<span class="dev-tab-index">0${i+1}</span><span><b>${label}</b><small>${sub}</small></span>`,k,`dev-module-tab ${tab===k?'active':''}`)).join('')}</div>
 <div class="dev-module-grid"><section class="dev-module-center">${tab==='case'?conceptView(m,activity):tab==='exercise'?exerciseView(m,activity,mode):proofView(m,activity)}</section>
 <aside class="dev-module-inspector">${inspector(m,activity)}</aside></div>
 <div class="dev-module-bottom">${btn('prev','← Anterior',undefined,'dev-outline')}${btn('next',st.activity===m.activities.length-1?'Siguiente módulo →':'Siguiente reto →',undefined,'dev-primary')}</div>`;
}
function conceptView(m,activity){
 const topic=m.topics[Math.min(st.topic,m.topics.length-1)];
 return `<div class="dev-card dev-concepts"><div class="dev-panel-title"><div><span class="dev-kicker">FUNDAMENTOS TÉCNICOS</span><h2>${esc(activity.title)}</h2></div><span>${m.topics.length} temas</span></div>
 <div class="dev-topic-grid"><div class="dev-topic-menu">${m.topics.map(([name],i)=>btn('topic',`<span>${String(i+1).padStart(2,'0')}</span>${esc(name)}`,i,`dev-topic-btn ${st.topic===i?'active':''}`)).join('')}</div>
 <div class="dev-topic-body"><span class="dev-kicker">CONCEPTO ${String(st.topic+1).padStart(2,'0')} / ${m.topics.length}</span><h3>${esc(topic[0])}</h3><p>${esc(topic[1])}</p><div class="dev-lesson-risk"><b>¿QUÉ PUEDE SALIR MAL?</b><p>${esc(topic[2])}</p></div><div class="dev-lesson-next"><b>APLICACIÓN AL CASO</b><p>${esc(m.problem)}</p></div>
 <div class="dev-lesson-buttons">${btn('topic','← Anterior',Math.max(st.topic-1,0),'dev-outline')}${btn('topic','Siguiente concepto →',Math.min(st.topic+1,m.topics.length-1),'dev-primary')}</div></div></div></div>
 <div class="dev-concept-footer"><div><strong>Resultado esperado de este reto</strong><p>${esc(activity.goal)}</p></div>${btn('tab','Ir al laboratorio →','exercise','dev-primary')}</div>`;
}
function inspector(m,a){
 const validated=Boolean(st.done[a.id]),learned=testsFor(a.id);
 return `<div class="dev-inspector-head"><span>INSPECTOR TÉCNICO</span><strong>${validated?'✓ RESUELTO':learned?'◉ PREPARADO':'○ EN REVISIÓN'}</strong></div>
 <div class="dev-inspector-block"><small>PROBLEMA INICIAL</small><p>${esc(m.problem)}</p></div>
 <div class="dev-inspector-block"><small>CRITERIO DE ACEPTACIÓN</small><p>${esc(a.goal)}</p></div>
 <div class="dev-inspector-block"><small>ESTADO ACTUAL</small><p>${validated?'La solución de este reto ya fue validada.':learned?'La configuración satisface el criterio; presiona Validar para registrarla.':'Aún necesitas modificar el caso para cumplir el criterio.'}</p></div>
 ${btn('validate','Validar mi decisión ✓',undefined,'dev-primary dev-inspector-button')}
 <div class="dev-inspector-block dev-source"><small>DOCUMENTACIÓN OFICIAL</small><a href="${m.docs}" target="_blank" rel="noopener noreferrer">Consultar Qlik Help ↗</a></div>
 <div class="dev-inspector-disclaimer">Ejercicio demostrativo en navegador; no ejecuta Qlik Script ni mide el motor asociativo real.</div>`;
}
function proofView(m,a){
 const ok=testsFor(a.id),validated=Boolean(st.done[a.id]);
 return `<div class="dev-card dev-proof"><span class="dev-kicker">COMPROBACIÓN DEL RETO</span><h2>${esc(a.title)}</h2><p>La respuesta no depende de una fórmula memorizada: contrasta el comportamiento del ejercicio con el criterio y conserva una decisión justificada.</p>
 <div class="dev-proof-status ${ok?'pass':'fail'}"><span>${ok?'✓':'!'}</span><div><strong>${ok?'La configuración cumple el criterio didáctico':'Faltan correcciones o decisiones por aplicar'}</strong><p>${esc(a.goal)}</p></div></div>
 <div class="dev-proof-checklist"><div><b>Problema observado</b><span>${esc(m.problem)}</span></div><div><b>Decisión esperada</b><span>${esc(a.goal)}</span></div><div><b>Registro de validación</b><span>${validated?'✓ Completado':'Pendiente de registrar'}</span></div></div>
 <div class="dev-proof-actions">${btn('tab','Volver a experimentar','exercise','dev-outline')}${btn('validate','Comprobar y registrar ✓',undefined,'dev-primary')}</div></div>`;
}
function exerciseView(m,a,stage){
 const diagnosis=stage==='diagnosis',reference=stage==='reference';
 const message=diagnosis?'Explora los errores deliberados. Cambia a Laboratorio para intervenir el caso.':reference?'La referencia muestra el criterio recomendado; tus cambios se conservan en Laboratorio.':'Interactúa con las opciones y comprueba los efectos sobre el modelo.';
 return `<div class="dev-card dev-exercise-card"><div class="dev-exercise-banner"><div><span>DESAFÍO · ${esc(a.title.toUpperCase())}</span><h2>${esc(a.challenge)}</h2><p>${message}</p></div>${chip(modeLabels[stage],reference?'good':diagnosis?'bad':'neutral')}</div>
 <div class="dev-exercise-body">${exerciseBody(a.kind,stage)}</div>
 <div class="dev-exercise-foot"><p><b>Para aprobar:</b> ${esc(a.goal)}</p>${btn('tab','Revisar evidencia →','proof','dev-primary')}</div></div>`;
}
function selectChoice(action,items,current){
 return `<div class="dev-option-grid">${items.map(([key,label,detail])=>btn(action,`<strong>${esc(label)}</strong><small>${esc(detail||'')}</small>`,key,`dev-choice ${current===key?'active':''}`)).join('')}</div>`;
}
function stepFlow(items,bad){
 return `<div class="dev-flow">${items.map((x,i)=>`<div class="dev-flow-node ${bad&&i===1?'is-wrong':''}"><small>PASO ${i+1}</small><strong>${esc(x[0])}</strong><span>${esc(x[1])}</span></div>${i<items.length-1?'<div class="dev-flow-arrow">→</div>':''}`).join('')}</div>`;
}
function featureFlag(stage,current,goodValue,badValue){return stage==='reference'?goodValue:stage==='diagnosis'?badValue:current}
function exerciseBody(kind,stage){
 const isLive=stage==='work',disabled=!isLive;
 const demo=disabled?'<div class="dev-viewonly">Vista demostrativa · selecciona Laboratorio para intervenir</div>':'';
 const get=(key,good,bad)=>featureFlag(stage,st.choice[key],good,bad);
 const opt=(action,v,current,labels)=>`<div class="dev-small-options">${labels.map(([key,label])=>btn(action,label,key,`dev-small-choice ${current===key?'selected':''} ${disabled?'dev-disabled':''}`)).join('')}</div>`;
 if(kind==='architecture'){
  const architecture=get('arch','shared','direct'),restricted=get('window','restricted','normal');
  return `${demo}${opt('arch',null,architecture,[['direct','Procesos independientes'],['shared','Extracción y QVD compartidos']])}
  ${stepFlow(architecture==='shared'?[['ERP','Consulta única en ventana'],['QVD','Capa reutilizable'],['Modelo','Reglas comunes'],['Aplicaciones','Tres productos analíticos']]:[['ERP','Tres consultas repetidas'],['App 1','Lógica neta A'],['App 2','Lógica neta B'],['App 3','Más transformaciones']],architecture==='direct')}
  <div class="dev-scenario-strip"><b>Restricción inesperada</b><p>El ERP solo permite una ventana de consulta de 30 minutos. ¿Qué haría tu diseño?</p>${opt('window',null,restricted,[['normal','No modificar dependencias'],['restricted','Priorizar extracción común y validar cortes']])}</div>
  ${resultBox(architecture==='shared'&&restricted==='restricted','Se centralizan las reglas comerciales y se organiza la extracción según la restricción.','Hay duplicación de consultas y riesgo de definiciones incompatibles.')} `;
 }
 if(kind==='lineage'){
  const choice=get('lineage','both','dashboard');
  return `${demo}<div class="dev-freshness">${[['ERP','Día 10','AL DÍA'],['QVD de extracción','Día 9','RETRASO'],['Aplicación final','Día 8','RETRASO']].map(([name,date,status],i)=>`<div><small>${name}</small><strong>${date}</strong>${chip(status,i===0?'good':'bad')}</div>`).join('')}</div>
  ${opt('lineage',null,choice,[['dashboard','Solo el dashboard'],['extract','Solo la extracción'],['both','Extracción y recarga de consumo']])}
  ${resultBox(choice==='both','Hay dos saltos de frescura. Investiga el origen→QVD y el QVD→app; exige logs y cortes declarados.','La evidencia muestra dos saltos distintos. No basta con corregir una sola recarga.')}`;
 }
 if(kind==='budget'){
  const chosen=get('model','separate','bad'),bad=chosen==='bad';
  return `${demo}<div class="dev-two-tables"><div><h3>Ventas · Norte / enero</h3>${table(['Factura','Producto','Venta'],sampleSales.map(r=>[r.id,r.product,money(r.amount)]))}<b>TOTAL ${money(sampleNet)}</b></div><div><h3>Presupuesto · Norte / enero</h3>${table(['Producto','Meta'],sampleBudget.map(r=>[r.product,money(r.amount)]))}<b>TOTAL ${money(sampleTarget)}</b></div></div>
  ${opt('model',null,chosen,[['bad','JOIN al detalle por producto'],['separate','Hechos separados, dimensiones compatibles'],['allocation','Distribuir presupuesto por cliente sin regla']])}
  <div class="dev-comparison-kpis"><div><span>VENTAS</span><strong>${money(sampleNet)}</strong></div><div><span>PRESUPUESTO REPORTADO</span><strong class="${bad?'dev-alert-text':''}">${money(bad?badTarget:sampleTarget)}</strong></div><div><span>CUMPLIMIENTO</span><strong class="${bad?'dev-alert-text':''}">${percent(sampleNet/(bad?badTarget:sampleTarget))}</strong></div></div>
  ${resultBox(chosen==='separate','No se replica P01. Al filtrar por cliente, el presupuesto no se desagrega automáticamente.','Con dos líneas de P01, sus $4.000.000 se suman dos veces: $10.500.000 es un presupuesto incorrecto.')}`;
 }
 if(kind==='associations'){
  const product=featureFlag(stage,st.selections.product,'P07','Todos'),set=get('sets','all','current');
  const hasSale=sampleSales.some(r=>r.product===product),productSales=product==='Todos'?sampleNet:total(sampleSales.filter(r=>r.product===product));
  return `${demo}<div class="dev-kicker">PRODUCTOS DEL MAESTRO, INCLUIDO P07 SIN VENTAS</div><div class="dev-filter-pills">${D.products.map(p=>btn('pickProduct',`${esc(p.id)} · ${esc(p.name)}`,p.id,`dev-filter-pill ${product===p.id?'active':''} ${!sampleSales.some(r=>r.product===p.id)?'excluded':''}`)).join('')}</div>
  ${opt('sets',null,set,[['current','{$} · selección actual'],['all','{1} · universo total']])}
  <div class="dev-comparison-kpis"><div><span>VENTAS EN CONTEXTO</span><strong>${money(set==='all'?sampleNet:productSales)}</strong></div><div><span>ESTADO P07</span><strong>${hasSale?'Posible':'Excluido'}</strong></div><div><span>EXISTE EN MAESTRO</span><strong>Sí</strong></div></div>
  ${resultBox(product==='P07'&&set==='all','El producto existe aunque no tenga ventas; {1} ignora las selecciones para la medida ilustrada. La interfaz diferencia maestro y movimiento.','Selecciona P07 y compara {$} con {1}. Un producto sin venta no es un error de maestro.')}`;
 }
 if(kind==='dates'){
  const choice=get('date','roles','single');
  return `${demo}<div class="dev-freshness dev-date-flow"><div><small>FECHA CREACIÓN</small><strong>08 ene</strong></div><div><small>FECHA PROMETIDA</small><strong>12 ene</strong></div><div><small>FECHA ENTREGA</small><strong>16 ene</strong></div></div>
  ${opt('date',null,choice,[['single','Una sola fecha global'],['roles','Tres fechas con roles definidos'],['canonical','Calendario canónico con tipo de evento']])}
  ${resultBox(choice!=='single','El análisis comercial conserva fecha de creación y la operación evalúa cuatro días de retraso frente al compromiso.','Si todas las preguntas se filtran por la misma fecha, puedes comparar eventos distintos con un contexto incorrecto.')}`;
 }
 if(kind==='refactor'){
  const script=stage==='diagnosis'?defaultScript:stage==='reference'?fixedScript:st.script;
  return `${demo}<div class="dev-code-toolbar"><b>EDITOR DE CARGA · QLIK SCRIPT</b>${isLive?btn('scriptSolution','Aplicar propuesta','', 'dev-quiet-btn'):''}</div>
  <textarea id="dev-script-editor" spellcheck="false" ${!isLive?'readonly':''}>${esc(script)}</textarea>
  <div class="dev-editor-actions">${btn('scriptAnalyze','Analizar script',undefined,`dev-primary ${!isLive?'dev-disabled':''}`)}${btn('scriptReset','Restaurar',undefined,'dev-outline')}</div>
  ${st.scriptResult&&isLive?`<div class="dev-audit-feedback ${st.scriptResult.ok?'pass':'fail'}"><b>${st.scriptResult.ok?'Revisión conceptual aceptable':'Faltan controles importantes'}</b><p>${esc(st.scriptResult.message)}</p></div>`:''}
  ${resultBox(stage==='reference'||Boolean(st.scriptResult?.ok),'Se prioriza lectura trazable, transformación explícita, conteo y limpieza de tablas temporales.','Revisa JOIN multivaluado, validaciones y temporales. Esta inspección es estática; no ejecuta Qlik.')}`;
 }
 if(kind==='incremental'){
  const mode=get('incremental','reconcile','append');
  const rows=mode==='append'?[['F001','100.000','Obsoleta'],['F002','120.000','Obsoleta'],['F002','125.000','Actualizada'],['F003','90.000','Nueva']]:mode==='upsert'?[['F001','100.000','Baja pendiente'],['F002','125.000','Actualizada'],['F003','90.000','Nueva']]:[['F002','125.000','Actualizada'],['F003','90.000','Nueva']];
  return `${demo}${opt('incremental',null,mode,[['append','Solo agregar'],['upsert','Insertar y actualizar'],['reconcile','Insertar, actualizar y aplicar bajas']])}
  <div class="dev-two-tables"><div><h3>QVD previo</h3>${table(['Factura','Venta'],[['F001','100.000'],['F002','120.000']])}</div><div><h3>Origen actualizado</h3>${table(['Factura','Venta'],[['F001','Anulada'],['F002','125.000'],['F003','90.000']])}</div></div>
  <h3>Resultado simulado</h3>${table(['Factura','Venta','Estado'],rows)}
  ${resultBox(mode==='reconcile','Resultado correcto: F002 y F003 suman $215.000. La baja de F001 se gestiona explícitamente.','El incremental incompleto puede conservar anuladas o duplicar versiones.')} `;
 }
 if(kind==='silent'){
  const fields=[['file','Archivo ausente',[['ignore','Continuar sin archivo'],['stop','Detener y registrar error']]],['master','Maestro vacío',[['default','Continuar sin maestro'],['stop','Bloquear publicación']]],['p99','Producto P99 sin homologación',[['erase','Eliminar registro'],['quarantine','Registrar incidencia para revisión']]]];
  const opts=fields.map(([key,title,choices])=>`<div class="dev-validation-row"><div><b>${title}</b><small>¿Qué acción aplicaría tu proceso?</small></div><div>${opt('silent:'+key,null,featureFlag(stage,st.choice.scriptChecks[key],key==='p99'?'quarantine':'stop',key==='p99'?'erase':'ignore'),choices)}</div></div>`).join('');
  return `${demo}<div class="dev-validation-list">${opts}</div>${resultBox(stage==='reference'||testsFor('silent'),'La política distingue incidentes bloqueantes y datos que pueden quedar en una tabla de revisión.','No basta con TRACE de éxito: se requieren controles y reglas de publicación.')}`;
 }
 if(kind==='patients'){
  const pats=[['A','Recarga demasiado lenta','Origen, dependencias y transformaciones.'],['B','Uso elevado de memoria','Campos, cardinalidad, llaves y modelo.'],['C','Dashboard no responde','Expresiones y objetos costosos.']];
  const selected=get('patient','A','A'),choices=[['reload','Origen / recarga'],['model','Estructura del modelo'],['visual','Objetos / expresiones']];
  return `${demo}<div class="dev-patient-tabs">${pats.map(([id,title])=>btn('patient',`Paciente ${id} · ${title}`,id,`dev-patient-tab ${selected===id?'active':''}`)).join('')}</div>
  <div class="dev-case-evidence"><span>EVIDENCIA PRESENTADA</span><h3>${pats.find(x=>x[0]===selected)[1]}</h3><p>${pats.find(x=>x[0]===selected)[2]}</p></div><div class="dev-kicker">¿QUÉ INVESTIGARÍAS PRIMERO?</div>
  ${opt('diagnosis:'+selected,null,stage==='reference'?{A:'reload',B:'model',C:'visual'}[selected]:stage==='diagnosis'?'model':st.choice.performance[selected],choices)}
  ${resultBox(stage==='reference'||testsFor('patients'),'Cada síntoma tiene un diagnóstico distinto. La solución se decide después de medir la causa real.','Clasifica los tres pacientes; no optimices a ciegas por el tamaño del QVF.')}`;
 }
 if(kind==='measure'){
  const before={load:18.4,size:96,object:2.8,kpi:sampleNet};
  const after=stage==='diagnosis'?before:stage==='reference'?{load:12.6,size:78,object:1.5,kpi:sampleNet}:st.choice.measure;
  return `${demo}<p class="dev-explainer">Registra los resultados de una comparación. Las cifras precargadas son **simuladas** para enseñanza: en un proyecto real deben medirse con las mismas condiciones, filtros y capacidad del motor.</p>
  <div class="dev-measure-table"><div class="head"><b>MÉTRICA</b><b>ANTES · DEMO</b><b>DESPUÉS · DEMO</b></div>
  ${[['load','Tiempo de recarga','s'],['size','Tamaño de aplicación','MB'],['object','Cálculo de objeto','s'],['kpi','Indicador de negocio','COP']].map(([key,label,unit])=>`<div><span>${label}</span><strong>${key==='kpi'?money(before[key]):before[key]+' '+unit}</strong>${stage==='work'?`<input type="number" data-measure="${key}" value="${after[key]}" min="0" step="${key==='kpi'?'1000':'0.1'}" aria-label="Después ${label}">`:`<strong>${key==='kpi'?money(after[key]):after[key]+' '+unit}</strong>`}</div>`).join('')}</div>
  ${resultBox(Math.abs(after.kpi-sampleNet)<1&&after.load<before.load&&after.size<before.size,'El KPI se mantiene y los recursos ilustrativos mejoran: el protocolo debe repetirse en Qlik.','Una optimización no está aprobada si cambió el valor de negocio o no se comparan condiciones equivalentes.')}`;
 }
 if(kind==='optdecide'){
  const statements=[['a','Una tabla tiene un millón de registros para un solo KPI','analyze'],['b','Timestamp en milisegundos, pero solo se requiere el día','analyze'],['c','Count(DISTINCT) oculta registros repetidos por JOIN','fixModel'],['d','Se propone sustituir una medida dinámica por precálculo','validate']];
  return `${demo}<div class="dev-validation-list">${statements.map(([key,label,correct],i)=>`<div class="dev-validation-row"><div><b>${String(i+1).padStart(2,'0')} · ${label}</b><small>Elige una decisión técnica justificada</small></div><div>${opt('opt:'+key,null,stage==='reference'?correct:stage==='diagnosis'?'keep':st.choice.opt[key],[['analyze','Diagnosticar primero'],['fixModel','Corregir la relación'],['validate','Validar semántica'],['keep','No intervenir']])}</div></div>`).join('')}</div>${resultBox(stage==='reference'||testsFor('optdecide'),'Las decisiones dependen del problema y del resultado funcional, no de reglas universales.','Prioriza causa raíz, contexto asociativo y pruebas reproducibles.')}`;
 }
 if(kind==='audit'){
  const cases=[['kpi','Dos definiciones de Venta Neta'],['password','Credenciales expuestas en script'],['syn','Llave sintética no investigada'],['source','Falta documentación de origen'],['access','Acceso sin revisar reducción de datos']];
  const expected={kpi:'blocked',password:'blocked',syn:'review',source:'review',access:'blocked'};
  return `${demo}<div class="dev-validation-list">${cases.map(([id,label])=>`<div class="dev-validation-row"><div><b>${esc(label)}</b><small>¿Bloquea o requiere revisión?</small></div><div>${opt('audit:'+id,null,stage==='reference'?expected[id]:stage==='diagnosis'?'approved':st.choice.severity[id],[['blocked','Bloqueante'],['review','Revisar'],['approved','Aprobado']])}</div></div>`).join('')}</div>${resultBox(stage==='reference'||testsFor('audit'),'Se clasificaron los cinco hallazgos. La pauta es orientativa y requiere evidencia y responsable.','No todo hallazgo técnico bloquea, pero cifras inconciliables o credenciales expuestas requieren atención inmediata.')}`;
 }
 if(kind==='conventions'){
 const conventions=st.choice.conventions;
 return `${demo}<div class="dev-convention-editor">${[['fact','Tabla de hechos','FactVentas'],['qvd','QVD extracción','EXT_Ventas_202612.qvd'],['measure','Medida maestra','m_Venta_Neta']].map(([key,label,sample])=>`<label>${label}<input data-convention="${key}" value="${esc(stage==='diagnosis'?'tabla1':stage==='reference'?sample:conventions[key]||'')}" ${disabled?'readonly':''}></label>`).join('')}</div>
 <div class="dev-code-preview"><div>PROPUESTA DE ESTÁNDAR · EJEMPLO</div><pre>${esc(stage==='diagnosis'?'tabla1:\nLOAD *, a*b AS total\n// sin pruebas':`// Tabla: ${conventions.fact}\n// QVD: ${conventions.qvd}\n// Medida maestra: ${conventions.measure}\n// Pendiente: responsable, cortes, validación`)}</pre></div>
 ${btn('exportStandard','↓ Exportar propuesta (.txt)',undefined,'dev-outline')}
 ${resultBox(stage==='reference'||testsFor('conventions'),'Existe una convención mínima de nombres. Debe acordarse con el equipo y aplicarse con pruebas y excepciones.','Un nombre comprensible no sustituye las definiciones, responsables y controles.')}`;
 }
 if(kind==='redesign'){
 const ux=stage==='diagnosis'?{simplify:false,labels:false,filters:false,colors:false,detail:false}:stage==='reference'?{simplify:true,labels:true,filters:true,colors:true,detail:true}:st.choice.ux;
 const controls=[['simplify','Reducir indicadores'],['labels','Contexto y unidades'],['filters','Mostrar selección'],['colors','Color semántico'],['detail','Acceso a detalle']];
 return `${demo}<div class="dev-design-toolbar">${controls.map(([key,label])=>btn('ux:'+key,(ux[key]?'✓ ':'+ ')+label,key,`dev-design-button ${ux[key]?'active':''}`)).join('')}</div>
 ${dashboardPreview(ux)}
 ${resultBox(stage==='reference'||Object.values(ux).every(Boolean),'Ahora hay jerarquía, filtros visibles, contexto y acceso progresivo al detalle.','Más objetos no implican más comprensión: el usuario necesita saber qué investigar y cómo llegar al dato.')}`;
 }
 if(kind==='usability'){
  const expect=usabilityAnswer(),answers=st.choice.usability;
  const sel=stage==='reference'?expect:stage==='diagnosis'?{region:'Norte',product:'P01',invoice:'F001'}:answers;
  return `${demo}<div class="dev-usability-layout"><div class="dev-ux-task"><h3>Resuelve sin instrucciones adicionales</h3><p>1. Encuentra la región con menor cumplimiento total.</p><p>2. Identifica qué producto presenta la mayor brecha frente a la meta en esa región.</p><p>3. Localiza una factura que respalde ese producto (mayor importe).</p></div><div class="dev-ux-fields">
  ${[['region','Región',D.regions.map(x=>[x,x])],['product','Producto',D.products.slice(0,6).map(x=>[x.id,x.name])],['invoice','Factura',D.sales.map(x=>[x.id,x.id])]].map(([key,label,opts])=>`<label>${label}<select data-usability="${key}" ${disabled?'disabled':''}><option value="">Selecciona una opción</option>${opts.map(([value,text])=>`<option value="${esc(value)}" ${sel[key]===value?'selected':''}>${esc(text)}</option>`).join('')}</select></label>`).join('')}</div></div>
 ${resultBox(stage==='reference'||testsFor('usability'),'Las respuestas corresponden al mismo conjunto sintético agregado por región, producto y factura.','Recorre las medidas y el detalle de la aplicación comercial antes de elegir.')}`;
 }
 return `<p>No hay simulador para este reto.</p>`;
}
function resultBox(ok,yes,no){return `<div class="dev-result-box ${ok?'success':'warning'}"><span>${ok?'✓':'!'}</span><div><strong>${ok?'Interpretación consistente':'Diagnóstico pendiente'}</strong><p>${ok?yes:no}</p></div></div>`}
function dashboardPreview(ux){
 const noisy=[['Ventas','5,0 M'],['Ventas netas','5,0 M'],['Facturas','3'],['Ingresos','5,0 M'],['Margen','Sin dato'],['Cumplimiento','47,62 %'],['Ingresos 2','5,0 M'],['Venta media','1,67 M']];
 const clean=[['Ventas netas',money(sampleNet)],['Presupuesto',money(sampleTarget)],['Cumplimiento','76,92 %']];
 const data=ux.simplify?clean:noisy;
 return `<div class="dev-preview-dashboard"><div class="dev-preview-title"><b>${ux.labels?'Ventas comerciales · Norte, enero 2026':'Dashboard de ventas'}</b><small>${ux.filters?'Región: Norte · Período: Ene 2026':'Selecciones sin contexto'}</small></div><div class="dev-preview-metrics">${data.map(([label,val])=>`<div><small>${label}</small><strong>${val}</strong></div>`).join('')}</div>
 <div class="dev-preview-plot"><div><strong>${ux.labels?'Venta neta por producto · COP':'Gráfico 1'}</strong><small>${ux.colors?'Colores consistentes':'Colores sin semántica'}</small></div><div class="dev-preview-bars">${[['P01',3000000],['P02',2000000]].map(([id,v],i)=>`<div><span>${id}</span><i><b style="width:${bar(v,3000000)}%;background:${ux.colors?'#21916c':i?'#bd5fc8':'#fa9f48'}"></b></i><strong>${ux.labels?money(v):''}</strong></div>`).join('')}</div></div>
 <div class="dev-preview-detail">${ux.detail?'Detalle disponible: selecciona un producto para consultar sus facturas.':'Sin navegación al detalle transaccional.'}</div></div>`;
}
function exportText(filename,text){
 const blob=new Blob([text],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob);
 const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
}
function onAction(action,value){
 const m=D.modules[st.module];
 switch(action){
 case 'page':st.page=value;break;
 case 'module':st.page='module';st.module=Number(value);st.activity=0;st.topic=0;st.tab='case';break;
 case 'stage':st.stage=value;break;
 case 'activity':st.activity=Number(value);st.tab='exercise';break;
 case 'topic':st.topic=Number(value);break;
 case 'tab':st.tab=value;break;
 case 'prev':
  if(st.activity>0){st.activity--;st.tab='exercise'}else if(st.module>0){st.module--;st.activity=D.modules[st.module].activities.length-1;st.tab='exercise'}break;
 case 'next':
  if(st.activity<m.activities.length-1){st.activity++;st.tab='exercise'}
  else if(st.module<5){st.module++;st.activity=0;st.tab='case'}else{st.page='compare'}
  break;
 case 'drawer':st.drawer=!st.drawer;break;
 case 'resetAll':if(window.confirm('¿Restablecer el caso y todas las decisiones guardadas en este navegador?')){st=init();render({resetScroll:true})}return;
 case 'clearFilters':st.selections={region:'Todos',month:'Todos',product:'Todos',client:'Todos'};break;
 case 'arch':st.choice.arch=value;break;
 case 'window':st.choice.window=value;break;
 case 'lineage':st.choice.lineage=value;break;
 case 'model':st.choice.model=value;break;
 case 'pickProduct':st.selections.product=value;break;
 case 'sets':st.choice.sets=value;break;
 case 'date':st.choice.date=value;break;
 case 'incremental':st.choice.incremental=value;break;
 case 'scriptSolution':st.script=fixedScript;st.scriptResult=null;break;
 case 'scriptReset':st.script=defaultScript;st.scriptResult=null;break;
 case 'scriptAnalyze':{
  const value=$('#dev-script-editor')?.value||st.script;st.script=value;
  const flags={checked:/NoOfRows\s*\(/i.test(value),trace:/TRACE/i.test(value),clean:/DROP\s+TABLE/i.test(value),risk:/LEFT\s+JOIN\s*\(Ventas\)/i.test(value)};
  const ok=flags.checked&&flags.trace&&flags.clean&&!flags.risk;
  st.scriptResult={ok,message:ok?'Hay conteo, trazas y limpieza sin JOIN multivaluado evidente. Falta probar sintaxis y totales en Qlik.':'Revisa NoOfRows, TRACE, DROP TABLE y evita el JOIN de costos sin regla de vigencia.'};
  break;
 }
 case 'patient':st.choice.patient=value;break;
 case 'validate':{
  const id=m.activities[st.activity].id;
  const ok=testsFor(id);
  if(ok)st.done[id]=true;
  st.tab='proof';st.context={...st.context,explain:true};
  break;
 }
 case 'ux':break;
 case 'exportStandard':exportText('Propuesta_Estandares_Qlik_Colanta.txt',Object.entries(st.choice.conventions).map(([k,v])=>k+': '+v).join('\n')+'\nValidar con responsables y políticas del equipo.');return;
 default:
  if(action.startsWith('silent:'))st.choice.scriptChecks[action.split(':')[1]]=value;
  if(action.startsWith('diagnosis:'))st.choice.performance[action.split(':')[1]]=value;
  if(action.startsWith('opt:'))st.choice.opt[action.split(':')[1]]=value;
  if(action.startsWith('audit:'))st.choice.severity[action.split(':')[1]]=value;
  if(action.startsWith('ux:'))st.choice.ux[action.split(':')[1]]=!st.choice.ux[action.split(':')[1]];
  break;
 }
 render();
}
function initListeners(){
 document.addEventListener('click',e=>{
  const target=e.target.closest('button[data-action]');if(!target)return;
  if(target.classList.contains('dev-disabled'))return;
  const {action,value}=target.dataset;
  onAction(action,value);
 });
 document.addEventListener('change',e=>{
  const d=e.target.dataset;
  if(d.select){st.selections[d.select]=e.target.value;render();return}
  if(d.usability){st.choice.usability[d.usability]=e.target.value;render();return}
  if(d.measure){st.choice.measure[d.measure]=Number(e.target.value);render();return}
  if(d.convention){st.choice.conventions[d.convention]=e.target.value;render();return}
 });
 document.addEventListener('input',e=>{
  if(e.target.id==='dev-script-editor'){st.script=e.target.value;st.scriptResult=null;persist();}
 });
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&st.drawer){st.drawer=false;render()}
 });
}
window.QLIK_STUDIO_APP={get state(){return st},test:testsFor,diagnostic:{sampleNet,sampleTarget,badTarget},usabilityAnswer,render};
initListeners();
renderShell();
})();