/* Qlik Studio Colanta v22 — casos visuales revisados con situaciones claras.
 * Conserva el motor de ejercicios v21 para modelos, rendimiento y gobierno,
 * y usa vistas propias para los casos que requieren otra explicación visual.
 */
(function(){
 "use strict";
 const original=window.QLIK_VISUAL_LABS_V21;
 if(!original)throw new Error("Es necesario cargar el módulo visual anterior.");
 const escape=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const integer=v=>Number.isInteger(Number(v))?Math.max(0,Math.min(20,Number(v))):0;
 const num=v=>new Intl.NumberFormat("es-CO",{maximumFractionDigits:2}).format(v);
 const selected=(text,value,current)=>'<button type="button" data-a="visualPick" data-v="'+value+'" aria-pressed="'+(value===current?'true':'false')+'" class="q22-pick'+(value===current?' selected':'')+'">'+escape(text)+'</button>';
 const pill=(name,val)=>'<div class="q22-mini-stat"><small>'+escape(name)+'</small><strong>'+escape(val)+'</strong></div>';
 const label=(text,good)=>'<span class="q22-state '+(good?'good':'bad')+'">'+escape(text)+'</span>';
 const h=(text)=>'<h4 class="q22-block-title">'+escape(text)+'</h4>';
 const panel=(title,inner,good=false,sub="")=>'<article class="q22-panel '+(good?'good':'bad')+'">'+
   '<div class="q22-panel-top">'+label(good?'DESPUÉS':'ANTES',good)+'<strong>'+escape(title)+'</strong></div>'+
   (sub?'<p class="q22-panel-sub">'+escape(sub)+'</p>':"")+inner+'</article>';
 const show=(mode,before,after)=>'<div class="q22-compare '+(mode==='compare'?'two':'one')+'">'+
   (mode!=='proposal'?before:"")+(mode!=='risk'?after:"")+'</div>';
 function bars(rows,max=100,sort=false){
   const data=sort?rows.slice().sort((a,b)=>a[1]-b[1]):rows;
   return '<div class="q22-bars">'+data.map((x,i)=>'<div class="q22-bar"><span>'+escape(x[0])+'</span>'+
     '<div class="q22-bar-track"><div class="q22-bar-fill'+(i===0&&sort?' low':'')+'" style="width:'+Math.max(1,Math.min(100,x[1]/max*100)).toFixed(1)+'%"></div></div>'+
     '<b>'+num(x[1])+' %</b></div>').join("")+'</div>';
 }
 function timeline(items){
   return '<div class="q22-timeline">'+items.map((x,i)=>
     '<div class="q22-task '+escape(x.state||'')+'"><span class="q22-task-num">'+(i+1)+'</span>'+
       '<div><b>'+escape(x.label)+'</b><small>'+escape(x.detail)+'</small></div></div>').join("")+'</div>';
 }
 function special(scene,mode,choice){
   const code=scene.variant;
   if(code==="qvd"){
     const risk=panel("Transformar durante la lectura del QVD",
       '<div class="q22-qvd-flow"><span>QVD de ventas</span><i>→</i><span>LOAD con Date(Floor(...))</span><i>→</i><b>Revisar optimización</b></div>'+
       '<div class="q22-qvd-timer"><strong>LOAD</strong><small>La transformación puede impedir la carga optimizada.</small></div>',false,
       "Antes de comparar rendimiento, comprueba en el registro si la carga fue optimizada.");
     const good=panel("Separar lectura y transformación",
       '<div class="q22-qvd-flow"><span>QVD de ventas</span><i>→</i><span>LOAD directo</span><i>→</i><span>RESIDENT</span></div>'+
       '<div class="q22-qvd-timer good"><strong>2 etapas</strong><small>Lectura y transformación se miden por separado.</small></div>',true,
       "La carga RESIDENT también tiene un costo; separar pasos no demuestra por sí mismo que el proceso sea más rápido.");
     return show(mode,risk,good)+
       '<div class="q22-qvd-result"><span>Cómo decidir</span><strong>Medir ambas alternativas</strong><p>Usa el mismo QVD, hardware, volumen y condiciones de caché. Registra tiempos reales y estado de optimización en el log de Qlik.</p></div>';
   }
   if(code==="dependency"){
     const fail=choice===1;
     const left=panel("La app se recarga sin esperar",
       timeline([{label:"Ventas",detail:"12 dic · terminado",state:"ok"},{label:"Productos",detail:fail?"11 dic · falló la recarga":"12 dic · terminado",state:fail?"fail":"ok"},{label:"App comercial",detail:fail?"Se publica con productos del día anterior":"Se publica sin comprobar dependencias",state:"warn"}]),false,
       "Sin una dependencia, la app puede tomar archivos de cortes distintos.");
     const right=panel(fail?"Si falla Productos, no se publica":"Ambas tareas terminan correctamente",
       timeline([{label:"Actualizar Ventas",detail:"12 dic · validado",state:"ok"},{label:"Actualizar Productos",detail:fail?"Fallo · sin publicar nuevo QVD":"12 dic · validado",state:fail?"fail":"ok"},
         {label:"Actualizar la app",detail:fail?"Mantener último corte completo: 11 dic":"Publicar corte del 12 dic",state:fail?"hold":"ok"}]),true,
       fail?"La app sigue mostrando el corte completo anterior; se genera una alerta.":"La app solo se recarga cuando ambos archivos están listos.");
     return '<div class="q22-control-question">¿Qué pasó con la tarea de Productos?</div>'+
       '<div class="q22-options">'+selected("Terminó bien",0,choice)+selected("Falló",1,choice)+'</div>'+
       show(mode,left,right);
   }
   if(code==="quality"){
     const issue=choice===0;
     const before=panel("Se pierden las facturas sin producto",
       '<div class="q22-quality-numbers">'+pill("Facturas del ERP","150")+pill("Después de WHERE Exists","149")+pill("Diferencia","1 factura")+'</div>'+
       '<div class="q22-record '+(issue?'active':'')+'"><b>FV-901</b><span>Producto 10540</span><strong>$280.000</strong><em>No aparece en el resultado</em></div>',false,
       "El producto 10540 no existe en el maestro y la factura desaparece del reporte.");
     const after=panel("Conservar y separar la incidencia",
       '<div class="q22-quality-numbers">'+pill("Ventas identificadas","149")+pill("Incidencias pendientes","1")+pill("Facturas conciliadas","150")+'</div>'+
       '<div class="q22-record '+(!issue?'active':'')+'"><b>FV-901</b><span>Producto 10540</span><strong>$280.000</strong><em>Registrada para revisar</em></div>',true,
       "El registro queda disponible para revisión y el total de facturas sigue conciliando.");
     return '<div class="q22-control-question">Revisa lo que sucede con la factura FV-901</div>'+
       '<div class="q22-options">'+selected("Cuando se filtra",0,choice)+selected("Cuando se separa como incidencia",1,choice)+'</div>'+
       show(mode,before,after)+
       '<div class="q22-math"><span>150 facturas de origen</span><b>=</b><span>149 clasificadas</span><b>+</b><span>1 incidencia</span></div>';
   }
   return "";
 }
 function dashboard(scene,mode,choice){
   const kind=scene.variant,rows=scene.scenario||[];
   if(kind==="ranking"){
     const subset=rows.map(x=>[x[0],x[1]]);
     const bad=panel("Doce indicadores sin jerarquía",
       '<div class="q22-clutter">'+["Ventas","Presupuesto","Margen","Clientes","Unidades","Participación","Total","Ticket","Crecimiento","Devoluciones","Rotación","Volumen"].map((x,i)=>
         '<div><small>'+escape(x)+'</small><strong>'+num(120+i*17)+'</strong></div>').join("")+'</div>',false,"Los centros están escondidos entre indicadores que no responden la pregunta.");
     const good=panel("Centros ordenados por cumplimiento",
       bars(subset,100,true)+
       '<div class="q22-answer"><span>Centro con menor cumplimiento</span><strong>Occidente · 74 %</strong></div>',true,
       "Con las barras ordenadas, el centro que requiere atención queda arriba.");
     return show(mode,bad,good);
   }
   if(kind==="selection"){
     const item=rows[Math.min(choice,rows.length-1)],name=item[0],all=name==="Todos";
     const opts='<div class="q22-control-question">Selecciona el centro</div><div class="q22-options">'+rows.map((x,i)=>selected(x[0],i,choice)).join("")+'</div>';
     const bad=panel("KPI sin contexto",
       '<div class="q22-big-kpi"><small>Ventas netas</small><strong>$'+num(item[2])+' M</strong></div>'+
       '<p class="q22-sm">El usuario ve la cifra, pero no sabe si corresponde a toda la compañía o a un centro.</p>',false);
     const good=panel("El título y el filtro explican la cifra",
       '<div class="q22-filter">Centro: <strong>'+escape(all?"Todos los centros":name)+'</strong><span>Período: dic 2026</span></div>'+
       '<div class="q22-big-kpi"><small>Ventas netas · '+escape(all?"todos los centros":name)+'</small><strong>$'+num(item[2])+' M</strong><span>Cumplimiento '+num(item[1])+' %</span></div>',true);
     return opts+show(mode,bad,good);
   }
   if(kind==="scale"){
     const name=rows[Math.min(choice,rows.length-1)][0];
     const chart=(truncated)=>{
       const min=truncated?100:0,range=truncated?10:110;
       return '<div class="q22-scale-axis"><span>'+min+' M</span><span>'+((min+range)/2)+' M</span><span>'+(min+range)+' M</span></div>'+
         '<div class="q22-scale-chart">'+rows.map(x=>'<div class="q22-scale-row '+(x[0]===name?'active':'')+'"><b>'+escape(x[0])+'</b>'+
           '<div class="q22-bar-track"><i style="width:'+Math.max(0,(x[1]-min)/range*100)+'%"></i></div>'+
           '<strong>$'+x[1]+' M</strong></div>').join("")+'</div>';
     };
     const opts='<div class="q22-control-question">Destaca uno de los dos centros</div><div class="q22-options">'+rows.map((x,i)=>selected(x[0],i,choice)).join("")+'</div>';
     const before=panel("Eje recortado desde $100 M",chart(true),false,
       "El gráfico agranda visualmente una diferencia pequeña.");
     const after=panel("Mismo dato, eje desde cero",chart(false),true,
       "Las barras muestran el tamaño real de las ventas. La diferencia sigue siendo de $6 millones.");
     return opts+show(mode,before,after);
   }
   if(kind==="responsive"){
     const layout=["Escritorio","Portátil","Móvil"][Math.min(choice,2)];
     const opts='<div class="q22-control-question">Prueba el diseño en tres tamaños de pantalla</div><div class="q22-options">'+
       ["Escritorio","Portátil","Móvil"].map((x,i)=>selected(x,i,choice)).join("")+'</div>';
     const bad=panel("Misma cuadrícula reducida",
       '<div class="q22-device '+(layout==="Móvil"?'phone':layout==="Portátil"?'laptop':'desktop')+'">'+
       '<div class="q22-device-label">'+escape(layout)+' · diseño actual</div>'+
       '<div class="q22-device-grid old">'+Array.from({length:12},(_,i)=>'<span>'+escape(["KPI","Tabla","Barras","Meta"][i%4])+'</span>').join("")+'</div></div>',false,
       "Los filtros y los títulos compiten por espacio en las pantallas pequeñas.");
     const after=panel("Priorizar lo que necesita el usuario",
       '<div class="q22-device '+(layout==="Móvil"?'phone':layout==="Portátil"?'laptop':'desktop')+'">'+
       '<div class="q22-device-label">'+escape(layout)+' · diseño propuesto</div>'+
       '<div class="q22-device-filters">Centro: Occidente <span>Dic 2026</span></div>'+
       '<div class="q22-device-grid good"><span>Ventas</span><span>Meta</span><span>Cumplimiento</span></div>'+
       '<div class="q22-device-bars"><i style="width:74%"></i><strong>74 %</strong></div>'+
       '<div class="q22-device-detail">Detalle comercial · al final de la hoja</div></div>',true,
       "En móvil primero se ve lo esencial; el detalle sigue disponible más abajo.");
     return opts+show(mode,bad,after);
   }
   if(kind==="dar"){
     const d=scene.dar;const current=Math.min(choice,2);const tabs=["Resumen","Análisis","Detalle"];
     const opts='<div class="q22-control-question">Recorre las tres vistas del análisis</div><div class="q22-options">'+tabs.map((x,i)=>selected(x,i,current)).join("")+'</div>';
     const n=window.COLANTA_QLIK_NATIVE_LABS;
     if(n){
       const crowded=n.row(n.chart('analysis',0,220),n.chart('summary',2,220),n.chart('budget',1,220),n.chart('detail',0,220));
       const detail=[()=>n.chart('budget',0),()=>n.chart('analysis',0),()=>n.chart('detail',0,410)][current]();
       return opts+show(mode,panel('Todo mezclado en una hoja',crowded,false,'¿Dónde empezarías para revisar las ventas?'),panel(tabs[current],detail,true,['Identifica un centro por debajo de la meta.','Compara las ventas por familia.','Verifica los valores por familia y centro.'][current]));
     }
     const before=panel("Todo mezclado en una hoja",
       '<div class="q22-overload">'+["Ventas","Presupuesto","Cumplimiento","Familias","Clientes","Facturas","Productos","Devoluciones","Detalle","Variación"].map(x=>'<span>'+escape(x)+'</span>').join("")+'</div>',false,
       "Hay información, pero encontrar la causa requiere recorrer demasiados objetos.");
     const detail=current===0?
       '<div class="q22-dar-kpis">'+pill("Cumplimiento","77 %")+pill("Centro","Occidente")+pill("Período","Dic 2026")+'</div>'+
       '<p class="q22-sm">Primero localizamos qué centro está por debajo de la meta.</p>':
       current===1?
       '<div class="q22-dar-groups">'+d.groups.map(x=>'<div><span>'+escape(x.name)+'</span><div class="q22-bar-track"><i style="width:'+x.ratio+'%"></i></div><b>'+x.ratio+' %</b></div>').join("")+'</div>'+
       '<p class="q22-sm">La familia Leches presenta el menor cumplimiento.</p>':
       '<table class="q22-dar-table"><thead><tr><th>Factura</th><th>Familia</th><th>Valor</th></tr></thead><tbody>'+
       d.invoices.map(x=>'<tr><td>'+escape(x.id)+'</td><td>'+escape(x.family)+'</td><td>$'+num(x.amount)+' M</td></tr>').join("")+
       '</tbody></table><p class="q22-sm">El detalle permite comprobar las transacciones que respaldan la cifra.</p>';
     const after=panel(tabs[current]+' · '+d.center,
       '<div class="q22-dar-context">Centro: <b>'+escape(d.center)+'</b> <span>'+escape(d.month)+'</span></div>'+detail+
       '<div class="q22-dar-steps">Resumen <span>→</span> Análisis <span>→</span> Detalle</div>',true);
     return opts+show(mode,before,after);
   }
   if(kind==="drill"){
     const d=scene.drill,current=Math.min(choice,3);
     const tabs=["Centro","Familia","Producto","Facturas"];
     const opts='<div class="q22-control-question">Baja hasta encontrar dónde se concentra la diferencia</div>'+
       '<div class="q22-options">'+tabs.map((x,i)=>selected(x,i,current)).join("")+'</div>';
     const before=panel("Solo aparece la cifra total",
       '<div class="q22-variance"><span>Meta $'+num(d.budget)+' M</span><strong>Brecha −$'+num(Math.abs(d.variance))+' M</strong><span>Ventas $'+num(d.sales)+' M</span></div>',false,
       "El total no explica qué productos requieren atención.");
     let stage="";
     if(current===0)stage='<div class="q22-bridge">'+pill("Presupuesto","$700 M")+pill("Ventas","$530 M")+pill("Diferencia","−$170 M")+'</div>';
     if(current===1)stage='<div class="q22-gap-rows">'+d.families.map(x=>'<div><strong>'+escape(x.name)+'</strong>'+
       '<i style="width:'+(Math.abs(x.gap)/170*100).toFixed(1)+'%"></i><b>−$'+Math.abs(x.gap)+' M</b></div>').join("")+'</div>';
     if(current===2)stage='<div class="q22-gap-rows">'+d.families.flatMap(x=>x.products.map(y=>({name:y.name,gap:y.gap}))).map(x=>
       '<div><strong>'+escape(x.name)+'</strong><i style="width:'+(Math.abs(x.gap)/170*100).toFixed(1)+'%"></i><b>−$'+Math.abs(x.gap)+' M</b></div>').join("")+'</div>';
     if(current===3)stage='<table class="q22-dar-table"><thead><tr><th>Factura</th><th>Producto</th><th>Venta</th></tr></thead><tbody>'+
       '<tr><td>FV-760</td><td>Leche entera 1 L</td><td>$29 M</td></tr>'+
       '<tr><td>FV-761</td><td>Leche deslactosada</td><td>$18 M</td></tr>'+
       '<tr><td>FV-762</td><td>Queso campesino</td><td>$24 M</td></tr></tbody></table>'+
       '<p class="q22-sm">Estos movimientos de muestra sirven para revisar las ventas; no representan por sí solos el cálculo de la brecha.</p>';
     const after=panel(tabs[current]+' · análisis de la brecha',
       '<div class="q22-dar-context">Occidente <span>Meta $700 M · Ventas $530 M</span></div>'+stage,true,
       "La diferencia se explica por familias y productos antes de ir a comprobar el detalle.");
     return opts+show(mode,before,after);
   }
   return "";
 }
 function render(scene,mode,choice,helpers){
   // v48: resúmenes completos sin barra de modos heredada.
   if(['clarity48-diagnosis','clarity48-repeatability'].includes(scene?.variant))
     return original.render(scene,mode,choice,helpers);
   const markup=original.render(scene,mode,choice,helpers);
   const intro=""; // El contenido explicativo ya está en Fundamentos.
   const cleanHeader=markup.replace(/(<header class="q21-head">[\s\S]*?)<p>[\s\S]*?<\/p>(<\/header>)/,"$1$2");
   const place=cleanHeader.indexOf('<div class="q21-modes"');
   if(place<0)throw new Error("No encontramos las opciones del ejercicio.");
   let result=cleanHeader.slice(0,place)+intro+cleanHeader.slice(place);
   const start=result.indexOf('<div class="q21-content">');
   const end=result.lastIndexOf('</section>');
   if(start<0||end<=start)throw new Error("No encontramos el área del ejercicio.");
   let content=result.slice(start+'<div class="q21-content">'.length,end);
   const isSpecial=['qvd','dependency','quality','ranking','selection','scale','responsive','dar','drill'].includes(scene.variant);
   if(isSpecial)content=special(scene,mode,integer(choice))||dashboard(scene,mode,integer(choice));
   else {
     content=content.replace(/<p class="q21-note">[\s\S]*?<\/p>/g,"");
     // The original content includes its container's closing DIV.
     // This wrapper creates that container again after the explanation.
     content=content.replace(/<\/div>\s*$/,"");
   }
   return '<div class="q22-wrap '+(scene.variant?'q22-'+scene.variant:'q22-'+scene.kind)+'">'+
     result.slice(0,start)+'<div class="q21-content">'+content+'</div>'+result.slice(end)+'</div>';
 }
 window.QLIK_VISUAL_LABS_V21={...original,render,version:"22.1"};
})();
