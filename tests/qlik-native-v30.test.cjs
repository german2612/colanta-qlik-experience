'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
function get(){
 const w={COLANTA_QLIK_EMBED_CONFIG:{clientId:""}};
 const ctx={window:w,document:{head:{appendChild(){throw Error('no OAuth script without client')}},createElement(){throw Error('not allowed')}},location:{origin:'https://colanta-qlik-experience-k1eq.vercel.app'},console};
 vm.runInNewContext(read('qlik-native-labs-v30.js'),ctx,{filename:'qlik-native-labs-v30.js',timeout:5000});
 return w.COLANTA_QLIK_NATIVE_LABS;
}
test('Qlik Cloud nativo: 12 fundamentos y dos apps distintas, sin acceso anónimo',()=>{
 const q=get();assert.equal(Object.keys(q.catalog).length,12);
 const apps=new Set(Object.values(q.catalog).map(x=>x.app));assert.equal(apps.size,2);
 assert.ok(!read('qlik-native-config-v30.js').includes('api_key='));
 assert.match(read('qlik-native-config-v30.js'),/clientId:""/);
});
test('El gráfico se monta dentro del ejercicio y sin bloque adicional',()=>{
 const q=get();
 assert.ok(!q.chart('risk',0).includes('<qlik-embed'));
 assert.doesNotMatch(read('qlik-guided-v8.js'),/COLANTA_QLIK_NATIVE_LABS\?\.render/);
 assert.doesNotMatch(read('qlik-native-labs-v30.js'),/q30-native-card|Abrir hoja Qlik/);
});
test('Gráficos nativos por pregunta, modo y escenario',()=>{
 const files=read('auth-gate.js').split('const scripts=[')[1].split('];')[0].match(/[\w.-]+\.js/g);
 const w={COLANTA_QLIK_EMBED_CONFIG:{clientId:'test-client'}},ctx={window:w,document:{addEventListener(){},head:{appendChild(){}},createElement(){return {dataset:{}}}},navigator:{},console,Intl};
 for(const p of files.filter(x=>!['assessment-v13.js','qlik-native-config-v30.js','qlik-guided-v8.js'].includes(x)))vm.runInNewContext(read(p),ctx,{filename:p});
 const labs=w.QLIK_VISUAL_LABS_V21,h={escapeHtml:String,btn:()=>''};
 for(const [i,count] of [3,16,2,3,3,12].entries())for(let n=0;n<count;n++)for(const mode of ['risk','proposal','compare']){
 const html=labs.render(labs.get(5,i),mode,n,h);
 assert.match(html,/<qlik-embed /,i+' '+n+' '+mode);
 // En v43 se muestran ambos gráficos nativos de forma automática.
 if(i===0)assert.equal(html.split('<qlik-embed ').length-1,2);
 assert.doesNotMatch(html,/q24-svg-sales|q24-svg-margin|q27-temporal-row|q30-native-card/);
 }
});
test('La aplicación mantiene el taller en su ubicación original',()=>{
 const main=read('qlik-guided-v8.js'),auth=read('auth-gate.js'),callback=read('oauth-callback.html');
 assert.match(main,/COLANTA_QLIK_NATIVE_LABS.dashboard/);
 assert.match(main,/\$\{codeWorkshop\(\)\}/);
 assert.match(auth,/qlik-native-labs-v30.js/);
 assert.match(callback,/@qlik\/api@2\/oauth-callback.iife.js/);
});

test('Suite Qlik Cloud nativa archivada y error controlado separado',()=>{
 const fs=require('node:fs'),path=require('node:path');
 const p=name=>fs.readFileSync(path.join(__dirname,'..','qlik-cloud-native',name),'utf8');
 const manifest=JSON.parse(p('native-manifest.json'));
 assert.equal(manifest.apps.visualizations.observed.ventas,2234717000);
 assert.equal(manifest.apps.visualizations.reload.status,'SUCCEEDED');
 assert.equal(manifest.apps.quality.observed.QA04,410);
 assert.equal(manifest.apps.negative.reload.status,'FAILED_EXPECTED');
 assert.match(p('scripts/LAB01_Comercial.qvs'),/MetaFactor/);
 assert.match(p('scripts/LAB02_QA_Real.qvs'),/QA04_VentaFinal/);
 assert.match(p('scripts/LAB03_Error_Controlado_QA05.qvs'),/QA05_ERROR_ESPERADO/);
 assert.match(p('logs/QA05_error_esperado.txt'),/QA05_ERROR_ESPERADO/);
});
test('Los doce escenarios temporales muestran meses abreviados y unidades',()=>{
 const w={COLANTA_QLIK_EMBED_CONFIG:{clientId:'test-client'}};
 vm.runInNewContext(read('qlik-native-labs-v30.js'),{window:w,document:{createElement:()=>({dataset:{}}),head:{appendChild(){}}}});
 const q=w.COLANTA_QLIK_NATIVE_LABS;
 for(let i=0;i<12;i++){
  const html=q.chart('months',i);
  assert.ok(html.includes(['Sep – Oct','Oct – Nov','Nov – Dic'][i%3]));
  assert.match(html,/Millones COP/);
  assert.doesNotMatch(html,/\d+\/2026/);
 }
 assert.match(q.chart('good',2),/Margen %/);
});
