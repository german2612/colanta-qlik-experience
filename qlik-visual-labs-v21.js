/* Qlik Studio Colanta v21 · Visual lab renderer.
 * Interactive teaching examples are simulations, not Qlik Engine.
 */
(function(){
 "use strict";
 const data=window.QLIK_VISUAL_CASES_V21||{};
 const get=(module,concept)=>data[String(module)+"-"+String(concept)]||null;
 function render(scene,mode,choice,helpers){
   if(!scene)return "";
   const e=helpers.escapeHtml;
   const btn=helpers.btn;
   const n=Math.max(0,Math.min(20,Number(choice)||0));
   const views=["risk","proposal","compare"].includes(mode)?mode:"risk";
   const pick=(label,index,selected)=>btn("visualPick",e(label),index,"q21-option"+(selected?" selected":""));
   const head=(kind)=>{
     const label={flow:"Flujo de datos",model:"Modelo de datos",performance:"Diagnóstico de rendimiento",governance:"Auditoría de desarrollo",dashboard:"Prototipo de hoja"}[kind];
     return '<header class="q21-head"><div class="q21-head-main"><span class="q21-index" aria-hidden="true">02</span><div><span class="q21-eyebrow">EJEMPLO INTERACTIVO · '+e(label)+'</span><h3 id="qs-understand-heading-example">'+e(scene.title)+'</h3></div></div><p>'+e(scene.description)+'</p></header>';
   };
   const toolbar=()=>'<div class="q21-modes" role="group" aria-label="Comparar el problema y la mejora">'+
      btn("techMode","Riesgos","risk",views==="risk"?"selected":"")+
      btn("techMode","Propuesta","proposal",views==="proposal"?"selected":"")+
      btn("techMode","Comparar","compare",views==="compare"?"selected":"")+'</div>';
   const badge=(txt,isGood)=>'<span class="q21-state '+(isGood?"good":"bad")+'">'+e(txt)+'</span>';
   const metrics=(items)=>'<div class="q21-metrics">'+(items||[]).map(([label,value])=>'<div class="q21-metric"><small>'+e(label)+'</small><strong>'+e(value)+'</strong></div>').join("")+'</div>';
   const nodes=(items,kind)=>'<div class="q21-nodes '+(kind==="model"?"is-model":"is-flow")+'">'+(items||[]).map((x,i)=>{
     const a=String(x).split("\n");
     return '<div class="q21-node"><span class="q21-node-number">'+String(i+1).padStart(2,"0")+'</span><strong>'+e(a[0])+'</strong>'+
       (a.length>1?'<small>'+a.slice(1).map(s=>e(s)).join("<br/>")+'</small>':"")+'</div>';
   }).join("")+'</div>';
   const rows=(items)=>!items?.length?"":'<div class="q21-rows">'+items.map(([label,value],i)=>
     '<button type="button" class="q21-row '+(i===n?"selected":"")+'" data-a="visualPick" data-v="'+i+'"><span>'+e(label)+'</span><strong>'+e(value)+'</strong></button>'
   ).join("")+'</div>';
   const stage=(a,good,kind)=>'<section class="q21-stage '+(good?"is-good":"is-bad")+'">'+
     '<div class="q21-stage-title">'+badge(good?"SOLUCIÓN":"SITUACIÓN ACTUAL",good)+'<h4>'+e(a.headline)+'</h4></div>'+
     '<p>'+e(a.summary)+'</p>'+nodes(a.nodes,kind)+metrics(a.metrics)+rows(a.rows)+'</section>';
   const note=(message)=>'<p class="q21-note">'+e(message||"Observa cómo cambia el resultado al elegir una alternativa.")+'</p>';
   // v48: dos casos de rendimiento que se explican completos en una sola vista.
   // Mantienen las cifras del caso y evitan tres pasos que ocultaban la conclusión.
   if(scene.variant==="clarity48-diagnosis"){
     const opts=scene.metrics||[];
     const format=value=>new Intl.NumberFormat("es-CO",{maximumFractionDigits:2}).format(value);
     const meta=[
       {state:"Mejoró",text:"La recarga tarda 15 segundos menos.",type:"better"},
       {state:"Sin cambio",text:"El consumo de memoria sigue igual.",type:"same"},
       {state:"Sigue lento",text:"El gráfico tarda casi lo mismo.",type:"slow"}
     ];
     const cards=opts.map((m,i)=>{
       const status=meta[i]||meta[1];
       return '<article class="q48-perf-card q48-'+status.type+'"><div class="q48-perf-top"><strong>'+e(m.label)+'</strong>'+
        '<span class="q48-perf-status">'+e(status.state)+'</span></div>'+
        '<div class="q48-perf-numbers"><div><small>ANTES</small><b>'+format(m.before)+' '+e(m.unit)+'</b></div>'+
        '<span aria-hidden="true">→</span><div><small>DESPUÉS</small><b>'+format(m.after)+' '+e(m.unit)+'</b></div></div>'+
        '<p>'+e(status.text)+'</p></article>';
     }).join("");
     return '<section class="q21-lab q48-perf-lab qs-technical-workbench" aria-label="'+e(scene.title)+'">'+
       head(scene.kind).replace('EJEMPLO INTERACTIVO','CASO COMPARATIVO')+'<div class="q48-perf-content">'+
       '<div class="q48-perf-intro"><strong>¿Qué ocurrió después de optimizar el modelo?</strong>'+
       '<p>Compara las tres mediciones. Una mejora no significa que todo sea más rápido.</p></div>'+
       '<div class="q48-perf-grid">'+cards+'</div>'+
       '<div class="q48-perf-takeaway"><strong>La conclusión</strong><p>La recarga mejoró, pero el gráfico sigue tardando unos 7 segundos. El siguiente paso es revisar ese objeto y medir su tiempo de respuesta.</p></div>'+
       '</div></section>';
   }
   if(scene.variant==="clarity48-repeatability"){
     const first=scene.metrics?.[0]||{before:120,after:98};
     const before=[127,113,134,120,116],after=[98,103,94,100,96];
     const rows=before.map((v,i)=>'<tr><td>'+String(i+1)+'</td><td>'+String(v)+' s</td><td>'+String(after[i])+' s</td></tr>').join("");
     return '<section class="q21-lab q48-perf-lab qs-technical-workbench" aria-label="'+e(scene.title)+'">'+
       head(scene.kind).replace('EJEMPLO INTERACTIVO','CASO COMPARATIVO')+'<div class="q48-perf-content">'+
       '<div class="q48-repeat-condition"><strong>Mismas condiciones</strong>'+
       '<span>Mismo QVD · Mismos recursos · Cinco ejecuciones por versión</span></div>'+
       '<div class="q48-repeat-grid">'+
        '<article class="q48-repeat-stat"><small>VERSIÓN ANTERIOR</small><strong>'+e(first.before)+' s</strong><span>Mediana de 5 pruebas</span></article>'+
        '<article class="q48-repeat-stat is-good"><small>VERSIÓN MEJORADA</small><strong>'+e(first.after)+' s</strong><span>Mediana de 5 pruebas</span></article>'+
       '</div>'+
       '<div class="q48-perf-takeaway"><strong>¿Qué aprendemos?</strong><p>La mediana baja 22 segundos. Es mejor comparar varias ejecuciones con los mismos datos que elegir una única prueba rápida. Revisa también la caché y la carga del servidor.</p></div>'+
       '<details class="q48-repeat-details"><summary>Ver las cinco ejecuciones</summary>'+
       '<div class="q48-repeat-tablewrap"><table><thead><tr><th>Prueba</th><th>Anterior</th><th>Mejorada</th></tr></thead><tbody>'+rows+'</tbody></table></div></details>'+
       '</div></section>';
   }
   let body="";
   if(scene.kind==="flow"||scene.kind==="model"){
     const comparison=views==="compare";
     body='<div class="q21-stages '+(comparison?"two":"one")+'">'+
       (views!=="proposal"?stage(scene.before,false,scene.kind):"")+
       (views!=="risk"?stage(scene.after,true,scene.kind):"")+'</div>'+
       note(scene.note);
   }else if(scene.kind==="performance"){
     const options=scene.metrics||[];
     const metric=options[n]||options[0];
     const maximum=Math.max(metric.before,metric.after,0.01);
     const pretty=(value)=>new Intl.NumberFormat("es-CO",{maximumFractionDigits:2}).format(value);
     const bar=(value,title,good)=>'<div class="q21-perf-line '+(good?"good":"bad")+'"><div class="q21-perf-caption">'+badge(title,good)+
       '<strong>'+pretty(value)+' '+e(metric.unit)+'</strong></div><div class="q21-perf-track"><span style="width:'+Math.max(value>0?1:0,Math.min(100,value/maximum*100)).toFixed(2)+'%"></span></div></div>';
     body='<div class="q21-control-title">Elige qué indicador quieres analizar</div><div class="q21-options">'+
       options.map((x,i)=>pick(x.label,i,n===i)).join("")+'</div>'+
       '<div class="q21-perf-scene"><h4>'+e(metric.label)+'</h4>'+
       (views!=="proposal"?bar(metric.before,"ANTES",false):"")+
       (views!=="risk"?bar(metric.after,"DESPUÉS",true):"")+
       '<div class="q21-observation"><strong>Interpretación</strong><p>'+e(metric.context)+'</p></div></div>'+note(scene.note);
   }else if(scene.kind==="governance"){
     const checks=scene.checks||[],check=checks[n]||checks[0];
     const entry=(value,good)=>'<div class="q21-audit-entry '+(good?"good":"bad")+'">'+badge(good?"CONTROL PROPUESTO":"SIN CONTROL",good)+'<p>'+e(value)+'</p></div>';
     body='<div class="q21-control-title">Selecciona un criterio para revisar</div><div class="q21-options">'+
       checks.map((x,i)=>pick(x[0],i,n===i)).join("")+'</div>'+
       '<div class="q21-audit-scene"><h4>'+e(check[0])+'</h4><div class="q21-audit-grid '+(views==="compare"?"two":"one")+'">'+
       (views!=="proposal"?entry(check[1],false):"")+
       (views!=="risk"?entry(check[2],true):"")+'</div>'+
       '<div class="q21-observation"><strong>Qué se revisa</strong><p>'+e(check[3])+'</p></div></div>'+
       '<div class="q21-audit-overview">'+checks.map((x,i)=>'<span class="'+(i===n?"active":"")+'">'+e(x[0])+'</span>').join("")+'</div>'+note(scene.note);
   }else if(scene.kind==="dashboard"){
     const options=scene.scenario||[],selected=options[n]||options[0];
     const list=options.map((x,i)=>({name:x[0],rate:x[1],sales:x[2],active:i===n}));
     const cell=(a,axis,good)=>'<div class="q21-chart-row '+(a.active?"active":"")+'"><span>'+e(a.name)+'</span><div class="q21-chart-track">'+
       '<i style="width:'+Math.max(2,Math.min(100,(axis==="cropped"?((a.rate-100)/8*100):(a.rate/110*100))))+'%"></i></div><strong>'+a.rate+'</strong></div>';
     const before=()=>'<div class="q21-dash q21-dash-bad">'+badge("ANTES",false)+'<div class="q21-dash-tiles">'+
        Array.from({length:9},(_,i)=>'<span>'+e(["KPI A","Venta","Variación","Margen","Mix","Meta","Total","Índice","Otros"][i])+'</span>').join("")+
        '</div><h4>'+e(scene.title)+'</h4><p>Selecciones poco visibles, demasiados objetos o escalas que dificultan la comparación.</p>'+
        '<div class="q21-chart">'+list.slice(0,4).map(x=>cell(x,scene.title.includes("escala")?"cropped":"full",false)).join("")+'</div>'+
        (scene.title.includes("escala")?'<small>Eje truncado: 100–108</small>':"")+'</div>';
     const after=()=>'<div class="q21-dash q21-dash-good">'+badge("DESPUÉS",true)+
       '<div class="q21-dash-context">Centro / vista: <b>'+e(selected[0])+'</b><span>Período: diciembre 2026</span></div>'+
       '<div class="q21-dash-kpis"><div><small>Ventas (ejemplo)</small><strong>$'+new Intl.NumberFormat("es-CO").format(selected[2])+' M</strong></div>'+
       '<div><small>Cumplimiento</small><strong>'+selected[1]+' %</strong></div>'+
       '<div><small>Desviación</small><strong>'+String(selected[1]-100)+' pp</strong></div></div>'+
       '<div class="q21-chart-title">Comparación por '+(scene.title.includes("escala")?"centro":scene.title.includes("filtro")?"selección":"dimensión")+'</div>'+
       '<div class="q21-chart">'+list.slice(0,6).map(x=>cell(x,"full",true)).join("")+'</div>'+
       (scene.title.includes("escala")?'<small>Eje desde cero para comparar magnitudes.</small>':"")+
       '</div>';
     body='<div class="q21-control-title">'+e(scene.title.includes("escala")?"Selecciona la barra para compararla":"Cambia la selección del ejemplo")+'</div>'+
       '<div class="q21-options">'+options.map((x,i)=>pick(x[0],i,n===i)).join("")+'</div>'+
       '<div class="q21-stages '+(views==="compare"?"two":"one")+'">'+
       (views!=="proposal"?before():"")+(views!=="risk"?after():"")+'</div>'+note(scene.note);
   }
   return '<section class="q21-lab qs-technical-workbench" aria-label="Caso interactivo de '+e(scene.title)+'">'+head(scene.kind)+toolbar()+
     '<div class="q21-content">'+body+'</div></section>';
 }
 window.QLIK_VISUAL_LABS_V21={get,render,total:Object.keys(data).length};
})();
