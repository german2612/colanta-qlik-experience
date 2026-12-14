'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');

function concept(){
 const source=read('qlik-guided-v8.js');
 const start=source.indexOf('// Ejemplo reducido 01.05:');
 const end=source.indexOf('course.modules[5].concepts[1].after=',start);
 assert.ok(start>0&&end>start,'Debe existir el ejemplo corto en su posición original');
 const code=source.slice(start,end);
 const course={modules:Array.from({length:6},()=>({concepts:Array.from({length:6},()=>({}))}))};
 vm.runInNewContext(code,{course},{timeout:3000});
 return {value:course.modules[0].concepts[4],code,source};
}
function rows(code){return code.replace(/\r\n/g,'\n').split('\n');}
const historical=[{FacturaID:'FV-104',VentaNeta:120000},{FacturaID:'FV-105',VentaNeta:90000}];
const delta=[{FacturaID:'FV-104',VentaNeta:125000},{FacturaID:'FV-106',VentaNeta:80000}];
test('Se reduce el ejemplo a solo 10 líneas antes y 13 después',()=>{
 const {value}=concept();
 assert.equal(rows(value.before).length,10);
 assert.equal(rows(value.after).length,13);
 assert.match(value.before,/CONCATENATE \(Facturas\)/);
 assert.match(value.after,/WHERE NOT Exists\(FacturaID\);/);
 assert.doesNotMatch(value.after,/NovedadesOrdenadas|HistoricoSinCambios|ControlClaves|Consolidado|GROUP BY/);
 assert.equal(value.codeRiskLine,7);
 assert.equal(value.codeFixLine,10);
});
test('El ejemplo distingue fuente de novedades de QVD histórico y usa la misma llave',()=>{
 const {value}=concept();
 const script=value.after;
 assert.ok(script.indexOf('FROM [lib://QVD/Novedades.qvd] (qvd);')<
   script.indexOf('FROM [lib://QVD/Facturas.qvd] (qvd)'));
 assert.match(script,/Facturas:\nLOAD FacturaID, VentaNeta\nFROM \[lib:\/\/QVD\/Novedades.qvd\] \(qvd\);/);
 assert.match(script,/CONCATENATE \(Facturas\)\nLOAD FacturaID, VentaNeta\nFROM \[lib:\/\/QVD\/Facturas.qvd\] \(qvd\)\nWHERE NOT Exists\(FacturaID\);/);
 assert.match(value.before,/FROM \[lib:\/\/QVD\/Facturas.qvd\] \(qvd\);/);
 assert.match(value.before,/FROM \[lib:\/\/QVD\/Novedades.qvd\] \(qvd\);/);
});
test('Se entiende el defecto: dos versiones de FV-104 y cuatro filas',()=>{
 const rows=[...historical,...delta];
 assert.equal(rows.length,4);
 assert.equal(rows.filter(r=>r.FacturaID==='FV-104').length,2);
 assert.equal(rows.reduce((sum,r)=>sum+r.VentaNeta,0),415000);
 const {value}=concept();
 assert.match(value.codeRisk,/415\.000/);
 assert.match(value.risk,/duplicada/);
});
test('La sustitución deja tres facturas y 295.000 COP',()=>{
 // Muestra conceptual de la semántica de WHERE NOT Exists, no una recarga Qlik real.
 const ids=new Set(delta.map(x=>x.FacturaID));
 const final=[...delta,...historical.filter(x=>!ids.has(x.FacturaID))];
 assert.equal(final.length,3);
 assert.equal(new Set(final.map(x=>x.FacturaID)).size,3);
 assert.equal(final.reduce((sum,r)=>sum+r.VentaNeta,0),295000);
 assert.equal(final.find(x=>x.FacturaID==='FV-104').VentaNeta,125000);
 assert.equal(final.find(x=>x.FacturaID==='FV-105').VentaNeta,90000);
 assert.equal(final.find(x=>x.FacturaID==='FV-106').VentaNeta,80000);
 const {value}=concept();
 assert.match(value.techWhy,/295\.000/);
});
test('Aclara límites: el delta se creó por FechaModificacion; las bajas no se resuelven aquí',()=>{
 const {value}=concept();
 assert.match(value.after,/FechaModificacion/);
 assert.match(value.validation,/anulaciones y borrados requieren tratamiento adicional/);
 assert.match(value.validation,/tres FacturaID únicos/);
 assert.match(value.after,/Validar claves y totales antes del STORE/);
 assert.match(value.decision,/Validar el resultado antes de publicar/);
 assert.match(value.example,/FV-104/);
});
test('No cambia el banco de preguntas, los objetos nativos Qlik ni los otros conceptos',()=>{
 const {source}=concept();
 assert.match(source,/canOpenModule=index=>adminAccess/);
 assert.match(source,/function technicalData\(\)/);
 assert.match(source,/const core=window\.QLIK_TECH_CASES\?\.\[state.unit\]/);
 const core=read('qlik-tech-cases-v1.js');
 assert.match(core,/"id": "incremental"/);
 assert.match(read('qlik-native-labs-v30.js'),/select:false/);
});
test('Los archivos del arranque están versionados para mostrar los scripts nuevos',()=>{
 const index=read('index.html'),auth=read('auth-gate.js');
 const boot=index.match(/auth-gate\.js\?v=(\d+)\.\d+\.\d+/);
  assert.ok(boot&&Number(boot[1])>=45,'La versión de arranque no puede retroceder del ejemplo incremental');
 assert.match(auth,/src==='qlik-guided-v8\.js'\?'45\.0\.0'/);
 new Function(read('qlik-guided-v8.js'));
});
