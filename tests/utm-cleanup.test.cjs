'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.join(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');

async function proxy() {
  const code=read('proxy.js').replace(
    "import { next } from '@vercel/functions';",
    "const next=()=>new Response('PASSTHROUGH', {status:200});"
  );
  assert.doesNotMatch(code,/^import\s/m,'La dependencia debe estar correctamente simulada');
  return (await import('data:text/javascript,'+encodeURIComponent(code))).default;
}

test('El proxy elimina utm_source de chatgpt.com antes de cargar la web',async()=>{
  const handler=await proxy();
  const res=handler(new Request('https://colanta-qlik-experience-k1eq.vercel.app/?utm_source=chatgpt.com'));
  assert.equal(res.status,307);
  assert.equal(res.headers.get('location'),'/');
  assert.equal(res.headers.get('cache-control'),'no-store');
});

test('La limpieza conserva los parámetros de autenticación y de navegación',async()=>{
  const handler=await proxy();
  const url='https://colanta-qlik-experience-k1eq.vercel.app/?code=abc%2Fdef&state=secure123&utm_source=chatgpt.com&next=modulo2';
  const res=handler(new Request(url));
  assert.equal(res.status,307);
  const target=new URL(res.headers.get('location'),'https://colanta-qlik-experience-k1eq.vercel.app');
  assert.equal(target.searchParams.has('utm_source'),false);
  assert.equal(target.searchParams.get('code'),'abc/def');
  assert.equal(target.searchParams.get('state'),'secure123');
  assert.equal(target.searchParams.get('next'),'modulo2');
});

test('El proxy elimina todos los valores repetidos de utm_source',async()=>{
  const handler=await proxy();
  const res=handler(new Request('https://example.com/index.html?utm_source=chatgpt.com&x=1&utm_source=otro'));
  assert.equal(res.headers.get('location'),'/index.html?x=1');
});

test('Una URL limpia se atiende sin redirección ni bucle',async()=>{
  const handler=await proxy();
  const res=handler(new Request('https://example.com/?state=ABC'));
  assert.equal(res.status,200);
  assert.equal(await res.text(),'PASSTHROUGH');
});

test('Vercel intercepta únicamente entradas web, no APIs ni recursos Qlik',()=>{
  const config=JSON.parse(read('vercel.json'));
  assert.equal(config.proxy.entrypoint,'proxy.js');
  assert.deepEqual(config.proxy.matcher,['/','/index.html']);
  assert.ok(config.headers.some(rule=>rule.source==='/(.*)'));
  assert.equal(JSON.parse(read('package.json')).dependencies['@vercel/functions'],'^3.8.0');
});

test('El script temprano elimina utm_source y preserva rutas, hash y otras consultas',()=>{
  const html=read('index.html');
  const inline=html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
  assert.ok(inline,'Debe existir un script inmediato antes del arranque');
  assert.ok(html.indexOf('<script>')<html.indexOf('<script defer'),'Debe ejecutarse antes de auth-gate');
  const calls=[];
  const location={href:'https://example.com/?utm_source=chatgpt.com&code=x%2Fy&state=ok#modulo'};
  const win={location,history:{state:{module:2},replaceState(...args){calls.push(args)}}};
  vm.runInNewContext(inline,{window:win,URL});
  assert.equal(calls.length,1);
  assert.equal(calls[0][2],'/?code=x%2Fy&state=ok#modulo');
  assert.equal(calls[0][0].module,2);
});

test('El script temprano no altera URL sin UTM',()=>{
  const inline=read('index.html').match(/<script>([\s\S]*?)<\/script>/)[1];
  let modified=false;
  vm.runInNewContext(inline,{window:{location:{href:'https://example.com/?code=x&state=y#z'},history:{replaceState(){modified=true}}},URL});
  assert.equal(modified,false);
});
