'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');

function loadQlik(clientId='colanta-test-client') {
  const scripts=[];
  const w={COLANTA_QLIK_EMBED_CONFIG:{clientId}};
  const doc={
    createElement:()=>({dataset:{}}),
    head:{appendChild:tag=>scripts.push(tag)}
  };
  vm.runInNewContext(read('qlik-native-labs-v30.js'),{window:w,document:doc,console}, {timeout:5000});
  return {qlik:w.COLANTA_QLIK_NATIVE_LABS,scripts};
}
function chartAttributes(html) {
  const matches=[...html.matchAll(/<qlik-embed\b[^>]*>/g)];
  return matches.map(m=>{
    const tag=m[0],ctx=tag.match(/context___json="([^"]+)"/);
    assert.ok(ctx,'Cada objeto Qlik debe tener interacciones explícitas');
    const raw=ctx[1].replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&');
    return {tag,context:JSON.parse(raw)};
  });
}
const groups={risk:3,good:3,colors:3,centers:4,months:12,summary:4,analysis:4,detail:3,budget:4};

test('Los 40 objetos embebidos son ilustrativos y no permiten aplicar selecciones',()=>{
  const {qlik,scripts}=loadQlik();
  let checked=0;
  for(const [group,count] of Object.entries(groups)){
    for(let i=0;i<count;i++){
      const html=qlik.chart(group,i,i===0?152:352);
      const tags=chartAttributes(html);
      assert.equal(tags.length,1,group+' / '+i);
      for(const {tag,context} of tags){
        assert.equal(context.interactions.active,false,'Acciones activas bloqueadas');
        assert.equal(context.interactions.select,false,'Selección y filtrado bloqueados');
        assert.equal(context.interactions.passive,true,'Tooltips habilitados');
        assert.equal(context.interactions.edit,false,'Edición bloqueada');
        assert.match(tag,/ui="analytics\/chart"/);
        assert.match(tag,/aria-label="Gráfico ilustrativo de Qlik, sin selecciones"/);
        checked++;
      }
    }
  }
  assert.equal(checked,40);
  assert.equal(scripts.length,1,'Solo un SDK y sin crear objetos Qlik adicionales');
});

test('Los dos paneles comparativos y KPIs heredan el bloqueo sin alterar sus datos',()=>{
 const {qlik}=loadQlik();
 for(const guided of [true,false]){
   const html=qlik.dashboard(guided);
   const charts=chartAttributes(html);
   assert.equal(charts.length,3);
   assert.ok(charts.every(x=>x.context.interactions.select===false));
   assert.ok(charts.every(x=>x.context.interactions.passive===true));
 }
 const grid=qlik.row(qlik.chart('centers',0,164),qlik.chart('centers',1,164));
 assert.equal(chartAttributes(grid).length,2);
});

test('El contenido mantiene aviso de autenticación si no hay cliente conectado',()=>{
 const {qlik,scripts}=loadQlik('');
 const html=qlik.chart('good',0);
 assert.match(html,/requiere una sesión de participante vinculada a Qlik/);
 assert.doesNotMatch(html,/<qlik-embed\b/);
 assert.equal(scripts.length,0);
});

test('Se carga el JS actualizado, sin modificar estado de Qlik Cloud o scripts de carga',()=>{
 const gate=read('auth-gate.js');
 const index=read('index.html');
 const native=read('qlik-native-labs-v30.js');
 const version=gate.match(/src==='qlik-native-labs-v30\.js'\?'(\d+)\.0\.0'/);
 assert.ok(version,'El loader debe invalidar la caché de los objetos Qlik');
 assert.ok(Number(version[1])>=38,'No se permite volver a una versión anterior al bloqueo de selecciones');
 const boot=index.match(/auth-gate\.js\?v=(\d+)\.\d+\.\d+/);
 assert.ok(boot,'El arranque debe versionar su caché');
 assert.ok(Number(boot[1])>=Number(version[1]),'La versión de entrada debe incluir la integración Qlik vigente');
 assert.ok(!native.includes('clearAll('),'No se modifican selecciones de otros usuarios/sesiones');
 assert.ok(!native.includes('pointer-events:none'),'No se bloquean los tooltips con capas CSS');
 assert.match(native,/context___json/);
});
