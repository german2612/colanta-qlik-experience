/* Qlik Studio Colanta · Interactive Qlik-native laboratories v24 */
(function(){
"use strict";
const previous=window.QLIK_VISUAL_LABS_V21;
if(!previous)throw Error("Visual renderer not loaded.");
const e=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const f=(n,d=0)=>new Intl.NumberFormat("es-CO",{maximumFractionDigits:d}).format(n);
const pesos=n=>"$"+f(n)+" COP";
const button=(label,val,active)=>'<button type="button" class="q24-choice'+(val===active?" selected":"")+'" data-a="visualPick" data-v="'+val+'" aria-pressed="'+(val===active?"true":"false")+'">'+e(label)+'</button>';
const controls=(label,items)=>'<div class="q24-controls"><div class="q24-control-label">'+e(label)+'</div><div class="q24-buttons">'+items.join("")+'</div></div>';
const stat=(label,value)=>'<div class="q24-stat"><small>'+e(label)+'</small><b>'+e(value)+'</b></div>';
const stats=(arr)=>'<div class="q24-stats">'+arr.map(x=>stat(x[0],x[1])).join("")+'</div>';
const code=(label,expr)=>'<div class="q24-code"><span>'+e(label)+'</span><code>'+e(expr)+'</code></div>';
const info=(text)=>'<p class="q24-info">'+e(text)+'</p>';
const panel=(good,title,body,sub)=>'<article class="q24-panel '+(good?"good":"bad")+'"><header><span>'+(good?"PROPUESTA":"RIESGO")+'</span><h4>'+e(title)+'</h4></header>'+(sub?info(sub):"")+body+'</article>';
const pair=(mode,risk,good)=>'<div class="q24-panels '+(mode==="compare"?"two":"one")+'">'+(mode!=="proposal"?risk:"")+(mode!=="risk"?good:"")+'</div>';
function integrity(scene,mode,index){
 const list=scene.invoices,pick=list[Math.min(index,list.length-1)],known=new Set(scene.catalog);
 const matched=list.filter(x=>known.has(x.product)),others=list.filter(x=>!known.has(x.product));
 const amount=list.reduce((n,x)=>n+x.amount,0),filtered=matched.reduce((n,x)=>n+x.amount,0);
 const rows='<div class="q24-invoices"><div class="q24-invoice-head"><span>Factura</span><span>Producto</span><span>Valor</span><span>Maestro</span></div>'+
 list.map((x,i)=>'<button type="button" class="q24-invoice-row'+(index===i?" selected":"")+'" data-a="visualPick" data-v="'+i+'" aria-pressed="'+(index===i?"true":"false")+'"><span>'+e(x.id)+'</span><span>'+e(x.product)+'</span><span>'+e(pesos(x.amount))+'</span><span class="'+(known.has(x.product)?"found":"missing")+'">'+(known.has(x.product)?"Encontrado":"No existe")+'</span></button>').join("")+'</div>';
 const risk=panel(false,"La condición WHERE descarta la factura",
  stats([["Registros cargados",matched.length+" de "+list.length],["Ventas en QVD",pesos(filtered)]])+
  code("Filtro del LOAD","WHERE Exists(ProductoID, ProductoFacturaID)")+
  '<div class="q24-outcome '+(known.has(pick.product)?"okay":"alert")+'"><b>'+e(pick.id)+(known.has(pick.product)?" entra al QVD":" queda fuera del QVD")+'</b><p>'+
  (known.has(pick.product)?"El código "+e(pick.product)+" aparece en el maestro. La factura pasa el filtro.":"El producto "+e(pick.product)+" no está en el maestro. Al ejecutar este WHERE se pierden "+pesos(pick.amount)+" de la venta cargada.")+'</p></div>',
  "No es el motor asociativo quien borra esta venta; el script está filtrando los datos.");
 const solution=panel(true,"Las facturas siguen disponibles para el análisis",
  stats([["Registros conservados",String(list.length)],["Ventas conservadas",pesos(amount)]])+
  '<div class="q24-split"><span><b>'+matched.length+'</b> con producto identificado</span><span><b>'+others.length+'</b> pendiente de revisión</span></div>'+
  '<div class="q24-outcome '+(known.has(pick.product)?"okay":"pending")+'"><b>'+e(pick.id)+(known.has(pick.product)?" se relaciona con el maestro":" se registra como pendiente")+'</b><p>'+
  (known.has(pick.product)?"La factura mantiene su importe y puede mostrarse con la descripción del producto.":"La factura conserva sus "+pesos(pick.amount)+" y queda en una tabla de incidencias hasta que el producto sea revisado.")+'</p></div>',
  "Sin el filtro, Qlik conserva la factura aunque no encuentre la descripción del producto.");
 return '<div class="q24-source"><div class="q24-subhead">Facturas del escenario</div>'+rows+'</div>'+
  '<div class="q24-control-label">Selecciona una factura en la tabla y observa qué cambia</div>'+
  pair(mode,risk,solution);
}
function bars(items,kind="values",threshold=80){
 const max=kind==="values"?Math.max(1,...items.map(x=>x.value??x.rate)):100;
 return '<div class="q24-bars">'+items.map((x,i)=>{
 const v=x.value??x.rate,pct=Math.max(1,Math.min(100,v/max*100));
 const className=kind==="semantic"?(v<threshold?"below":"above"):"category"+i%4;
 return '<div class="q24-bar"><span>'+e(x.name)+'</span><div><i class="'+className+'" style="width:'+pct.toFixed(1)+'%"></i></div><b>'+f(v)+(kind==="values"?" M":" %")+'</b></div>';
 }).join("")+'</div>';
}
function pie(items){
 const palette=["#228e62","#63b08e","#9ccbb0","#d8c6a1","#83a9bc","#b3a0c8"];
 const vals=items.map(x=>x.value??x.sales),total=vals.reduce((a,b)=>a+b,0);
 let offset=0;
 const segments=vals.map((n,i)=>{
   const start=offset;offset+=total>0?n/total*100:0;
   return palette[i%palette.length]+" "+start.toFixed(2)+"% "+offset.toFixed(2)+"%";
 }).join(", ");
 const legend=items.map((x,i)=>'<div class="q24-pie-key-row" role="listitem"><i aria-hidden="true" style="background:'+palette[i%palette.length]+'"></i><span>'+e(x.name)+'</span><strong>'+f(vals[i])+' M</strong></div>').join("");
 return '<figure class="q24-pie-area" aria-label="Distribución de ventas en gráfico circular">'+
   '<div class="q24-pie-visual"><div class="q24-pie" role="img" aria-label="Gráfico circular de '+items.length+' segmentos" style="background:conic-gradient('+segments+')"></div>'+
   '<span class="q24-pie-unit">VENTAS · MILLONES COP</span></div>'+
   '<div class="q24-pie-key" role="list">'+legend+'</div></figure>';
}

function plot(months,combo){
 // Línea: ampliar la escala y comunicarlo. Barras: mantener el cero.
 // El combinado utiliza dos ejes con unidades diferentes.
 const width=560,height=248,left=52,right=507,top=41,base=190;
 const values=months.map(x=>x.sales);
 const rangeMin=combo?0:Math.floor((Math.min(...values)-10)/10)*10;
 const rangeMax=combo?Math.ceil(Math.max(...values)*1.1/50)*50:Math.ceil((Math.max(...values)+10)/10)*10;
 const marginMax=Math.ceil(Math.max(...months.map(x=>x.margin))*1.15/5)*5;
 const xAt=i=>left+(right-left)*i/(months.length-1);
 const saleY=value=>base-((value-rangeMin)/(rangeMax-rangeMin))*(base-top);
 const marginY=value=>base-(value/marginMax)*(base-top);
 const sales=values.map((v,i)=>[xAt(i),saleY(v)]);
 const margins=months.map((m,i)=>[xAt(i),marginY(m.margin)]);
 const xLabels=months.map((m,i)=>'<text x="'+xAt(i)+'" y="219" text-anchor="middle">'+e(m.name)+'</text>').join("");
 const ticks=(combo?[0,0.5,1]:[0,0.25,0.5,0.75,1]).map(t=>{
  const y=base-t*(base-top);
  const leftLabel=Math.round(rangeMin+t*(rangeMax-rangeMin));
  return '<line x1="'+left+'" x2="'+right+'" y1="'+y+'" y2="'+y+'" stroke="#dbe7df" stroke-dasharray="4 5"/>'+
   '<text x="'+(left-10)+'" y="'+(y+4)+'" text-anchor="end">'+leftLabel+'</text>'+
   (combo?'<text x="551" y="'+(y+4)+'" text-anchor="end">'+f(marginMax*t,0)+' %</text>':'');
 }).join("");
 const barsHtml=combo?sales.map(p=>'<rect x="'+(p[0]-13)+'" y="'+p[1]+'" width="26" height="'+(base-p[1])+'" rx="3" class="q24-svg-bar"/>').join(''):'';
 const saleLine=combo?'':'<polyline class="q24-svg-sales" points="'+sales.map(p=>p.join(',')).join(' ')+'"/>'+
  sales.map(p=>'<circle class="q24-svg-point" cx="'+p[0]+'" cy="'+p[1]+'" r="4"/>').join('');
 const marginLine=combo?'<polyline class="q24-svg-margin" points="'+margins.map(p=>p.join(',')).join(' ')+'"/>'+
  margins.map(p=>'<circle class="q24-svg-margin-point" cx="'+p[0]+'" cy="'+p[1]+'" r="4"/>').join(''):'';
 const chart='<svg class="q24-plot" viewBox="0 0 '+width+' '+height+'" role="img" aria-label="'+
  (combo?'Ventas en barras desde cero y margen en línea con eje derecho':'Evolución de ventas con eje vertical ampliado')+'">'+
  ticks+barsHtml+saleLine+marginLine+xLabels+
  '<text x="'+left+'" y="17">Ventas (millones COP)</text>'+
  (combo?'<text x="550" y="17" text-anchor="end">Margen (%)</text>':'')+
  '</svg>';
 const caption=combo?
  'Ventas en barras con escala desde cero; margen porcentual en el eje derecho.':
  'Escala ampliada de '+rangeMin+' a '+rangeMax+' millones para distinguir los cambios entre meses.';
 return '<figure class="q28-plot-figure">'+chart+'<figcaption>'+caption+'</figcaption></figure>';
}

function chartChoice(scene,mode,index){
 const q=scene.questions[index],months=scene.months;
 const native=window.COLANTA_QLIK_NATIVE_LABS;
 const wrong=native?native.chart("risk",index):index===0?pie(scene.centers):
 index===1?pie(months.map(x=>({name:x.name,value:x.sales}))):
 bars(months.map(x=>({name:x.name,value:x.sales})));
 const correct=native?native.chart("good",index):index===0?'<div class="q28-rank-bars">'+bars(scene.centers)+'</div>':plot(months,index===2);
 const riskTitle=["Gráfico circular: cuesta comparar centros","Gráfico circular: no muestra la evolución","Barras simples: falta el margen"][index];
 const goodTitle=["Barras ordenadas por ventas","Gráfico de líneas: evolución mensual","Gráfico combinado: ventas y margen"][index];
 const risk=panel(false,riskTitle,wrong,
  ["Resulta difícil ordenar los centros de mayor a menor venta.","Los sectores no permiten seguir la tendencia de julio a diciembre.","Las barras muestran las ventas, pero no permiten consultar el margen de cada mes."][index]);
 const sol=panel(true,goodTitle,
  correct+'<div class="q24-properties">'+
  '<p><span>Dimensión</span><code>'+e(native&&index?'Mes · abreviatura en orden cronológico':q.dimension)+'</code></p>'+
  '<p><span>Medida</span><code>'+e(native?(index===2?"Sum(VentaNeta) / 1000000 · Sum(MargenValor) / Sum(VentaNeta) (%)":"Sum(VentaNeta) / 1000000"):q.measure)+'</code></p></div>',
  ["Las barras permiten ordenar y comparar los centros.","La línea permite reconocer aumentos y caídas de las ventas mensuales.","Las barras muestran las ventas en millones de pesos. La línea indica el margen en el eje derecho."][index]);
 return controls("Selecciona la pregunta comercial",scene.questions.map((x,i)=>button(x.label,i,index)))+pair(mode,risk,sol);
}
function alternate(scene,mode,index){
 const a=Math.floor(index/4)%4,b=index%4,centers=scene.centers,ca=centers[a],cb=centers[b],difference=ca.sales-cb.sales;
 const opts='<div class="q24-dual">'+controls("Filtro del estado Grupo_A",centers.map((x,i)=>button(x.name,i*4+b,index)))+
 controls("Filtro del estado Grupo_B",centers.map((x,i)=>button(x.name,a*4+i,index)))+'</div>';
 const native=window.COLANTA_QLIK_NATIVE_LABS;
 if(native){
  const kpi=(n,label)=>'<div><strong>'+e(label)+' · '+e(centers[n].name)+'</strong>'+native.chart('centers',n,164)+'</div>';
  return opts+pair(mode,panel(false,'Ambos indicadores siguen al grupo A',native.row(kpi(a,'A'),kpi(a,'B')),'Cambia B y observa que el segundo indicador sigue mostrando A.'),
   panel(true,'Comparación independiente',native.row(kpi(a,'A'),kpi(b,'B'))+code('Expresión con estados alternos · A',scene.expressions[0])+code('Expresión con estados alternos · B',scene.expressions[1]),'Los botones eligen KPI de Qlik por centro. Las expresiones muestran cómo reproducir esta comparación con estados alternos.'));
 }
 const risk=panel(false,"Dos KPI que dependen de la selección global",
 '<div class="q24-state-cards"><div><small>KPI 1</small><b>'+f(ca.sales)+' M</b><span>'+e(ca.name)+'</span></div>'+
 '<div><small>KPI 2</small><b>'+f(ca.sales)+' M</b><span>'+e(ca.name)+'</span></div></div>'+
 code("Las dos medidas","Sum({$} VentaNeta)"),
 "Los dos KPI usan el mismo estado $. Al elegir un centro para el primero, el segundo sigue la misma selección.");
 const good=panel(true,"Grupo_A y Grupo_B se seleccionan por separado",
 '<div class="q24-state-cards"><div><small>Grupo_A · '+e(ca.name)+'</small><b>'+f(ca.sales)+' M</b><code>'+e(scene.expressions[0])+'</code></div>'+
 '<div><small>Grupo_B · '+e(cb.name)+'</small><b>'+f(cb.sales)+' M</b><code>'+e(scene.expressions[1])+'</code></div></div>'+
 '<div class="q24-delta"><span>Diferencia A − B</span><b>'+(difference>0?"+":"")+f(difference)+' M</b></div>'+
 info("En Qlik Sense, crea dos estados alternos, asigna el filtro y el objeto al estado adecuado y utiliza estas expresiones de Set Analysis."),
 "Cambiar el centro de Grupo_A no cambia el indicador de Grupo_B.");
 return opts+pair(mode,risk,good);
}
function colored(scene,mode,index){
 const native=window.COLANTA_QLIK_NATIVE_LABS;
 if(native){
  const levels=[90,100],t=levels[index];
  return controls('Elige el umbral de alerta comercial',levels.map((x,i)=>button('Menor que '+x+' %',i,index)))+
  pair(mode,panel(false,'Colores por dimensión',native.chart('colors',0),'Cada color identifica un centro. ¿Cuáles están por debajo del objetivo?'),
  panel(true,'Color por expresión',native.chart('colors',1+index)+code('Color por expresión','If(100*Sum(VentaNeta)/Sum(Presupuesto)<'+t+', RGB(185,83,58), RGB(28,133,95))'),'Rojo por debajo del '+t+' %. Verde desde el '+t+' %.'));
 }
 const t=scene.thresholds[index];
 const before=panel(false,"Colores por dimensión",
 bars(scene.centers,"dimension",t)+
 '<div class="q24-legend">'+scene.centers.map((x,i)=>'<span><i class="category'+i%4+'"></i>'+e(x.name)+'</span>').join("")+'</div>',
 "Sirven para identificar cada centro, pero no indican si está cumpliendo la meta.");
 const count=scene.centers.filter(x=>x.rate<t).length;
 const after=panel(true,"Color por expresión",
 bars(scene.centers,"semantic",t)+
 '<div class="q24-legend"><span><i class="below"></i>Por debajo del '+t+' %</span><span><i class="above"></i>'+t+' % o más</span></div>'+
 '<div class="q24-delta"><span>Centros debajo del umbral</span><b>'+count+' de '+scene.centers.length+'</b></div>'+
 code("Color por expresión de Qlik Sense",
  "If(Sum(Presupuesto)=0, RGB(150,150,150), If(Sum(VentaNeta)/Sum(Presupuesto)<"+t+"/100, RGB(187,73,61), RGB(28,133,95)))")+
 info("Configura el gráfico de barras con Centro como dimensión y Sum(VentaNeta)/Sum(Presupuesto) como medida. En Colores y leyenda, utiliza Por expresión."),
 "El umbral es una regla del ejercicio, no algo que Qlik aplique automáticamente.");
 return controls("Elige el umbral de alerta comercial",scene.thresholds.map((x,i)=>button("Menor que "+x+" %",i,index)))+
 pair(mode,before,after);
}
function render(scene,mode,choice,h){
 if(!["integrity","chart-choice","alternate","color-rule"].includes(scene?.variant))
  return previous.render(scene,mode,choice,h);
 const v=Number.isFinite(Number(choice))?Math.max(0,Math.min(20,Number(choice))):0;
 const chosen=["risk","proposal","compare"].includes(mode)?mode:"risk";
 let body="";
 switch(scene.variant){
 case "integrity":body=integrity(scene,chosen,Math.min(4,v));break;
 case "chart-choice":body=chartChoice(scene,chosen,Math.min(2,v));break;
 case "alternate":body=alternate(scene,chosen,Math.min(15,v));break;
 case "color-rule":body=colored(scene,chosen,Math.min(1,v));break;
 }
 return '<section class="q24-lab qs-technical-workbench" aria-label="'+e(scene.title)+'">'+
 '<header class="q24-header"><span aria-hidden="true">02</span><div><small>PRÁCTICA EN QLIK SENSE</small><h3 id="qs-understand-heading-example">'+e(scene.title)+'</h3></div></header>'+
 '<div class="q24-modebar" role="group" aria-label="Comparar visualizaciones">'+["risk","proposal","compare"].map((val,i)=>h.btn("techMode",["Riesgos","Propuesta","Comparar"][i],val,chosen===val?"selected":"")).join("")+'</div>'+
 '<div class="q24-content">'+body+'</div></section>';
}
window.QLIK_VISUAL_LABS_V21={...previous,render,version:"24.0",nativeExamples:4};
})();