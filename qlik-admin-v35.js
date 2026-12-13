(function adminComponent(){
 "use strict";
 const isAdmin=()=>window.ColantaCurrentUser?.role==="admin";
 const st={loading:false,loaded:false,error:"",members:[],selected:"",query:"",sort:"name",page:0,mobileDetail:false,updatedAt:null};
 const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const icon=(name)=>{const paths={
  chart:'<path d="M3 3v18h18M7 16v-4m5 4V7m5 9v-6"/>',
  refresh:'<path d="M20 11a8 8 0 0 0-14-5L4 8m0-5v5h5M4 13a8 8 0 0 0 14 5l2-2m-5 0h5v5"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  left:'<path d="M19 12H5m6 6-6-6 6-6"/>',
  right:'<path d="M5 12h14m-6-6 6 6-6 6"/>'
 };return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||paths.chart}</svg>`};
 const rowsPerPage=()=>window.innerHeight<745?6:window.innerWidth<1050?7:9;
 const evaluated=u=>u.modules.filter(m=>m.attempts>0).length;
 const gradedAverage=u=>{const ms=u.modules.filter(m=>m.attempts>0);return ms.length?ms.reduce((sum,m)=>sum+m.bestScore,0)/ms.length:-1};
 function filteredMembers(){
  const q=st.query.trim().toLocaleLowerCase("es");
  const users=st.members.filter(u=>(u.displayName+" "+u.username).toLocaleLowerCase("es").includes(q));
  if(st.sort==="progress")users.sort((a,b)=>evaluated(b)-evaluated(a)||a.displayName.localeCompare(b.displayName,"es"));
  else if(st.sort==="grade")users.sort((a,b)=>gradedAverage(b)-gradedAverage(a)||a.displayName.localeCompare(b.displayName,"es"));
  else users.sort((a,b)=>a.displayName.localeCompare(b.displayName,"es"));
  return users;
 }
 function markup(){
  const people=st.members,filtered=filteredMembers(),size=rowsPerPage(),pages=Math.max(1,Math.ceil(filtered.length/size));
  st.page=Math.max(0,Math.min(pages-1,st.page));
  const shown=filtered.slice(st.page*size,(st.page+1)*size);
  if(!filtered.some(x=>x.username===st.selected))st.selected=filtered[0]?.username||"";
  const selected=filtered.find(x=>x.username===st.selected)||null;
  const total=people.reduce((n,u)=>n+evaluated(u),0);
  const scores=people.flatMap(u=>u.modules.filter(m=>m.attempts>0).map(m=>m.bestScore));
  const avg=scores.length?Math.round(scores.reduce((a,b)=>a+b,0)/scores.length)+"/100":"—";
  const stats=[["Participantes",people.length,"users"],["Han ingresado",people.filter(u=>u.lastLoginAt).length,"login"],["Módulos evaluados",total+"/"+(people.length*6),"graded"],["Nota media",avg,"average"]];
  const stage=["Observar","Comprender","Verificar"];
  const visit=selected?.lastVisit;
  const visitLabel=visit?"Última actividad: módulo "+(Number(visit.moduleId)+1)+" · "+(stage[Number(visit.step)]||"Recorrido"):"Aún no hay actividad registrada en el recorrido";
  const memberScore=selected&&gradedAverage(selected)>=0?Math.round(gradedAverage(selected))+"/100":"—";
  const moduleNames=["Arquitectura","Modelo asociativo","Scripts de carga","Rendimiento","Estándares","Visualización"];
  return `<div class="qs-admin-report${st.mobileDetail?" is-mobile-detail":""}" role="region" aria-label="Seguimiento exclusivo del administrador">
   <header class="qa35-head"><div class="qa35-heading"><span class="qa35-eyebrow">${icon("chart")} ESPACIO DE ADMINISTRACIÓN</span><h1>Seguimiento de participantes</h1><p>Calificaciones, evaluaciones presentadas y última actividad del curso.</p></div>
    <div class="qa35-head-actions"><span class="qa35-stamp">${st.updatedAt?"Actualizado "+esc(new Date(st.updatedAt).toLocaleTimeString("es-CO",{hour:"2-digit",minute:"2-digit"})):"Seguimiento de la capacitación"}</span><button type="button" data-qa35-click="refresh" class="qa35-refresh" ${st.loading?"disabled":""}>${icon("refresh")} Actualizar</button></div></header>
   <section class="qa35-stats" aria-label="Resumen general">${stats.map(([label,value,key])=>`<div class="qa35-stat qa35-stat-${key}"><small>${label}</small><strong>${esc(value)}</strong></div>`).join("")}</section>
   <section class="qa35-main" aria-label="Detalle por persona">
    <div class="qa35-list">
     <div class="qa35-list-tools"><label class="qa35-search-label" for="qa35-search">${icon("search")}<input type="search" id="qa35-search" data-qa35-search autocomplete="off" placeholder="Buscar participante" aria-label="Buscar participante" value="${esc(st.query)}"/></label><select data-qa35-sort aria-label="Ordenar participantes"><option value="name" ${st.sort==="name"?"selected":""}>Nombre</option><option value="progress" ${st.sort==="progress"?"selected":""}>Mayor avance</option><option value="grade" ${st.sort==="grade"?"selected":""}>Mejor nota</option></select></div>
     <div class="qa35-list-title"><span>PARTICIPANTES</span><span>${filtered.length} de ${people.length}</span></div>
     <div class="qa35-people" style="--qa35-rows:${size}">${shown.length?shown.map(u=>{
       const count=evaluated(u),active=u.username===st.selected;
       return `<button type="button" class="qa35-person ${active?"is-active":""}" data-qa35-click="select" data-qa35-user="${esc(u.username)}" aria-pressed="${active}"><span class="qa35-avatar">${esc((u.displayName||u.username).slice(0,1).toUpperCase())}</span><span class="qa35-person-name"><b>${esc(u.displayName||u.username)}</b><small>${esc(u.username)}</small></span><span class="qa35-person-progress"><b>${count}/6</b><i style="--qa35-progress:${Math.round(count/6*100)}%"></i></span></button>`;
      }).join(""):'<div class="qa35-empty-list">No hay participantes con ese filtro.</div>'}</div>
     <footer class="qa35-pages"><span>${filtered.length?`${st.page*size+1}–${Math.min(filtered.length,(st.page+1)*size)} de ${filtered.length}`:"0 resultados"}</span><div><button type="button" data-qa35-click="prev" ${st.page===0?"disabled":""} aria-label="Página anterior">${icon("left")}</button><b>${st.page+1}/${pages}</b><button type="button" data-qa35-click="next" ${st.page>=pages-1?"disabled":""} aria-label="Página siguiente">${icon("right")}</button></div></footer>
    </div>
    <div class="qa35-detail">
     <div class="qa35-detail-head"><button class="qa35-mobile-back" type="button" data-qa35-click="back">${icon("left")} Volver a participantes</button><div class="qa35-detail-title"><span>DETALLE DEL PARTICIPANTE</span><h2>${selected?esc(selected.displayName||selected.username):"Selecciona un participante"}</h2><p>${selected?esc(selected.username):""}</p></div><div class="qa35-completion"><strong>${selected?evaluated(selected):0}<span>/6</span></strong><small>Evaluados</small></div></div>
     <div class="qa35-member-summary"><div><small>MEJOR NOTA MEDIA</small><strong>${memberScore}</strong></div><div><small>ÚLTIMO INGRESO</small><strong>${selected?.lastLoginAt?esc(new Date(selected.lastLoginAt).toLocaleDateString("es-CO",{day:"2-digit",month:"short"})):"Sin ingreso"}</strong></div><p title="${esc(visitLabel)}">${esc(visitLabel)}</p></div>
     <div class="qa35-modules"><div class="qa35-module-heading"><b>RESULTADOS POR MÓDULO</b><small>Mejor nota obtenida</small></div>${selected?selected.modules.map((m,i)=>`<div class="qa35-module-row"><span class="qa35-module-no">${String(i+1).padStart(2,"0")}</span><span class="qa35-module-label"><strong>${moduleNames[i]}</strong><small>${m.attempts?m.attempts+" intento"+(m.attempts===1?"":"s"):"Sin evaluación"}</small></span><span class="qa35-module-track" aria-hidden="true"><i style="width:${m.attempts?Math.max(0,Math.min(100,m.bestScore)):0}%"></i></span><span class="qa35-module-grade ${m.attempts?(m.passed?"is-passed":"is-reviewed"):"is-pending"}">${m.attempts?m.bestScore+"/100":"—"}</span></div>`).join(""):'<p class="qa35-empty-list">Selecciona un participante para ver sus calificaciones.</p>'}</div>
     <p class="qa35-note">El avance cuenta los módulos con evaluación enviada, aunque la nota sea inferior a 80. Se muestra la mejor calificación de cada módulo.</p>
    </div>
   </section>
  </div>`;
 }
 function visible(){return isAdmin()&&Boolean(document.querySelector("#qs-frame>.qs-admin-report"))}
 function render(){
  const frame=document.getElementById("qs-frame");
  if(!frame||!visible())return;
  const focus=document.activeElement,restore=focus?.matches?.("[data-qa35-search]"),caret=restore?focus.selectionStart:null;
  if(st.error){frame.innerHTML=`<div class="qs-admin-report qa35-loading"><h2>No fue posible consultar el seguimiento</h2><p>${esc(st.error)}</p><button class="qs-primary" type="button" data-qa35-click="refresh">Reintentar</button></div>`;return;}
  if(!st.loaded){frame.innerHTML='<div class="qs-admin-report qa35-loading" aria-busy="true"><div class="qa35-loader"></div><h2>Consultando calificaciones</h2><p>Preparando el seguimiento de participantes…</p></div>';return;}
  frame.innerHTML=markup();
  if(restore){const el=frame.querySelector("[data-qa35-search]");if(el){el.focus({preventScroll:true});try{el.setSelectionRange(caret,caret)}catch(e){}}}
 }
 async function load(){
  if(!isAdmin()||st.loading)return;
  st.loading=true;st.error="";
  if(visible())render();
  try{
   const res=await fetch("/api/admin/overview",{credentials:"same-origin",cache:"no-store"});
   const data=await res.json().catch(()=>({}));
   if(!res.ok)throw Error(data.error||"Error al consultar las calificaciones");
   if(!Array.isArray(data.participants))throw Error("El servidor no devolvió un listado válido");
   st.members=data.participants;st.loaded=true;st.updatedAt=Date.now();
  }catch(e){st.error=String(e.message||"Error de conexión");}
  finally{st.loading=false;render()}
 }
 function show(){
  if(!isAdmin())return;
  const frame=document.getElementById("qs-frame");
  if(!frame)return;
  if(!frame.querySelector(":scope>.qs-admin-report"))frame.innerHTML='<div class="qs-admin-report qa35-loading" aria-busy="true"><div class="qa35-loader"></div><h2>Seguimiento de participantes</h2><p>Consultando las evaluaciones…</p></div>';
  render();
  if(!st.loaded&&!st.loading&&!st.error)void load();
 }
 document.addEventListener("click",e=>{
  const btn=e.target.closest?.("[data-qa35-click]");
  if(!btn||!visible())return;
  const action=btn.dataset.qa35Click;
  if(action==="refresh"){void load();return}
  if(action==="select"){st.selected=btn.dataset.qa35User;st.mobileDetail=true}
  else if(action==="back")st.mobileDetail=false;
  else if(action==="prev")st.page=Math.max(0,st.page-1);
  else if(action==="next")st.page=st.page+1;
  render();
 });
 document.addEventListener("input",e=>{
  if(!visible()||!e.target?.matches?.("[data-qa35-search]"))return;
  st.query=e.target.value;st.page=0;st.mobileDetail=false;render();
 });
 document.addEventListener("change",e=>{
  if(!visible()||!e.target?.matches?.("[data-qa35-sort]"))return;
  st.sort=e.target.value;st.page=0;render();
 });
 window.ColantaAdminDashboard={show};
})();
