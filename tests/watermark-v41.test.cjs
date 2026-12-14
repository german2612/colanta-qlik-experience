'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
function createLab(){
 const win={
  QLIK_LEARNING:{modules:Array.from({length:6},()=>({concepts:Array.from({length:6},()=>({}))}))},
  QLIK_VISUAL_CASES_V21:{},
  QLIK_CODE_VIEW_V27:(head,body)=>'<pre>'+body+'</pre>',
  QLIK_VISUAL_LABS_V21:{render:()=>'<div>CASO ANTERIOR INTACTO</div>',version:'24'}
 };
 vm.runInNewContext(read('qlik-remediation-v26-1.js'),{window:win,console});
 const helpers={btn:(name,label,value,cls='')=>'<button data-a="'+name+'" data-v="'+value+'" class="'+cls+'">'+label+'</button>'};
 const render=(key,choice=0,mode='risk')=>win.QLIK_VISUAL_LABS_V21.render(win.QLIK_VISUAL_CASES_V21[key],mode,choice,helpers);
 return {win,render};
}
test('Ambos casos presentan situación, criterio, estado y conclusión sin tablas repetidas',()=>{
 const {win,render}=createLab();
 assert.deepEqual(Array.from(win.QLIK_VISUAL_CASES_V21['0-1'].choices),['FechaFactura','FechaModificacion']);
 assert.deepEqual(Array.from(win.QLIK_VISUAL_CASES_V21['0-3'].choices),['Productos B falla','Productos B se recupera']);
 for(const key of ['0-1','0-3'])for(const n of [0,1]){
  const h=render(key,n);
  assert.match(h,/q42-teach-lab/);
  assert.match(h,/01 · CONTEXTO/);
  assert.match(h,/02 · /);
  assert.match(h,/data-a="visualPick"/);
  assert.equal((h.match(/data-a="visualPick"/g)||[]).length,2);
  assert.equal((h.match(/aria-pressed="true"/g)||[]).length,1);
  assert.match(h,/q42-verdict/);
  assert.match(h,/q42-rule/);
  assert.doesNotMatch(h,/<table\b|Cambia el escenario|q26-stats|q26-pair|q26-modes/);
  assert.doesNotMatch(h,/undefined|NaN/);
 }
});
test('La fecha de factura omite FV-101 aunque su cambio fue posterior al corte',()=>{
 const {render}=createLab(),h=render('0-1',0);
 assert.match(h,/Una factura antigua cambió/);
 assert.match(h,/9 de diciembre/);
 assert.match(h,/FV-101/);
 assert.match(h,/FV-102/);
 assert.equal((h.match(/class="q42-invoice /g)||[]).length,2);
 assert.match(h,/1 de 2/);
 assert.match(h,/La corrección de FV-101 se queda por fuera/);
 assert.match(h,/data-v="0" aria-pressed="true"/);
 assert.match(h,/data-v="1" aria-pressed="false"/);
 assert.match(h,/✕ No recuperada/);
 assert.match(h,/✓ Recuperada/);
});
test('La fecha de modificación recupera las dos novedades, sin duplicación',()=>{
 const {render}=createLab(),h=render('0-1',1);
 assert.match(h,/2 de 2/);
 assert.match(h,/La carga detecta ambas novedades/);
 assert.equal((h.match(/✓ Recuperada/g)||[]).length,2);
 assert.doesNotMatch(h,/No recuperada/);
 assert.match(h,/FechaModificacion/);
 assert.match(h,/IdFactura/);
 assert.match(h,/anulaciones y límites del corte/);
});
test('Corte B con Productos fallido se bloquea y mantiene ambos QVD del corte A',()=>{
 const {render}=createLab(),h=render('0-3',0);
 assert.match(h,/¿Publicarías ventas nuevas si Productos falla/);
 assert.match(h,/corte A/);
 assert.match(h,/corte B/);
 assert.match(h,/VENTAS · CORTE B/);
 assert.match(h,/PRODUCTOS · CORTE B/);
 assert.match(h,/✓ Recarga y controles correctos/);
 assert.match(h,/✕ La recarga falló/);
 assert.match(h,/NO PUBLICAR EL CORTE B/);
 assert.match(h,/Ventas A \+ Productos A/);
 assert.match(h,/No se debe combinar Ventas B con Productos A/);
 assert.match(h,/data-v="0" aria-pressed="true"/);
});
test('Cuando Productos B se recupera, el usuario recibe exclusivamente conjunto B',()=>{
 const {render}=createLab(),h=render('0-3',1);
 assert.match(h,/PUBLICAR EL CORTE B/);
 assert.doesNotMatch(h,/NO PUBLICAR EL CORTE B/);
 assert.match(h,/Ventas B \+ Productos B/);
 assert.equal((h.match(/✓ Recarga y controles correctos/g)||[]).length,2);
 assert.match(h,/pasaron sus controles/);
 assert.match(h,/coordinar la activación de los QVD B/);
 assert.match(h,/data-v="1" aria-pressed="true"/);
});
test('Los demás ejercicios conservan su semántica y rendimiento usa dos situaciones claras',()=>{
 const {win,render}=createLab();
 for(const id of ['1-1','2-1','2-3','3-1','4-2','4-3','4-5','5-3']){
  const scene=win.QLIK_VISUAL_CASES_V21[id];
  assert.ok(scene?.variant?.startsWith('audit261-'),id+' existe');
  if(id==='3-1')assert.deepEqual(Array.from(scene.choices),['Sin elegir centro','Con Bogotá seleccionado']);
   else assert.ok(scene.choices.length>=3,id+' conserva opciones');
  assert.equal(typeof render(id,0,'risk'),'string');
 }
 assert.equal(win.QLIK_VISUAL_LABS_V21.render({variant:'otro'},'risk',0,{}),'<div>CASO ANTERIOR INTACTO</div>');
});
test('CSS móvil, scripts y caché solo para las dos prácticas',()=>{
 const html=read('index.html'),auth=read('auth-gate.js'),css=read('qlik-case-clarity-v42.css');
 new Function(auth);
 assert.match(html,/qlik-case-clarity-v42\.css\?v=42\.0\.0/);
 const boot=html.includes('auth-gate.js?v=')?Number(html.split('auth-gate.js?v=')[1].split('.')[0]):NaN;
 assert.ok(Number.isInteger(boot),'Se requiere caché versionada');
 assert.ok(boot>=42,'No se puede usar una versión anterior del laboratorio');
 assert.doesNotMatch(html,/qlik-watermark-v41\.css/);
 assert.match(auth,/src==='qlik-remediation-v26-1\.js'\?'42\.0\.0'/);
 assert.match(css,/@media\(max-width:670px\)/);
 assert.match(css,/\.q42-flow/);
 assert.match(css,/\.q42-invoice/);
});
