(function setupStudio(){
  const units=window.QLIK_LEARNING.modules;
  const glossary=window.QLIK_LEARNING.glossary||[];
  const icons=['◈','◉','⌘','↗','≡','▥'];
  const esc=v=>String(v??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
  const num=n=>new Intl.NumberFormat('es-CO').format(Math.round(n||0));
  const cop=n=>new Intl.NumberFormat('es-CO',{style:'currency',currency:'COP',maximumFractionDigits:0}).format(n||0);
  const compact=n=>'COP '+((n||0)/1000000).toFixed(1).replace('.',',')+' M';
  const pct=n=>(n*100).toFixed(1).replace('.',',')+' %';
  const action=(name,value,label,cls='')=>`<button type="button" class="${cls}" data-action="${name}"${value===undefined?'':` data-value="${esc(value)}"`}>${label}</button>`;
  const baseStudio=()=>({space:'home',view:'learn',unit:0,topic:0,compare:'both',searchOpen:false,searchTerm:'',center:'Todos',family:'Todas',arch:'layers',modelFix:false,joinVariant:'bad',perfCase:'before',qaFlags:{},labFeedback:{},interactions:{},lastFocus:'',drawer:false});
  function sOf(st){
    if(!st.studio)st.studio=baseStudio();
    st.studio={...baseStudio(),...st.studio};
    if(!st.checkAnswers)st.checkAnswers={};
    return st.studio;
  }
  const passed=(st,i)=>units[i].questions.every((q,j)=>st.checkAnswers?.[`${i}:${j}`]===q.correct);
  const allPassed=st=>units.filter((u,i)=>passed(st,i)).length;
  const buttonModule=(unit,i,st)=>action('sxOpen',i,`<span class="sx-nav-glyph">${icons[i]}</span><span class="sx-nav-copy"><strong>${esc(unit.short)}</strong><small>${esc(unit.strap.split(' ').slice(0,5).join(' '))}</small></span>${passed(st,i)?'<span class="sx-nav-done">✓</span>':''}`,`sx-nav-item ${(sOf(st).space==='module'&&st.unit===i)?'active':''}`);
  function shell(ctx, body, title,subtitle,headRight=''){
    const {st,logo,D}=ctx, ss=sOf(st);
    const current=ss.space;
    const count=allPassed(st);
    return `<div class="sx-app">
      <aside class="sx-sidebar">
        ${action('sxHome',undefined,`<img src="${logo}" alt="Colanta"><span class="sx-brand-name"><strong>QLIK LAB</strong><small>Buenas prácticas · Colanta</small></span>`,'sx-brand')}
        <div class="sx-side-section"><span>ESPACIO DE TRABAJO</span>${action('sxHome',undefined,'<span class="sx-nav-glyph">⌂</span><span class="sx-nav-copy"><strong>Centro de desarrollo</strong><small>Inicio y caso de negocio</small></span>',`sx-nav-item ${current==='home'?'active':''}`)}</div>
        <div class="sx-side-section sx-side-modules"><span>PRÁCTICAS</span>${units.map((u,i)=>buttonModule(u,i,st)).join('')}</div>
        <div class="sx-side-section"><span>HERRAMIENTAS</span>
          ${action('sxData',undefined,'<span class="sx-nav-glyph">▤</span><span class="sx-nav-copy"><strong>Explorador de datos</strong><small>Ventas y presupuesto</small></span>',`sx-nav-item ${current==='data'?'active':''}`)}
          ${action('sxGlossary',undefined,'<span class="sx-nav-glyph">◇</span><span class="sx-nav-copy"><strong>Biblioteca Qlik</strong><small>Términos y referencias</small></span>',`sx-nav-item ${current==='glossary'?'active':''}`)}
          ${action('sxFinal',undefined,'<span class="sx-nav-glyph">✓</span><span class="sx-nav-copy"><strong>Auditoría final</strong><small>Caso integrador</small></span>',`sx-nav-item ${current==='final'?'active':''}`)}
        </div>
        <div class="sx-side-bottom"><div class="sx-side-bottom-title">Dominio técnico <strong>${count}/6</strong></div><div class="sx-meter"><i style="width:${count/6*100}%"></i></div><small>Las respuestas y decisiones se guardan en esta sesión.</small></div>
      </aside>
      <div class="sx-main">
        <header class="sx-topbar"><div class="sx-top-left">${action('sxDrawer',undefined,'☰','sx-mobile-menu')}<div class="sx-breadcrumb"><span>COLANTA</span><b>/</b><strong>${esc(title)}</strong></div></div><div class="sx-toolbar-actions">${action('sxSearchToggle',undefined,'⌕ &nbsp; Buscar temas <kbd>Ctrl K</kbd>','sx-search-trigger')}<span class="sx-synthetic"><i></i> ENTORNO DE PRÁCTICA</span>${action('sxHome',undefined,'⌂','sx-top-home')}</div></header>
        <main class="sx-page" aria-label="Laboratorio de buenas prácticas">
          <div class="sx-page-inner">${body}</div>
          <footer class="sx-page-footer"><span>Colanta · Qlik Sense Practice Studio</span><span>Datos ficticios · Simulaciones educativas, no Qlik Engine real</span></footer>
        </main>
      </div>
      ${ss.searchOpen?searchOverlay(ctx):''}
      ${ss.drawer?`<div class="sx-drawer-shade" data-action="sxDrawer"></div>`:''}
    </div>`;
  }
  function searchOverlay(ctx){
    const term=sOf(ctx.st).searchTerm.toLocaleLowerCase('es').trim();
    let entries=[];
    units.forEach((u,i)=>{entries.push({unit:i,topic:0,label:u.title,tag:'PRÁCTICA '+u.number});u.concepts.forEach((c,j)=>entries.push({unit:i,topic:j,label:c.title,tag:u.short}))});
    if(term)entries=entries.filter(e=>(e.label+' '+e.tag).toLocaleLowerCase('es').includes(term));
    entries=entries.slice(0,12);
    return `<div class="sx-search-backdrop" data-action="sxSearchToggle"><div class="sx-search-modal" data-action="sxSearchNoop" role="dialog" aria-modal="true" aria-label="Buscar contenido"><div class="sx-search-header"><span>⌕</span><input id="sx-search-input" data-studio-search="1" aria-label="Buscar práctica, script o concepto" placeholder="Busca por tema, concepto o script" value="${esc(sOf(ctx.st).searchTerm)}" autocomplete="off">${action('sxSearchToggle',undefined,'Cerrar ×','sx-search-close')}</div><div class="sx-search-list">${entries.length?entries.map(e=>action('sxSearchGo',`${e.unit}:${e.topic}`,`<span class="sx-search-tag">${esc(e.tag)}</span><span>${esc(e.label)}</span><b>↗</b>`,'sx-search-result')).join(''):'<p>No hay coincidencias. Prueba con QVD, granularidad, JOIN o visualización.</p>'}</div></div></div>`;
  }
  function selectSales(ctx){
    const {D,st}=ctx,ss=sOf(st);
    return D.sales.filter(r=>(ss.center==='Todos'||r.center===ss.center)&&(ss.family==='Todas'||r.family===ss.family));
  }
  function miniChart(ctx,rows,metric='amount'){
    const months=['2026-01','2026-02','2026-03','2026-04','2026-05','2026-06'];
    const vals=months.map(m=>rows.filter(r=>r.month===m).reduce((a,r)=>a+(r[metric]||0),0));
    const max=Math.max(1,...vals),w=650,h=180,pad=45;
    const points=vals.map((v,i)=>({x:pad+i*(w-2*pad)/5,y:148-v/max*112,v}));
    return `<svg class="sx-trend" viewBox="0 0 ${w} ${h}" role="img" aria-label="Tendencia mensual de ventas sintéticas de enero a junio">
    ${[0,1,2,3].map(i=>`<line x1="${pad}" y1="${26+i*40}" x2="${w-pad}" y2="${26+i*40}" stroke="#dce8e4" stroke-dasharray="4 5"/>`).join('')}
    <defs><linearGradient id="sx-grad" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#4a9c73" stop-opacity=".24"/><stop offset="1" stop-color="#4a9c73" stop-opacity="0"/></linearGradient></defs>
    <polygon points="${pad},148 ${points.map(p=>p.x+','+p.y).join(' ')} ${w-pad},148" fill="url(#sx-grad)"/>
    <polyline points="${points.map(p=>p.x+','+p.y).join(' ')}" fill="none" stroke="#21805c" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
    ${points.map((p,i)=>`<circle cx="${p.x}" cy="${p.y}" r="5" fill="#fff" stroke="#21805c" stroke-width="3"/><text x="${p.x}" y="169" font-size="12" text-anchor="middle" fill="#71858e">${['ENE','FEB','MAR','ABR','MAY','JUN'][i]}</text>`).join('')}</svg>`;
  }
  const selects=ctx=>{
    const ss=sOf(ctx.st);
    return `<div class="sx-selector-row"><span>Centro</span><div class="sx-segment">${['Todos',...ctx.D.centers.map(c=>c.name)].map(n=>action('sxCenter',n,esc(n),ss.center===n?'sel':'' )).join('')}</div></div>
       <div class="sx-selector-row"><span>Familia</span><div class="sx-segment">${['Todas',...new Set(ctx.D.products.map(p=>p.family))].map(n=>action('sxFamily',n,esc(n),ss.family===n?'sel':'' )).join('')}</div></div>`;
  };
  function dataSnapshot(ctx){
    const sales=selectSales(ctx),total=sales.reduce((a,r)=>a+r.amount,0),cost=sales.reduce((a,r)=>a+r.cost,0);
    const ss=sOf(ctx.st),center=ss.center==='Todos'?null:ctx.D.centers.find(c=>c.name===ss.center);
    const budget=ctx.D.budgets.filter(r=>!center||r.centerId===center.id).reduce((a,r)=>a+r.budget,0);
    const comparable=ss.family==='Todas';
    return {sales,total,cost,margin:total? (total-cost)/total:0,budget,comparable,distinct:new Set(sales.map(x=>x.clientId)).size};
  }
  function dashboard(ctx,compactMode=false){
    const info=dataSnapshot(ctx), ss=sOf(ctx.st);
    return `<div class="sx-dashbox"><header class="sx-dash-head"><div><span class="sx-overline">VISOR ASOCIATIVO · SIMULACIÓN</span><h3>Explorador comercial</h3><p>Filtra el conjunto de ventas sintéticas y observa cómo cambian los indicadores.</p></div><span class="sx-dash-tag">enero — junio 2026</span></header>
      <div class="sx-dash-controls">${selects(ctx)}</div>
      <div class="sx-kpi-grid">
        <div class="sx-kpi"><span>VENTAS NETAS SINTÉTICAS</span><strong>${compact(info.total)}</strong><small>${num(info.sales.length)} movimientos</small></div>
        <div class="sx-kpi"><span>MARGEN BRUTO</span><strong>${pct(info.margin)}</strong><small>Ingresos menos costos</small></div>
        <div class="sx-kpi"><span>CLIENTES RELACIONADOS</span><strong>${num(info.distinct)}</strong><small>Con ventas bajo la selección</small></div>
        <div class="sx-kpi"><span>PRESUPUESTO</span><strong>${info.comparable?compact(info.budget):'—'}</strong><small>${info.comparable?'Centro-mes, comparables':'Sin asignación a familia'}</small></div>
      </div><div class="sx-dash-chart"><div class="sx-chart-label"><strong>Tendencia de ventas</strong><small>COP · suma mensual del subconjunto filtrado</small></div>${miniChart(ctx,info.sales)}</div>
      <div class="sx-micro-note">Los datos son ficticios. Un filtro de familia no desagrega el presupuesto, porque este solo existe por centro-mes.</div>
    </div>`;
  }
  function welcome(ctx){
    const {st,D}=ctx,ss=sOf(st);ss.space='home';
    const count=allPassed(st);
    const first=units.findIndex((u,i)=>!passed(st,i));
    return shell(ctx,`<div class="sx-home-header">
      <div><span class="sx-overline">WORKSPACE / INICIO</span><h1>Centro de desarrollo <em>Qlik Sense.</em></h1><p>Construye y valida una aplicación analítica paso a paso. Aquí trabajas con el mismo conjunto de datos a través de arquitectura, modelo, script, rendimiento, gobierno y UX.</p>
      <div class="sx-home-actions">${action('sxOpen',first<0?0:first,`Continuar práctica ${String((first<0?0:first)+1).padStart(2,'0')} &nbsp; ↗`,'sx-primary')}${action('sxData',undefined,'Explorar datos ↗','sx-outline')}</div></div>
      <div class="sx-home-progress"><span>PROGRESO DE VALIDACIÓN</span><strong>${count}<small> / 6</small></strong><div class="sx-meter"><i style="width:${count/6*100}%"></i></div><p>Se registra al resolver correctamente las comprobaciones de cada módulo.</p></div></div>
      <section class="sx-home-dash"><div class="sx-section-title"><div><span class="sx-overline">01 / CONJUNTO DE PRUEBA</span><h2>La información que construiremos</h2><p>Datos reproducibles de distribución ficticia de productos lácteos.</p></div>${action('sxData',undefined,'Ver registros ↗','sx-text-link')}</div>${dashboard(ctx,true)}</section>
      <section class="sx-home-program"><div class="sx-section-title"><div><span class="sx-overline">02 / PLAN DE PRÁCTICA</span><h2>Seis disciplinas, un mismo caso</h2><p>Entra a cualquiera. Cada disciplina tiene fundamentos, talleres y comprobaciones propias.</p></div></div>
        <div class="sx-module-grid">${units.map((u,i)=>action('sxOpen',i,`<div class="sx-module-top"><span class="sx-module-n">${u.number}</span><span class="sx-module-icon">${icons[i]}</span></div><h3>${esc(u.title)}</h3><p>${esc(u.strap)}</p><div class="sx-module-bottom"><span>${u.concepts.length} conceptos · ${u.labs.length} laboratorios</span><b>${passed(st,i)?'Validado ✓':'Abrir ↗'}</b></div>`,'sx-module-tile'+(passed(st,i)?' done':''))).join('')}</div>
      </section>`,
      'Centro de desarrollo');
  }
  const moduleParts=[
    ['Diseña el flujo','Extracción','QVD','Modelo','Aplicación'],
    ['Modela relaciones','Ventas','Productos','Clientes','Presupuesto'],
    ['Transforma con criterio','Cargar','Relacionar','Validar','Persistir'],
    ['Optimiza midiendo','Recarga','Modelo','Expresiones','Respuesta'],
    ['Publica con evidencia','Calidad','Versiones','Acceso','Monitoreo'],
    ['Comunica decisiones','Dashboard','Análisis','Detalle','Acción']
  ];
  function learningDiagram(ctx){
    const {st,D}=ctx,ss=sOf(st),n=st.unit;
    if(n===0){
      return `<div class="sx-live-diagram"><div class="sx-diagram-intro"><strong>Arquitectura de referencia</strong><small>Activa la vista de flujo para contrastar dependencias.</small></div><div class="sx-diagram-switch">${action('sxArch','direct','Conexiones directas',ss.arch==='direct'?'active':'')}${action('sxArch','layers','Flujo por capas',ss.arch==='layers'?'active':'')}</div>
      <div class="sx-flow">${(ss.arch==='direct'?['ERP / Excel / API','Lógica duplicada ×3','Tres aplicaciones']:['ERP · Excel · API','QVD y transformaciones','Modelo reutilizable','Análisis']).map((v,i)=>`<div class="sx-flow-node ${ss.arch==='direct'&&i===1?'warn':''}"><b>${String(i+1).padStart(2,'0')}</b><strong>${esc(v)}</strong></div>${i<(ss.arch==='direct'?2:3)?'<span class="sx-flow-arr">→</span>':''}`).join('')}</div><div class="sx-diagram-result ${ss.arch==='direct'?'warning':'good'}"><b>${ss.arch==='direct'?'Mayor riesgo de divergencia':'Reglas centrales reutilizables'}</b><span>${ss.arch==='direct'?'Tres copias de lógica deben mantenerse y conciliarse por separado.':'Cada aplicación consume una versión preparada y trazable de los datos.'}</span></div></div>`;
    }
    if(n===1){
      const fix=ss.modelFix;
      const may=D.budgets.filter(b=>b.month==='2026-05');const original=may.reduce((a,b)=>a+b.budget,0);
      return `<div class="sx-live-diagram"><div class="sx-diagram-intro"><strong>Dos hechos con diferente granularidad</strong><small>Comprueba cómo una relación puede afectar el presupuesto.</small></div>
      <div class="sx-model-graph"><div class="sx-model-box"><b>Ventas</b><span>Factura · Producto</span><small>${num(D.sales.length)} registros</small></div><div class="sx-model-link">↔<small>%CentroMes</small></div><div class="sx-model-box"><b>Presupuesto</b><span>Centro · Mes</span><small>${num(D.budgets.length)} registros</small></div></div>
      <div class="sx-diagram-switch">${action('sxModel','bad','Repetir por producto',!fix?'active':'')}${action('sxModel','good','Mantener hechos separados',fix?'active':'')}</div>
      <div class="sx-model-result"><div><span>PRESUPUESTO REAL · MAYO</span><strong>${compact(original)}</strong></div><span class="sx-model-equals">${fix?'=':'≠'}</span><div class="${fix?'good':'bad'}"><span>PRESUPUESTO REPORTADO</span><strong>${compact(original*(fix?1:8))}</strong></div></div><p class="sx-diagram-caption">${fix?'Los hechos conservan sus niveles. No atribuyas presupuesto a producto sin regla aprobada.':'Ocho productos replican el presupuesto al combinar hechos con diferente detalle: una distorsión conceptual.'}</p></div>`;
    }
    if(n===2){
      const bad=ss.joinVariant==='bad';
      const before=D.joinSales.reduce((a,x)=>a+x.amount,0);
      const after=before+(bad?D.joinSales.filter(x=>x.productId==='P01').reduce((a,x)=>a+x.amount,0):0);
      return `<div class="sx-live-diagram"><div class="sx-diagram-intro"><strong>Un JOIN con costos históricos</strong><small>P01 tiene dos precios vigentes en períodos diferentes.</small></div>
      <div class="sx-diagram-switch">${action('sxJoin','bad','JOIN solo por producto',bad?'active':'')}${action('sxJoin','good','Validar costo por fecha',!bad?'active':'')}</div>
      <div class="sx-join-grid"><div><small>ANTES DEL CRUCE</small><strong>4 facturas</strong><span>${compact(before)}</span></div><div class="sx-join-arrow">→</div><div class="${bad?'bad':'good'}"><small>DESPUÉS DEL CRUCE</small><strong>${bad?'6':'4'} registros</strong><span>${compact(after)}</span></div></div>
      <div class="sx-diagram-result ${bad?'warning':'good'}"><b>${bad?'Multiplicación por coincidencias múltiples':'Coincidencia única por producto y fecha'}</b><span>${bad?'La suma de ventas crece aunque la venta original no cambió.':'Cada factura toma el costo válido para su fecha. Conciliar sigue siendo obligatorio.'}</span></div></div>`;
    }
    if(n===3){
      const after=ss.perfCase==='after';
      const bars=after?[78,61,48,44,38]:[89,85,82,91,79];
      return `<div class="sx-live-diagram"><div class="sx-diagram-intro"><strong>Diagnóstico de rendimiento</strong><small>Escenarios orientativos: valores ilustrativos, no tiempos medidos de Qlik.</small></div>
      <div class="sx-diagram-switch">${action('sxPerf','before','Sin revisión',!after?'active':'')}${action('sxPerf','after','Modelo simplificado',after?'active':'')}</div>
      <div class="sx-performance-bars">${bars.map((v,i)=>`<div><div class="sx-performance-track"><i style="height:${v}%"></i></div><span>${['Campos','Distintos','Modelo','Objetos','Recarga'][i]}</span></div>`).join('')}</div><div class="sx-diagram-result good"><b>${after?'La hipótesis es menor complejidad':'Primero identifica el cuello de botella'}</b><span>Validar con la misma base, filtros y mediciones reales. Estos niveles son únicamente pedagógicos.</span></div></div>`;
    }
    if(n===4){
      const flags=ss.qaFlags;const labels=['Conteos conciliados','Duplicados revisados','Indicadores aprobados','Accesos probados'];const done=labels.filter((x,i)=>flags[i]).length;
      return `<div class="sx-live-diagram"><div class="sx-diagram-intro"><strong>Puerta de publicación</strong><small>Marca controles solo cuando exista evidencia; no aprueba accesos reales.</small></div>
      <div class="sx-qa-list">${labels.map((x,i)=>action('sxQa',i,`<span class="sx-qa-check">${flags[i]?'✓':''}</span><span>${esc(x)}</span><small>${flags[i]?'Evidencia declarada':'Pendiente'}</small>`,'sx-qa-row'+(flags[i]?' checked':''))).join('')}</div>
      <div class="sx-diagram-result ${done===4?'good':'warning'}"><b>${done===4?'Checklist conceptual completo':'Publicación pendiente de controles'}</b><span>${done}/4 controles marcados. En producción, cada uno necesita evidencia y responsable.</span></div></div>`;
    }
    const info=dataSnapshot(ctx),selected=selectSales(ctx),groups=[...new Set(D.sales.map(x=>x.center))];
    const values=groups.map(center=>({center,value:selected.filter(r=>r.center===center).reduce((a,r)=>a+r.amount,0)}));
    const mx=Math.max(...values.map(x=>x.value),1);
    return `<div class="sx-live-diagram"><div class="sx-diagram-intro"><strong>Vista de análisis con datos sintéticos</strong><small>Prueba cómo cambia la interpretación según la familia seleccionada.</small></div>
      <div class="sx-diagram-switch">${['Todas','Leches','Quesos','Yogures','Fermentados'].map(v=>action('sxFamily',v,esc(v),ss.family===v?'active':'')).join('')}</div>
      <div class="sx-bars-horizontal">${values.map(x=>`<div><span>${esc(x.center)}</span><div><i style="width:${Math.max(1,x.value/mx*100)}%"></i></div><strong>${compact(x.value)}</strong></div>`).join('')}</div>
      <div class="sx-diagram-result good"><b>Ventas por centro: ${compact(info.total)}</b><span>Una comparación válida necesita títulos, unidades, selecciones visibles y una escala apropiada.</span></div></div>`;
  }
  function learn(ctx){
    const {st}=ctx,ss=sOf(st),u=units[st.unit],index=Math.min(u.concepts.length-1,Math.max(0,Number(st.topic)||0));
    const c=u.concepts[index],code=ss.compare;
    return `<div class="sx-learn-grid">
      <aside class="sx-lesson-index"><span class="sx-overline">RUTA DE CONCEPTOS · ${u.concepts.length}</span>
      <div class="sx-index-items">${u.concepts.map((x,i)=>action('sxTopic',i,`<span class="sx-index-n">${String(i+1).padStart(2,'0')}</span><span><b>${esc(x.title)}</b><small>${esc(x.eyebrow)}</small></span>`,'sx-index-item'+(i===index?' active':''))).join('')}</div>
      <div class="sx-index-help"><b>¿Qué vas a dominar?</b><p>${esc(u.outcome)}</p></div></aside>
      <div class="sx-lesson-main">
        <div class="sx-lesson-heading"><div class="sx-overline">FUNDAMENTO ${String(index+1).padStart(2,'0')} / ${String(u.concepts.length).padStart(2,'0')} · ${esc(c.eyebrow)}</div><h2>${esc(c.title)}</h2><p>${esc(c.what)}</p></div>
        ${learningDiagram(ctx)}
        <div class="sx-question-title"><span>EN EL CONTEXTO DEL NEGOCIO</span><h3>¿Cómo se presenta este problema en una aplicación?</h3><p>${esc(c.example)}</p></div>
        <section class="sx-code-board"><div class="sx-code-head"><div><span>EDITOR DE SCRIPT · COMPARADOR</span><h3>Compara decisiones de implementación</h3></div><div class="sx-code-actions">${action('sxCompare','both','Paralelo',code==='both'?'active':'')}${action('sxCompare','after','Propuesta',code==='after'?'active':'')}</div></div>
          <div class="sx-code-cols ${code==='after'?'single':''}">${code==='both'?`<div><div class="sx-code-title bad">✕ &nbsp; Enfoque con riesgo</div><pre><code>${esc(c.before)}</code></pre></div>`:''}<div><div class="sx-code-title good">✓ &nbsp; Propuesta técnica</div><pre><code>${esc(c.after)}</code></pre></div></div>
          <div class="sx-code-foot">Son fragmentos explicativos. La sintaxis final y las reglas deben probarse en tu entorno Qlik.</div>
        </section>
        <div class="sx-lesson-action">${action('sxTopic',Math.max(0,index-1),'← Concepto anterior','sx-quiet'+(index===0?' disabled':''))}
          <span>${index+1} de ${u.concepts.length}</span>${action('sxTopic',Math.min(u.concepts.length-1,index+1),index===u.concepts.length-1?'Repasar último concepto':'Siguiente concepto →','sx-primary')}</div>
      </div>
      <aside class="sx-insight-rail"><div class="sx-insight-header"><span class="sx-overline">CRITERIO TÉCNICO</span><strong>Lo que debes distinguir</strong></div>
        <div class="sx-insight-box risk"><span>RIESGO FRECUENTE</span><p>${esc(c.risk)}</p></div>
        <div class="sx-insight-box"><span>DECISIÓN RECOMENDADA</span><p>${esc(c.decision)}</p></div>
        <div class="sx-insight-box evidence"><span>EVIDENCIA QUE LA DEMUESTRA</span><p>${esc(c.validation)}</p></div>
        <a href="${esc(c.source)}" target="_blank" rel="noopener noreferrer" class="sx-source">Consultar referencia Qlik ↗</a>
        ${action('sxTab','lab','Pasar al laboratorio →','sx-insight-next')}</aside>
    </div>`;
  }
  const missions={
    2:['Contrasta las dos arquitecturas','Selecciona una topología, interpreta cuántos procesos repetirías y decide dónde versionar reglas.','layers'],
    3:['Organiza las etapas del flujo','Reubica cada tarea según su responsabilidad; comprueba si la etapa de consumo está aislada del origen.',''],
    4:['Analiza el modo de lectura QVD','Compara lectura directa y transformaciones; justifica qué operaciones permiten leer optimizado.','none'],
    5:['Reconstruye un incremental correcto','Identifica nuevas facturas, actualizaciones y eliminaciones y evalúa la conciliación.','reconcile'],
    6:['Navega el universo asociativo','Elige centros y familias. Observa las ventas posibles y los valores excluidos.',''],
    7:['Distingue dos granos de datos','Una factura-producto no es un presupuesto centro-mes. Explica qué agregaciones tienen sentido.',''],
    8:['Investiga la estructura de tablas','Inspecciona asociaciones y campos compartidos; evita crear relaciones por nombres accidentales.','good'],
    9:['Elimina la ambigüedad de caminos','Observa la referencia circular y decide qué relación debe ser intencional.',''],
    10:['Protege la cifra presupuestal','Compara el presupuesto repetido por producto con los hechos relacionados a grano común.','correct'],
    11:['Refactoriza el script','Elimina dependencias confusas, revisa campos y documenta las validaciones.',''],
    12:['Corrige el JOIN histórico','Compara la multiplicación de filas y el coste vigente de P01 al día de la venta.','valid'],
    13:['Elige la técnica apropiada','Decide entre JOIN, KEEP y Mapping conociendo claves, cardinalidad y vigencia.','mapping'],
    14:['Prueba la estabilidad de llaves','Cambia el orden de lectura y observa por qué el entero no identifica siempre el mismo valor.',''],
    15:['Explora complejidad del modelo','Modifica número de filas, distintos, campos y longitud: describe una hipótesis, no RAM real.',''],
    16:['Diseña un protocolo de pruebas','Elige mediciones funcionales y de recursos antes y después de optimizar.',''],
    17:['Acuerda estándares aplicables','Define nomenclatura, métricas compartidas, control de cambios y responsables.',''],
    18:['Decide si autorizas producción','Clasifica siete hallazgos y distingue los que bloquean la entrega.',''],
    19:['Prueba acceso frente a reducción','Comprueba que permiso para abrir la app no equivale a seguridad por filas.',''],
    20:['Evita distorsiones en gráficos','Alterna gráficos y escala; justifica cuándo un origen truncado exagera diferencias.',''],
    21:['Rescata un dashboard','Reduce ruido, aclara filtros y escalas, y aplica etiquetas contextuales.',''],
    22:['Utiliza el patrón DAR','Pasa de la síntesis ejecutiva a exploración y auditoría transaccional.',''],
    23:['Comprueba contratos de indicadores','Define unidades, grano, reglas de negocio y filtros aplicables para una métrica.','']
  };
  function missionState(ctx,scene){
    const {st}=ctx,ss=sOf(st),actions=ss.interactions?.[scene]||[];
    const touched=actions.length>0;
    let pass=false;
    if(scene===2)pass=touched&&st.arch==='layers';
    else if(scene===4)pass=touched&&['none','rename'].includes(st.qvdTrans);
    else if(scene===5)pass=touched&&st.incrMode==='reconcile';
    else if(scene===6)pass=st.sel.family.length+st.sel.center.length+st.sel.product.length>0;
    else if(scene===8)pass=touched&&st.modelMode==='good';
    else if(scene===9)pass=st.cycleFixed===true;
    else if(scene===10)pass=touched&&st.budgetMode==='correct';
    else if(scene===11)pass=st.scriptChecked===true;
    else if(scene===12)pass=touched&&(st.joinMode==='valid'||st.joinMode==='keep');
    else if(scene===13)pass=touched&&['mapping','join','keep'].includes(st.mapMode);
    else if(scene===14)pass=st.keyOrder===true;
    else if(scene===16)pass=st.perfChecks.every(Boolean);
    else if(scene===17)pass=st.standards.every(Boolean);
    else if(scene===18)pass=Object.keys(st.risk).length>=7;
    else if(scene===21)pass=Object.values(st.design).every(Boolean);
    else if(scene===15)pass=touched;
    else pass=touched;
    return {pass,touched,actions};
  }
function flagshipLab(ctx,id){
 const {st,D}=ctx,ss=sOf(st);
 if(id===2){
   const isLayered=st.arch==='layers';
   const flows=isLayered?[
    ['01','ERP · Excel · API','Fuentes identificadas','ORIGEN'],
    ['02','QVD de extracción','Una copia preparada','EXTRACCIÓN'],
    ['03','Modelo comercial','Reglas compartidas','PRESENTACIÓN'],
    ['04','Apps consumidoras','Ventas · Margen · Clientes','CONSUMO']
   ]:[['01','ERP · Excel · API','Fuentes dispersas','ORIGEN'],
       ['02','App Ventas','Transforma por separado','CONSUMO'],
       ['03','App Margen','Regla duplicada','CONSUMO'],
       ['04','App Clientes','Otra copia de la lógica','CONSUMO']];
   return `<div class="sx-flagship sx-arch-work">
    <div class="sx-flag-toolbar"><span>ESTUDIO DE ARQUITECTURA</span><div>${action('architecture','direct','Conexión directa',!isLayered?'active':'')}${action('architecture','layers','Flujo reutilizable',isLayered?'active':'')}</div></div>
    <div class="sx-flag-diagram">${flows.map((f,i)=>`<div class="sx-flag-node ${!isLayered&&i>1?'warn':''}"><div>${f[0]}</div><span>${f[3]}</span><strong>${esc(f[1])}</strong><small>${esc(f[2])}</small></div>${i<3?'<span class="sx-flag-arr">→</span>':''}`).join('')}</div>
    <div class="sx-flag-values"><div><span>PROCESOS DE EXTRACCIÓN DIRECTOS</span><strong>${isLayered?'1 flujo lógico':'3 flujos lógicos'}</strong></div><div><span>VERSIONES DE REGLAS COMUNES</span><strong>${isLayered?'1 compartida':'3 independientes'}</strong></div><div><span>RIESGO DE DIVERGENCIA</span><strong class="${isLayered?'good':'bad'}">${isLayered?'Menor, si se gobierna':'Mayor'}</strong></div></div>
    <div class="sx-flag-finding"><b>${isLayered?'Arquitectura reutilizable':'Arquitectura con lógica duplicada'}</b><p>${isLayered?'La transformación común puede validarse y usarse por varias aplicaciones. Las dependencias y el orden de recarga deben documentarse.':'Cada aplicación recurre al origen y transforma clientes o productos a su manera. Compara cuántos puntos cambiarías al corregir una sola regla.'}</p></div>
   </div>`;
 }
 if(id===6){
   const sales=D.sales.filter(r=>(!st.sel.family.length||st.sel.family.includes(r.family))&&(!st.sel.center.length||st.sel.center.includes(r.center))&&(!st.sel.product.length||st.sel.product.includes(r.product)));
   const sum=sales.reduce((a,x)=>a+x.amount,0);
   const defs=[['family','FAMILIA',[...new Set(D.products.map(p=>p.family))]],['center','CENTRO',D.centers.map(c=>c.name)],['product','PRODUCTO',D.products.map(p=>p.name)]];
   function control(field,value){
     const isActive=st.sel[field].includes(value);
     const isPossible=D.sales.some(r=>r[field]===value&&['family','center','product'].filter(x=>x!==field).every(key=>!st.sel[key].length||st.sel[key].includes(r[key])));
     const state=isActive?'selected':isPossible?'possible':'excluded';
     return `<button data-action="filter" data-field="${field}" data-value="${esc(value)}" aria-pressed="${isActive}" class="sx-assoc-chip ${state}"><span>${esc(value)}</span>${isActive?'<b>✓</b>':''}</button>`;
   }
   const families=[...new Set(D.sales.map(r=>r.family))],grouped=families.map(name=>({name,val:sales.filter(r=>r.family===name).reduce((a,r)=>a+r.amount,0)})),max=Math.max(1,...grouped.map(x=>x.val));
   return `<div class="sx-flagship sx-assoc-work">
    <div class="sx-flag-toolbar"><span>EXPLORADOR ASOCIATIVO · DATASET SINTÉTICO</span><div>${action('selBack',undefined,'← Atrás')}${action('selForward',undefined,'Adelante →')}${action('selClear',undefined,'Limpiar ×')}</div></div>
    <div class="sx-assoc-current"><span>SELECCIONES ACTIVAS</span>${[...st.sel.family,...st.sel.center,...st.sel.product].map(v=>`<b>✓ ${esc(v)}</b>`).join('')||'<i>Sin filtros activos</i>'}</div>
    <div class="sx-assoc-panels">${defs.map(([field,label,values])=>`<section><header><strong>${label}</strong><small>${values.length} valores</small></header><div class="sx-assoc-values">${values.map(v=>control(field,v)).join('')}</div></section>`).join('')}</div>
    <div class="sx-assoc-summary"><div><small>VENTAS ASOCIADAS</small><strong>${compact(sum)}</strong></div><div><small>FILAS POSIBLES</small><strong>${num(sales.length)}</strong></div><div><small>CLIENTES ASOCIADOS</small><strong>${num(new Set(sales.map(r=>r.clientId)).size)}</strong></div></div>
    <div class="sx-assoc-chart"><div><strong>Ventas por familia</strong><small>Los elementos grises quedan excluidos del conjunto seleccionado.</small></div>${grouped.map(g=>`<div class="sx-assoc-bar"><span>${esc(g.name)}</span><i><b style="width:${g.val/max*100}%"></b></i><strong>${compact(g.val)}</strong></div>`).join('')}</div>
    <div class="sx-flag-finding"><b>Explora asociaciones, no filas aisladas</b><p>Los filtros controlan el conjunto sintético y muestran estados aproximados de selección, posibles y excluidos. Es una demostración conceptual, no una ejecución del motor asociativo real.</p></div>
   </div>`;
 }
 if(id===12){
   const mode=st.joinMode;
   let rows=[];
   D.joinSales.forEach(s=>{
     if(mode==='keep'){rows.push({...s,cost:null});return;}
     const hit=D.joinCosts.filter(c=>c.productId===s.productId&&(mode==='naive'||(s.date>=c.since&&s.date<=c.until)));
     if(!hit.length)rows.push({...s,cost:null});
     else hit.forEach(c=>rows.push({...s,cost:c.unitCost}));
   });
   const before=D.joinSales.reduce((a,r)=>a+r.amount,0),after=rows.reduce((a,r)=>a+r.amount,0),gap=after-before;
   return `<div class="sx-flagship sx-join-work">
      <div class="sx-flag-toolbar"><span>PRUEBA CONTROLADA · PRODUCTO P01</span><div>${action('join','naive','JOIN por producto',mode==='naive'?'active':'')}${action('join','keep','KEEP',mode==='keep'?'active':'')}${action('join','valid','Por vigencia',mode==='valid'?'active':'')}</div></div>
      <div class="sx-flag-values"><div><span>FACTURAS ORIGINALES</span><strong>${D.joinSales.length}</strong></div><div><span>REGISTROS RESULTANTES</span><strong class="${rows.length>D.joinSales.length?'bad':'good'}">${rows.length}</strong></div><div><span>DIFERENCIA DE VENTAS</span><strong class="${gap?'bad':'good'}">${cop(gap)}</strong></div></div>
      <div class="sx-join-table"><table><thead><tr><th>FACTURA</th><th>PRODUCTO</th><th>FECHA</th><th>VENTA</th><th>COSTO ASOCIADO</th></tr></thead><tbody>${rows.map((r,i)=>`<tr class="${mode==='naive'&&i>0&&r.productId==='P01'?'sx-row-warning':''}"><td>${esc(r.id)}</td><td>${esc(r.productId)}</td><td>${esc(r.date)}</td><td>${cop(r.amount)}</td><td>${r.cost===null?'Tabla separada':cop(r.cost)}</td></tr>`).join('')}</tbody></table></div>
      <div class="sx-flag-finding"><b>${gap?'Alerta: hay ventas duplicadas':'Importes conservados en esta simulación'}</b><p>${mode==='naive'?'P01 coincide con dos registros históricos de costo, por lo que cada factura de ese producto aparece más de una vez. La diferencia no surge de una venta adicional.':mode==='keep'?'KEEP conserva las tablas por separado. Debes revisar sus asociaciones y la pregunta analítica antes de interpretar el costo.':'Seleccionar el costo por su rango de vigencia produce una sola coincidencia para cada factura y mantiene el total de ventas.'}</p></div>
    </div>`;
 }
 if(id===15){
   const rows=+st.cardRows,distinct=rows*st.cardDistinct/100,len=+st.cardLength,fields=+st.cardFields;
   const index=Math.round(((rows/100000)*.38+(distinct/10000)*.21)*(.35+len/80)*(.45+fields/18));
   const inputs=[
    ['cardRows','Filas',num(rows),100000,2000000,100000],
    ['cardDistinct','Valores distintos',st.cardDistinct+' %',1,95,1],
    ['cardLength','Longitud de texto',len+' caracteres',4,90,1],
    ['cardFields','Campos',String(fields),4,40,1]
   ];
   const values=[rows/2000000*100,st.cardDistinct/95*100, len/90*100,fields/40*100];
   return `<div class="sx-flagship sx-performance-work"><div class="sx-flag-toolbar"><span>LABORATORIO DE HIPÓTESIS · NO BENCHMARK DE QLIK</span><b>Índice sintético</b></div>
    <div class="sx-perf-work"><div class="sx-perf-inputs"><h3>Modifica las propiedades</h3>${inputs.map((x,i)=>`<label class="sx-perf-input"><span>${x[1]}<b>${x[2]}</b></span><input aria-label="${x[1]}" type="range" min="${x[3]}" max="${x[4]}" step="${x[5]}" value="${st[x[0]]}" data-range="${x[0]}"></label>`).join('')}</div>
    <div class="sx-perf-results"><span>COMPLEJIDAD RELATIVA · ESCENARIO ACTUAL</span><strong>${num(index)}</strong><small>Unidades abstractas. No son MB, RAM o segundos.</small>
      <div class="sx-perf-bars">${values.map((v,i)=>`<div><span>${['Volumen','Distintos','Texto','Campos'][i]}</span><i><b style="width:${v}%"></b></i><strong>${Math.round(v)}%</strong></div>`).join('')}</div>
      <p>A mayor diversidad y ancho de datos, el modelo puede consumir más recursos. La relación real depende de la distribución y la arquitectura del motor.</p>
    </div></div><div class="sx-flag-finding"><b>Cómo convertir esta hipótesis en evidencia</b><p>Controla el mismo dataset y registra memoria de recarga, tiempos y respuesta de objetos. No utilices este indicador para prometer una reducción porcentual de recursos.</p></div></div>`;
 }
 if(id===18){
   const risks=ctx.riskItems||[];
   const done=risks.filter(x=>st.risk[x.id]).length;
   const blockers=risks.filter(x=>st.risk[x.id]==='Bloqueante').length;
   const aligned=risks.filter(x=>st.risk[x.id]===x.expected).length;
   return `<div class="sx-flagship sx-governance-work"><div class="sx-flag-toolbar"><span>COMITÉ DE PUBLICACIÓN · CLASIFICA HALLAZGOS</span><b>${done}/${risks.length} evaluados</b></div>
      <div class="sx-flag-values"><div><span>HALLAZGOS REVISADOS</span><strong>${done} / ${risks.length}</strong></div><div><span>MARCADOS COMO BLOQUEANTES</span><strong class="${blockers?'bad':'good'}">${blockers}</strong></div><div><span>COINCIDENCIAS CON LA PAUTA</span><strong>${aligned}/${risks.length}</strong></div></div>
      <div class="sx-governance-table">${risks.map((r,i)=>`<div class="sx-gov-row"><span class="sx-gov-index">${String(i+1).padStart(2,'0')}</span><div><b>${esc(r.title)}</b><small>${esc(r.detail)}</small></div><select data-risk="${esc(r.id)}" aria-label="Clasificar ${esc(r.title)}"><option value="">Sin evaluar</option>${['Bloqueante','Revisar','Aprobado'].map(x=>`<option value="${x}" ${st.risk[r.id]===x?'selected':''}>${x}</option>`).join('')}</select></div>`).join('')}</div>
      <div class="sx-flag-finding"><b>${done!==risks.length?'Decisión pendiente: aún hay hallazgos sin evaluar':blockers?'No autorizar publicación hasta cerrar bloqueantes':'La revisión requiere respaldo documental'}</b><p>El simulador no cambia datos ni permisos. La pauta de severidad es una referencia de aprendizaje; en un proyecto real debes justificar impacto, responsable, evidencia y decisión de liberación.</p></div>
   </div>`;
 }
 if(id===21){
   const d=st.design,score=Object.values(d).filter(Boolean).length;
   const total=D.sales.reduce((a,r)=>a+r.amount,0);
   const list=[['Ventas',compact(total)],['Margen',pct(D.sales.reduce((a,r)=>a+r.amount-r.cost,0)/total)],['Transacciones',num(D.sales.length)],['Presupuesto',compact(D.budgets.reduce((a,r)=>a+r.budget,0))]];
   const noise=[...list,...list.slice(0,2),['Volumen',num(D.sales.length)],['Resultado',compact(total)],['Media',compact(total/D.sales.length)]];
   const view=d.simplify?list:noise;
   const group=[...new Set(D.sales.map(r=>r.family))].map(n=>({name:n,value:D.sales.filter(r=>r.family===n).reduce((a,x)=>a+x.amount,0)}));
   const mx=Math.max(1,...group.map(x=>x.value));
   const controls=[['simplify','Priorizar KPI'],['axes','Escala coherente'],['colors','Color semántico'],['labels','Títulos con contexto'],['filters','Filtros ordenados']];
   return `<div class="sx-flagship sx-ux-work"><div class="sx-flag-toolbar"><span>REDISEÑO EN VIVO · DASHBOARD COMERCIAL</span><b>Mejoras ${score}/5</b></div>
     <div class="sx-ux-controls">${controls.map(([id,label])=>action('design',id,`<span>${d[id]?'✓':'+'}</span>${label}`,d[id]?'active':'')).join('')}</div>
     <div class="sx-ux-dashboard"><div class="sx-ux-dash-title"><strong>${d.labels?'Desempeño de ventas · ene–jun 2026':'Dashboard ventas'}</strong><small>${d.filters?'Centro: Todos · Familia: Todas · Actualizado con datos sintéticos':'Filtros no contextualizados'}</small></div>
     <div class="sx-ux-kpis">${view.map(([name,val],i)=>`<div class="${i>3?'noisy':''}"><span>${esc(name)}</span><strong>${esc(val)}</strong></div>`).join('')}</div>
     <div class="sx-ux-chart"><div><strong>${d.labels?'Ventas por familia · COP':'Ventas'}</strong><small>${d.axes?'Escala desde cero':'Comparación sin referencia explícita'}</small></div>
       ${group.map((g,i)=>`<div class="sx-ux-bar"><span>${esc(g.name)}</span><i><b style="width:${Math.max(5,d.axes?g.value/mx*100:(g.value/mx*100-22))}%;background:${d.colors?'#319268':['#19a6a5','#ed984b','#6d8bdb','#bb779a'][i%4]}"></b></i><strong>${d.labels?compact(g.value):''}</strong></div>`).join('')}</div>
     </div>
     <div class="sx-flag-finding"><b>${score===5?'Jerarquía y contexto mejorados':'El diseño todavía permite ambigüedad'}</b><p>Estas decisiones visuales cambian presentación, no cifras. Contrasta siempre las expresiones y las selecciones antes de presentar un indicador como válido.</p></div>
   </div>`;
 }
 return null;
}
  function practice(ctx){
    const {st,C,renderExperience}=ctx,ss=sOf(st),unit=units[st.unit];
    const items=unit.labs,active=items.some(l=>l.scene===st.scene)?st.scene:items[0].scene;
    const lab=items.find(x=>x.scene===active),s=C.scenes[active],state=missionState(ctx,active),meta=missions[active]||[lab.label,lab.hint,''];
    const feedback=ss.labFeedback[active];
    return `<div class="sx-lab">
      <aside class="sx-lab-menu"><span class="sx-overline">TALLERES DISPONIBLES</span>${items.map((item,i)=>action('sxLab',item.scene,`<span class="sx-lab-number">${String(i+1).padStart(2,'0')}</span><span><b>${esc(item.label)}</b><small>${esc(item.hint)}</small></span>${ss.labFeedback[item.scene]?.pass?'<span class="sx-complete">✓</span>':''}`,'sx-lab-menu-item'+(active===item.scene?' active':''))).join('')}</aside>
      <div class="sx-lab-content">
        <div class="sx-mission-brief"><span>MISIÓN · ${String(items.findIndex(x=>x.scene===active)+1).padStart(2,'0')} / ${items.length}</span><h2>${esc(meta[0])}</h2><p>${esc(meta[1])}</p><div class="sx-mission-workflow"><span>01 &nbsp; Explora</span><b>→</b><span>02 &nbsp; Cambia</span><b>→</b><span>03 &nbsp; Contrasta</span></div></div>
        <div class="sx-live-host">${flagshipLab(ctx,active)||renderExperience(s)}</div>
        <div class="sx-lab-footer">${action('sxTab','learn','← Volver a fundamentos','sx-outline')}${action('sxValidateLab',active,'Comprobar mi decisión ↗','sx-primary')}</div>
      </div>
      <aside class="sx-lab-inspector">
        <div class="sx-inspector-head"><span class="sx-overline">INSPECTOR DE RESULTADOS</span><h3>¿Qué debes demostrar?</h3></div>
        <div class="sx-inspector-step"><span>01</span><div><b>Problema</b><p>${esc(lab.hint)}</p></div></div>
        <div class="sx-inspector-step"><span>02</span><div><b>Evidencia</b><p>${esc(unit.evidence[0])}</p></div></div>
        <div class="sx-inspector-step"><span>03</span><div><b>Criterio de cierre</b><p>${esc(s.goal)}</p></div></div>
        <div class="sx-inspector-status"><span>ACTIVIDAD DETECTADA</span><strong>${state.touched?'Cambios realizados':'Sin modificaciones'}</strong><small>${state.actions.length} decisiones o ajustes registrados</small></div>
        ${feedback?`<div class="sx-inspector-feedback ${feedback.pass?'pass':'review'}"><strong>${feedback.pass?'✓ Comprobación didáctica cumplida':'↻ Falta evidencia de la decisión'}</strong><p>${esc(feedback.reason)}</p></div>`:''}
        <div class="sx-inspector-warning">Este verificador revisa el estado del simulador, no ejecuta scripts ni mide Qlik Engine.</div>
        ${action('sxValidateLab',active,'Validar resultado →','sx-inspect-cta')}
      </aside>
    </div>`;
  }
  function verify(ctx){
    const {st}=ctx,u=units[st.unit],completed=passed(st,st.unit);
    return `<div class="sx-check-layout">
      <div class="sx-check-main"><header class="sx-check-intro"><span class="sx-overline">REVISIÓN DE CRITERIO · ${u.number}</span><h2>Toma decisiones, no memorices respuestas.</h2><p>Dos situaciones que podrías encontrar al desarrollar esta solución. Selecciona la respuesta que aplicarías y comprueba el razonamiento técnico.</p></header>
      ${u.questions.map((q,i)=>{
        const key=`${st.unit}:${i}`,v=st.checkAnswers?.[key],answered=v!==undefined,ok=v===q.correct;
        return `<section class="sx-quiz-question"><div class="sx-quiz-count">CASO ${String(i+1).padStart(2,'0')} / 02</div><h3>${esc(q.q)}</h3><div class="sx-quiz-options">${q.options.map((option,j)=>action('sxQuiz',`${st.unit}:${i}:${j}`,`<span class="sx-choice-letter">${'ABC'[j]}</span><span>${esc(option)}</span>${answered&&j===q.correct?'<span class="sx-choice-tick">✓</span>':''}`,'sx-quiz-option'+(v===j?(ok?' correct':' wrong'):''))).join('')}</div>
        ${answered?`<div class="sx-quiz-feedback ${ok?'good':'review'}"><b>${ok?'Criterio correcto':'Conviene revisar la alternativa'}</b><p>${esc(q.why)}</p></div>`:''}</section>`;
      }).join('')}
      <div class="sx-check-actions">${action('sxTab','lab','← Repetir talleres','sx-outline')}${action('sxNextUnit',undefined,st.unit===5?'Ir a auditoría integradora →':'Continuar al siguiente tema →','sx-primary'+(!completed?' disabled':''))}</div></div>
      <aside class="sx-check-aside"><div class="sx-check-score"><span>CRITERIOS VALIDADOS</span><strong>${u.questions.filter((q,i)=>st.checkAnswers?.[`${st.unit}:${i}`]===q.correct).length}<small>/2</small></strong><div class="sx-meter"><i style="width:${u.questions.filter((q,i)=>st.checkAnswers?.[`${st.unit}:${i}`]===q.correct).length/2*100}%"></i></div><p>${completed?'Puedes avanzar. Has aplicado el criterio esperado en ambos casos.':'Las respuestas se pueden cambiar. El objetivo es entender el criterio.'}</p></div>
      <div class="sx-check-points"><span class="sx-overline">ANTES DE CERRAR</span>${u.evidence.map(x=>`<p>✓ &nbsp; ${esc(x)}</p>`).join('')}</div></aside>
    </div>`;
  }
  function dataExplorer(ctx){
    const {D}=ctx,info=dataSnapshot(ctx),ss=sOf(ctx.st);
    const limited=info.sales.slice(0,18);
    const budget=ss.family==='Todas';
    return `<div class="sx-heading"><span class="sx-overline">HERRAMIENTA / EXPLORADOR DE DATOS</span><h1>Conoce el origen del caso.</h1><p>Inspecciona el dataset sintético antes de modelarlo. Las ventas tienen detalle transaccional; el presupuesto solo por centro y mes.</p></div>
      <div class="sx-data-grid"><div>${dashboard(ctx)}</div><div class="sx-data-contract"><span class="sx-overline">CONTRATOS DE DATOS</span><h3>Dos hechos, dos granularidades</h3><div><b>Ventas</b><p>Factura · producto · fecha · cliente · centro</p><strong>${num(D.sales.length)} registros</strong></div><div><b>Presupuesto</b><p>Centro · mes, sin categoría ni producto</p><strong>${num(D.budgets.length)} registros</strong></div><p class="sx-data-note">${budget?'Puedes comparar ventas y presupuesto al nivel centro-mes, siempre que las fechas y reglas sean equivalentes.':'Al filtrar familia, no existe presupuesto por familia. Se conserva sin atribución arbitraria.'}</p>${action('sxOpen',1,'Ver modelo asociativo →','sx-primary')}</div></div>
      <section class="sx-records"><div class="sx-section-title"><div><span class="sx-overline">VISTA DE CONTROL</span><h2>Detalle de las primeras transacciones filtradas</h2><p>${num(info.sales.length)} filas coinciden con tu selección. Se muestran hasta 18 para inspección.</p></div></div>
      <div class="sx-records-scroll"><table><thead><tr><th>Factura</th><th>Fecha</th><th>Centro</th><th>Producto</th><th>Familia</th><th>Venta COP</th></tr></thead><tbody>${limited.map(x=>`<tr><td>${esc(x.id)}</td><td>${esc(x.date)}</td><td>${esc(x.center)}</td><td>${esc(x.product)}</td><td>${esc(x.family)}</td><td>${cop(x.amount)}</td></tr>`).join('')}</tbody></table></div></section>`;
  }
  function glossaryView(ctx){
    return `<div class="sx-heading"><span class="sx-overline">HERRAMIENTA / BIBLIOTECA</span><h1>Diccionario del desarrollador.</h1><p>Conceptos que aparecen en los ejercicios. Úsalos para interpretar el resultado antes de elegir una técnica.</p></div>
      <div class="sx-glossary-grid">${glossary.map(([term,description],i)=>`<article><div class="sx-glossary-serial">${String(i+1).padStart(2,'0')}</div><h3>${esc(term)}</h3><p>${esc(description)}</p></article>`).join('')}</div>`;
  }
  function finalReview(ctx){
    const {C,renderExperience}=ctx;
    return `<div class="sx-heading"><span class="sx-overline">AUDITORÍA FINAL / CASO INTEGRADOR</span><h1>¿Autorizarías esta aplicación?</h1><p>Resuelve cinco decisiones que integran modelo, rendimiento, integridad, estándares y experiencia. La calificación corresponde únicamente al ejercicio.</p></div>
      <div class="sx-final-grid"><div class="sx-final-lab sx-live-host">${renderExperience(C.scenes[24])}</div><aside class="sx-final-aside"><span class="sx-overline">CHECKLIST DE ENTREGA</span><h3>Lo que una recarga exitosa no confirma</h3>${['Llaves y granularidad','Cifras conciliadas','Campos y expresiones medidos','Permisos y reducción de datos','Experiencia y criterios visuales','Documentación y versión'].map((x,i)=>`<p><span>${String(i+1).padStart(2,'0')}</span>${esc(x)}</p>`).join('')}<div class="sx-final-download">${action('downloadChecklist',undefined,'↓ Descargar checklist técnico','sx-primary')}</div></aside></div>`;
  }
  function moduleView(ctx){
    const {st}=ctx,ss=sOf(st),u=units[st.unit];
    const views=[['learn','Comprender','36 conceptos para el programa'],['lab','Experimentar',`${u.labs.length} talleres prácticos`],['check','Comprobar','2 decisiones técnicas']];
    const content=ss.view==='lab'?practice(ctx):ss.view==='check'?verify(ctx):learn(ctx);
    return `<div class="sx-module-header"><div class="sx-module-breadcrumb">BUENAS PRÁCTICAS <span>/</span> ${u.number}</div><div class="sx-module-heading"><div><span class="sx-overline">${esc(u.strap)}</span><h1>${esc(u.title)}</h1><p>${esc(u.intro)}</p></div><div class="sx-module-outcome"><span>AL FINAL PODRÁS</span><p>${esc(u.outcome)}</p></div></div></div>
     <nav class="sx-work-tabs" aria-label="Espacios de aprendizaje">${views.map(([key,label,sub],i)=>action('sxTab',key,`<span class="sx-tab-step">0${i+1}</span><span><strong>${label}</strong><small>${key==='learn'?u.concepts.length+' fundamentos':sub}</small></span>`,'sx-work-tab'+(ss.view===key?' active':''))).join('')}</nav>
     <div class="sx-work-content">${content}</div>`;
  }
  function render(ctx){
    const {st}=ctx,ss=sOf(st);
    if(st.home)ss.space='home';
    if(ss.space==='module'&&st.home)ss.space='home';
    let body,title;
    if(ss.space==='home'||st.home){body=welcome(ctx);return body;}
    if(ss.space==='module'){body=moduleView(ctx);title=units[st.unit].short;}
    else if(ss.space==='data'){body=dataExplorer(ctx);title='Explorador de datos';}
    else if(ss.space==='glossary'){body=glossaryView(ctx);title='Biblioteca Qlik';}
    else if(ss.space==='final'){body=finalReview(ctx);title='Auditoría final';}
    else {body=welcome(ctx);return body;}
    return shell(ctx,body,title);
  }
  function handle(a,val,ctx){
    const st=ctx.st,ss=sOf(st);
    const noScroll=['sxCenter','sxFamily','sxArch','sxModel','sxJoin','sxPerf','sxQa','sxCompare','sxQuiz','sxValidateLab','sxDrawer'].includes(a);
    let done=true;
    switch(a){
      case 'sxHome':st.home=true;ss.space='home';ss.searchOpen=false;break;
      case 'sxOpen':st.home=false;st.unit=Number(val);ss.space='module';ss.view='learn';st.topic=0;ss.compare='both';st.scene=units[st.unit].labs[0].scene;ss.searchOpen=false;break;
      case 'sxTab':ss.view=val;if(ss.view==='lab'&&!units[st.unit].labs.some(l=>l.scene===st.scene))st.scene=units[st.unit].labs[0].scene;break;
      case 'sxTopic':st.topic=Math.max(0,Math.min(units[st.unit].concepts.length-1,Number(val)));break;
      case 'sxLab':st.scene=Number(val);ss.view='lab';break;
      case 'sxCompare':ss.compare=val;break;
      case 'sxCenter':ss.center=val;break;
      case 'sxFamily':ss.family=val;break;
      case 'sxArch':ss.arch=val;break;
      case 'sxModel':ss.modelFix=val==='good';break;
      case 'sxJoin':ss.joinVariant=val;break;
      case 'sxPerf':ss.perfCase=val;break;
      case 'sxQa':ss.qaFlags[val]=!ss.qaFlags[val];break;
      case 'sxData':st.home=false;ss.space='data';ss.searchOpen=false;break;
      case 'sxGlossary':st.home=false;ss.space='glossary';ss.searchOpen=false;break;
      case 'sxFinal':st.home=false;ss.space='final';st.scene=24;ss.searchOpen=false;break;
      case 'sxQuiz':{const [u,q,i]=val.split(':').map(Number);st.checkAnswers[u+':'+q]=i;break;}
      case 'sxNextUnit':if(!passed(st,st.unit))break;if(st.unit<5){st.unit++;ss.view='learn';st.topic=0;st.scene=units[st.unit].labs[0].scene;}else{ss.space='final';st.scene=24;}break;
      case 'sxValidateLab':{
        const scene=Number(val),info=missionState(ctx,scene),mission=missions[scene]||['','',null];
        ss.labFeedback[scene]={pass:info.pass,reason:info.pass?`La decisión coincide con el criterio del ejercicio. ${mission[1]} Recuerda contrastarla en Qlik con datos reales.`:`${info.touched?'El estado actual todavía no refleja el criterio esperado o faltan pruebas.':'Primero modifica las opciones y observa su efecto.'} ${mission[1]}`};
        break;
      }
      case 'sxSearchToggle':ss.searchOpen=!ss.searchOpen;if(ss.searchOpen)ss.searchTerm='';break;
      case 'sxSearchNoop':break;
      case 'sxSearchGo':{const [u,t]=val.split(':').map(Number);st.home=false;st.unit=u;ss.space='module';ss.view='learn';st.topic=t;st.scene=units[u].labs[0].scene;ss.searchOpen=false;break;}
      case 'sxDrawer':ss.drawer=!ss.drawer;break;
      default:done=false;break;
    }
    if(done&&!noScroll&&typeof window.scrollTo==='function')window.scrollTo({top:0,behavior:'instant'});
    return done;
  }
  function observe(a,val,st){
    const ss=sOf(st);if(ss.space!=='module'||ss.view!=='lab')return;
    if(['selBack','selForward','selClear','filter','range','perf','standard','risk','architecture','layerMove','layerReset','qvd','incremental','budget','model','cycleFix','scriptCheck','scriptSolution','scriptReset','join','map','keyOrder','role','graphZero','graphType','design','dar','scriptEditor'].includes(a)){
      const key=String(st.scene);ss.interactions[key]=ss.interactions[key]||[];
      ss.interactions[key].push(a+':'+String(val??''));ss.interactions[key]=ss.interactions[key].slice(-80);
      delete ss.labFeedback[key];
    }
  }
  window.QLIK_STUDIO={render,handle,observe,sOf,missionState,version:'6.0'};
})();