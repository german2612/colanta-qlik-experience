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
 const scene=win.QLIK_VISUAL_CASES_V21['0-1'];
 const btn=(name,label,value,cls='')=>'<button data-a="'+name+'" data-v="'+value+'" class="'+cls+'">'+label+'</button>';
 const render=(choice,mode='risk')=>win.QLIK_VISUAL_LABS_V21.render(scene,mode,choice,{btn});
 return {win,scene,render};
}
test('Un único escenario con dos etapas, sin botones de cortes o modos redundantes',()=>{
 const {scene,render}=createLab();
 assert.equal(scene.variant,'audit261-watermark');
 assert.equal(scene.choices.length,2);
 const a=render(0),b=render(1);
 for(const html of [a,b]){
  assert.match(html,/¿Qué factura se pierde al actualizar ventas\?/);
  assert.match(html,/Último corte procesado/);
  assert.match(html,/9 dic 2026/);
  assert.match(html,/FV-101/);
  assert.match(html,/FV-102/);
  assert.match(html,/Emitida/);assert.match(html,/Modificada/);
  assert.equal((html.match(/class="q41-wm-invoice"/g)||[]).length,2);
  assert.equal((html.match(/data-a="visualPick"/g)||[]).length,1);
  assert.doesNotMatch(html,/Cambia el escenario|Corte 10 dic|Corte 11 dic|Riesgos<\/button>|Propuesta<\/button>|Comparar<\/button>/);
  assert.doesNotMatch(html,/<table\b/);
 }
});
test('La fecha comercial deja fuera la factura antigua corregida',()=>{
 const {render}=createLab();const result=render(0);
 assert.match(result,/Filtrar por FechaFactura/);
 assert.match(result,/1 de 2/);
 assert.match(result,/se pierde <strong>FV-101<\/strong>/);
 assert.match(result,/Queda fuera: FV-101/);
 assert.match(result,/data-v="1"/);
 assert.match(result,/Ver la corrección/);
 assert.match(result,/is-risk/);
});
test('La fecha de modificación recupera la corrección sin multiplicar registros',()=>{
 const {render}=createLab(),result=render(1);
 assert.match(result,/Filtrar por FechaModificacion/);
 assert.match(result,/2 de 2/);
 assert.match(result,/FV-101 y FV-102/);
 assert.match(result,/consolida por IdFactura para no duplicar versiones/);
 assert.doesNotMatch(result,/Queda fuera:/);
 assert.match(result,/data-v="0"/);
 assert.match(result,/Volver al problema/);
 assert.match(result,/is-good/);
});
test('Las fechas utilizadas son consistentes con el último corte completo',()=>{
 const content=read('qlik-remediation-v26-1.js');
 assert.match(content,/watermarkCut="2026-12-09"/);
 assert.match(content,/FV-101",issued:"2026-12-02",modified:"2026-12-10"/);
 assert.match(content,/FV-102",issued:"2026-12-10",modified:"2026-12-10"/);
 assert.match(content,/row\[field\]>watermarkCut/);
});
test('Los restantes laboratorios siguen disponibles y sus controles intactos',()=>{
 const {win}=createLab();
 for(const id of ['0-3','1-1','2-1','2-3','3-1','4-2','4-3','4-5','5-3']){
  const scene=win.QLIK_VISUAL_CASES_V21[id];
  assert.ok(scene?.variant?.startsWith('audit261-'),id+' se conserva');
  assert.ok(scene.choices.length>=3);
  assert.equal(typeof win.QLIK_VISUAL_LABS_V21.render(scene,'risk',0,{btn:()=>'<button>ok</button>'}),'string');
 }
 assert.equal(win.QLIK_VISUAL_LABS_V21.render({variant:'otro'},'risk',0,{}),'<div>CASO ANTERIOR INTACTO</div>');
});
test('Archivo JavaScript de carga y hoja de estilos activos sin cambiar autenticación',()=>{
 const auth=read('auth-gate.js'),index=read('index.html');
 new Function(auth);
 assert.match(auth,/src==='qlik-remediation-v26-1\.js'\?'41\.0\.0'/);
 assert.match(index,/qlik-watermark-v41\.css\?v=41\.0\.0/);
 assert.match(index,/auth-gate\.js\?v=41\.0\.0/);
 assert.match(read('qlik-watermark-v41.css'),/@media\(max-width:660px\)/);
});
