(function createEvaluationUI(){
  const configs=[
    {name:"Arquitectura de datos",prompt:"Diseña una arquitectura reutilizable para Ventas, Margen y Distribución.",problem:"Tres aplicaciones extraen facturas del mismo ERP. Decide cómo se alimentarán, dónde se calcularán las ventas netas y cómo se controlará la actualización.",fields:[
      {name:"apps.Ventas",label:"Aplicación Ventas: origen de datos",options:[["direct","Consultar ERP directamente"],["qvd","Leer QVD compartido"]]},
      {name:"apps.Margen",label:"Aplicación Margen: origen de datos",options:[["direct","Consultar ERP directamente"],["qvd","Leer QVD compartido"]]},
      {name:"apps.Distribucion",label:"Aplicación Distribución: origen de datos",options:[["direct","Consultar ERP directamente"],["qvd","Leer QVD compartido"]]},
      {name:"rule",label:"¿Dónde definir Ventas Netas?",options:[["local","En cada aplicación"],["central","En la transformación compartida"]]},
      {name:"reconciliation",label:"Controlar datos de origen",type:"check",description:"Comprobar filas e importes antes de publicar el QVD."},
      {name:"dependency",label:"Programación de las cargas",options:[["independent","Recargar consumidores sin dependencia"],["orchestrated","Actualizar QVD antes que las aplicaciones"]]}
    ]},
    {name:"Modelo asociativo",prompt:"Corrige la relación entre ventas y presupuestos.",problem:"Con F004 se tienen ventas por $5.800.000. El presupuesto aprobado continúa en $6.500.000. Debes configurar la relación y calcular las métricas.",fields:[
      {name:"link",label:"Estrategia para relacionar los hechos",options:[["join","JOIN del presupuesto a cada factura"],["associate","Asociación sin unir físicamente las tablas"]]},
      {name:"grain",label:"Nivel de detalle de la meta",options:[["invoice","Factura"],["product_month","Producto · centro · mes"]]},
      {name:"budgetTreatment",label:"Almacenamiento del presupuesto",options:[["duplicate","Copiar el valor a cada factura"],["separate","Mantener un hecho de presupuesto independiente"]]},
      {name:"budget",label:"Presupuesto resultante (COP)",type:"number",placeholder:"Ej. 6500000"},
      {name:"compliance",label:"Cumplimiento con F004 (%)",type:"number",placeholder:"Ej. 89.23",step:"0.01"}
    ]},
    {name:"Scripts incrementales",prompt:"Procesa correctamente las novedades de las facturas.",problem:"En el histórico quedan F001 anulada, F002 por $125.000 y F003 por $90.000. El nuevo archivo corrige F002 a $130.000 y repite F003.",fields:[
      {name:"f001",label:"F001 · Anulada",options:[["keep","Conservarla en el total"],["exclude","Excluirla del histórico vigente"]]},
      {name:"f002",label:"F002 · $125.000 → $130.000",options:[["append","Agregar otra versión"],["ignore","Ignorar la corrección"],["replace","Reemplazar por última versión"]]},
      {name:"f003",label:"F003 · Registro repetido",options:[["append","Anexarla otra vez"],["keep","Conservar una sola versión"]]},
      {name:"total",label:"Total final de facturas vigentes (COP)",type:"number",placeholder:"Calcula el total"}
    ]},
    {name:"Rendimiento",prompt:"Diseña una comparación técnica válida.",problem:"Prueba A: 1.000.000 filas en 80 s. Prueba B: 600.000 filas en 60 s. Evalúa si estos datos permiten afirmar una mejora.",fields:[
      {name:"comparable",label:"¿Se pueden comparar estos tiempos directamente?",options:[["yes","Sí, la segunda recarga es más rápida"],["no","No, los volúmenes son diferentes"]]},
      {name:"next",label:"Diseño de la siguiente prueba",options:[["equal","Mismos datos, entorno y selecciones"],["different","Cambiar también el volumen y los filtros"]]},
      {name:"dimensions",label:"Qué medir durante la prueba",type:"multi",options:[["reload","Duración de recarga"],["memory","Consumo de memoria"],["objects","Latencia de objetos"],["file_size","Únicamente tamaño del archivo"]]},
      {name:"conclusion",label:"Conclusión con la evidencia actual",options:[["improved","La app mejoró un 25 %"],["not_proven","Todavía no se ha demostrado una mejora atribuible al cambio"]]}
    ]},
    {name:"Estándares y seguridad",prompt:"Aprueba una aplicación antes de publicarla.",problem:"Un mismo indicador usa dos fórmulas y un usuario de Norte puede consultar facturas de Costa. Resuelve también los controles de calidad y mantenimiento.",fields:[
      {name:"owner",label:"No existe responsable de Ventas Netas",options:[["rename","Renombrar la hoja"],["assign","Asignar responsable y aprobar definición"]]},
      {name:"metric",label:"Dos hojas con fórmulas distintas",options:[["copy","Copiar las tarjetas visualmente"],["master","Centralizar una medida maestra"]]},
      {name:"reconciliation",label:"Recarga exitosa, pero sin conciliación",options:[["skip","Aprobar solo por recarga exitosa"],["check","Verificar conteos e importes con la fuente"]]},
      {name:"access",label:"Un usuario ve facturas de otra región",options:[["hide","Ocultar un filtro de la hoja"],["section","Definir reducción de datos y probar perfiles"]]}
    ]},
    {name:"Visualización y UX",prompt:"Construye una vista que permita detectar desviaciones.",problem:"Con los datos de Fermentados, configura una visualización útil e identifica la región más alejada del presupuesto.",fields:[
      {name:"chart",label:"Gráfico para comparar regiones",options:[["pie","Torta con porcentajes"],["bar","Barras comparativas"],["gauge","Cuatro velocímetros independientes"]]},
      {name:"kpis",label:"Indicadores prioritarios",type:"multi",options:[["sales","Ventas"],["budget","Presupuesto"],["compliance","Cumplimiento"],["customers","Cantidad de clientes"],["styles","Número de hojas"]]},
      {name:"region",label:"Región con menor cumplimiento",options:[["Norte","Norte"],["Antioquia","Antioquia"],["Occidente","Occidente"],["Costa","Costa"]]},
      {name:"gap",label:"Brecha de esa región frente al presupuesto (COP)",type:"number",placeholder:"Diferencia en pesos"}
    ]}
  ];
  const drafts=configs.map(()=>({}));
  const latest=Array.from({length:6},()=>null);
  let summary=configs.map((c,i)=>({moduleId:i,bestScore:null,attempts:0,passed:false}));
  let busy=false, message="";
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const format=n=>new Intl.NumberFormat("es-CO",{maximumFractionDigits:2}).format(n);
  function assign(target,path,value){
    const keys=path.split("."),last=keys.pop();
    let ptr=target;
    for(const key of keys){if(!ptr[key]||typeof ptr[key]!=="object")ptr[key]={};ptr=ptr[key];}
    ptr[last]=value;
  }
  function valueOf(obj,path){return path.split(".").reduce((a,k)=>a?.[k],obj);}
  function getAnswer(i){return drafts[i]||{};}
  function score(i){return latest[i];}
  function isPassed(i){return Boolean(summary[i]?.passed||latest[i]?.passed);}
  function renderField(f,i){
    const v=valueOf(getAnswer(i),f.name), common='data-ev-module="'+i+'" data-ev-field="'+esc(f.name)+'"';
    if(f.type==="check")return '<label class="ce-field ce-check"><input type="checkbox" '+common+' '+(v===true?'checked':'')+'/><span><strong>'+esc(f.label)+'</strong><small>'+esc(f.description||'')+'</small></span></label>';
    if(f.type==="multi")return '<fieldset class="ce-field ce-fieldset"><legend>'+esc(f.label)+'</legend><div class="ce-toggles">'+f.options.map(([x,label])=>'<label class="ce-chip '+((v||[]).includes(x)?'chosen':'')+'"><input type="checkbox" value="'+esc(x)+'" '+common+' '+((v||[]).includes(x)?'checked':'')+'/>'+esc(label)+'</label>').join('')+'</div></fieldset>';
    if(f.type==="number")return '<label class="ce-field"><span>'+esc(f.label)+'</span><input type="number" inputmode="decimal" '+common+' min="0" max="100000000000" step="'+(f.step||'1')+'" placeholder="'+esc(f.placeholder||'')+'" value="'+esc(v===undefined?'':v)+'"/></label>';
    return '<label class="ce-field"><span>'+esc(f.label)+'</span><select '+common+'><option value="">Selecciona una opción</option>'+f.options.map(([x,label])=>'<option value="'+esc(x)+'" '+(v===x?'selected':'')+'>'+esc(label)+'</option>').join('')+'</select></label>';
  }
  function preview(i){
    const a=getAnswer(i);
    if(i===0){const apps=['Ventas','Margen','Distribucion'];const num=apps.filter(k=>a.apps?.[k]==="direct").length;const selected=apps.filter(k=>a.apps?.[k]==="qvd").length;return '<div class="ce-preview-kpis"><div><small>APLICACIONES CON QVD</small><strong>'+selected+'/3</strong></div><div><small>CONSULTAS DIRECTAS DEFINIDAS</small><strong>'+num+'</strong></div></div><div class="ce-preview-flow"><b>ERP</b><span>→</span><b>QVD compartido</b><span>→</span><b>'+selected+' consumidores</b></div>';}
    if(i===1){const joined=a.link==='join';const budget=joined?14500000:6500000;return '<div class="ce-preview-kpis"><div><small>VENTAS CON F004</small><strong>$5,8 M</strong></div><div><small>PRESUPUESTO DEL MODELO</small><strong>$'+format(budget)+'</strong></div><div><small>CUMPLIMIENTO RESULTANTE</small><strong>'+format(5800000/budget*100)+' %</strong></div></div><p>El resultado cambia según se mantenga una asociación o se copie el presupuesto por factura.</p>';}
    if(i===2){const first=a.f001!=="exclude"?220000:0;const second=a.f002==="replace"?130000:a.f002==="append"?255000:125000;const third=a.f003==="append"?180000:90000;return '<div class="ce-preview-ledger">'+[['F001',first],['F002',second],['F003',third]].map(([id,n])=>'<div><b>'+id+'</b><span>$'+format(n)+'</span></div>').join('')+'</div><div class="ce-preview-total">SUMA SEGÚN TUS DECISIONES <strong>$'+format(first+second+third)+'</strong></div>';}
    if(i===3)return '<div class="ce-preview-comparison"><div><span>PRUEBA A</span><strong>80 s</strong><small>1.000.000 filas</small></div><div><span>PRUEBA B</span><strong>60 s</strong><small>600.000 filas</small></div></div><p>El volumen cambia un 40 %. Primero evalúa la comparabilidad antes de declarar una mejora.</p>';
    if(i===4){return '<div class="ce-preview-checks">'+['Responsable','Medida única','Conciliación','Permisos'].map((x,j)=>'<div><span>'+(valueOf(a,['owner','metric','reconciliation','access'][j])?'●':'○')+'</span>'+x+'</div>').join('')+'</div>';}
    const rows=[['Norte',92],['Antioquia',95],['Occidente',86],['Costa',71]];
    const values={sales:['Ventas','$325 M'],budget:['Presupuesto','$380 M'],compliance:['Cumplimiento','85,53 %'],customers:['Clientes','—'],styles:['Hojas','—']};
    const picked=Array.isArray(a.kpis)?a.kpis:[];
    const indicators='<div class="ce-preview-kpis">'+picked.map(key=>values[key]?'<div><small>'+values[key][0]+'</small><strong>'+values[key][1]+'</strong></div>':'').join('')+'</div>';
    let graphic='';
    if(a.chart==='pie')graphic='<div class="ce-ux-pie"><div class="ce-pie"></div><p>Una torta dificulta comparar qué región está más lejos del presupuesto.</p></div>';
    else if(a.chart==='gauge')graphic='<div class="ce-ux-gauges">'+rows.map(([r,p])=>'<div><small>'+r+'</small><strong>'+p+' %</strong></div>').join('')+'</div>';
    else graphic='<div class="ce-preview-bars">'+rows.map(([r,p])=>'<div class="'+(a.region===r?'ce-highlight-region':'')+'"><b>'+r+'</b><span><i style="width:'+p+'%"></i></span><strong>'+p+' %</strong></div>').join('')+'</div>';
    return indicators+graphic+'<p>Compara los porcentajes contra la meta y verifica que la región elegida corresponda con la menor barra.</p>';
  }
  function resultsPanel(i){
    const item=latest[i];
    if(!item)return '';
    return '<div class="ce-result '+(item.passed?'passed':'pending')+'"><div class="ce-result-head"><div><small>INTENTO '+item.attempt+'</small><h3>'+(item.passed?'Competencia demostrada':'Revisa los criterios pendientes')+'</h3></div><strong>'+item.score+'/100</strong></div><div class="ce-result-list">'+item.metrics.map(m=>'<div><span class="'+(m.passed?'ok':'not-ok')+'">'+(m.passed?'✓':'!')+'</span><p>'+esc(m.label)+'</p><b>'+m.earned+' / '+m.points+'</b></div>').join('')+'</div><p>'+(item.passed?'Resultado guardado en la base de datos. Puedes continuar al siguiente módulo.':'Tu intento quedó guardado. Ajusta las decisiones y vuelve a evaluarte cuando quieras.')+'</p></div>';
  }
  function render(i){
    i=Math.max(0,Math.min(5,Number(i)||0));
    const c=configs[i],summaryItem=summary[i]||{};
    return '<section class="ce-evaluation"><header class="ce-header"><div><span>EVALUACIÓN PRÁCTICA · '+String(i+1).padStart(2,'0')+' / 06</span><h2>'+esc(c.prompt)+'</h2><p>'+esc(c.problem)+'</p></div><div class="ce-header-score"><small>MEJOR PUNTAJE</small><strong>'+(summaryItem.bestScore===null?'—':summaryItem.bestScore+'/100')+'</strong><small>'+Number(summaryItem.attempts||0)+' intentos guardados</small></div></header><div class="ce-main"><div class="ce-task"><span class="ce-eyebrow">TUS DECISIONES</span><h3>Resuelve el reto</h3><p>Configura cada elemento. Los resultados se evaluarán cuando envíes la solución.</p><div class="ce-fields">'+c.fields.map(f=>renderField(f,i)).join('')+'</div><button class="ce-submit" data-ev-submit="'+i+'" '+(busy?'disabled':'')+'>'+(busy?'Guardando evaluación...':'Evaluar y guardar respuestas')+'</button>'+(message?'<p class="ce-error" role="status">'+esc(message)+'</p>':'')+'</div><aside class="ce-preview"><span class="ce-eyebrow">EFECTO DE TUS DECISIONES</span><h3>Comprueba el caso</h3>'+preview(i)+'<div class="ce-rule">La puntuación se calcula con criterios técnicos. No depende de que elijas una opción al azar.</div></aside></div>'+resultsPanel(i)+'</section>';
  }
  function refresh(){if(typeof window.COLANTA_RENDER==='function')window.COLANTA_RENDER();}
  function setup(data){summary=Array.isArray(data?.summary)?data.summary:summary;}
  function saved(){return summary;}
  document.addEventListener('change',event=>{
    const el=event.target.closest?.('[data-ev-field]');
    if(!el)return;
    const i=Number(el.dataset.evModule);if(!Number.isInteger(i)||i<0||i>5)return;
    const f=configs[i].fields.find(x=>x.name===el.dataset.evField);if(!f)return;
    let value;
    if(f.type==="check")value=el.checked;
    else if(f.type==="multi"){value=f.options.filter(([key])=>{return Array.from(document.querySelectorAll('[data-ev-module="'+i+'"][data-ev-field="'+f.name+'"]')).some(node=>node.value===key&&node.checked)}).map(x=>x[0]);}
    else if(f.type==="number")value=el.value===""?"":Number(el.value);
    else value=el.value;
    assign(drafts[i],f.name,value);
    latest[i]=null;
    message="";
    refresh();
  });
  document.addEventListener('click',async event=>{
    const button=event.target.closest?.('[data-ev-submit]');
    if(!button||busy)return;
    const i=Number(button.dataset.evSubmit);if(!Number.isInteger(i)||i<0||i>5)return;
    busy=true;message="";refresh();
    try{
      const r=await fetch('/api/assessments',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({moduleId:i,answers:drafts[i]})});
      const j=await r.json();
      if(!r.ok)throw new Error(j.error||'No fue posible guardar la evaluación');
      latest[i]=j;
      const x=summary[i]||{moduleId:i,attempts:0,bestScore:null,passed:false};
      x.attempts=Number(x.attempts||0)+1;x.bestScore=Math.max(x.bestScore??0,j.score);x.passed=Boolean(x.passed||j.passed);
      summary[i]=x;
    }catch(e){message=e.message||'Error al guardar';}
    finally{busy=false;refresh();}
  });
  window.ColantaEvaluation={render,isPassed,setup,saved};
})();
