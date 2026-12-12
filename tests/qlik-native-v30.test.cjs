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
test('Los enlaces nativos tienen permisos del tenant y no inyectan credenciales',()=>{
 const q=get();
 for(const [id,item] of Object.entries(q.catalog)){
   const [m,c]=id.split('.').map(Number);
   const html=q.render(m-1,c-1);
   assert.ok(html.includes(item.sheet),id);
   assert.ok(html.includes('noopener noreferrer'),id);
   assert.ok(!html.includes('<qlik-embed'),id+' debe esperar OAuth');
   assert.ok(!html.includes('data-api-key'),id);
 }
});
test('La aplicación conserva las simulaciones y muestra los laboratorios reales',()=>{
 const main=read('qlik-guided-v8.js'),auth=read('auth-gate.js'),callback=read('oauth-callback.html');
 assert.match(main,/COLANTA_QLIK_NATIVE_LABS\?\.render/);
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