/* Qlik Studio Colanta v43 · un camino claro por práctica, sin barras de modo duplicadas.
 * Las acciones siguen usando visualPick, la navegación y los datos originales.
 * Los dos selectores realmente independientes (estados alternos y centro/mes)
 * conservan sus controles propios.
 */
(function(){
 "use strict";
 const previous=window.QLIK_VISUAL_LABS_V21;
 if(!previous)throw Error("Laboratorios originales requeridos antes de la guía v43.");
 const escape=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const variantsWithoutStepper=new Set(["alternate","audit26-temporal","integrity","audit261-watermark","audit261-dependency","clarity48-diagnosis","clarity48-repeatability"]);
 const phrases={
  "link":"¿Qué cambia entre Link Table, llave directa y una sola tabla?",
  "history":"¿Qué familia corresponde a la fecha de la venta?",
  "types":"¿Cómo interpretar el dato sin cambiar su significado?",
  "performance":"¿Qué ocurre antes y después de elegir un centro?",
  "chart-choice":"¿Qué gráfico responde a la pregunta comercial?",
  "color-rule":"¿Cómo comunicar un umbral de cumplimiento?",
  "modular":"¿Qué responsabilidad cumple cada archivo QVS?",
  "operations":"¿Qué operación de carga corresponde?",
  "resident":"¿En qué momento conviene utilizar RESIDENT?",
  "tradeoff":"¿Cuándo aporta valor el precálculo?",
  "standards":"¿Qué conviene estandarizar?",
  "associative":"¿Por qué un valor aparece como posible o excluido?",
  "responsive":"¿Cómo cambia la prioridad según el dispositivo?",
  "freshness":"¿Cómo verificar que el corte realmente está actualizado?",
  "acceptance":"¿Se puede promover esta versión?",
  "version":"¿Qué evidencia necesita el cambio?",
  "checks":"¿Se puede publicar con estos resultados?",
  "temporal":"¿Cómo cambia el análisis al elegir centro y mes?"
 };
 const stripModes=html=>html
  .replace(/<div class="q21-modes"[^>]*>[\s\S]*?<\/div>/g,"")
  .replace(/<div class="q24-modebar"[^>]*>[\s\S]*?<\/div>/g,"")
  .replace(/<div class="q26-modes"[^>]*>[\s\S]*?<\/div>/g,"");
 const stripGenericSelectors=html=>html
  .replace(/<div class="q26-controls"><strong>[\s\S]*?<\/strong><div>[\s\S]*?<\/div><\/div>/g,"")
  .replace(/<div class="q24-controls"><div class="q24-control-label">[\s\S]*?<\/div><div class="q24-buttons">[\s\S]*?<\/div><\/div>/g,"")
  .replace(/<div class="q22-control-question">[\s\S]*?<\/div>\s*<div class="q22-options">[\s\S]*?<\/div>/g,"")
  .replace(/<div class="q21-control-title">[\s\S]*?<\/div>\s*<div class="q21-options">[\s\S]*?<\/div>/g,"")
  .replace(/<div class="q21-options">[\s\S]*?<\/div>/g,"");
 function variantName(scene){
  return String(scene.variant||"").replace(/^audit261?-/, "");
 }
 function insertAfterHeader(html,content){
  if(!content)return html;
  const match=html.match(/<\/header>/i);
  return match?html.slice(0,match.index+match[0].length)+content+html.slice(match.index+match[0].length)
   :'<div class="q43-front">'+content+'</div>'+html;
 }
 function usableChoices(scene){
  if(Array.isArray(scene.choices)&&scene.choices.length)return scene.choices;
  if(Array.isArray(scene.metrics)&&scene.metrics.length)return scene.metrics.map(x=>x.label||"Indicador");
  if(Array.isArray(scene.checks)&&scene.checks.length)return scene.checks.map(x=>x[0]||"Control");
  if(Array.isArray(scene.scenario)&&scene.scenario.length)return scene.scenario.map(x=>x[0]||"Caso");
  if(Array.isArray(scene.questions)&&scene.questions.length)return scene.questions.map(x=>x.label||x.title||"Pregunta");
  if(Array.isArray(scene.thresholds)&&scene.thresholds.length)return scene.thresholds.map(x=>"Menor que "+x+" %");
  return [];
 }
 function guide(scene,current,choices){
  const key=variantName(scene),count=choices.length,n=((current%count)+count)%count;
  const selected=String(choices[n]??("Ejemplo "+(n+1)));
  const next=(n+1)%count;
  const prompt=phrases[key]||"Observa cómo cambia la situación al probar otro ejemplo.";
  const action=next===0?"Volver al primer ejemplo":"Ver siguiente ejemplo";
  return '<div class="q43-simple-guide" aria-label="Recorrido guiado de la práctica">'+
   '<div class="q43-guide-main"><span class="q43-guide-eyebrow">PRUEBA GUIADA · '+(n+1)+' DE '+count+'</span>'+
    '<div class="q43-guide-copy"><strong>'+escape(prompt)+'</strong><p>Ahora: <b>'+escape(selected)+'</b></p></div></div>'+
   '<button type="button" class="q43-guide-next" data-a="visualPick" data-v="'+next+
    '" aria-label="'+escape(action)+': '+escape(String(choices[next]))+'">'+
    escape(action)+' <span aria-hidden="true">→</span></button>'+
   '</div>';
 }
 function specificGuide(kind){
  const note=kind==="alternate"
   ?'<b>Compara dos selecciones independientes.</b> Elige un centro en <strong>Grupo_A</strong> y otro en <strong>Grupo_B</strong>. Abajo se muestran el problema y la solución juntos.'
   :kind==="audit26-temporal"
    ?'<b>Elige un centro y un mes.</b> Son dos filtros diferentes: cambia uno para ver cómo evoluciona la comparación. El contexto y la expresión se actualizan en el ejemplo.'
    :kind==="integrity"
     ?'<b>Selecciona una factura en la tabla.</b> Observa si existe su producto y qué ocurre con el importe antes y después de corregir la carga.'
     :"";
  return note?'<p class="q43-specific-guide">'+note+'</p>':"";
 }
 function render(scene,mode,choice,helpers){
  if(!scene)return previous.render(scene,mode,choice,helpers);
  const variant=String(scene.variant||""), current=Math.max(0,Number(choice)||0);
  // La comparación se ofrece por defecto. Ya no hay otro panel de opciones
  // Riesgos / Propuesta / Comparar, que competía con la selección del caso.
  let html=previous.render(scene,"compare",current,helpers);
  if(!html)return html;
  if(variant==="audit261-watermark"||variant==="audit261-dependency")return html;
  html=stripModes(html);
  if(variantsWithoutStepper.has(variant)){
   return insertAfterHeader(html,specificGuide(variant));
  }
  const choices=usableChoices(scene);
  if(choices.length<2){
   return insertAfterHeader(html,
    '<p class="q43-specific-guide">Compara el resultado inicial con la propuesta y observa qué cambia en el modelo.</p>');
  }
  // Conservar interacciones propias de detalle (por ejemplo, facturas por fila),
  // pero quitar únicamente los selectores redundantes de escenarios completos.
  html=stripGenericSelectors(html);
  return insertAfterHeader(html,guide(scene,current,choices));
 }
 window.QLIK_VISUAL_LABS_V21={...previous,render,version:"43.0",guidedNavigation:true};
 window.COLANTA_GUIDED_LABS_V43={version:"43.0",strategy:"single-next",preserved:["alternate","audit26-temporal","integrity","audit261-watermark","audit261-dependency"]};
})();
