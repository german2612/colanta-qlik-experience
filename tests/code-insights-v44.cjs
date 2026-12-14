'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const site=process.env.SITE_URL||'http://127.0.0.1:4876/';
const out=path.join(__dirname,'..','test-results','code-insights-v44');
fs.mkdirSync(out,{recursive:true});
const names=['Arquitectura','Modelo asociativo','Scripts de carga','Rendimiento','Estándares','Visualización'];
const summary=names.map((name,moduleId)=>({moduleId,attempts:0,bestScore:null,passed:false,name}));
const catalog={version:'v14',modules:names.map((title,i)=>({title,questions:Array.from({length:10},(_,j)=>({id:'qa_'+i+'_'+j,topic:'Prueba UI',stem:'Pregunta técnica',options:['A','B','C','D']}))}))};
const cases=[{module:0,concept:2,label:'qvd-optimizado'},{module:0,concept:4,label:'incrementalidad'},{module:2,concept:4,label:'claves-y-conversiones'}];
const widths=[[1440,900],[1024,768],[768,1024],[390,844]];
const errors=[],results=[];
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
 page.on('pageerror',e=>errors.push('JS: '+e.message));
 await page.route('**/api/**',route=>{
   const req=route.request(),url=new URL(req.url());
   if(req.method()!=='GET')return route.fulfill({status:403,contentType:'application/json',body:'{"error":"solo lectura"}'});
   const body=url.pathname==='/api/auth/me'?
     {authenticated:true,user:{username:'qa_v44',display_name:'Auditoría visual',role:'admin'}}:
     url.pathname==='/api/assessments'?
      (url.searchParams.get('catalog')==='1'?catalog:{summary,attempts:[]}):{};
   return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(body)});
 });
 try{
  await page.goto(site,{waitUntil:'domcontentloaded',timeout:60000});
  await page.locator('#qs-modules .qs-nav').first().waitFor({state:'attached',timeout:90000});
  for(const [width,height] of widths){
   await page.setViewportSize({width,height});
   for(const c of cases){
    await page.evaluate(([unit,concept])=>{
     const nav=document.querySelectorAll('#qs-modules .qs-nav')[unit];
     if(!nav)throw Error('No se encontró menú de módulo '+unit);
     nav.click();
     const next=document.querySelector('[data-a="forward"]');
     if(!next)throw Error('No se encontró avance hacia Comprender');
     next.click();
     const button=document.querySelectorAll('.qs-fundamental-button')[concept];
     if(!button)throw Error('Falta fundamento '+concept);
     button.click();
    },[c.module,c.concept]);
    const lab=page.locator('.qs-understand-card--example .qs-technical-workbench');
    await lab.locator('.q44-insight-section').waitFor({state:'attached',timeout:18000});
    const report=await lab.evaluate((root,inputs)=>{
      const code=root.querySelector('.q44-code-compare'),section=root.querySelector('.q44-insight-section');
      const cards=[...root.querySelectorAll('.q44-insight-card')],cols=[...root.querySelectorAll('.q44-code-column')];
      const r=el=>{const a=el.getBoundingClientRect();return {l:a.left,t:a.top,r:a.right,b:a.bottom,w:a.width,h:a.height}};
      const cardBounds=cards.map(r),codeBounds=r(code),sectionBounds=r(section),rootBounds=r(root);
      return {
       inputs,columns:cols.length,cards:cards.length,
       codeBounds,sectionBounds,rootBounds,cardBounds,
       title:section.querySelector('.q44-insight-heading h4')?.textContent?.trim(),
       labels:cards.map(el=>el.querySelector('h5')?.textContent?.trim()),
       copy:cards.map(el=>el.querySelector('.q44-insight-message')?.textContent?.trim()||''),
       fontSizes:cards.map(el=>Number.parseFloat(getComputedStyle(el.querySelector('.q44-insight-message')).fontSize)),
       horizontalOverflows:[code,section,...cards].map(el=>el.scrollWidth-el.clientWidth),
       oldOverlay:root.querySelectorAll('.q43-tech-explanation').length,
       editorCount:root.querySelectorAll('.qs-code-scroll').length,
       codeLineCounts:cols.map(col=>col.querySelectorAll('.qs-code-line').length),
       codePlainTexts:cols.map(col=>col.querySelector('.qs-code-lines')?.textContent||''),
       cardBackgrounds:cards.map(el=>getComputedStyle(el).backgroundImage)
      };
    },{...c,width,height});
    results.push(report);
    const id=width+'px '+c.label;
    if(report.columns!==2||report.cards!==2||report.editorCount!==2||report.oldOverlay)
      errors.push(id+' estructura incorrecta');
    if(report.codeBounds.b>report.sectionBounds.t+4)
      errors.push(id+' tarjetas superponen el código');
    if(report.sectionBounds.l<report.rootBounds.l-3||report.sectionBounds.r>report.rootBounds.r+3)
      errors.push(id+' sección fuera del editor');
    if(report.cardBounds.some(a=>a.l<report.sectionBounds.l-3||a.r>report.sectionBounds.r+3))
      errors.push(id+' tarjeta desbordada');
    if(report.horizontalOverflows.some(n=>n>4)||report.fontSizes.some(x=>x<12))
      errors.push(id+' texto desbordado o pequeño');
    if(report.copy.some(x=>x.length<20)||report.labels.join(' / ')!=='Qué está fallando / Qué mejora y por qué')
      errors.push(id+' falta explicación pedagógica');
    if(c.label==='incrementalidad'){
      if(report.codeLineCounts.join('/')!=='10/13')
        errors.push(id+' la incremental no es suficientemente breve: '+report.codeLineCounts);
      if(!report.codePlainTexts[0].includes('FV-104')||
         !report.codePlainTexts[1].includes('WHERE NOT Exists(FacturaID)'))
        errors.push(id+' falta contexto o eliminación de versión antigua');
      if(!report.copy[0].includes('415.000')||!report.copy[1].includes('295.000'))
        errors.push(id+' faltan cifras para explicar antes/después');
    }
    if(width>=1024&&Math.abs(report.cardBounds[0].t-report.cardBounds[1].t)>5)
      errors.push(id+' las tarjetas no están alineadas');
    if(width<=768&&report.cardBounds[1].t<=report.cardBounds[0].t)
      errors.push(id+' orden vertical incorrecto en pantalla pequeña');
    await lab.screenshot({path:path.join(out,'v44-'+c.label+'-'+width+'.png'),timeout:30000});
    console.log('CODE_INSIGHT_V44_OK',JSON.stringify({width,case:c.label,copy:report.copy.map(x=>x.slice(0,70)),overflows:report.horizontalOverflows}));
   }
  }
  assert.equal(results.length,12);
  assert.deepEqual(errors,[]);
  console.log('CODE_INSIGHT_V44_TOTAL',results.length);
  console.log('CODE_INSIGHT_V44_SUCCESS');
 }finally{await browser.close();}
})().catch(e=>{console.error('CODE_INSIGHT_V44_FAILURE',e.stack||e);process.exitCode=1;});
