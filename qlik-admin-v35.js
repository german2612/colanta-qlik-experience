(function dashboardV36(){
 "use strict";
 const isAdmin=()=>window.ColantaCurrentUser?.role==="admin";
 const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const icon=(name)=>{const p={
  chart:'<path d="M3 3v18h18M7 16v-4m5 4V7m5 9v-6"/>',
  pulse:'<path d="M2 12h5l3-7 4 14 3-7h5"/>',
  close:'<path d="M5 5l14 14M19 5 5 19"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  refresh:'<path d="M20 11a8 8 0 0 0-14-5L4 8m0-5v5h5M4 13a8 8 0 0 0 14 5l2-2m-5 0h5v5"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 3"/>'
 };return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p[name]||p.chart}</svg>`;};
 const st={loading:false,loaded:false,query:"",sort:"name",members:[],error:"",lastUpdated:0,dialogOpen:false,selected:"",timer:null,signature:""};
 const modules=["Arquitectura","Modelo asociativo","Scripts de carga","Rendimiento","Estándares","Visualización"];
 const evaluated=u=>u.modules.filter(x=>x.attempts>0).length;
 const answering=u=>{
  const active=u.modules.map((m,i)=>({i,answered:Number(m.answered||0),last:m.progressAt?new Date(m.progressAt).getTime():0}))
   .filter(m=>m.answered>0).sort((a,b)=>b.last-a.last);
  return active[0]||null;
 };
 const visible=()=>isAdmin()&&Boolean(document.querySelector("#qs-frame > .qs-admin-report"));
 function available(){
  const q=st.query.trim().toLocaleLowerCase("es");
  const results=st.members.filter(u=>(u.displayName+" "+u.username).toLocaleLowerCase("es").includes(q));
  if(st.sort==="progress")results.sort((a,b)=>evaluated(b)-evaluated(a)||a.displayName.localeCompare(b.displayName,"es"));
  else if(st.sort==="grade"){
   const avg=u=>{const items=u.modules.filter(x=>x.attempts);return items.length?items.reduce((s,x)=>s+x.bestScore,0)/items.length:-1};
   results.sort((a,b)=>avg(b)-avg(a)||a.displayName.localeCompare(b.displayName,"es"));
  }else results.sort((a,b)=>a.displayName.localeCompare(b.displayName,"es"));
  return results;
 }
 function markup(){
  const members=st.members,shown=available();
  const total=members.reduce((sum,u)=>sum+evaluated(u),0);
  const scores=members.flatMap(u=>u.modules.filter(m=>m.attempts).map(m=>m.bestScore));
  const average=scores.length?Math.round(scores.reduce((a,b)=>a+b,0)/scores.length)+"/100":"—";
  const active=members.filter(u=>answering(u)&&u.modules.some(x=>Number(x.answered||0)>0&&!x.attempts)).length;
  const stats=[["Participantes",members.length,"people"],["En evaluación",active,"live"],["Módulos evaluados",total+"/"+(members.length*6),"done"],["Nota media",average,"grade"]];
  return `<div class="qs-admin-report qa36-report" role="region" aria-label="Seguimiento de participantes en vivo">
    <header class="qa36-head">
     <div><span class="qa36-overline">${icon("chart")} ADMINISTRACIÓN · SEGUIMIENTO</span><h1>El avance, en una sola mirada.</h1><p>Selecciona una persona para consultar sus seis módulos y calificaciones.</p></div>
     <div class="qa36-head-right"><span class="qa36-live"><i aria-hidden="true"></i> ACTUALIZACIÓN AUTOMÁTICA · 5 S</span><small data-qa36-updated>Actualizado ${esc(new Date(st.lastUpdated).toLocaleTimeString("es-CO",{hour:"2-digit",minute:"2-digit",second:"2-digit"}))}</small></div>
    </header>
    <section class="qa35-stats qa36-stats" aria-label="Indicadores">${stats.map(([label,val,key])=>`<div class="qa35-stat qa36-stat qa35-stat-${key}"><small>${label}</small><strong>${esc(val)}</strong></div>`).join("")}</section>
    <section class="qa36-layout" aria-label="Los 30 participantes">
     <div class="qa36-toolbar"><div><strong>Participantes</strong><small>${shown.length} de ${members.length} visibles · clic para ver el detalle</small></div>
      <div class="qa36-controls"><label class="qa36-search" aria-label="Buscar participante">${icon("search")}<input type="search" data-qa36-search value="${esc(st.query)}" placeholder="Buscar por nombre" aria-label="Buscar por nombre o usuario" autocomplete="off"/></label><select data-qa36-sort aria-label="Ordenar"><option value="name" ${st.sort==="name"?"selected":""}>Nombre</option><option value="progress" ${st.sort==="progress"?"selected":""}>Mayor avance</option><option value="grade" ${st.sort==="grade"?"selected":""}>Mejor nota</option></select></div>
     </div>
     <div class="qa36-grid" style="--qa36-count:${shown.length}">${shown.length?shown.map((u,i)=>{
      const steps=evaluated(u),partial=answering(u),inProgress=Boolean(partial&&u.modules[partial.i]&&!u.modules[partial.i].attempts&&partial.answered>0);
      const sub=inProgress?"M"+(partial.i+1)+" · "+partial.answered+"/10 respondidas":steps===6?"Recorrido evaluado":steps?"Continuar recorrido":"Sin evaluaciones";
      const bars=u.modules.map((m,j)=>{
       const pct=m.attempts?100:Number(m.answered||0)*10;
       return `<i class="${m.attempts?"is-evaluated":pct>0?"is-answering":""}" style="--qa36-fill:${Math.max(0,Math.min(100,pct))}%" title="Módulo ${j+1}: ${m.attempts?"evaluado":pct?m.answered+"/10 respondidas":"pendiente"}"></i>`;
      }).join("");
      return `<button type="button" class="qa36-card ${inProgress?"is-responding":""}" data-qa36-action="detail" data-qa36-user="${esc(u.username)}" title="Ver calificaciones y avance de ${esc(u.displayName||u.username)}" style="--qa36-order:${i}">
        <span class="qa36-card-top"><span class="qa36-avatar">${esc((u.displayName||u.username).trim().slice(0,1).toUpperCase())}</span><span class="qa36-name"><strong>${esc(u.displayName||u.username)}</strong><small>${esc(u.username)}</small></span><b class="qa36-count">${steps}/6</b></span>
        <span class="qa36-six-bars" aria-hidden="true">${bars}</span>
        <span class="qa36-card-status">${inProgress?'<span class="qa36-dot" aria-hidden="true"></span>':""}${esc(sub)}</span>
       </button>`;
     }).join(""):'<div class="qa36-no-results">No hay participantes con ese filtro.</div>'}</div>
    </section>
   </div>`;
 }
 function memberModal(){
  const u=st.members.find(x=>x.username===st.selected);if(!u)return "";
  const stages=["Observar","Comprender","Verificar"];
  const visit=u.lastVisit?`Módulo ${Number(u.lastVisit.moduleId)+1} · ${stages[Number(u.lastVisit.step)]||"Recorrido"}`:"Sin actividad registrada";
  const assessed=evaluated(u), attempts=u.modules.reduce((total,m)=>total+(m.attempts||0),0);
  const scores=u.modules.filter(m=>m.attempts).map(m=>m.bestScore);
  const average=scores.length?Math.round(scores.reduce((a,b)=>a+b,0)/scores.length)+"/100":"—";
  return `<div class="qa36-dialog" role="dialog" aria-modal="true" aria-labelledby="qa36-modal-title" tabindex="-1">
   <header class="qa36-dialog-head"><div><span class="qa36-overline">RESULTADOS DEL PARTICIPANTE</span><h2 id="qa36-modal-title">${esc(u.displayName||u.username)}</h2><p>${esc(u.username)}</p></div><button type="button" class="qa36-close" data-qa36-action="close" aria-label="Cerrar detalle">${icon("close")}</button></header>
   <div class="qa36-dialog-metrics"><div><small>MÓDULOS EVALUADOS</small><strong>${assessed}/6</strong></div><div><small>NOTA MEDIA</small><strong>${average}</strong></div><div><small>INTENTOS REGISTRADOS</small><strong>${attempts}</strong></div><div><small>ÚLTIMA ETAPA VISTA</small><strong class="qa36-visit" title="${esc(visit)}">${esc(visit)}</strong></div></div>
   <div class="qa36-modal-table"><div class="qa36-modal-columns"><span>MÓDULO</span><span>RESPUESTAS</span><span>INTENTOS</span><span>MEJOR NOTA</span></div>
   ${u.modules.map((m,i)=>{
    const answers=Math.max(0,Math.min(10,Number(m.answered||0)));
    const submission=m.attempts>0;
    const answerLabel=submission?"Evaluación enviada":answers?`${answers} de 10 respondidas`:"Sin responder";
    return `<div class="qa36-modal-row"><div class="qa36-modal-module"><span>${String(i+1).padStart(2,"0")}</span><strong>${modules[i]}</strong></div><div class="qa36-modal-answers"><span>${answerLabel}</span><i aria-hidden="true"><b style="width:${submission?100:answers*10}%"></b></i></div><span class="qa36-modal-attempts">${Number(m.attempts||0)}</span><strong class="qa36-modal-score ${submission?(m.passed?"is-approved":"is-unapproved"):"is-pending"}">${submission?m.bestScore+"/100":"—"}</strong></div>`;
   }).join("")}</div>
   <footer class="qa36-dialog-foot"><span>${icon("pulse")} Se actualiza automáticamente cada 5 segundos.</span><span>El avance registra las preguntas contestadas y las evaluaciones enviadas; no altera las notas.</span></footer>
  </div>`;
 }
 function renderModal(){
  const node=document.getElementById("qa36-overlay");
  if(!node||!st.dialogOpen)return;
  const priorFocus=document.activeElement?.closest?.("#qa36-overlay")?document.activeElement?.dataset?.qa36Action:null;
  node.innerHTML=memberModal();
  if(priorFocus){node.querySelector(`[data-qa36-action="${priorFocus}"]`)?.focus({preventScroll:true})}
 }
 function modalOpen(user){
  if(!isAdmin()||!visible())return;
  st.selected=user;st.dialogOpen=true;
  const node=document.createElement("div");node.id="qa36-overlay";node.className="qa36-overlay";
  node.innerHTML=memberModal();
  document.body.appendChild(node);
  const app=document.querySelector(".qs-app");if(app)app.inert=true;
  node.querySelector(".qa36-close")?.focus({preventScroll:true});
 }
 function modalClose(){
  const node=document.getElementById("qa36-overlay");
  const user=st.selected;
  node?.remove();st.dialogOpen=false;
  const app=document.querySelector(".qs-app");if(app)app.inert=false;
  document.querySelector(`.qa36-card[data-qa36-user="${CSS.escape(user)}"]`)?.focus({preventScroll:true});
 }
 function render(){
  const frame=document.getElementById("qs-frame");if(!frame||!visible())return;
  if(st.error&&!st.loaded){frame.innerHTML=`<div class="qs-admin-report qa35-loading"><h2>El seguimiento no está disponible</h2><p>${esc(st.error)}</p><button type="button" data-qa36-action="retry" class="qa36-retry">Reintentar conexión</button></div>`;return;}
  if(!st.loaded){frame.innerHTML='<div class="qs-admin-report qa35-loading" aria-busy="true"><div class="qa35-loader"></div><h2>Consultando participantes</h2></div>';return;}
  const focus=document.activeElement,wasSearch=focus?.matches?.("[data-qa36-search]"),selection=wasSearch?focus.selectionStart:null;
  const focusedUser=focus?.closest?.(".qa36-card")?.dataset?.qa36User;
  frame.innerHTML=markup();
  if(wasSearch){const el=frame.querySelector("[data-qa36-search]");el?.focus({preventScroll:true});try{el?.setSelectionRange(selection,selection)}catch(e){}}
  else if(focusedUser)frame.querySelectorAll(".qa36-card").forEach(x=>{if(x.dataset.qa36User===focusedUser)x.focus({preventScroll:true})});
  renderModal();
 }
 async function refresh(){
  if(!isAdmin()||st.loading||!visible())return;
  st.loading=true;
  try{
   const res=await fetch("/api/admin/overview",{credentials:"same-origin",cache:"no-store"});
   if(!res.ok)throw Error(res.status===401?"La sesión terminó":res.status===403?"Acceso restringido":"No fue posible obtener resultados");
   const data=await res.json();
   if(!Array.isArray(data.participants))throw Error("Respuesta del servidor incompleta");
   const sig=JSON.stringify(data.participants);
   const changed=sig!==st.signature;
   st.members=data.participants;st.signature=sig;st.loaded=true;st.error="";
   st.lastUpdated=Date.now();
   if(changed)render();
   else {const time=document.querySelector("[data-qa36-updated]");if(time)time.textContent="Actualizado "+new Date(st.lastUpdated).toLocaleTimeString("es-CO",{hour:"2-digit",minute:"2-digit",second:"2-digit"});}
   const live=document.querySelector(".qa36-live");
   if(live&&live.classList.contains("is-offline")){live.classList.remove("is-offline");live.innerHTML='<i aria-hidden="true"></i> ACTUALIZACIÓN AUTOMÁTICA · 5 S';}
  }catch(e){st.error=String(e.message||"Conexión interrumpida");if(!st.loaded)render();
   const l=document.querySelector(".qa36-live");if(l){l.textContent="SIN CONEXIÓN · REINTENTANDO";l.classList.add("is-offline")}}
  finally{st.loading=false;}
 }
 function stop(){
  if(st.timer!==null){clearInterval(st.timer);st.timer=null;}
  if(st.dialogOpen)modalClose();
 }
 function show(){
  if(!isAdmin())return;
  const frame=document.getElementById("qs-frame");if(!frame)return;
  if(!frame.querySelector(":scope > .qs-admin-report"))frame.innerHTML='<div class="qs-admin-report qa35-loading" aria-busy="true"><div class="qa35-loader"></div><h2>Preparando seguimiento</h2></div>';
  render();
  if(st.timer===null)st.timer=setInterval(()=>{if(!visible()){stop();return;}if(!document.hidden)void refresh()},5000);
  if(!st.loaded&&!st.loading)void refresh();
 }
 document.addEventListener("click",e=>{
  if(e.target.id==="qa36-overlay"){modalClose();return;}
  const btn=e.target.closest?.("[data-qa36-action]");
  if(!btn||!isAdmin())return;
  const a=btn.dataset.qa36Action;
  if(a==="detail"){modalOpen(btn.dataset.qa36User);return;}
  if(a==="close"){modalClose();return;}
  if(a==="retry"){void refresh();return;}
 });
 document.addEventListener("input",e=>{
  if(!visible()||!e.target?.matches?.("[data-qa36-search]"))return;
  st.query=e.target.value;render();
 });
 document.addEventListener("change",e=>{
  if(!visible()||!e.target?.matches?.("[data-qa36-sort]"))return;
  st.sort=e.target.value;render();
 });
 document.addEventListener("keydown",e=>{
  const overlay=document.getElementById("qa36-overlay");if(!overlay)return;
  if(e.key==="Escape"){e.preventDefault();modalClose();return;}
  if(e.key!=="Tab")return;
  const els=Array.from(overlay.querySelectorAll("button:not([disabled])"));
  if(!els.length)return;
  if(!overlay.contains(document.activeElement)){e.preventDefault();els[0].focus();return;}
  if(e.shiftKey&&document.activeElement===els[0]){e.preventDefault();els[els.length-1].focus();}
  else if(!e.shiftKey&&document.activeElement===els[els.length-1]){e.preventDefault();els[0].focus();}
 },true);
 document.addEventListener("visibilitychange",()=>{if(!document.hidden&&visible())void refresh()});
 window.ColantaAdminDashboard={show,pause:stop,refresh};
})();
