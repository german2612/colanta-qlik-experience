'use strict';
const {spawn}=require('node:child_process');
const {chromium}=require('playwright');
const path=require('node:path');
const assert=require('node:assert/strict');
const base='http://127.0.0.1:4878/';
const names=['Arquitectura','Modelo asociativo','Scripts de carga','Rendimiento','Estándares','Visualización'];
const summary=names.map((name,moduleId)=>({moduleId,attempts:0,bestScore:null,passed:false,name}));
const catalog={version:'v14',modules:names.map((title,i)=>({title,questions:Array.from({length:10},(_,j)=>({id:'qa_'+i+'_'+j,topic:'Prueba visual',stem:'¿Cuál alternativa responde mejor a la situación indicada?',options:['Alternativa A','Alternativa B','Alternativa C','Alternativa D']}))}))};
const viewports=[[1920,1080],[1440,900],[1366,768],[1024,768],[768,1024],[390,844],[360,800]];
const issues=[],examples=[];
const server=spawn('python3',['-m','http.server','4878','--bind','127.0.0.1'],{cwd:path.join(__dirname,'..'),stdio:'ignore'});
async function checkServer(){
 for(let i=0;i<35;i++){
  try{const r=await fetch(base);if(r.ok)return}catch(_){}
  await new Promise(resolve=>setTimeout(resolve,180));
 }
 throw Error('Servidor local estático no disponible');
}
(async()=>{
 await checkServer();
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  page.on('pageerror',e=>issues.push('JavaScript: '+e.message));
  await page.route('**/api/**',route=>{
   const url=new URL(route.request().url());
   let content={};
   if(url.pathname==='/api/auth/me'&&route.request().method()==='GET')
    content={authenticated:true,user:{username:'qa_layout_40',display_name:'Diseño QA',role:'admin'}};
   else if(url.pathname==='/api/auth/me'&&route.request().method()==='POST')content={available:false};
   else if(url.pathname==='/api/assessments')content=url.searchParams.get('catalog')==='1'?catalog:{summary,attempts:[]};
   return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(content)});
  });
  await page.goto(base,{waitUntil:'domcontentloaded',timeout:45000});
  await page.locator('#qs-modules .qs-nav').first().waitFor({state:'attached',timeout:65000});
  for(const [width,height] of viewports){
   await page.setViewportSize({width,height});
   for(let unit=0;unit<6;unit++){
    await page.evaluate(unit=>document.querySelectorAll('#qs-modules .qs-nav')[unit].click(),unit);
    for(let stage=0;stage<3;stage++){
     const info=await page.evaluate(({width,unit,stage})=>{
      const frame=document.getElementById('qs-frame'),scroll=frame?.querySelector('.qs-scroll.qs-lesson');
      const title=scroll?.querySelector(':scope>.qs-lesson-title'),h1=title?.querySelector('h1');
      if(!frame||!scroll||!title||!h1)return null;
      const f=frame.getBoundingClientRect(),t=title.getBoundingClientRect(),h=h1.getBoundingClientRect();
      const css=getComputedStyle(title),scrollCss=getComputedStyle(scroll);
      return {
       width,unit,stage,title:h1.textContent.trim(),
       left:Math.round(t.left-f.left),right:Math.round(f.right-t.right),
       insideLeft:Math.round(h.left-t.left),insideRight:Math.round(t.right-h.right),
       paddingLeft:Number.parseFloat(css.paddingLeft),
       paddingRight:Number.parseFloat(css.paddingRight),
       scrollPaddingLeft:Number.parseFloat(scrollCss.paddingLeft),
       pageOverflow:document.documentElement.scrollWidth-innerWidth,
       clipped:h.left<t.left-1||h.right>t.right+1,
       titleOverflow:title.scrollWidth>title.clientWidth+4&&css.overflowX!=='hidden'
      };
     },{width,unit,stage});
     if(!info){issues.push(width+' módulo '+unit+' etapa '+stage+' sin encabezado');continue}
     if(info.left<10||info.right<10||info.paddingLeft<12||info.paddingRight<12||info.clipped||info.titleOverflow||info.pageOverflow>5)
      issues.push(JSON.stringify(info));
     if((width===1440&&stage===0)||(unit===5&&stage===0))examples.push(info);
     if(stage<2)await page.evaluate(()=>document.querySelector('[data-a="forward"]')?.click());
    }
   }
  }
  console.log('HEADER_AUDIT_TOTAL',7*6*3);
  console.log('HEADER_AUDIT_EXAMPLES',JSON.stringify(examples.slice(0,20)));
  console.log('HEADER_AUDIT_ERRORS',JSON.stringify(issues.slice(0,25)));
  assert.equal(issues.length,0,'Errores de márgenes o desbordamientos: '+issues.slice(0,8).join('\n'));
  console.log('ALL_6_MODULES_3_STAGES_7_VIEWPORTS_OK');
  await page.close();
 }finally{await browser.close();server.kill('SIGTERM');}
})().catch(err=>{server.kill('SIGTERM');console.error('FATAL_HEADER_AUDIT',err.stack||err);process.exitCode=1});
