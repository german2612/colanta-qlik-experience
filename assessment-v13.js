/* Qlik Studio · Colanta / Evaluación integral v14 (10 preguntas por módulo)
   Catálogo público sin claves: /api/assessments?catalog=1.
   La validación y puntuación final siempre son responsabilidad del servidor. */
(function(){
 "use strict";
 const titles=["Arquitectura","Modelo asociativo","Scripts de carga","Rendimiento","Estándares","Visualización"];
 const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 let catalog=null, loading=false, loadError="", sending=false, error="";
 let summary=titles.map((_,moduleId)=>({moduleId,attempts:0,bestScore:null,passed:false}));
 const drafts=titles.map(()=>({}));
 const latest=titles.map(()=>null);
 let initialized=false;
 const lastProgressSent=titles.map(()=>-1);
 function sendAnsweredProgress(i){
   if(window.ColantaCurrentUser?.role!=="participant")return;
   const count=answered(i);
   if(lastProgressSent[i]===count)return;
   lastProgressSent[i]=count;
   try{
     void fetch("/api/progress",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({type:"quiz_progress",moduleId:i,answered:count})})
       .then(response=>{if(!response.ok)lastProgressSent[i]=-1})
       .catch(()=>{lastProgressSent[i]=-1});
   }catch(err){lastProgressSent[i]=-1}
 }
 function storageKey(){
   return "colanta-exam-v14-reinicio-20261212-"+String(window.ColantaCurrentUser?.username||"participante").toUpperCase().replace(/[^A-Z0-9_.-]/g,"");
 }
 function save(){try{localStorage.setItem(storageKey(),JSON.stringify(drafts));}catch(e){}}
 function restore(){
   try{const saved=JSON.parse(localStorage.getItem(storageKey())||"null");
     if(Array.isArray(saved)&&saved.length===6)saved.forEach((x,i)=>{if(x&&typeof x==="object"&&!Array.isArray(x))drafts[i]={...x};});
   }catch(e){}
 }
 const changedQuestionIds=[
  ["m1q02","m1q03","m1q09","m1q10"],
  ["m2q02","m2q03","m2q04","m2q07","m2q08"],
  ["m3q03","m3q04","m3q05","m3q06","m3q08"],
  ["m4q03","m4q04","m4q06","m4q07","m4q09"],
  ["m5q03","m5q05","m5q07"],
  ["m6q02","m6q03","m6q07","m6q08","m6q09"]
 ];
 function migrateDraftsAfterAudit(){
  // No altera intentos ni calificaciones del servidor. Solo retira respuestas
  // locales no enviadas cuya opción ya no corresponde a la pregunta revisada.
  const username=String(window.ColantaCurrentUser?.username||"participante").toUpperCase().replace(/[^A-Z0-9_.-]/g,"");
  const migrationKey="colanta-draft-v37-migrated-"+username;
  try{
   if(localStorage.getItem(migrationKey)==="1")return;
   const oldAnswers={};
   changedQuestionIds.forEach((ids,i)=>ids.forEach(id=>{
    if(Object.prototype.hasOwnProperty.call(drafts[i],id)){
     (oldAnswers[i]||(oldAnswers[i]={}))[id]=drafts[i][id];
     delete drafts[i][id];
    }
   }));
   if(Object.keys(oldAnswers).length){
    localStorage.setItem("colanta-draft-v37-archive-"+username,JSON.stringify(oldAnswers));
    save();
   }
   localStorage.setItem(migrationKey,"1");
  }catch(e){/* La ausencia de almacenamiento local no debe bloquear el examen. */}
 }
 function refresh(){if(typeof window.COLANTA_RENDER==="function")window.COLANTA_RENDER();}
 async function loadCatalog(){
   if(loading)return;
   loading=true;loadError="";refresh();
   try{
     const response=await fetch("/api/assessments?catalog=1",{credentials:"same-origin",cache:"no-store"});
     const payload=await response.json();
     if(!response.ok)throw Error(payload.error||"No se pudo cargar el banco de preguntas");
     if(payload.version!=="v14"||!Array.isArray(payload.modules)||payload.modules.length!==6||payload.modules.some(x=>!Array.isArray(x.questions)||x.questions.length!==10))throw Error("La evaluación del servidor está incompleta");
     catalog=payload.modules;
   }catch(e){loadError=String(e.message||"Error de conexión");}
   finally{loading=false;refresh();}
 }
 function setup(data){
   if(Array.isArray(data?.summary)&&data.summary.length===6)summary=data.summary;
   if(Array.isArray(data?.attempts)){
     const restored=new Set();
     for(const entry of data.attempts){
       const id=Number(entry.module_id);
       if(!Number.isInteger(id)||id<0||id>5||restored.has(id))continue;
       if(!Array.isArray(entry.criteria)||entry.criteria.length!==10||!entry.criteria.every(m=>m?.kind==="quiz-v14"))continue;
       latest[id]={attempt:Number(entry.attempt_no),score:Number(entry.score),passed:Boolean(entry.passed),metrics:entry.criteria};
       restored.add(id);
     }
   }
   if(!initialized){initialized=true;try{const active=storageKey(),user=active.split('colanta-exam-v14-reinicio-20261212-')[1];for(let i=localStorage.length-1;i>=0;i--){const old=localStorage.key(i);if(old&&old.startsWith('colanta-exam-')&&old.endsWith('-'+user)&&old!==active)localStorage.removeItem(old);}}catch(e){}restore();migrateDraftsAfterAudit();loadCatalog();}
   else refresh();
 }
 function isPassed(i){return Boolean(summary[Number(i)]?.passed);}
 function saved(){return summary;}
 function questions(i){return catalog?.[i]?.questions||[];}
 function answered(i){return questions(i).filter(q=>Number.isInteger(drafts[i][q.id])&&drafts[i][q.id]>=0&&drafts[i][q.id]<4).length;}
 function resultBlock(i){
   const last=latest[i];if(!last)return "";
   const qs=questions(i);
   const details=(last.metrics||[]).map((metric,j)=>{
     const question=qs[j];if(!question)return "";
     const selected=question.options[metric.choice]||"Sin respuesta";
     const correct=question.options[metric.correctOption]||"—";
     return '<article class="q13-feedback-item '+(metric.passed?'is-ok':'is-bad')+'"><div class="q13-feedback-mark">'+(metric.passed?'✓':'!')+'</div><div><strong>Pregunta '+(j+1)+' · '+esc(question.topic)+'</strong><p>Tu respuesta: '+esc(selected)+'</p>'+
       (!metric.passed?'<p class="q13-correct">Criterio recomendado: '+esc(correct)+'</p>':'')+
       '<small>'+esc(metric.explanation||"")+'</small></div><b>'+metric.earned+'/10</b></article>';
   }).join("");
   return '<section class="q13-result" role="status"><div class="q13-result-head"><div><span>EVALUACIÓN REGISTRADA · INTENTO '+esc(last.attempt)+'</span><h3>'+(last.passed?'Evaluación aprobada':'Oportunidades de mejora')+'</h3><p>'+(last.passed?'Puedes continuar al siguiente módulo.':'Puedes continuar al siguiente módulo aunque no hayas aprobado. Revisa las respuestas incorrectas y sus explicaciones.')+'</p></div><div class="q13-grade"><strong>'+last.score+'</strong><span>/100 puntos</span></div></div><div class="q13-feedback-list">'+details+'</div></section>';
 }
 function render(i){
   i=Math.max(0,Math.min(5,Number(i)||0));
   if(!catalog)return '<section class="q13"><div class="q13-loading"><span>EVALUACIÓN INTEGRAL · '+esc(titles[i])+'</span><h2>'+(loading?'Preparando las 10 preguntas…':'No fue posible abrir la evaluación')+'</h2><p>'+esc(loadError||"Estamos consultando el banco de preguntas del módulo.")+'</p>'+(loadError?'<button type="button" data-q13-retry>Reintentar conexión</button>':'')+'</div></section>';
   const module=catalog[i],qs=questions(i),count=answered(i),best=summary[i]?.bestScore;
   sendAnsweredProgress(i);
   return '<section class="q13" aria-label="Evaluación integral del módulo">'+
    '<header class="q13-head"><div><span>VERIFICAR · EXAMEN INTEGRAL · MÓDULO '+String(i+1).padStart(2,"0")+'/06</span><h2>'+esc(module.title)+'</h2><p>Demuestra tu criterio técnico con 10 preguntas sobre el módulo: escenarios de negocio, análisis de Qlik Script y decisiones de implementación. Las respuestas se califican y cada intento queda registrado.</p></div><div class="q13-best"><small>MEJOR RESULTADO</small><strong>'+(best===null||best===undefined?'—':best+'/100')+'</strong><small>'+Number(summary[i]?.attempts||0)+' intentos del examen nuevo</small></div></header>'+
    '<div class="q13-overview"><div class="q13-overview-title"><span><b class="q13-count">'+count+'</b> de 10 respondidas</span><strong>Aprobación desde 80/100</strong></div><div class="q13-progress"><i style="width:'+(count*10)+'%"></i></div><p>Las respuestas se explican después de enviar el intento. Puedes avanzar al siguiente módulo con la evaluación presentada, aunque tu nota sea inferior a 80.</p></div>'+
    '<div class="q13-questions">'+qs.map((q,j)=>{
      const selected=drafts[i][q.id];
      const codeLabel=q.id==="m1q05"?"REGLA DE NEGOCIO":q.id==="m6q04"?"EXPRESIÓN QLIK":q.code?.trim().startsWith("//")?"CONTEXTO DEL EJERCICIO":"FRAGMENTO / QLIK SCRIPT";
      const opts=q.options.map((option,k)=>'<label class="q13-answer '+(selected===k?'is-selected':'')+'"><input type="radio" name="q13-'+i+'-'+q.id+'" value="'+k+'" data-q13-module="'+i+'" data-q13-question="'+esc(q.id)+'" '+(selected===k?'checked':'')+' '+(sending?'disabled':'')+'/><span class="q13-letter">'+String.fromCharCode(65+k)+'</span><span class="q13-option-text">'+esc(option)+'</span></label>').join("");
      return '<article class="q13-question" data-q13-card="'+esc(q.id)+'"><div class="q13-question-top"><span>PREGUNTA '+String(j+1).padStart(2,'0')+' / 10</span><strong>'+esc(q.topic)+'</strong></div><h3>'+esc(q.stem)+'</h3>'+(q.code?'<div class="q13-code-head"><span>'+codeLabel+'</span><small>Analiza antes de responder</small></div><pre class="q13-code"><code>'+esc(window.QLIK_CODE_STYLE?.format(q.code).code||q.code)+'</code></pre>':'')+'<fieldset class="q13-options"><legend>Selecciona una respuesta</legend>'+opts+'</fieldset></article>';
    }).join("")+'</div>'+
    '<div class="q13-submit-row"><div><b>Listo para comprobar el módulo</b><p>Tu intento será calificado y guardado en tu perfil. Se requieren 10 respuestas.</p></div><button type="button" class="q13-submit" data-q13-submit="'+i+'" '+(count!==10||sending?'disabled':'')+'>'+(sending?'Evaluando y guardando…':'Calificar y guardar · 10 preguntas')+'</button></div>'+
    (error?'<p class="q13-error" role="alert">'+esc(error)+'</p>':'')+
    resultBlock(i)+'</section>';
 }
 // Keep the lesson's internal scroll position when native radio focus moves.
 // On certain browsers, an off-screen focus target can scroll the outer document.
 let pointerAnswerScroll=null;
 document.addEventListener("pointerdown",event=>{
   const label=event.target.closest?.(".q13-answer");
   const pane=label?.closest(".qs-scroll");
   pointerAnswerScroll=pane?{pane,top:pane.scrollTop}:null;
 },{passive:true});
 document.addEventListener("change",event=>{
   const input=event.target.closest?.("[data-q13-question]");if(!input)return;
   const i=Number(input.dataset.q13Module),key=input.dataset.q13Question,selected=Number(input.value);
   const q=questions(i).find(x=>x.id===key);
   if(!q||!Number.isInteger(selected)||selected<0||selected>=q.options.length)return;
   drafts[i][key]=selected;latest[i]=null;error="";save();
   const card=input.closest(".q13-question");
   card?.querySelectorAll(".q13-answer").forEach(label=>label.classList.toggle("is-selected",label.contains(input)));
   const root=input.closest(".q13");if(!root)return;
   const count=answered(i);
   sendAnsweredProgress(i);
   const num=root.querySelector(".q13-count");if(num)num.textContent=count;
   const bar=root.querySelector(".q13-progress i");if(bar)bar.style.width=(count*10)+"%";
   const submit=root.querySelector("[data-q13-submit]");if(submit)submit.disabled=count!==10;
   root.querySelector(".q13-result")?.remove();
   const snapshot=pointerAnswerScroll;
   pointerAnswerScroll=null;
   if(snapshot){
     const restore=()=>{
       if(snapshot.pane.isConnected&&Math.abs(snapshot.pane.scrollTop-snapshot.top)>1){
         snapshot.pane.scrollTop=snapshot.top;
       }
       // The app has a dedicated scroll pane; the top-level document must not drift.
       const page=document.scrollingElement;
       if(page&&page.scrollTop!==0)page.scrollTop=0;
     };
     restore();
     window.requestAnimationFrame?.(restore);
   }
 });
 document.addEventListener("click",async event=>{
   if(event.target.closest?.("[data-q13-retry]")){await loadCatalog();return;}
   const button=event.target.closest?.("[data-q13-submit]");
   if(!button||sending)return;
   const i=Number(button.dataset.q13Submit);
   if(!Number.isInteger(i)||i<0||i>5||answered(i)!==10)return;
   sending=true;error="";refresh();
   try{
     const payload={moduleId:i,answers:{version:"v14",responses:drafts[i]}};
     const response=await fetch("/api/assessments",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
     const result=await response.json().catch(()=>({error:"La respuesta del servidor no es válida"}));
     if(!response.ok)throw Error(result.error||"No se pudo registrar el intento");
     latest[i]=result;
     const item=summary[i]||{moduleId:i,attempts:0,bestScore:null,passed:false};
     item.attempts=Number(item.attempts||0)+1;
     item.bestScore=Math.max(item.bestScore??0,result.score);
     item.passed=Boolean(item.passed||result.passed);
     summary[i]=item;
   }catch(e){error=String(e.message||"No se pudo guardar la evaluación");}
   finally{sending=false;refresh();}
 });
 window.ColantaEvaluation={render,isPassed,setup,saved};
})();
