'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {chromium}=require('playwright');
const site=process.env.SITE_URL||'http://127.0.0.1:4896/';
const out=path.join(__dirname,'..','test-results','model-language-v46');
fs.mkdirSync(out,{recursive:true});
const names=['Arquitectura','Modelo asociativo','Scripts de carga','Rendimiento','Estándares','Visualización'];
const summary=names.map((name,moduleId)=>({moduleId,attempts:0,bestScore:null,passed:false,name}));
const catalog={version:'v14',modules:names.map((title,i)=>({title,questions:Array.from({length:10},(_,j)=>({id:'v46_'+i+'_'+j,topic:'Validación',stem:'Pregunta técnica',options:['A','B','C','D']}))}))};
const widths=[[1440,900],[1024,768],[768,1024],[390,844]];
const expected=['q46-diagram-link','q46-diagram-direct','q46-diagram-single'];
const errors=[],reports=[];
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
 page.on('pageerror',e=>errors.push('JS '+e.message));
 await page.route('**/api/**',route=>{
  const req=route.request(),url=new URL(req.url());
  if(req.method()!=='GET')return route.fulfill({status:403,contentType:'application/json',body:'{"error":"solo lectura"}'});
  const data=url.pathname==='/api/auth/me'?
    {authenticated:true,user:{username:'qa_model_v46',display_name:'Validación',role:'admin'}}:
    url.pathname==='/api/assessments'?
     (url.searchParams.get('catalog')==='1'?catalog:{summary,attempts:[]}):{};
  return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(data)});
 });
 try{
  await page.goto(site,{waitUntil:'domcontentloaded',timeout:60000});
  await page.locator('#qs-modules .qs-nav').first().waitFor({state:'attached',timeout:70000});
  for(const [width,height] of widths){
   await page.setViewportSize({width,height});
   await page.evaluate(()=>{
    document.querySelectorAll('#qs-modules .qs-nav')[1].click();
    document.querySelector('[data-a="forward"]').click();
   });
   await page.locator('.qs-fundamental-button').first().waitFor({state:'attached',timeout:15000});
   // Verificar el ejemplo de meta y el espaciado de la instrucción genérica.
   await page.evaluate(()=>document.querySelectorAll('.qs-fundamental-button')[2].click());
   const first=page.locator('.qs-understand-card--example');
   await first.locator('.q43-specific-guide').waitFor({state:'attached',timeout:15000});
   const meta=await first.evaluate(root=>{
    const guide=root.querySelector('.q43-specific-guide'),gs=getComputedStyle(guide),r=guide.getBoundingClientRect();
    const visible=root.innerText;
    const texts=[...root.querySelectorAll('.q21-metric small')].map(el=>el.textContent.trim());
    return {leftPad:parseFloat(gs.paddingLeft),rightPad:parseFloat(gs.paddingRight),
      leftMargin:parseFloat(gs.marginLeft),rightMargin:parseFloat(gs.marginRight),
      textLeft:r.left,width:r.width,scrollX:root.scrollWidth-root.clientWidth,
      texts,stillHasGrano:visible.includes('Grano de metas'),stillHasClave:visible.includes('Clave del grano')};
   });
   if(meta.leftPad<18||meta.rightPad<18||meta.leftMargin<12||meta.scrollX>4||meta.stillHasGrano||meta.stillHasClave||!meta.texts.includes('La meta se define por'))
    errors.push(width+'px Meta e instrucciones: '+JSON.stringify(meta));
   await first.screenshot({path:path.join(out,'meta-'+width+'.png'),timeout:30000});
   // Modelamiento entre hechos: tres escenarios realmente diferentes.
   await page.evaluate(()=>document.querySelectorAll('.qs-fundamental-button')[3].click());
   const lab=page.locator('.qs-understand-card--example .q26-lab');
   await lab.locator('.q43-simple-guide').waitFor({state:'attached',timeout:15000});
   // La app recuerda el último escenario elegido: volver al primero por la UI
   // antes de repetir la auditoría con otro tamaño de pantalla.
   for(let attempt=0;attempt<3;attempt++){
    const label=await lab.locator('.q43-guide-eyebrow').textContent();
    if(label?.includes('· 1 DE 3'))break;
    await lab.locator('.q43-guide-next').click();
   }
   await lab.locator('.q46-diagram-link').waitFor({state:'attached',timeout:15000});
   for(let n=0;n<3;n++){
    if(n>0)await lab.locator('.q43-guide-next').click();
    const report=await lab.evaluate((root,{width,n})=>{
      const g=root.querySelector('.q43-simple-guide'),d=root.querySelector('.q46-model-diagram:not(.q46-diagram-synthetic)');
      const diagrams=[...root.querySelectorAll('.q46-model-diagram')].map(x=>({cls:x.className,nodes:x.querySelectorAll('.q46-model-node').length,overflow:x.scrollWidth-x.clientWidth}));
      const buttons=root.querySelectorAll('.q43-guide-next'),r=root.getBoundingClientRect();
      const solution=root.querySelector('.q26-panel.is-good');
      const db=d.getBoundingClientRect(),sr=solution.getBoundingClientRect();
      const nodes=[...d.querySelectorAll('.q46-model-node')].map(el=>{const x=el.getBoundingClientRect();return {left:x.left,right:x.right,top:x.top,bottom:x.bottom}});
      return {width,n,guide:g?.innerText||'',diagram:d?.className,nodes:nodes.length,
       diagrams,buttons:buttons.length,scrollX:root.scrollWidth-root.clientWidth,
       solutionRight:sr.right,rootRight:r.right,
       nodeOverflow:nodes.some(x=>x.left<db.left-3||x.right>db.right+3),
       buttonsTitle:[...buttons].map(x=>x.textContent.trim()),
       solutionText:solution?.innerText||''};
    },{width,n});
    reports.push({...report,solutionText:report.solutionText.slice(0,180)});
    if(!report.diagram.includes(expected[n])||report.nodes!==[3,2,1][n]||report.buttons!==1||report.scrollX>4||report.nodeOverflow)
      errors.push('Estructura '+width+' '+n+': '+JSON.stringify(report).slice(0,640));
    if(report.solutionRight>report.rootRight+4)
      errors.push('Columna fuera de margen: '+width+' '+n);
    if(n===1&&/LinkTable:/.test(report.solutionText))
      errors.push('Llave directa contiene LinkTable');
    if(n===2&&!report.solutionText.includes('Una sola tabla'))
      errors.push('No se ve un único hecho');
    await lab.screenshot({path:path.join(out,'modelo-'+n+'-'+width+'.png'),timeout:30000});
   }
   console.log('MODEL_LANGUAGE_V46_WIDTH_OK',JSON.stringify({width,metaPad:meta.leftPad,modelScenarios:3}));
  }
  assert.equal(reports.length,12);
  assert.deepEqual(errors,[]);
  console.log('MODEL_LANGUAGE_V46_TOTAL',reports.length);
  console.log('MODEL_LANGUAGE_V46_SUCCESS');
 }finally{await browser.close();}
})().catch(e=>{console.error('MODEL_LANGUAGE_V46_FAILURE',e.stack||e);process.exitCode=1;});
