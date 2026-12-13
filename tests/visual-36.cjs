'use strict';
const { chromium }=require('playwright'),fs=require('node:fs'),path=require('node:path');
// Auditoría de solo lectura: identidad administrativa simulada para recorrer los 36 fundamentos.
// En producción los participantes mantienen el desbloqueo secuencial.
const site='https://colanta-qlik-experience-k1eq.vercel.app/';
const out=path.join(__dirname,'..','test-results','editorial-v28');
fs.mkdirSync(out,{recursive:true});
const names=["Arquitectura","Modelo asociativo","Scripts de carga","Rendimiento","Estándares","Visualización"];
const summary=names.map((name,moduleId)=>({moduleId,attempts:0,bestScore:null,passed:false,name}));
const catalog={version:"v14",modules:names.map((title,i)=>({title,questions:Array.from({length:10},(_,j)=>({id:'qa_'+i+'_'+j,topic:'Verificación visual',stem:'Elige la alternativa que responde mejor a la pregunta técnica.',options:['Alternativa A','Alternativa B','Alternativa C','Alternativa D']}))}))};
const errors=[],rows=[];
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
 page.on('pageerror',err=>errors.push('Error JavaScript: '+err.message));
 page.on('console',msg=>{if(msg.type()==='error'&&msg.text().includes('Uncaught'))errors.push('Consola: '+msg.text());});
 await page.route('**/api/**',route=>{
  const req=route.request(),url=new URL(req.url());
  if(req.method()!=='GET')return route.fulfill({status:403,contentType:'application/json',body:'{"error":"Prueba solo lectura"}'});
  let result;
  if(url.pathname==='/api/auth/me')result={authenticated:true,user:{username:'qa_ui_readonly',display_name:'Revisión visual',role:'admin'}};
  else if(url.pathname==='/api/assessments')result=url.searchParams.get('catalog')==='1'?catalog:{summary};
  else result={error:'Ruta no utilizada en la prueba'};
  return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(result)});
 });
 try{
  await page.goto(site,{waitUntil:'domcontentloaded',timeout:60000});
  await page.locator('#qs-modules .qs-nav').first().waitFor({state:'visible',timeout:90000});
  const captures=new Set(['2.4','3.1','6.1','6.4','6.6']);
  for(let module=0;module<6;module++){
   await page.locator('#qs-modules .qs-nav').nth(module).click();
   if(module===5){
     const heading=await page.evaluate(()=>{
       const frame=document.querySelector('.qs-frame');
       const el=document.querySelector('.qs-observa-ventas .qs-lesson-title');
       if(!frame||!el)return null;
       const a=frame.getBoundingClientRect(),b=el.getBoundingClientRect(),css=getComputedStyle(el);
       return {left:Math.round(b.left-a.left),right:Math.round(a.right-b.right),
         inner:Math.round(parseFloat(css.paddingLeft)),label:el.querySelector('h1')?.textContent||''};
     });
     if(!heading||heading.left<20||heading.right<14||heading.inner<15)
       errors.push('Módulo 06: encabezado pegado o cortado '+JSON.stringify(heading));
     else console.log('MODULO_06_HEADER_SPACING_OK '+JSON.stringify(heading));
   }
   await page.locator('[data-a="forward"]').first().click();
   await page.locator('.qs-fundamentals-nav').waitFor({state:'visible'});
   for(let concept=0;concept<6;concept++){
    const id=(module+1)+'.'+(concept+1);
    await page.locator('.qs-fundamental-button').nth(concept).click();
    const target=page.locator('.qs-understand-card--example');
    await target.waitFor({state:'attached'});
    const modeCompare=target.locator('[data-a="techMode"][data-v="compare"]');
    if(await modeCompare.count())await modeCompare.first().click();
    const picks=target.locator('button[data-a="visualPick"]');
    if(await picks.count()){
     const choice=(id==='6.1'?1:(id==='3.1'?0:Math.min(1,(await picks.count())-1)));
     await picks.nth(choice).click();
    }
    const report=await page.evaluate(({module,concept,id})=>{
     const lesson=document.querySelector('.qs-concept-lesson h2');
     const example=document.querySelector('.qs-understand-card--example');
     const lab=example?.querySelector('.qs-technical-workbench');
     const svg=example?.querySelector('.q24-plot');
     const polyline=svg?.querySelector('polyline.q24-svg-sales');
     const bbox=lab?.getBoundingClientRect(),ew=example?.getBoundingClientRect();
     const plotPoints=polyline?.getAttribute('points')?.trim().split(/\s+/).map(x=>Number(x.split(',')[1]));
     const firstBtn=lab?.querySelector('button');
     const getSize=el=>el?Number.parseFloat(getComputedStyle(el).fontSize):null;
     return {id,title:lesson?.textContent?.trim(),lab:lab?.className||null,
       headingFont:getSize(example?.querySelector('h3')),buttonFont:getSize(firstBtn),
       width:bbox?.width,height:bbox?.height,containerWidth:ew?.width,
       duplicateExplainers:example?.querySelectorAll('.q24-explainer,.q26-explainer,.q22-teaching').length||0,
       clippedHorizontally:bbox&&ew?bbox.width>ew.width+4:false,
       chartPointY:plotPoints,hasQvsCompact:!!example?.querySelector('.q28-qvs-overview'),
       visibleCopy:example?.querySelectorAll('[data-q26-copy]').length||0,
       sourceExampleText:(example?.textContent||'').length,
       nativeQlikFallback:!!example?.textContent?.includes('requiere una sesión de participante vinculada a Qlik')
     };
    },{module,concept,id});
    rows.push(report);
    if(!report.title||!report.lab)errors.push(id+' No se encuentra título o laboratorio');
    if(report.duplicateExplainers)errors.push(id+' Explicaciones redundantes del laboratorio');
    if(report.buttonFont!==null&&report.buttonFont<12.5)errors.push(id+' Botón demasiado pequeño: '+report.buttonFont+' px');
    if(report.clippedHorizontally)errors.push(id+' El laboratorio sale del contenedor');
    if(report.chartPointY&&report.chartPointY.some(y=>!Number.isFinite(y)||y<0||y>248))errors.push(id+' Gráfico fuera del área SVG: '+report.chartPointY);
    if(id==='3.1'&&!report.hasQvsCompact)errors.push(id+' Falta cabecera QVS compacta');

    if(id==='6.6'){
      const centerButtons=target.locator('.q28-filter-block').nth(0).locator('button[data-a="visualPick"]');
      const monthButtons=target.locator('.q28-filter-block').nth(1).locator('button[data-a="visualPick"]');
      if(await centerButtons.count()!==4||await monthButtons.count()!==3){
        errors.push('6.6 filtros incorrectos: cuatro centros y tres meses esperados');
      }else{
        await centerButtons.nth(3).click(); // Costa, conservar mes seleccionado
        await monthButtons.nth(2).click();  // Diciembre, conservar Costa
        const selected=await target.evaluate(root=>({
          active:Array.from(root.querySelectorAll('.q28-filter-options .is-current')).map(x=>x.textContent.trim()),
          raw:root.textContent,
          code:Array.from(root.querySelectorAll('.q27-code-view [data-q26-copy]')).map(x=>decodeURIComponent(x.dataset.q26Copy||''))
        }));
        if(selected.active.join(' / ')!=='Costa / Diciembre')errors.push('6.6 perdió selección de Centro/Mes: '+selected.active.join('/'));
        if(!selected.code.some(x=>x.includes("Centro={'Costa'}")&&x.includes('MesNum={12}')&&x.includes('VentaNeta')))
          errors.push('6.6 expresión actual no reproduce Costa/diciembre');
        if(!selected.code.some(x=>x.includes("Centro={'Costa'}")&&x.includes('MesNum={11}')&&x.includes('VentaNeta')))
          errors.push('6.6 expresión del mes anterior incorrecta');
        if(!selected.code.some(x=>x.includes("Centro={'Costa'}")&&x.includes('MesNum={12}')&&x.includes('Presupuesto')))
          errors.push('6.6 expresión del presupuesto incorrecta');
        console.log('TEMPORAL_FILTERS_OK '+JSON.stringify({active:selected.active,codes:selected.code.length}));
        await target.screenshot({path:path.join(out,'fundamento-6-6-filtros.png'),timeout:30000});
      }
    }

    // El módulo 6.1 ahora usa objetos nativos Qlik. Sin token de sesión,
    // la maqueta de solo lectura debe mostrar la explicación de autenticación.
    if(id==='6.1'&&!report.chartPointY?.length&&!report.nativeQlikFallback)
      errors.push(id+' Falta gráfico o mensaje sobre la sesión Qlik nativa');
    if(id==='6.1'){
      // Two user-reported states: risk mode, center shares and monthly shares.
      await target.locator('[data-a="techMode"][data-v="risk"]').click();
      for(const scenario of [0,1]){
        await target.locator('button[data-a="visualPick"]').nth(scenario).click();
        const layout=await target.evaluate(root=>{
          const panel=root.querySelector('.q24-panel');
          const area=root.querySelector('.q24-pie-area');
          const circle=area?.querySelector('.q24-pie');
          const legend=area?.querySelector('.q24-pie-key');
          if(!panel||!area||!circle||!legend)return null;
          const p=panel.getBoundingClientRect(),a=area.getBoundingClientRect(),c=circle.getBoundingClientRect(),k=legend.getBoundingClientRect();
          const swatches=Array.from(legend.querySelectorAll('.q24-pie-key-row i')).map(el=>(el.getAttribute('style')||'').replace(/^background:/,'').trim());
          const gradient=circle.getAttribute('style')||'';
          const values=Array.from(legend.querySelectorAll('.q24-pie-key-row strong')).map(el=>el.textContent.trim());
          return {areaWidth:Math.round(a.width),pieWidth:Math.round(c.width),legendRows:swatches.length,
            centered:Math.abs((a.left+a.right)/2-(p.left+p.right)/2)<14,
            legendInside:k.left>=a.left-2&&k.right<=a.right+2,
            swatchesMatch:swatches.every(color=>gradient.includes(color)),
            distinctColors:new Set(swatches).size,values};
        });
        if(report.nativeQlikFallback){
          const explanation=await target.textContent();
          if(!explanation?.includes('requiere una sesión de participante vinculada a Qlik'))
            errors.push('6.1 Falta advertencia de conexión a Qlik para el gráfico nativo');
          else console.log('NATIVE_Qlik_FALLBACK_OK '+JSON.stringify({scenario,authenticated:false}));
        }else{
          if(!layout||!layout.centered||!layout.legendInside||!layout.swatchesMatch||
             layout.areaWidth>722||layout.legendRows!==(scenario===0?4:6)||layout.distinctColors!==layout.legendRows)
            errors.push('6.1 Circular '+scenario+' desajustado: '+JSON.stringify(layout));
          console.log('PIE_LAYOUT_OK '+JSON.stringify({scenario,...layout}));
        }
        await target.screenshot({path:path.join(out,'fundamento-6-1-circular-'+scenario+'.png'),timeout:30000});
      }
      await target.locator('[data-a="techMode"][data-v="compare"]').click();
      await target.locator('button[data-a="visualPick"]').nth(1).click();
    }
    if(captures.has(id)){
     await target.screenshot({path:path.join(out,'fundamento-'+id.replace('.','-')+'.png'),timeout:30000});
    }
    console.log('FOUNDATION_OK '+JSON.stringify(report));
   }
  }
  await page.setViewportSize({width:390,height:844});
  await page.locator('#qs-modules .qs-nav').nth(5).click();
  await page.locator('[data-a="forward"]').first().click();
  await page.locator('.qs-fundamental-button').nth(0).click();
  await page.locator('.qs-understand-card--example').screenshot({path:path.join(out,'visualizacion-mobile-390.png'),timeout:30000});
  const mobile=await page.evaluate(()=>({w:innerWidth,outerScrollWidth:document.documentElement.scrollWidth,frameWidth:document.querySelector('.qs-frame')?.clientWidth}));
  console.log('MOBILE_CHECK '+JSON.stringify(mobile));
  if(mobile.outerScrollWidth>mobile.w+5)errors.push('Mobile: horizontal page overflow');
 }finally{await browser.close();}
 console.log('TOTAL_FOUNDATIONS '+rows.length+'/36');
 if(errors.length){console.error('FOUNDATION_ISSUES '+JSON.stringify(errors));process.exitCode=1;}
 else console.log('FOUNDATIONS_VISUAL_MOCK_SUCCESS');
})().catch(e=>{console.error('FATAL '+e.stack);process.exitCode=1;});
