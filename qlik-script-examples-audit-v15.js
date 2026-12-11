/* Qlik Studio · Colanta | Auditoría técnica v15. Cambios selectivos de ejemplos. */
(function(){
"use strict";
const patches = [
];
const learning=window.QLIK_LEARNING;
if(!learning?.modules||learning.modules.length!==6)throw Error("El currículo no está disponible para la revisión técnica.");
for(const p of patches){
 const c=learning.modules[p.module]?.concepts?.[p.concept];
 if(!c)throw Error("Fundamento no encontrado: "+p.module+"/"+p.concept);
 c.before=p.before;
 c.after=p.after;
 c.audit={kind:p.kind,reason:p.reason,assumption:p.assumption||"",status:"ajustado",version:15};
}
const preserved=[
 {module:0,concept:2,reason:"El patrón de lectura QVD directa y transformación RESIDENT ejemplifica correctamente el límite del modo optimizado."},
 {module:2,concept:4,reason:"Hash128 frente a AutoNumberHash128 ilustra correctamente claves persistentes entre recargas independientes."},
 {module:2,concept:5,reason:"La separación de lectura QVD y transformación RESIDENT es técnicamente válida; requiere medir el costo total."}
];
for(const p of preserved){
 const c=learning.modules[p.module]?.concepts?.[p.concept];
 if(c)c.audit={kind:"script",reason:p.reason,status:"conservado",version:15};
}
window.QLIK_SCRIPT_AUDIT_V15={patches:patches.map(({module,concept,reason,kind})=>({module,concept,reason,kind})),preserved};
})();
