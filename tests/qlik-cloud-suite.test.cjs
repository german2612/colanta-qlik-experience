'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const base=path.resolve(__dirname,'../qlik-cloud-qa');
const read=p=>fs.readFileSync(path.join(base,p),'utf8');
const list=['01_smoke_inline.qvs','02_mapping.qvs','03_intervalmatch.qvs','04_incremental.qvs'];
const src=list.map(x=>read('scripts/'+x));
const suite=read('scripts/00_suite_positiva.qvs');
const negative=read('scripts/05_error_esperado_SOLO_APP_DESCARTABLE.qvs');
const results=JSON.parse(read('resultados-esperados.json'));
const inlineRows=(script,table)=>{
 const marker=script.indexOf(table+':');
 assert.ok(marker>=0,'Falta '+table);
 const found=/INLINE\s*\[\s*([^\]]+)\s*\]/i.exec(script.slice(marker));
 assert.ok(found,'No hay INLINE '+table);
 const lines=found[1].trim().split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
 const keys=lines.shift().split(',').map(s=>s.trim());
 return lines.map(row=>Object.fromEntries(row.split(',').map((v,i)=>[keys[i],v.trim()])));
};
test('No se permite acceso externo ni escritura en ninguna prueba',()=>{
 for(const [i,txt] of [...src,negative].entries()){
  assert.ok(txt.includes('INLINE ['),'No INLINE en '+i);
  assert.doesNotMatch(txt,/^\s*(?:LIB\s+CONNECT|SQL\s+SELECT|STORE\b|CALL\b|EXECUTE\b|FROM\s*\[?lib:\/\/)/im);
  assert.doesNotMatch(txt,/https?:\/\/|password|secret|api[_-]?key|token/i);
 }
});
test('Cuatro scripts independientes están en la suite positiva completa',()=>{
 for(let i=0;i<list.length;i++){
  assert.ok(suite.includes('// ==== '+list[i]+' ===='));
  assert.ok(suite.includes(src[i].trim()));
 }
 assert.equal((suite.match(/Exit Error/g)||[]).length,4);
 assert.doesNotMatch(suite,/QA05_ERROR_ESPERADO/);
});
test('QA01: dos facturas suman exactamente 200',()=>{
 const sales=inlineRows(src[0],'QA01_Ventas');
 assert.equal(sales.length,2);
 assert.equal(sales.reduce((sum,row)=>sum+Number(row.VentaNeta),0),200);
});
test('QA02: tres facturas, una clave sin maestro',()=>{
 const map=inlineRows(src[1],'QA02_MapProductos');
 const sales=inlineRows(src[1],'QA02_Raw');
 assert.equal(sales.length,3);
 assert.equal(sales.filter(v=>!map.some(m=>m.ProductoID===v.ProductoID)).length,1);
});
test('QA03: un costo vigente por factura y total 101',()=>{
 const invoices=inlineRows(src[2],'QA03_Facturas');
 const costs=inlineRows(src[2],'QA03_Costos');
 const matched=invoices.map(row=>costs.filter(c=>c.ProductoID===row.ProductoID&&c.InicioTexto<=row.FechaTexto&&row.FechaTexto<=c.FinTexto));
 assert.ok(matched.every(x=>x.length===1));
 assert.equal(matched.reduce((sum,x)=>sum+Number(x[0].Costo),0),101);
 assert.match(src[2],/IntervalMatch/);
});
test('QA04: última versión reemplaza histórico y respeta anulaciones',()=>{
 const prior=inlineRows(src[3],'QA04_Historico');
 const updates=inlineRows(src[3],'QA04_Novedades');
 const byId=new Map(prior.map(row=>[row.FacturaID,row]));
 for(const row of updates){const current=byId.get(row.FacturaID);if(!current||!current.Version||Number(row.Version)>Number(current.Version))byId.set(row.FacturaID,row);}
 const active=[...byId.values()].filter(row=>row.Estado==='ACTIVA');
 assert.equal(active.length,3);
 assert.equal(active.reduce((sum,row)=>sum+Number(row.VentaNeta),0),410);
});
test('QA05 está separado y debe producir Error explícito',()=>{
 assert.match(negative,/Exit Error 'QA05_ERROR_ESPERADO/);
 assert.doesNotMatch(suite,/QA05_Duplicadas/);
 assert.match(negative,/F01,100[\s\S]*F01,120/);
});
test('Manifiesto distingue preparación de validación real',()=>{
 assert.match(results.estado,/NO EJECUTADO/);
 assert.equal(results.tests.length,5);
 assert.equal(results.qvd_store,false);
});
