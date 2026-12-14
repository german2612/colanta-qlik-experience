'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{spawn}=require('node:child_process');
const {chromium}=require('playwright');
const base='http://127.0.0.1:4867/';
const rows=[],errors=[];
const server=spawn('python3',['-m','http.server','4867','--bind','127.0.0.1'],{cwd:path.join(__dirname,'..'),stdio:'ignore'});
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function serverUp(){for(let i=0;i<40;i++){try{const r=await fetch(base);if(r.ok)return}catch(_){}await sleep(150)}throw Error('Servidor estático no disponible');}
(async()=>{
 await serverUp();
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  page.on('pageerror',e=>errors.push('Error JS: '+e.message));
  const names=['Arquitectura','Modelo asociativo','Scripts de carga','Rendimiento','Estándares','Visualización'];
  const summary=names.map((name,moduleId)=>({moduleId,attempts:0,bestScore:null,passed:false,name}));
  const catalog={version:'v14',modules:names.map((title,i)=>({title,questions:Array.from({length:10},(_,j)=>({id:'qa_'+i+'_'+j,topic:'Prueba visual',stem:'Pregunta de revisión',options:['A','B','C','D']}))}))};
  await page.route('**/api/**',route=>{
   const req=route.request(),url=new URL(req.url());
   if(req.method()!=='GET')return route.fulfill({status:403,contentType:'application/json',body:'{"error":"Solo lectura"}'});
   const data=url.pathname==='/api/auth/me'?{authenticated:true,user:{username:'qa_cases_v42',display_name:'Calidad visual',role:'admin'}}:
     url.pathname==='/api/assessments'?(url.searchParams.get('catalog')==='1'?catalog:{summary,attempts:[]}):{};
   return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(data)});
  });
  await page.goto(base,{waitUntil:'domcontentloaded',timeout:50000});
  await page.locator('#qs-modules .qs-nav').first().waitFor({state:'attached',timeout:60000});
  const viewports=[[1440,900],[1024,768],[768,1024],[390,844]];
  for(const [width,height] of viewports){
   await page.setViewportSize({width,height});
   await page.evaluate(()=>document.querySelectorAll('#qs-modules .qs-nav')[0].click());
   await page.evaluate(()=>document.querySelector('[data-a="forward"]')?.click());
   await page.locator('.qs-fundamental-button').first().waitFor({state:'attached'});
   for(const [concept,caseName] of [[1,'facturas'],[3,'dependencias']]){
    await page.evaluate(i=>document.querySelectorAll('.qs-fundamental-button')[i].click(),concept);
    const lab=page.locator('.qs-understand-card--example .q42-teach-lab');
    await lab.waitFor({state:'attached',timeout:15000});
    for(const state of [0,1]){
     await lab.locator('button[data-a="visualPick"]').nth(state).click();
     const report=await page.evaluate(({width,caseName,state})=>{
      const lab=document.querySelector('.qs-understand-card--example .q42-teach-lab');
      const active=lab?.querySelector('button[data-a="visualPick"][aria-pressed="true"]');
      const verdict=lab?.querySelector('.q42-verdict-title');
      const bounds=lab?.getBoundingClientRect();
      const nodes=[...lab.querySelectorAll('.q42-choice,.q42-invoice,.q42-flow-card,.q42-verdict,.q42-story,.q42-rule')];
      return {width,caseName,state,
       overflowX:Math.round(lab.scrollWidth-lab.clientWidth),
       visible:bounds?.width>220,
       pressed:active?.getAttribute('data-v'),
       decision:verdict?.textContent?.trim(),
       clipped:nodes.filter(el=>{const r=el.getBoundingClientRect();return r.left<bounds.left-3||r.right>bounds.right+3}).length,
       fonts:[...lab.querySelectorAll('button')].map(el=>Number.parseFloat(getComputedStyle(el).fontSize)),
       headings:[...lab.querySelectorAll('h3')].map(el=>el.textContent.trim()),
       text:lab.textContent
      };
     },{width,caseName,state});
     rows.push({...report,text:undefined});
     if(!report.visible||report.overflowX>4||report.clipped||report.fonts.some(x=>x<11.5)||report.pressed!==String(state))
      errors.push(JSON.stringify(report).slice(0,700));
     if(caseName==='facturas'){
      const expected=state===0?'La corrección de FV-101 se queda por fuera':'La carga detecta ambas novedades';
      if(!report.decision.includes(expected))errors.push(width+' '+caseName+' '+state+' resultado errado');
     }else{
      const expected=state===0?'NO PUBLICAR EL CORTE B':'PUBLICAR EL CORTE B';
      if(report.decision!==expected)errors.push(width+' '+caseName+' '+state+' resultado errado');
     }
    }
   }
  }
  console.log('CASES_V42_VISUAL_CHECKS',rows.length);
  console.log('CASES_V42_REPORT',JSON.stringify(rows));
  console.log('CASES_V42_ERRORS',JSON.stringify(errors));
  assert.equal(rows.length,16);
  assert.deepEqual(errors,[]);
  console.log('CASES_V42_VISUAL_SUCCESS');
 }finally{await browser.close();server.kill('SIGTERM');}
})().catch(err=>{server.kill('SIGTERM');console.error('CASES_V42_FATAL',err.stack||err);process.exitCode=1});
