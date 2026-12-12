/* Qlik Studio · Colanta v25 — realistic DAR comparison for Visualization 05.
 * Replaces the empty placeholder boxes without changing other cases.
 */
(function(){
 "use strict";
 const previous=window.QLIK_VISUAL_LABS_V21;
 if(!previous)throw Error("Qlik visual lessons must load first.");
 const e=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const f=v=>new Intl.NumberFormat("es-CO",{maximumFractionDigits:1}).format(v);
 const kpi=(label,value,detail,alert,highlight)=>'<div class="q25-object q25-kpi'+(alert?" alert":"")+(highlight?" q25-focus-target":"")+'"><small>'+e(label)+'</small><strong>'+e(value)+'</strong><span>'+e(detail)+'</span></div>';
 const block=(title,unit,inside,cls)=>'<section class="q25-object q25-chart '+(cls||"")+'"><div class="q25-title"><strong>'+e(title)+'</strong>'+(unit?'<small>'+e(unit)+'</small>':"")+'</div>'+inside+'</section>';
 const bars=(rows)=>'<div class="q25-bars">'+rows.map(([name,value,max,suffix],i)=>
   '<div class="q25-bar"><span>'+e(name)+'</span><div><i class="'+(i===0?"warn":"")+'" style="width:'+Math.max(2,100*value/max).toFixed(1)+'%"></i></div><b>'+f(value)+e(suffix)+'</b></div>').join("")+'</div>';
 function overloaded(d,focus){
   const focusIndex=Math.max(0,Math.min(2,Number(focus)||0));
   const labels=[
     ["Resumen","Localiza las cifras de ventas, presupuesto y cumplimiento entre todos los objetos."],
     ["Análisis","Localiza el gráfico de cumplimiento por familia entre los demás objetos."],
     ["Detalle","Localiza la tabla de facturas dentro de la misma hoja."],
   ];
   const months=[["Jul",268],["Ago",294],["Sep",310],["Oct",329],["Nov",337],["Dic",352]];
   const points=months.map(([_,v],i)=>[20+i*62,86-(v-240)*.53]);
   const trend='<svg class="q25-trend" viewBox="0 0 360 116" role="img" aria-label="Ventas mensuales de julio a diciembre, entre 268 y 352 millones">'+
     '<line x1="17" y1="86" x2="338" y2="86" stroke="#dce9df"/>'+
     '<line x1="17" y1="34" x2="338" y2="34" stroke="#e9f0eb" stroke-dasharray="4 5"/>'+
     '<polyline points="'+points.map(x=>x.map(v=>v.toFixed(1)).join(",")).join(" ")+'" fill="none" stroke="#288a62" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'+
     points.map(([x,y])=>'<circle cx="'+x+'" cy="'+y.toFixed(1)+'" r="3" fill="#288a62" stroke="#fff" stroke-width="1.5"/>').join("")+
     months.map(([name],i)=>'<text x="'+points[i][0]+'" y="108" text-anchor="middle">'+e(name)+'</text>').join("")+'</svg>';
   const filter=[["Año","2026"],["Período","Jul–dic"],["Centro","Occidente"],["Familia","Todas"]].map(([name,value])=>
     '<div class="q25-filter"><small>'+e(name)+'</small><b>'+e(value)+'</b><span aria-hidden="true">⌄</span></div>').join("");
   const invoices=(d.invoices||[]).map(x=>
     '<tr><td>'+e(x.id)+'</td><td>'+e(x.family)+'</td><td>$'+f(x.amount)+' M</td></tr>').join("");
   const clients=[["Distribuciones Sur","$248 M"],["Almacenes Central","$201 M"],["Mercados Norte","$186 M"]].map(([name,value])=>
     '<div class="q25-client"><span>'+e(name)+'</span><b>'+e(value)+'</b></div>').join("");
   return '<div class="q25-sheet" aria-label="Hoja comercial con demasiados objetos y sin jerarquía">'+
     '<div class="q25-sheet-top"><div class="q25-qlik-icon" aria-hidden="true">Q</div>'+
       '<div><strong>Seguimiento comercial</strong><small>Hoja única · Occidente · Jul–dic 2026</small></div>'+
       '<span class="q25-sheet-meta">Ejercicio guiado</span></div>'+
     '<div class="q25-filters">'+filter+'</div>'+ 
     '<div class="q25-focus-banner"><strong>Estás buscando: '+e(labels[focusIndex][0])+'</strong><span>'+e(labels[focusIndex][1])+'</span></div>'+ 
     '<div class="q25-grid">'+
       kpi("Ventas netas","$1.890 M","Acumulado del semestre",false,focusIndex===0)+
       kpi("Presupuesto","$2.450 M","Meta del semestre",false,focusIndex===0)+
       kpi("Cumplimiento","77 %","Por debajo de la meta",true,focusIndex===0)+
       kpi("Margen","18,6 %","Rentabilidad",false,focusIndex===0)+
       block("Ventas por mes","M COP",trend,"span-6")+
       block("Cumplimiento por familia","% ",bars((d.groups||[]).map(x=>[x.name,x.ratio,100," %"])),"span-6"+(focusIndex===1?" q25-focus-target":""))+
       block("Ventas por familia","M COP",bars([["Leches",820,820," M"],["Quesos",630,820," M"],["Yogures",440,820," M"]]),"span-6")+
       block("Clientes con más ventas","",'<div class="q25-clients">'+clients+'</div>',"span-6")+
       block("Últimas facturas","detalle abierto",'<table class="q25-table"><thead><tr><th>Factura</th><th>Familia</th><th>Venta</th></tr></thead><tbody>'+invoices+'</tbody></table>',"span-8"+(focusIndex===2?" q25-focus-target":""))+
       block("Devoluciones","mes",'<div class="q25-returns"><b>$54 M</b><div><i></i></div><small>Incluido junto al resumen y al detalle</small></div>',"span-4")+
     '</div></div>';
 }
 function replaceDiv(html,open,replacement){
   const start=html.indexOf(open);
   if(start<0)return html;
   const tags=/<\/?div\b[^>]*>/g;
   tags.lastIndex=start;
   let depth=0,match;
   while((match=tags.exec(html))){
     if(match[0].startsWith("</"))depth--;
     else depth++;
     if(depth===0)return html.slice(0,start)+replacement+html.slice(tags.lastIndex);
   }
   return html;
 }
 function focusedSummary(){
   return '<div class="q25-focused">'+
     '<div class="q25-essential">'+
       '<div><small>Ventas netas</small><strong>$1.890 M</strong></div>'+
       '<div><small>Presupuesto</small><strong>$2.450 M</strong></div>'+
       '<div class="is-alert"><small>Cumplimiento</small><strong>77 %</strong></div>'+
     '</div>'+
     '<div class="q25-next"><span>SIGUIENTE PASO</span><strong>¿Qué familia explica el bajo cumplimiento?</strong>'+
       '<p>Abre Análisis para comparar las familias. Las facturas se consultan en Detalle.</p></div>'+
   '</div>';
 }
 function render(scene,mode,choice,helpers){
   const html=previous.render(scene,mode,choice,helpers);
   if(window.COLANTA_QLIK_NATIVE_LABS||scene?.variant!=="dar")return html;
   const crowded=overloaded(scene.dar,choice);
   const narrow=window.matchMedia?.('(max-width:650px)')?.matches||false;
   const risk=narrow?'<details class="q29-dar-collapsible"><summary>Explorar hoja sobrecargada · mostrar todos los objetos</summary>'+crowded+'</details>':crowded;
   let revised=replaceDiv(html,'<div class="q22-overload">',risk);
   revised=replaceDiv(revised,'<div class="q22-dar-kpis">',focusedSummary());
   return revised;
 }
 window.QLIK_VISUAL_LABS_V21={...previous,render,version:"25.2"};
})();