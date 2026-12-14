'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
function mock(clientId='qlik-fake-client'){
 const tags=[];
 const document={head:{appendChild:t=>tags.push(t)},createElement:()=>({dataset:{}})};
 const window={COLANTA_QLIK_EMBED_CONFIG:{clientId}};
 vm.runInNewContext(read('qlik-native-labs-v30.js'),{window,document,console,Date,Math,setTimeout,clearTimeout},{timeout:5000});
 return {obj:window.COLANTA_QLIK_NATIVE_LABS,tags,document,window};
}
test('Solo se precarga SDK en segundo plano después del login y sin generar sesión Engine',()=>{
 const t=mock();t.obj.warmup();t.obj.warmup();
 assert.equal(t.tags.length,1);
 assert.equal(t.tags[0].rel,'prefetch');assert.equal(t.tags[0].as,'script');
 assert.equal(t.tags[0].crossOrigin,'anonymous');
 assert.match(t.tags[0].href,/@qlik\/embed-web-components@1/);
 const html=t.obj.chart('summary',0);
 assert.match(html,/identity="colanta-studio-readonly-v39-/);
 assert.match(html,/interactions/);
 assert.equal(t.tags.length,2);
 assert.equal(t.tags[1].tagName,undefined);
 assert.equal(t.tags[1].type,'application/javascript');
 t.obj.chart('summary',1);assert.equal(t.tags.length,2,'La librería se carga una sola vez');
});
test('Sin cliente Qlik no se precarga ni inicializa el SDK',()=>{
 const t=mock('');
 t.obj.warmup();
 t.obj.chart('summary',0);
 assert.equal(t.tags.length,0);
});
test('Todos los embeds conservan la misma sesión ilustrativa no seleccionable',()=>{
 const t=mock(), ids=new Set();
 for(const i of [0,1,2]){const x=t.obj.chart('good',i);assert.match(x,/data-colanta-illustrative="true"/);assert.match(x,/context___json/);const m=x.match(/identity="([^"]+)"/);assert.ok(m);ids.add(m[1])}
 assert.equal(ids.size,1);
 assert.match(read('qlik-native-labs-v30.js'),/active:false,select:false,passive:true,edit:false/);
});
test('El evento oficial qlik-embed:ready oculta el estado de carga',()=>{
 const t=mock(),handlers={},node={dataset:{},isConnected:true,addEventListener:(name,fn)=>handlers[name]=fn};
 const root={querySelectorAll:q=>{assert.equal(q,'qlik-embed[data-colanta-illustrative]');return[node]}};
 t.obj.activate(root);
 assert.equal(node.dataset.qlikUiBound,'1');
 assert.equal(typeof handlers['qlik-embed:ready'],'function');
 handlers['qlik-embed:ready']();
 assert.equal(node.dataset.qlikUiReady,'1');
 assert.ok(Number(node.dataset.qlikReadyMs)>=0);
});
test('Activación idempotente y sin cambios en otros componentes de la app',()=>{
 const t=mock(),handlers={};let n=0;
 const node={dataset:{},addEventListener:(name,fn)=>{n++;handlers[name]=fn},isConnected:true};
 const root={querySelectorAll:()=>[node]};
 t.obj.activate(root);t.obj.activate(root);
 assert.equal(n,1,'No agrega listeners duplicados al mismo gráfico');
 assert.doesNotMatch(read('qlik-native-labs-v30.js'),/\.clearAll\s*\(/);
 assert.match(read('qlik-guided-v8.js'),/COLANTA_QLIK_NATIVE_LABS\?\.activate\?\.\(zone\)/);
 assert.match(read('qlik-guided-v8.js'),/COLANTA_QLIK_NATIVE_LABS\?\.activate\?\.\(frame\)/);
});
test('Inicio optimizado, conexiones anticipadas y reglas responsivas comunes',()=>{
 const index=read('index.html'),auth=read('auth-gate.js'),css=read('qlik-layout-performance-v40.css');
 assert.match(index,/href="https:\/\/cdn\.jsdelivr\.net" crossorigin/);
 assert.match(index,/href="https:\/\/preventagpstrategy\.us\.qlikcloud\.com" crossorigin/);
 assert.match(index,/qlik-layout-performance-v40\.css\?v=40\.0\.0/);
 const boot=index.match(/auth-gate\.js\?v=(\d+)\.0\.0/);
 assert.ok(boot,'La caché de arranque debe estar versionada');
 assert.ok(Number(boot[1])>=40,'El arranque no debe retroceder a una versión anterior');
 assert.match(auth,/requestIdleCallback/);assert.match(auth,/window\.ColantaQlikClient/);
 assert.match(auth,/src==='qlik-native-labs-v30\.js'\?'40\.0\.0'/);
 assert.match(css,/\.qs-frame>\.qs-scroll\.qs-lesson:not\(\.qs-module-intro\)>\.qs-lesson-title/);
 assert.match(css,/\.qs-native-canvas:has\(qlik-embed:not\(\[data-qlik-ui-ready\]\)\)::after/);
 assert.match(css,/@media\(max-width:650px\)/);
});
