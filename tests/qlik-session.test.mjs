import test from 'node:test';
import assert from 'node:assert/strict';
import {qlikSession} from '../lib/qlik-session.js';
const req={headers:{origin:'https://colanta-qlik-experience-k1eq.vercel.app','x-qlik-session':'1'},query:{qlik:'token',subject:'admin'}};
const participant={id:'local',role:'participant'};
const subject='qsc-00000000-0000-4000-8000-000000000000';
const db={query:async(sql,args)=>{assert.deepEqual(args,['local']);return [{qlik_subject:subject}]}};
const run=(request=req,user=participant,database=db)=>qlikSession(request,{},user,database,(_,status,data)=>[status,data]);
process.env.QLIK_USER_CLIENT_ID='test-client';
process.env.QLIK_USER_CLIENT_SECRET='fixture';
test('rechaza administrador y origen ajeno',async()=>{
 assert.equal((await run(req,{role:'admin'}))[0],403);
 assert.equal((await run({...req,headers:{}}))[0],403);
});
test('no emite tokens pendientes',async()=>{
 assert.deepEqual(await run(req,participant,{query:async()=>[]}),[200,{available:false}]);
});
test('solo usa el subject del servidor',async t=>{
 let payload;
 t.mock.method(globalThis,'fetch',async(url,o)=>{payload=JSON.parse(o.body);return Response.json({access_token:'dummy'})});
 assert.deepEqual(await run({...req,query:{qlik:'status'}}),[200,{available:true,clientId:'test-client'}]);
 assert.equal(payload,undefined);
 assert.deepEqual(await run(),[200,{access_token:'dummy'}]);
 assert.deepEqual(payload.user_lookup,{field:'subject',value:subject});
});
test('falla sin revelar credenciales',async t=>{
 t.mock.method(globalThis,'fetch',async()=>{throw Error('private')});
 assert.deepEqual(await run(),[502,{available:false}]);
});
