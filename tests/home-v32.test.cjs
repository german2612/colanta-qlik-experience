'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('Portada animada: flujo de datos y caso con corrección accionable',()=>{
 const js=read('qlik-guided-v8.js'),css=read('qlik-home-v32.css'),html=read('index.html');
 assert.match(js,/q32-engine/);
 assert.match(js,/data-a="homeDemo"/);
 assert.match(js,/case "homeDemo"/);
 assert.match(js,/classList\.toggle\("is-fixed"\)/);
 assert.match(js,/aria-pressed/);
 assert.ok(js.includes("+$4.000.000 por encima"));
 assert.match(js,/6\.500\.000/);
 assert.match(css,/@keyframes q32-data-packet/);
 assert.match(css,/@keyframes q32-orbit-rotate/);
 assert.match(css,/@keyframes q32-text-glow/);
 assert.match(css,/prefers-reduced-motion:reduce/);
 assert.match(css,/max-height:800px/);
 assert.match(html,/qlik-home-v32\.css\?v=33\.0\.0/);
});
test('La animación no altera autenticación, objetos nativos, progreso ni la metodología',()=>{
 const js=read('qlik-guided-v8.js'),auth=read('auth-gate.js');
 assert.match(js,/window\.COLANTA_SYNC_ASSESSMENTS/);
 assert.match(js,/colanta-guided-v10-/);
 assert.match(auth,/qlik-native-labs-v30\.js/);
 assert.match(auth,/33\.0\.0/);
 assert.ok(!read('qlik-home-v32.css').includes('qlik-embed'));
});