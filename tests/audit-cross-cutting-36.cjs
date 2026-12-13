'use strict';
// Auditoría adicional UX/UI con sesión de solo lectura, sin mutaciones del backend.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
// Identidad administradora simulada únicamente en este test; no concede acceso real.
const out=path.join(__dirname,'..','test-results','cross-audit-36');
fs.mkdirSync(out,{recursive:true});
// Auditoría de solo lectura: identidad administrativa simulada para recorrer los 36 fundamentos.
// En producción los participantes mantienen el desbloqueo secuencial.
const site='https://colanta-qlik-experience-k1eq.vercel.app/';
const names=['Arquitectura','Modelo asociativo','Scripts de carga','Rendimiento','Estándares','Visualización'];
const scores=names.map((name,moduleId)=>({moduleId,attempts:0,bestScore:null,passed:false,name}));
const catalog={version:'v14',modules:names.map((title,i)=>({title,questions:Array.from({length:10},(_,j)=>({id:'p'+i+'_'+j,topic:'Auditoría de interfaz',stem:'Selecciona una respuesta.',options:['A','B','C','D']}))}))};
const viewports=[{width:1920,height:1080},{width:1440,height:900},{width:1366,height:768},{width:1024,height:768},{width:768,height:1024},{width:390,height:844},{width:360,height:800}];
const all=[],errors=[],alerts=[];
const selector=".qs-understand-card--example";
async function routeMock(page){
 await page.route('**/api/**',route=>{
  const req=route.request(),url=new URL(req.url());
  if(req.method()!=='GET')return route.fulfill({status:405,contentType:'application/json',body:'{"error":"Prueba de solo lectura"}'});
  const payload=url.pathname==='/api/auth/me'?{authenticated:true,user:{username:'audit_readonly',display_name:'Auditoría',role:'admin'}}:
   url.pathname==='/api/assessments'?(url.searchParams.get('catalog')==='1'?catalog:{summary:scores}):{error:'Not used'};
  return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(payload)});
 });
}
async function main(){
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
 for(const viewport of viewports){
  const page=await browser.newPage({viewport,reducedMotion:'reduce'});
  const size=viewport.width+'x'+viewport.height;
  page.on('pageerror',e=>errors.push('JavaScript '+size+': '+e.message));
  await routeMock(page);
  await page.goto(site,{waitUntil:'domcontentloaded',timeout:60000});
  await page.locator('#qs-modules .qs-nav').first().waitFor({state:'visible',timeout:35000});
  const viewportRows=[];
  for(let module=0;module<6;module++){
    await page.locator('#qs-modules .qs-nav').nth(module).click();
    await page.locator('[data-a="forward"]').first().click();
    await page.locator('.qs-fundamentals-nav').waitFor({state:'attached'});
    for(let concept=0;concept<6;concept++){
      const id=(module+1)+'.'+(concept+1);
      await page.locator('.qs-fundamental-button').nth(concept).click();
      await page.locator(selector).waitFor({state:'attached'});
      const data=await page.evaluate(({id,size})=>{
       const a=document.querySelector('.qs-understand-card--example'),lesson=document.querySelector('.qs-concept-lesson'),lab=a?.querySelector('.qs-technical-workbench');
       const sc=document.querySelector('.qs-scroll'),r=a?.getBoundingClientRect(),lr=lab?.getBoundingClientRect();
       const buttons=[...(lab?.querySelectorAll('button')||[])].filter(x=>{const b=x.getBoundingClientRect();return b.width>1&&b.height>1});
       const tinyButtons=buttons.filter(x=>Number.parseFloat(getComputedStyle(x).fontSize)<12.5).map(x=>(x.textContent||'').trim().slice(0,60));
       const shortButtons=buttons.filter(x=>x.getBoundingClientRect().height<32).map(x=>(x.textContent||'').trim().slice(0,60));
       const clippedText=[...(lab?.querySelectorAll('h3,h4,p,strong,span,button')||[])].filter(el=>{
        if(el.scrollWidth<=el.clientWidth+8||el.clientWidth===0)return false;
        const css=getComputedStyle(el);
        return css.overflowX==='hidden'&&css.textOverflow!=='ellipsis'&&css.whiteSpace!=='nowrap';
       }).slice(0,10).map(x=>(x.textContent||'').trim().slice(0,50));
       const panel=lab?.querySelector('.q24-panels,.q26-pair');
       const content=a?.textContent||'';
       const box=e=>{const z=e?.getBoundingClientRect();return z?{w:Math.round(z.width),h:Math.round(z.height),right:Math.round(z.right)}:null};
       const codeArray=[...(lab?.querySelectorAll('.q26-code pre,.qs-code-scroll,.q24-code')||[])];
       const accessibleImages=[...(lab?.querySelectorAll('svg[role="img"]')||[])].filter(x=>!x.getAttribute('aria-label')&&!x.querySelector('title')).length;
       return {id,size,title:lesson?.querySelector('h2')?.textContent||'',lab:lab?.className||'',container:box(a),workbench:box(lab),panel:box(panel),
         pageOverflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),
         internalOverflow:sc?Math.max(0,sc.scrollWidth-sc.clientWidth):0,
         labOverflow:r&&lr?Math.max(0,lr.right-r.right):0,
         tinyButtons,shortButtons,clippedText,
         exampleLength:content.length,componentHeight:Math.round(lr?.height||0),
         codeCount:codeArray.length,imagesWithoutName:accessibleImages,
         interactiveButtons:buttons.length,
         sourcesCount:document.querySelectorAll('.qs-topic-doc-card').length};
      },{id,size});
      viewportRows.push(data);
      if(data.pageOverflow>4||data.labOverflow>4)errors.push(id+' '+size+' horizontal overflow (page '+data.pageOverflow+', lab '+data.labOverflow+')');
      if(data.tinyButtons.length)alerts.push({id,size,issue:'Texto de botón menor a 12.5px',detail:data.tinyButtons});
      if(data.shortButtons.length&&viewport.width===390)alerts.push({id,size,issue:'Controles menores a 32px en móvil',detail:data.shortButtons.slice(0,8)});
      if(data.componentHeight>1500)alerts.push({id,size,issue:'Laboratorio alto',detail:data.componentHeight});
      if(data.clippedText.length)alerts.push({id,size,issue:'Texto oculto sin solución visible',detail:data.clippedText});
      if(data.imagesWithoutName)alerts.push({id,size,issue:'SVG sin nombre accesible',detail:data.imagesWithoutName});
      const mostChanged=['3.1','3.2','3.3','3.4','3.6','4.5','5.5','6.1','6.2','6.4','6.5','6.6'];
      const screenshot=(viewport.width===1366&&mostChanged.includes(id))?'portatil':
        (viewport.width===390&&['2.4','3.1','3.4','3.6','4.5','6.1','6.4','6.5','6.6'].includes(id))?'movil':
        (viewport.width===768&&['3.2','3.3','5.5','6.4'].includes(id))?'tableta':
        (viewport.width===1920&&['6.1','6.6'].includes(id))?'proyector':null;
      if(screenshot)await page.locator(selector).screenshot({
        path:path.join(out,id.replace('.','-')+'-'+screenshot+'.png'),timeout:30000
      });
    }
  }
  const report={viewport:size,cases:viewportRows.length,overflowCases:viewportRows.filter(x=>x.pageOverflow>4||x.labOverflow>4).map(x=>x.id),
   tallCases:viewportRows.filter(x=>x.componentHeight>1500).map(x=>({id:x.id,height:x.componentHeight})),
   tinyButtonCases:viewportRows.filter(x=>x.tinyButtons.length).map(x=>x.id),
   shortButtonCases:viewportRows.filter(x=>x.shortButtons.length).map(x=>x.id),
   noNameSvg:viewportRows.filter(x=>x.imagesWithoutName).map(x=>x.id),
   maxLabHeight:Math.max(...viewportRows.map(x=>x.componentHeight))};
  console.log('VIEWPORT_SUMMARY '+JSON.stringify(report));
  all.push(...viewportRows);
  await page.close();
 }
 }finally{await browser.close();}
 const summary={cases:all.length,byViewport:viewports.map(x=>x.width+'x'+x.height),errors,alerts:alerts.slice(0,85)};
 fs.writeFileSync(path.join(out,'audit-data.json'),JSON.stringify({summary,all},null,2));
 console.log('AUDIT_TOTAL '+all.length);
 console.log('AUDIT_ERRORS '+JSON.stringify(errors));
 console.log('AUDIT_ALERTS '+JSON.stringify(alerts.slice(0,65)));
 if(errors.length)process.exitCode=1;
 else console.log('CROSS_CUTTING_AUDIT_COMPLETED');
}
main().catch(e=>{console.error('AUDIT_FATAL '+e.stack);process.exitCode=1});
