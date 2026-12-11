(function secureBootstrap(){
  const scripts=[
    'curriculum-v5.js','studio-v6-content.js','qlik-tech-cases-v1.js',
    'qlik-official-resources-v1.js','qlik-acceptance-tests-v1.js','assessment-ui.js',
    'qlik-guided-v8.js'
  ];
  let user=null, initialized=false;
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  async function load(src){
    await new Promise((resolve,reject)=>{
      const tag=document.createElement('script');
      tag.src=src+'?v=9.2';
      tag.onload=resolve;
      tag.onerror=()=>reject(new Error('No se pudo cargar '+src));
      document.head.appendChild(tag);
    });
  }
  function premiumLoginMarkup(info=''){
 const arrow='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
 const user='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/></svg>';
 const lock='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><path d="M12 14v3"/></svg>';
 const eye='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.5"/></svg>';
 const shield='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2 4.5 5.5v5.6c0 5 3.3 8.7 7.5 10.9 4.2-2.2 7.5-5.9 7.5-10.9V5.5L12 2Z"/><path d="m9 12 2 2 4-4"/></svg>';
 const escaped=String(info??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 return `<div class="ce-login-layout ce-login-v10 ce-login-v11">
  <section class="ce-login-left" id="ce-login-hero" aria-label="Qlik Studio Colanta">
   <div class="ce-cinematic-bg" aria-hidden="true">
    <div class="ce-aurora ce-aurora-one"></div><div class="ce-aurora ce-aurora-two"></div>
    <div class="ce-perspective-grid"></div><div class="ce-light-sweep"></div>
    <div class="ce-data-streak ce-streak-one"></div><div class="ce-data-streak ce-streak-two"></div><div class="ce-data-streak ce-streak-three"></div>
    <div class="ce-spark-field"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
    <div class="ce-data-universe ce-flow-visual">
     <div class="ce-flow-head"><span class="ce-flow-label">ECOSISTEMA ANALÍTICO</span><span class="ce-flow-status"><i></i> DATOS CONECTADOS</span></div>
     <div class="ce-flow-intro"><strong>De los datos a las decisiones.</strong><span>Un recorrido para desarrollar mejor.</span></div>
     <div class="ce-flow-chain">
      <div class="ce-flow-step"><span class="ce-flow-step-no">01 / ORIGEN</span><span class="ce-flow-step-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v7c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12v7c0 1.7 3.6 3 8 3s8-1.3 8-3v-7"/></svg></span><strong>Fuentes</strong><small>ERP · Excel · API</small></div>
      <div class="ce-flow-arrow"><i></i><span>→</span></div>
      <div class="ce-flow-step ce-flow-step-main"><span class="ce-flow-step-no">02 / PREPARACIÓN</span><span class="ce-flow-step-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg></span><strong>QVD</strong><small>Datos consistentes</small></div>
      <div class="ce-flow-arrow"><i></i><span>→</span></div>
      <div class="ce-flow-step"><span class="ce-flow-step-no">03 / ANÁLISIS</span><span class="ce-flow-step-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18M7 16v-5M12 16V6M17 16V9"/><rect x="5" y="16" width="4" height="4"/><rect x="10" y="16" width="4" height="4"/><rect x="15" y="16" width="4" height="4"/></svg></span><strong>Qlik Sense</strong><small>Decisiones confiables</small></div>
     </div>
     <div class="ce-flow-insight"><div class="ce-flow-insight-title"><span>VISIÓN ANALÍTICA</span><small>MODELO COMERCIAL</small></div><div class="ce-flow-chart"><i style="height:34%"></i><i style="height:62%"></i><i style="height:48%"></i><i style="height:84%"></i><i style="height:69%"></i><i style="height:100%"></i><i style="height:81%"></i><i style="height:94%"></i><i style="height:70%"></i></div><div class="ce-flow-insight-caption"><span><i></i> VENTAS</span><span><i></i> PRESUPUESTO</span></div></div>
     <div class="ce-flow-bottom"><span class="ce-flow-pulse"></span> Arquitectura · Modelamiento · Rendimiento</div>
    </div>
    </div>
   </div>
   <div class="ce-login-brand">
    <div class="ce-logo-stage"><div class="ce-logo-aura"></div><img class="ce-colanta-logo" src="assets/colanta-logo.svg?v=11" alt="Colanta" width="240" height="180"></div>
    <div class="ce-brand-line" aria-hidden="true"></div><div class="ce-brand-names"><strong>QLIK STUDIO</strong><span>ANALÍTICA · COLANTA</span></div>
   </div>
   <main class="ce-hero-content">
    <div class="ce-login-kicker"><i></i><span>EXPERIENCIA INTERACTIVA DE DESARROLLO</span></div>
    <h1><span class="ce-title-line">Buenas prácticas</span><span class="ce-title-line">en <em>Qlik Sense.</em></span></h1>
    <div class="ce-title-accent" aria-hidden="true"><span></span><i></i></div>
    <p>Comprende los fundamentos, experimenta con datos y demuestra tu criterio técnico en una experiencia creada para Colanta.</p>
    <div class="ce-login-features"><span><b>01</b> Explora</span><span><b>02</b> Experimenta</span><span><b>03</b> Demuestra</span></div>
   </main>
   <footer class="ce-login-foot ce-login-footer-v11"><span class="ce-foot-system"><i class="ce-foot-indicator"></i> QLIK STUDIO · COLANTA</span><div class="ce-powered"><span>POWERED BY</span><img src="assets/gpstrategy-logo.svg?v=11" alt="GPStrategy by Mercanza" width="184" height="44"></div></footer>
  </section>
  <section class="ce-login-right">
   <div class="ce-right-atmosphere" aria-hidden="true"><i></i><i></i><i></i></div>
   <div class="ce-right-topline"><span class="ce-right-topline-signal"></span><span>ENTORNO DE APRENDIZAJE</span><span>·</span><span>ACCESO PERSONAL</span></div>
   <form id="ce-login-form" class="ce-login-card">
    <div class="ce-login-form-header"><div class="ce-login-form-overline"><span class="ce-login-overline-dot"></span> TU ESPACIO DE TRABAJO</div><div class="ce-access-symbol" aria-hidden="true">${shield}</div></div>
    <h2>Bienvenido a<br><span>Qlik Studio.</span></h2>
    <p>Ingresa tus credenciales para continuar con las prácticas y guardar tus resultados.</p>
    <div class="ce-form-divider"><span>IDENTIFICACIÓN</span><i></i></div>
    <label class="ce-credential-label" for="ce-username">Usuario<div class="ce-input-shell">${user}<input id="ce-username" name="username" autocomplete="username" autocapitalize="characters" spellcheck="false" placeholder="Escribe tu usuario" required maxlength="64"/></div></label>
    <label class="ce-credential-label" for="ce-password">Contraseña<div class="ce-input-shell">${lock}<input id="ce-password" name="password" autocomplete="current-password" type="password" placeholder="Ingresa tu contraseña" required maxlength="128"/><button type="button" id="ce-toggle-password" class="ce-show-password" aria-label="Mostrar contraseña" aria-pressed="false">${eye}</button></div></label>
    <div id="ce-login-error" class="ce-login-message" role="alert" ${!info?'hidden':''}>${escaped}</div>
    <button type="submit" id="ce-login-submit" class="ce-submit-login"><span>Ingresar a Qlik Studio</span>${arrow}</button>
    <div class="ce-login-secure">${shield}<span>Acceso privado. Tus actividades y calificaciones se guardan en tu cuenta.</span></div>
   </form>
   <div class="ce-right-bottom"><span>QLIK STUDIO · COLANTA</span><span>FORMACIÓN EN QLIK SENSE</span></div>
  </section>
 </div>`;
}
  function loginPage(info=''){
    document.title='Ingreso · Qlik Studio Colanta';
    document.body.className='ce-login-body';
    document.body.innerHTML=premiumLoginMarkup(info);
    const form=document.getElementById('ce-login-form');
    const pass=document.getElementById('ce-password');
    const toggle=document.getElementById('ce-toggle-password');
    toggle?.addEventListener('click',()=>{
      const visible=pass.type==='password';
      pass.type=visible?'text':'password';
      toggle.setAttribute('aria-pressed',String(visible));
      toggle.setAttribute('aria-label',visible?'Ocultar contraseña':'Mostrar contraseña');
      toggle.classList.toggle('is-visible',visible);
      pass.focus({preventScroll:true});
    });
    const hero=document.getElementById('ce-login-hero');
    if(hero&&window.matchMedia?.('(pointer:fine) and (prefers-reduced-motion: no-preference)')?.matches){
      let queued=false, dx=0,dy=0;
      hero.addEventListener('pointermove',e=>{
        const r=hero.getBoundingClientRect();
        dx=((e.clientX-r.left)/r.width-.5)*24;
        dy=((e.clientY-r.top)/r.height-.5)*20;
        if(!queued){
          queued=true;
          requestAnimationFrame(()=>{hero.style.setProperty('--ce-parallax-x',dx.toFixed(1)+'px');hero.style.setProperty('--ce-parallax-y',dy.toFixed(1)+'px');queued=false;});
        }
      },{passive:true});
      hero.addEventListener('pointerleave',()=>{hero.style.setProperty('--ce-parallax-x','0px');hero.style.setProperty('--ce-parallax-y','0px');});
    }
    form.addEventListener('submit',async event=>{
      event.preventDefault();
      const button=document.getElementById('ce-login-submit');
      const msg=document.getElementById('ce-login-error');
      button.disabled=true;button.textContent='Verificando acceso...';msg.hidden=true;
      try{
        const fields=new FormData(form);
        const response=await fetch('/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({username:fields.get('username'),password:fields.get('password')})});
        const payload=await response.json().catch(()=>({error:'El servidor de acceso no respondió correctamente'}));
        if(!response.ok)throw new Error(payload.error||'No se pudo ingresar');
        form.querySelector('[name="password"]').value='';
        user=payload.user;
        await enter();
      }catch(e){loginPage(e.message||'Error al ingresar');}
      finally{button.disabled=false;button.textContent='Ingresar a la aplicación →';}
    });
  }
  async function enter(){
    document.body.className='ce-login-body';
    document.body.innerHTML='<div class="ce-loading"><div class="ce-loading-icon">✓</div><h2>Preparando tu espacio</h2><p>Cargando módulos y evaluaciones.</p></div>';
    const result=await fetch('/api/assessments',{credentials:'same-origin',cache:'no-store'});
    if(!result.ok)throw new Error('No se pudieron consultar las evaluaciones');
    const saved=await result.json();
    window.ColantaCurrentUser=user;
    if(!initialized){
      for(const script of scripts)await load(script);
      initialized=true;
    }
    window.ColantaEvaluation?.setup(saved);
    attachAccount();
  }
  function attachAccount(){
    document.body.classList.remove('ce-login-body');
    const tools=document.querySelector('.qs-top-right');
    if(!tools)return;
    tools.insertAdjacentHTML('beforeend','<div class="ce-account"><span>'+esc(user.display_name||user.username)+'</span>'+
      '<button type="button" id="ce-scores" title="Mis evaluaciones">Mis resultados</button>'+
      (user.role==='admin'?'<button type="button" id="ce-admin" title="Administrar participantes">Participantes</button>':'')+
      '<button type="button" id="ce-logout" title="Cerrar sesión">Salir</button></div>');
    document.getElementById('ce-scores').addEventListener('click',()=>showScores());
    document.getElementById('ce-logout').addEventListener('click',async()=>{
      try{await fetch('/api/auth/logout',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:'{}'});}catch{}
      location.reload();
    });
    document.getElementById('ce-admin')?.addEventListener('click',()=>showAdmin());
  }
  function modal(title,body){
    document.getElementById('ce-modal')?.remove();
    const node=document.createElement('div');
    node.id='ce-modal';
    node.className='ce-modal-wrap';
    node.innerHTML='<div class="ce-modal-surface" role="dialog" aria-modal="true" aria-label="'+esc(title)+'">'+
      '<div class="ce-modal-top"><h2>'+esc(title)+'</h2><button type="button" id="ce-close-modal">✕</button></div><div class="ce-modal-content">'+body+'</div></div>';
    document.body.appendChild(node);
    node.querySelector('#ce-close-modal').addEventListener('click',()=>node.remove());
    node.addEventListener('click',event=>{if(event.target===node)node.remove();});
    return node;
  }
  function showScores(){
    const rows=window.ColantaEvaluation?.saved()||[];
    const body='<p class="ce-modal-desc">Tus intentos se guardan en la base de datos. Puedes mejorar tus resultados desde la etapa Verificar de cada módulo.</p>'+
      '<div class="ce-scores-list">'+rows.map((r,i)=>'<div><span>'+String(i+1).padStart(2,'0')+'</span><strong>'+esc(r.name||('Módulo '+(i+1)))+'</strong><b>'+((r.bestScore===null||r.bestScore===undefined)?'Sin evaluación':r.bestScore+'/100')+'</b><small>'+Number(r.attempts||0)+' intentos</small></div>').join('')+'</div>';
    modal('Mis evaluaciones',body);
  }
  async function showAdmin(){
    const node=modal('Participantes y resultados','<p class="ce-modal-desc">Consultando registros...</p>');
    try{
      const [r1,r2]=await Promise.all([
        fetch('/api/admin/users',{credentials:'same-origin'}),
        fetch('/api/admin/results',{credentials:'same-origin'})
      ]);
      if(!r1.ok||!r2.ok)throw new Error('No fue posible consultar los participantes');
      const [u,r]=await Promise.all([r1.json(),r2.json()]);
      const users=u.users||[],results=r.results||[];
      const content=node.querySelector('.ce-modal-content');
      const best={};
      for(const entry of results){if(entry.module_id===null)continue;const k=entry.username;best[k]??={};best[k][entry.module_id]=Math.max(best[k][entry.module_id]||0,entry.score);}
      content.innerHTML='<p class="ce-modal-desc">Usuarios registrados: '+users.length+'. Solo el administrador puede agregar participantes.</p>'+
        '<div class="ce-admin-table-wrap"><table class="ce-admin-table"><thead><tr><th>Usuario</th><th>Nombre</th><th>Perfil</th><th>Resultados</th></tr></thead><tbody>'+
        users.map(x=>'<tr><td>'+esc(x.username)+'</td><td>'+esc(x.display_name)+'</td><td>'+esc(x.role)+'</td><td>'+Object.keys(best[x.username]||{}).length+'/6 módulos</td></tr>').join('')+
        '</tbody></table></div>'+
        '<section class="ce-attempts"><h3>Intentos y respuestas registradas</h3><p>Puedes desplegar cada intento para revisar las respuestas y los criterios evaluados.</p>'+
        (results.filter(x=>x.module_id!==null).length?results.filter(x=>x.module_id!==null).slice(0,100).map(x=>
        '<details class="ce-attempt"><summary><strong>'+esc(x.username)+'</strong><span>Módulo '+(Number(x.module_id)+1)+'</span><b>'+x.score+'/100</b><small>'+esc(new Date(x.submitted_at).toLocaleString('es-CO'))+'</small></summary>'+
        '<div><h4>Respuestas registradas</h4><pre>'+esc(JSON.stringify(x.answers||{},null,2))+'</pre>'+
        '<h4>Criterios de evaluación</h4><div class="ce-criteria">'+(Array.isArray(x.criteria)?x.criteria:[]).map(c=>'<p><span>'+(c.passed?'✓':'!')+'</span>'+esc(c.label)+' <b>'+c.earned+'/'+c.points+'</b></p>').join('')+'</div></div></details>').join(''):'<p>Todavía no hay evaluaciones enviadas.</p>')+
        '</section>'+
        '<form id="ce-add-user" class="ce-add-user"><h3>Registrar participante</h3><div><label>Usuario<input name="username" required minlength="3" maxlength="64"/></label>'+
        '<label>Nombre<input name="displayName" required maxlength="120"/></label>'+
        '<label>Contraseña inicial<input name="password" type="password" required minlength="10" autocomplete="new-password"/></label></div>'+
        '<button type="submit">Crear participante</button><p id="ce-add-feedback" role="status"></p></form>';
      content.querySelector('#ce-add-user').addEventListener('submit',async event=>{
        event.preventDefault();
        const form=event.currentTarget,raw=new FormData(form),msg=form.querySelector('#ce-add-feedback');
        msg.textContent='Registrando...';
        try{
          const response=await fetch('/api/admin/users',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:raw.get('username'),displayName:raw.get('displayName'),password:raw.get('password')})});
          const obj=await response.json();
          if(!response.ok)throw new Error(obj.error||'Error');
          msg.textContent='Participante creado: '+obj.user.username;
          form.reset();
        }catch(e){msg.textContent=e.message||'Error al crear usuario';}
      });
    }catch(e){node.querySelector('.ce-modal-content').innerHTML='<p class="ce-login-message">'+esc(e.message)+'</p>';}
  }
  async function start(){
    document.body.className='ce-login-body';
    document.body.innerHTML='<div class="ce-loading"><h2>Qlik Studio · Colanta</h2><p>Comprobando acceso...</p></div>';
    try{
      const response=await fetch('/api/auth/me',{credentials:'same-origin',cache:'no-store'});
      if(response.status===401)return loginPage();
      const payload=await response.json().catch(()=>null);
      if(!response.ok||!payload?.authenticated)throw new Error(payload?.error||'No se pudo conectar con el servicio de autenticación');
      user=payload.user;
      await enter();
    }catch(e){loginPage(e.message||'Servicio temporalmente no disponible');}
  }
  start();
})();
