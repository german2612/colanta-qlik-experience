/* Qlik Studio Colanta v30: ejemplos reales conservando simulaciones originales. */
(function(){
"use strict";
const host="https://preventagpstrategy.us.qlikcloud.com",catalog={"1.3":{"app":"8fe6a5cd-7fe0-41fb-83b3-4cde35911413","sheet":"6ddbb9bb-bdf0-49de-a6da-898eb5311b36","title":"Lectura QVD · resultados visuales","description":"Objetos de referencia; el tiempo de recarga debe medirse desde el log.","objects":["705b7a28-5a0b-47b4-b22e-82b814f2363e"]},"2.4":{"app":"8fe6a5cd-7fe0-41fb-83b3-4cde35911413","sheet":"5784f8f3-408a-459c-9ad0-b6fac187a767","title":"Hechos relacionados sin duplicar presupuesto","description":"Ventas por familia y presupuesto por centro, con grano conservado.","objects":["532d3608-e315-4866-b177-80c43ad7df2a"]},"2.5":{"app":"8fe6a5cd-7fe0-41fb-83b3-4cde35911413","sheet":"971bb680-1eb9-446b-8d2d-0e4818421d5b","title":"Auditar granularidad","description":"Diferencias de venta y presupuesto con cálculos reales.","objects":["dbda943c-28db-4ea9-9a1a-6ba7ec1a5dfd"]},"3.1":{"app":"1c1c8f46-dd6b-46a8-b2fa-4ca6a554c881","sheet":"c389ee7b-ea90-4ce8-bae8-5176f47daaf8","title":"Validaciones de recarga","description":"Controles de datos ejecutados; la inclusión modular QVS requiere otro escenario.","objects":["1f1a8a4e-8c8c-48c6-a15c-ac847b9c3c3e"]},"3.3":{"app":"1c1c8f46-dd6b-46a8-b2fa-4ca6a554c881","sheet":"73c16985-12a5-42f7-b37a-133104dff151","title":"IntervalMatch · costos vigentes","description":"Resultados de Qlik Engine con costo 48 en junio y 53 en julio.","objects":["37d4ba23-a992-4cb5-9514-693412b96130"]},"3.4":{"app":"1c1c8f46-dd6b-46a8-b2fa-4ca6a554c881","sheet":"c389ee7b-ea90-4ce8-bae8-5176f47daaf8","title":"Conciliación y calidad","description":"Pruebas positivas de validación y Mapping ejecutadas en Qlik Cloud.","objects":["1f1a8a4e-8c8c-48c6-a15c-ac847b9c3c3e","449f7bbf-fd7d-4707-96eb-15798bdc4eb1"]},"6.1":{"app":"8fe6a5cd-7fe0-41fb-83b3-4cde35911413","sheet":"6ddbb9bb-bdf0-49de-a6da-898eb5311b36","title":"Barras, líneas y gráfico combinado","description":"Comparaciones realizadas con objetos nativos y motor Qlik.","objects":["705b7a28-5a0b-47b4-b22e-82b814f2363e","ddf75e3c-4c00-4fe9-8203-3fabba41a4e8","f21006f0-3e72-43ac-8710-9f644af69e79"]},"6.2":{"app":"8fe6a5cd-7fe0-41fb-83b3-4cde35911413","sheet":"4815eb19-cca4-4ead-acee-d80b0ce80337","title":"Preparación de estados alternos","description":"Base creada; falta configurar y validar estados Grupo_A y Grupo_B.","objects":["08840973-727d-4d1b-877a-729a577ed091"]},"6.3":{"app":"8fe6a5cd-7fe0-41fb-83b3-4cde35911413","sheet":"c65ebd35-5c59-4d58-b41c-b092efc1305e","title":"Color por expresión real","description":"Umbrales de cumplimiento configurados en el objeto de Qlik.","objects":["afec6622-a1af-4ba8-9d9b-206541346699","8392f3be-934f-44ee-b0e2-32fd8d4cef37"]},"6.4":{"app":"8fe6a5cd-7fe0-41fb-83b3-4cde35911413","sheet":"6caad67e-ad48-41e4-9916-b2deec0d2d67","title":"Hoja para probar responsive Qlik","description":"Abrir en diferentes dispositivos para contrastar el diseño real.","objects":["c44e57a0-d448-4a38-a923-3aa25b96f6a6"]},"6.5":{"app":"8fe6a5cd-7fe0-41fb-83b3-4cde35911413","sheet":"6caad67e-ad48-41e4-9916-b2deec0d2d67","title":"DAR con tres hojas reales","description":"Dashboard, Analysis y Reporting comparten el mismo modelo.","objects":["c44e57a0-d448-4a38-a923-3aa25b96f6a6"],"others":[["Analysis","5784f8f3-408a-459c-9ad0-b6fac187a767"],["Reporting","971bb680-1eb9-446b-8d2d-0e4818421d5b"]]},"6.6":{"app":"8fe6a5cd-7fe0-41fb-83b3-4cde35911413","sheet":"808dfb52-6c8f-41f2-9f6d-9076dda551b6","title":"Comparación temporal nativa","description":"Centro y período seleccionables, con Set Analysis del motor.","objects":["3189732e-58ca-487a-95ba-474cb99ad367","e844895a-1120-4202-b9c9-9c8c8fc8fb88"]}};
const e=s=>String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
// Modo ilustrativo oficial de qlik-embed: sin selecciones ni acciones que
// modifiquen el estado; se conservan los tooltips (interacciones pasivas).
// Se aplica a TODOS los objetos creados por chart(), incluidos KPI y laboratorios.
const illustrativeContext=e(JSON.stringify({interactions:{
 active:false,select:false,passive:true,edit:false
}}));
// Qlik-embed identity crea una sesión independiente para cada visita.
// Así una selección previa (por ejemplo Bogotá) nunca se arrastra al laboratorio.
// Los gráficos de esta misma página comparten una identidad, sin cambiar
// la sesión predeterminada del usuario ni las aplicaciones Qlik originales.
const illustrativeIdentity="colanta-studio-readonly-v39-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,10);
const sdkUrl="https://cdn.jsdelivr.net/npm/@qlik/embed-web-components@1/dist/index.min.js";
let requested=false,preloaded=false;
/* Descarga especulativa de SDK al quedar libre el navegador. No abre sesión
   Qlik y no solicita objetos del motor. La autenticación sigue intacta. */
function warmup(){
 if(preloaded||requested||!window.COLANTA_QLIK_EMBED_CONFIG?.clientId)return;
 preloaded=true;
 const link=document.createElement("link");
 link.rel="prefetch";link.as="script";link.crossOrigin="anonymous";link.href=sdkUrl;
 document.head.appendChild(link);
}
/* El SDK oficial (>=1.7) informa cuándo terminó el primer render;
   la capa de preparación no intercepta eventos de mouse ni selecciones. */
function activate(root=document){
 if(!root?.querySelectorAll)return;
 for(const embed of root.querySelectorAll('qlik-embed[data-colanta-illustrative]')){
  if(embed.dataset.qlikUiBound)return;
  embed.dataset.qlikUiBound="1";
  const started=Date.now();
  const timeout=setTimeout(()=>{
   if(embed.isConnected)embed.dataset.qlikUiReady="timeout";
  },18000);
  embed.addEventListener("qlik-embed:ready",()=>{
   clearTimeout(timeout);
   embed.dataset.qlikUiReady="1";
   embed.dataset.qlikReadyMs=String(Math.max(0,Date.now()-started));
  },{once:true});
 }
}
function init(){
 if(requested)return;
 const id=window.COLANTA_QLIK_EMBED_CONFIG?.clientId||"";
 if(!/^[\w.~-]{8,200}$/.test(id))return;
 requested=true;
 const tag=document.createElement("script");
 tag.type="application/javascript";tag.crossOrigin="anonymous";
 tag.src=sdkUrl;
 tag.dataset.host=host;tag.dataset.clientId=id;
 tag.dataset.getAccessToken="colantaQlikToken";
 tag.dataset.authType="Oauth2";tag.dataset.autoRedirect="false";

 document.head.appendChild(tag);
}
const sources={"risk":["c6288da3-3071-43bf-ba48-2f54c2992f39","b0a3859f-fda0-464b-883b-e30ace4cdd04","5aa876c5-9f62-40a9-bea6-c1b2acd02f88"],"good":["705b7a28-5a0b-47b4-b22e-82b814f2363e","ddf75e3c-4c00-4fe9-8203-3fabba41a4e8","f21006f0-3e72-43ac-8710-9f644af69e79"],"colors":["32064b08-c57b-4989-9fe0-0edeca6dc7ae","60758a14-17e1-499c-942b-3f96e73077eb","e23b96e8-3291-4cfe-85be-309c3d6666e2"],"centers":["deaa3206-4082-432d-b04d-b12462c4b152","d562afef-796a-4c59-8984-59adf059ff4b","ac4ef797-9e44-4772-b2fd-301998f1e731","ec74a3a4-600a-48eb-85f4-41025657b287"],"months":["943d698b-091f-4a6c-afcf-e0afab5c4a54","e60e176f-0592-4bd1-8d66-b894e7e88c3e","0c6fef0b-7a53-49ca-b574-e07c5c2c8b95","a0abda4c-cf0b-4565-a631-38a2e4f826e2","a98b528f-e19b-40af-9f37-507802334d1e","a96e72d9-ff85-415e-bdab-bf9a389bcd9e","b2984847-96a0-43fe-a1ac-ccb8c6284d9e","15384515-37c8-47ac-99c0-905880eee8c0","a75ce2e9-27e3-4c92-ad42-05160817659f","a7ec803a-5bdc-409d-8a80-39848c06a618","73ada9ef-6291-41ce-9732-d7e6b684d89b","b1aae87a-a0fc-4245-826b-86125005eaf6"],"summary":["c44e57a0-d448-4a38-a923-3aa25b96f6a6","632cdeb1-9b89-445b-8a73-cb09ad142b6e","2eb85edb-b651-42fe-8251-16aa48db7285","b3ae1642-88b1-448c-a841-a194f4dc8179"],"analysis":["c79eb004-f692-473d-bff4-2d53fd081666","47503402-b3e5-4ee6-bcef-1a3284d60098","532d3608-e315-4866-b177-80c43ad7df2a","698c714a-1bbe-4c24-b642-570ce8e3a87b"],"detail":["ae69edce-cab8-469b-9f7e-191039f9380d","dbda943c-28db-4ea9-9a1a-6ba7ec1a5dfd","8866fb01-569e-4449-87d4-9580cd80be69"],"budget":["afec6622-a1af-4ba8-9d9b-206541346699","8392f3be-934f-44ee-b0e2-32fd8d4cef37","ac2838de-2993-4c5f-903b-d3d0fb6019c2","b3d461a0-bcfb-4623-8186-62aa9efacc0c"]};
const monthNames=['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
const titles={
 risk:['Ventas por centro','Participación mensual en ventas','Ventas mensuales'],
 good:['Ventas por centro','Ventas mensuales','Ventas y margen mensual'],
 colors:['Cumplimiento por centro','Cumplimiento por centro','Cumplimiento por centro'],
 summary:['Ventas netas','Cumplimiento','Evolución de las ventas'],
 analysis:['Ventas por familia','Ventas y rentabilidad','Ventas y presupuesto por centro'],
 detail:['Detalle por familia y centro'],budget:['Cumplimiento por centro','Ventas por familia']
};
function caption(group,index){
 if(group==='months')return ['Bogotá','Antioquia','Occidente','Costa'][Math.floor(index/3)]+' · '+monthNames[index%3+8]+' – '+monthNames[index%3+9]+' 2026';
 return titles[group]?.[index]||'';
}
function chart(group,index,height=352){
 const id=sources[group]?.[index];
 if(!id)throw Error('Objeto de Qlik sin configurar');
 if(!window.COLANTA_QLIK_EMBED_CONFIG?.clientId)return '<p role="status">Este gráfico requiere una sesión de participante vinculada a Qlik.</p>';
 init();
 const small=height<200, name=caption(group,index);
 const unit=group==='colors'||group==='budget'&&index===0?'% de la meta':group==='good'&&index===2?'Millones COP · Margen %':group==='detail'?'':'Millones COP';
 const head=small?'':'<figcaption><strong>'+e(name)+'</strong><span>'+e(unit)+'</span></figcaption>';
 return '<figure class="qs-native-plot'+(small?' is-kpi':'')+'">'+head+'<div class="qs-native-canvas" style="--plot-h:'+height+'px"><qlik-embed ui="analytics/chart" app-id="'+catalog['6.1'].app+'" object-id="'+id+'" identity="'+illustrativeIdentity+'" context___json="'+illustrativeContext+'" data-colanta-illustrative="true" aria-label="Gráfico ilustrativo de Qlik, sin selecciones"></qlik-embed></div></figure>';
}
const row=(...views)=>'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,235px),1fr));gap:12px;min-width:0">'+views.join('')+'</div>';
const metrics=()=>row(chart('summary',0,152),chart('summary',1,152));
function dashboard(guided){
 if(!window.COLANTA_QLIK_EMBED_CONFIG?.clientId)return '<p class="qs-question" role="status">Para ver los indicadores y comparar los centros, ingresa con una cuenta de participante vinculada a Qlik.</p>';
 return '<div class="qs-dashboard '+(guided?'qs-dashboard-good':'qs-dashboard-bad')+'">'+metrics()+chart(guided?'budget':'analysis',guided?0:2)+'</div>';
}
window.COLANTA_QLIK_NATIVE_LABS={init,warmup,activate,catalog,chart,row,metrics,dashboard};
})();