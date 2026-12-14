'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
function page(){
 const w={COLANTA_QLIK_EMBED_CONFIG:{clientId:'test-client-2026'}},tags=[];
 const context={window:w,document:{head:{appendChild:tag=>tags.push(tag)},createElement:()=>({dataset:{}})},console};
 vm.runInNewContext(read('qlik-native-labs-v30.js'),context,{filename:'qlik-native-labs-v30.js',timeout:5000});
 return {native:w.COLANTA_QLIK_NATIVE_LABS,tags};
}
function parse(html){
 const tag=html.match(/<qlik-embed\b[^>]*>/)?.[0];assert.ok(tag,'Falta objeto Qlik');
 const identity=tag.match(/\bidentity="([^"]+)"/)?.[1];assert.ok(identity,'Falta sesión de ejemplo');
 const config=tag.match(/\bcontext___json="([^"]+)"/)?.[1];assert.ok(config,'Falta política de interacciones');
 return {identity,context:JSON.parse(config.replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&')),tag};
}
const groups={risk:3,good:3,colors:3,centers:4,months:12,summary:4,analysis:4,detail:3,budget:4};
test('Los 40 objetos comparten una sesión ilustrativa separada de la sesión predeterminada',()=>{
 const p=page();
 const ids=new Set();
 let total=0;
 for(const [group,count] of Object.entries(groups)){
  for(let i=0;i<count;i++){
   const x=parse(p.native.chart(group,i));
   assert.match(x.identity,/^colanta-studio-readonly-v39-[a-z0-9]+-[a-z0-9]+$/);
   ids.add(x.identity);
   assert.equal(x.context.interactions.active,false);
   assert.equal(x.context.interactions.select,false);
   assert.equal(x.context.interactions.passive,true);
   assert.equal(x.context.interactions.edit,false);
   total++;
  }
 }
 assert.equal(total,40);
 assert.equal(ids.size,1,'Los gráficos de la misma lección comparten sesión y contexto');
 assert.equal(p.tags.length,1,'El SDK se carga una sola vez');
});
test('Una nueva visita no arrastra la selección Bogotá de una sesión anterior',()=>{
 const a=page(),b=page();
 const idA=parse(a.native.chart('summary',0)).identity;
 const idB=parse(b.native.chart('summary',0)).identity;
 assert.notEqual(idA,idB,'Cada visita crea su identidad Qlik aislada');
 assert.equal(parse(a.native.chart('good',0)).identity,idA);
 assert.equal(parse(b.native.chart('good',0)).identity,idB);
 const raw=read('qlik-native-labs-v30.js');
 assert.doesNotMatch(raw,/\.clearAll\s*\(/,'No se borra la sesión Qlik original del usuario');
});
test('Los dashboards comparativos heredan el modo no seleccionable',()=>{
 const p=page();
 for(const mode of [true,false]){
  const html=p.native.dashboard(mode),tags=[...html.matchAll(/<qlik-embed\b[^>]*>/g)];
  assert.equal(tags.length,3);
  const ids=new Set(tags.map(m=>parse(m[0]).identity));
  assert.equal(ids.size,1);
  for(const t of tags)assert.equal(parse(t[0]).context.interactions.select,false);
 }
});
test('El encabezado 06 tiene margen exterior e interior propios sin alterar navegación',()=>{
 const css=read('qlik-observa-v39.css'),index=read('index.html');
 assert.match(css,/\.qs-frame>\.qs-scroll\.qs-lesson\.qs-observa-ventas/);
 assert.match(css,/padding-inline:clamp\(22px,3vw,50px\)!important/);
 assert.match(css,/\.qs-module-intro\.qs-observa-ventas \.qs-lesson-title/);
 assert.match(css,/padding:clamp\(12px,1\.7vh,18px\) clamp\(18px,1\.9vw,28px\)/);
 assert.match(css,/@media\(max-width:650px\)/);
 assert.match(index,/qlik-observa-v39\.css\?v=39\.0\.0/);
});
test('Los cambios no afectan accesos, evaluaciones, ni la autenticación Qlik',()=>{
 const auth=read('auth-gate.js'),index=read('index.html'),native=read('qlik-native-labs-v30.js');
 const version=auth.match(/src==='qlik-native-labs-v30\.js'\?'(\d+)\.0\.0'/);
 assert.ok(version,'Debe existir versionado de la integración Qlik');
 assert.ok(Number(version[1])>=39,'La política de sesiones aisladas requiere v39 o superior');
 const boot=index.match(/auth-gate\.js\?v=(\d+)\.\d+\.\d+/);
 assert.ok(boot,'La aplicación debe versionar el script de inicio');
 assert.ok(Number(boot[1])>=Number(version[1]),'El arranque no puede retroceder respecto a la integración Qlik');
 assert.match(native,/data-host|tag\.dataset\.host=host/);
 assert.match(native,/tag\.dataset\.getAccessToken="colantaQlikToken"/);
 assert.match(read('qlik-guided-v8.js'),/canOpenModule=index=>adminAccess/);
});
