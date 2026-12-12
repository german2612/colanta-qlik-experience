/* Qlik Studio Colanta v30: ejemplos reales conservando simulaciones originales. */
(function(){
"use strict";
const host="https://preventagpstrategy.us.qlikcloud.com",catalog={"1.3":{"app":"8fe6a5cd-7fe0-41fb-83b3-4cde35911413","sheet":"6ddbb9bb-bdf0-49de-a6da-898eb5311b36","title":"Lectura QVD · resultados visuales","description":"Objetos de referencia; el tiempo de recarga debe medirse desde el log.","objects":["95b3d21e-f4cd-4627-bf37-256b65f9f568"]},"2.4":{"app":"8fe6a5cd-7fe0-41fb-83b3-4cde35911413","sheet":"5784f8f3-408a-459c-9ad0-b6fac187a767","title":"Hechos relacionados sin duplicar presupuesto","description":"Ventas por familia y presupuesto por centro, con grano conservado.","objects":["50f20b6b-9d71-4eb9-bea8-a75d3ab57826"]},"2.5":{"app":"8fe6a5cd-7fe0-41fb-83b3-4cde35911413","sheet":"971bb680-1eb9-446b-8d2d-0e4818421d5b","title":"Auditar granularidad","description":"Diferencias de venta y presupuesto con cálculos reales.","objects":["dbda943c-28db-4ea9-9a1a-6ba7ec1a5dfd"]},"3.1":{"app":"1c1c8f46-dd6b-46a8-b2fa-4ca6a554c881","sheet":"c389ee7b-ea90-4ce8-bae8-5176f47daaf8","title":"Validaciones de recarga","description":"Controles de datos ejecutados; la inclusión modular QVS requiere otro escenario.","objects":["1f1a8a4e-8c8c-48c6-a15c-ac847b9c3c3e"]},"3.3":{"app":"1c1c8f46-dd6b-46a8-b2fa-4ca6a554c881","sheet":"73c16985-12a5-42f7-b37a-133104dff151","title":"IntervalMatch · costos vigentes","description":"Resultados de Qlik Engine con costo 48 en junio y 53 en julio.","objects":["37d4ba23-a992-4cb5-9514-693412b96130"]},"3.4":{"app":"1c1c8f46-dd6b-46a8-b2fa-4ca6a554c881","sheet":"c389ee7b-ea90-4ce8-bae8-5176f47daaf8","title":"Conciliación y calidad","description":"Pruebas positivas de validación y Mapping ejecutadas en Qlik Cloud.","objects":["1f1a8a4e-8c8c-48c6-a15c-ac847b9c3c3e","449f7bbf-fd7d-4707-96eb-15798bdc4eb1"]},"6.1":{"app":"8fe6a5cd-7fe0-41fb-83b3-4cde35911413","sheet":"6ddbb9bb-bdf0-49de-a6da-898eb5311b36","title":"Barras, líneas y gráfico combinado","description":"Comparaciones realizadas con objetos nativos y motor Qlik.","objects":["95b3d21e-f4cd-4627-bf37-256b65f9f568","fa3f50cb-2ce0-44f7-90d7-0ccae8806b1f","a147e0b7-06c5-4055-a3ba-a8101ed9a400"]},"6.2":{"app":"8fe6a5cd-7fe0-41fb-83b3-4cde35911413","sheet":"4815eb19-cca4-4ead-acee-d80b0ce80337","title":"Preparación de estados alternos","description":"Base creada; falta configurar y validar estados Grupo_A y Grupo_B.","objects":["08840973-727d-4d1b-877a-729a577ed091"]},"6.3":{"app":"8fe6a5cd-7fe0-41fb-83b3-4cde35911413","sheet":"c65ebd35-5c59-4d58-b41c-b092efc1305e","title":"Color por expresión real","description":"Umbrales de cumplimiento configurados en el objeto de Qlik.","objects":["afcd6b7d-69b0-4a63-9768-8e4f06bbb120","b96d1cf2-dd3f-4902-a4cb-f813401bcf86"]},"6.4":{"app":"8fe6a5cd-7fe0-41fb-83b3-4cde35911413","sheet":"6caad67e-ad48-41e4-9916-b2deec0d2d67","title":"Hoja para probar responsive Qlik","description":"Abrir en diferentes dispositivos para contrastar el diseño real.","objects":["c249a733-2aa3-461e-b160-cee7644fb72d"]},"6.5":{"app":"8fe6a5cd-7fe0-41fb-83b3-4cde35911413","sheet":"6caad67e-ad48-41e4-9916-b2deec0d2d67","title":"DAR con tres hojas reales","description":"Dashboard, Analysis y Reporting comparten el mismo modelo.","objects":["c249a733-2aa3-461e-b160-cee7644fb72d"],"others":[["Analysis","5784f8f3-408a-459c-9ad0-b6fac187a767"],["Reporting","971bb680-1eb9-446b-8d2d-0e4818421d5b"]]},"6.6":{"app":"8fe6a5cd-7fe0-41fb-83b3-4cde35911413","sheet":"808dfb52-6c8f-41f2-9f6d-9076dda551b6","title":"Comparación temporal nativa","description":"Centro y período seleccionables, con Set Analysis del motor.","objects":["3189732e-58ca-487a-95ba-474cb99ad367","e844895a-1120-4202-b9c9-9c8c8fc8fb88"]}};
const e=s=>String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let requested=false;
function init(){
 if(requested)return;
 const id=window.COLANTA_QLIK_EMBED_CONFIG?.clientId||"";
 if(!/^[\w.~-]{8,200}$/.test(id))return;
 requested=true;
 const tag=document.createElement("script");
 tag.type="application/javascript";tag.crossOrigin="anonymous";
 tag.src="https://cdn.jsdelivr.net/npm/@qlik/embed-web-components@1/dist/index.min.js";
 tag.dataset.host=host;tag.dataset.clientId=id;
 tag.dataset.redirectUri=location.origin+"/oauth-callback.html";
 tag.dataset.authType="Oauth2";tag.dataset.autoRedirect="false";
 tag.dataset.accessTokenStorage="session";
 document.head.appendChild(tag);
}
function render(module,foundation){
 const key=(Number(module)+1)+"."+(Number(foundation)+1),c=catalog[key];
 if(!c)return "";
 const sheetUrl=host+"/sense/app/"+c.app+"/sheet/"+c.sheet+"/state/analysis";
 const oauth=/^[\w.~-]{8,200}$/.test(window.COLANTA_QLIK_EMBED_CONFIG?.clientId||"");
 if(oauth)init();
 const linked=c.objects.map((obj,i)=>oauth?
   '<div class="q30-object"><qlik-embed ui="analytics/chart" app-id="'+c.app+'" object-id="'+obj+'"></qlik-embed></div>':
   '<a class="q30-open-object" target="_blank" rel="noopener noreferrer" href="'+e(sheetUrl)+'">Abrir gráfico Qlik '+(i+1)+' ↗</a>').join("");
 const others=(c.others||[]).map(([name,id])=>'<a href="'+e(host+"/sense/app/"+c.app+"/sheet/"+id+"/state/analysis")+'" target="_blank" rel="noopener noreferrer">Abrir '+e(name)+' ↗</a>').join("");
 return '<section class="q30-native-card" aria-label="Laboratorio nativo Qlik Cloud">'+
  '<div class="q30-native-top"><span class="q30-native-icon" aria-hidden="true">Q</span><div>'+
  '<span class="q30-native-eyebrow">LABORATORIO REAL · QLIK CLOUD</span><h3>'+e(c.title)+'</h3><p>'+e(c.description)+'</p></div></div>'+
  (oauth?'<div class="q30-embed-grid">'+linked+'</div>':'<p class="q30-embed-note">Los objetos ya están creados en Qlik Cloud. La vista integrada necesita un cliente OAuth2 SPA autorizado para este dominio; puedes abrirlos en Qlik con tu usuario.</p><div class="q30-links">'+linked+'</div>')+
  '<div class="q30-actions"><a href="'+e(sheetUrl)+'" target="_blank" rel="noopener noreferrer">Abrir hoja Qlik completa ↗</a>'+others+'</div></section>';
}
window.COLANTA_QLIK_NATIVE_LABS={render,init,catalog};
})();