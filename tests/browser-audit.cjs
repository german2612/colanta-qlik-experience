'use strict';
const { chromium } = require('playwright');
const { mkdirSync } = require('node:fs');
const { strict: assert } = require('node:assert');
const path=require('node:path');
const base='https://colanta-qlik-experience.vercel.app/';
const out=path.join(__dirname,'..','test-results','ux-v27');
mkdirSync(out,{recursive:true});
const sizes=[[1920,1080],[1366,768],[1440,900],[1024,768],[768,1024],[390,844],[360,800]];
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const all=[],errors=[];
 try{
  for(const [width,height] of sizes){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',deviceScaleFactor:1});
   page.on('pageerror',e=>errors.push(width+'x'+height+': JavaScript '+e.message));
   let url;
   try{
    await page.goto(base,{waitUntil:'domcontentloaded',timeout:45000});
    await page.locator('#ce-login-form').waitFor({state:'visible',timeout:35000});
    await page.waitForTimeout(400);
    url=page.url();
    const data=await page.evaluate(()=>{
     const rect=selector=>{const el=document.querySelector(selector);if(!el)return null;const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom};};
     const brand=document.querySelector('.ce-brand-title strong');
     const form=document.querySelector('#ce-login-form');
     return {viewport:[innerWidth,innerHeight],scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,
      pageWidth:document.body.scrollWidth,brandSize:brand?getComputedStyle(brand).fontSize:null,
      logo:rect('.ce-brand-colanta'),partner:rect('.ce-hero-powered img'),form:rect('#ce-login-form'),email:rect('#ce-username'),password:rect('#ce-password'),submit:rect('#ce-login-submit'),
      loginVisible:!!form,loginTitle:document.title};
    });
    all.push({url,viewport:width+'x'+height,...data});
    await page.screenshot({path:path.join(out,'login-'+width+'x'+height+'.png'),fullPage:true});
    if(data.scrollWidth>width+4)errors.push(width+'x'+height+': desbordamiento horizontal '+data.scrollWidth);
    for(const key of ['email','password','submit'])if(!data[key]||data[key].w<100)errors.push(width+'x'+height+': campo inalcanzable '+key);
    if(width>=700&&width<=900&&data.password&&data.password.w<220)errors.push(width+'x'+height+': campo contraseña demasiado estrecho '+data.password.w);
    if(width>=1024&&height>=768&&data.form&&data.form.bottom>height+5)errors.push(width+'x'+height+': formulario bajo el pliegue '+data.form.bottom);
    if(width>=1024&&height>=768&&data.partner&&data.partner.bottom>height+5)errors.push(width+'x'+height+': Powered by recortado '+data.partner.bottom);
    if(!url.includes('-k1eq.vercel.app'))errors.push(width+'x'+height+': dominio operativo no esperado '+url);
    console.log('VIEWPORT_AUDIT '+JSON.stringify(all[all.length-1]));
   }catch(e){errors.push(width+'x'+height+': '+e.message);}
   await page.close();
  }
 }finally{await browser.close();}
 console.log('AUDIT_COUNT '+all.length+' / '+sizes.length);
 if(errors.length){console.error('ISSUES '+JSON.stringify(errors));process.exitCode=1;}
 else console.log('PUBLIC_LOGIN_VISUAL_SMOKE_SUCCESS');
})().catch(e=>{console.error(e);process.exitCode=1;});
